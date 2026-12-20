import { createClient } from "npm:@supabase/supabase-js@2";

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function decodeBase64(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function verifyWebhook(
  payload: string,
  headers: Headers,
  secret: string,
) {
  const id = headers.get("svix-id");
  const timestamp = headers.get("svix-timestamp");
  const signatures = headers.get("svix-signature");

  if (!id || !timestamp || !signatures) return false;

  const timestampNumber = Number(timestamp);
  if (!Number.isFinite(timestampNumber) ||
      Math.abs(Date.now() / 1000 - timestampNumber) > 300) {
    return false;
  }

  const encodedSecret = secret.startsWith("whsec_")
    ? secret.slice("whsec_".length)
    : secret;

  let keyBytes: Uint8Array;
  try {
    keyBytes = decodeBase64(encodedSecret);
  } catch {
    return false;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signedContent = new TextEncoder().encode(
    `${id}.${timestamp}.${payload}`,
  );
  const expected = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, signedContent),
  );

  const candidates = signatures.split(" ").map((part) => part.trim());
  for (const candidate of candidates) {
    const [version, signature] = candidate.split(",", 2);
    if (version !== "v1" || !signature) continue;
    try {
      if (constantTimeEqual(expected, decodeBase64(signature))) return true;
    } catch {
      // Ignore malformed signature candidates.
    }
  }
  return false;
}

function extractEmailAddress(value: string) {
  const match = value.match(/<([^<>]+)>/);
  const address = (match?.[1] ?? value).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? address : null;
}

function htmlToText(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}

function cleanQuotedReply(value: string) {
  let message = value
    .replace(/\r\n?/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/\u00a0/g, " ");

  // Email clients vary: the quoted header may have leading spaces,
  // non-breaking spaces, or text after "wrote:" on the same line.
  const quoteMarkers = [
    /^[\\t >]*(?:On|Le)\\b[^\\n]{1,500}?\\bwrote:\\s*/im,
    /^[\\t >]*در تاریخ[^\\n]{1,500}?(?:نوشت|نوشته است):?\\s*/im,
    /^[\\t >]*در [^\\n]{1,500}?نوشت:\\s*/im,
    /^[\\t ]*-{2,}\\s*(?:Original Message|Forwarded message)\\s*-{2,}\\s*/im,
    /^[\\t ]*(?:From|فرستنده):\\s*[^\\n]+/im,
  ];

  let cutIndex = -1;
  for (const marker of quoteMarkers) {
    const match = marker.exec(message);
    if (match && (cutIndex === -1 || match.index < cutIndex)) {
      cutIndex = match.index;
    }
  }
  if (cutIndex >= 0) message = message.slice(0, cutIndex);

  // Remove quoted lines and common mobile/email signatures.
  message = message
    .split("\\n")
    .filter((line) => !/^\\s*>/.test(line))
    .join("\\n");

  return message
    .replace(/[ \\t]+\\n/g, "\\n")
    .replace(/\\n{3,}/g, "\\n\\n")
    .trim()
    .slice(0, 5000);
}

function getRecipientToken(recipients: unknown, domain: string) {
  if (!Array.isArray(recipients)) return null;
  for (const item of recipients) {
    if (typeof item !== "string") continue;
    const address = extractEmailAddress(item);
    if (!address) continue;
    const match = address.match(
      new RegExp(`^ticket-([0-9a-f-]{36})@${domain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    );
    if (match) return match[1];
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const webhookSecret = Deno.env.get("RESEND_WEBHOOK_SECRET");
    const resendApiKey = Deno.env.get("RESEND_RECEIVING_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKeyMap = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    const secretKey = (secretKeyMap.default
      ? Deno.env.get(secretKeyMap.default)
      : null) ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const domain = (Deno.env.get("RESEND_INBOUND_DOMAIN") ?? "voruerexue.resend.app")
      .trim()
      .toLowerCase();

    const missingSecrets = [
      !webhookSecret && "RESEND_WEBHOOK_SECRET",
      !resendApiKey && "RESEND_RECEIVING_API_KEY",
      !supabaseUrl && "SUPABASE_URL",
      !secretKey && "SUPABASE_SECRET_KEYS/default or SUPABASE_SERVICE_ROLE_KEY",
    ].filter(Boolean);

    if (missingSecrets.length) {
      console.error("Missing inbound email function secrets:", missingSecrets);
      return jsonResponse({ error: "Inbound email is not configured." }, 500);
    }

    const rawBody = await req.text();
    const validSignature = await verifyWebhook(rawBody, req.headers, webhookSecret);
    if (!validSignature) {
      return jsonResponse({ error: "Invalid webhook signature." }, 401);
    }

    const event = JSON.parse(rawBody);
    if (event?.type !== "email.received") {
      return jsonResponse({ received: true, ignored: true });
    }

    const emailId = event?.data?.email_id;
    const sender = typeof event?.data?.from === "string"
      ? extractEmailAddress(event.data.from)
      : null;
    const replyToken = getRecipientToken(event?.data?.to, domain);

    if (
      typeof emailId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(emailId) ||
      !sender ||
      !replyToken
    ) {
      return jsonResponse({ error: "Inbound email metadata is invalid." }, 400);
    }

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: ticket, error: ticketError } = await admin
      .from("support_tickets")
      .select("id, email, status")
      .eq("reply_token", replyToken)
      .maybeSingle();

    if (ticketError) throw ticketError;
    if (!ticket) {
      console.warn("Inbound email did not match a support ticket.");
      return jsonResponse({ received: true, ignored: true });
    }

    if (sender !== ticket.email.toLowerCase()) {
      console.warn("Inbound support reply sender did not match ticket email.");
      return jsonResponse({ received: true, ignored: true });
    }

    const emailResponse = await fetch(
      `https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`,
      { headers: { Authorization: `Bearer ${resendApiKey}` } },
    );

    const email = await emailResponse.json().catch(() => ({}));
    if (!emailResponse.ok) {
      console.error("Could not retrieve received email:", emailResponse.status);
      return jsonResponse({ error: "Could not retrieve received email." }, 502);
    }

    const rawMessage = typeof email.text === "string" && email.text.trim()
      ? email.text
      : typeof email.html === "string"
        ? htmlToText(email.html)
        : "";

    const message = cleanQuotedReply(rawMessage);

    if (!message) {
      return jsonResponse({ received: true, ignored: true, reason: "empty_message" });
    }

    const { error: insertError } = await admin
      .from("support_ticket_messages")
      .insert({
        ticket_id: ticket.id,
        sender_id: null,
        sender_type: "customer",
        message,
        inbound_email_id: emailId,
      });

    if (insertError?.code === "23505") {
      return jsonResponse({ received: true, duplicate: true });
    }
    if (insertError) throw insertError;

    const { error: updateError } = await admin
      .from("support_tickets")
      .update({
        status: "waiting_for_support",
        resolved_at: null,
        closed_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", ticket.id);

    if (updateError) throw updateError;

    return jsonResponse({ received: true, saved: true });
  } catch (error) {
    console.error("receive-support-ticket-reply failed:", error);
    return jsonResponse({ error: "Could not process inbound support email." }, 500);
  }
});
