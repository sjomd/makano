import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function getProjectKey(mapEnvName: string, legacyEnvName: string) {
  let keyMap: Record<string, string> = {};
  try {
    keyMap = JSON.parse(Deno.env.get(mapEnvName) ?? "{}");
  } catch {
    keyMap = {};
  }
  const mappedEnvName = keyMap.default;
  return (mappedEnvName ? Deno.env.get(mappedEnvName) : null)
    ?? Deno.env.get(legacyEnvName)
    ?? "";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] ?? char);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const authorization = req.headers.get("Authorization");
    const token = authorization?.replace(/^Bearer\s+/i, "");
    if (!token || token === authorization) {
      return jsonResponse({ error: "احراز هویت انجام نشد." }, 401);
    }

    const body = await req.json().catch(() => null);
    const ticketId = body?.ticketId;
    const messageId = body?.messageId;

    if (
      typeof ticketId !== "string" ||
      typeof messageId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(ticketId) ||
      !/^[0-9a-f-]{36}$/i.test(messageId)
    ) {
      return jsonResponse({ error: "شناسه درخواست یا پیام معتبر نیست." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const publishableKey = getProjectKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
    const secretKey = getProjectKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!supabaseUrl || !publishableKey || !secretKey || !resendApiKey) {
      console.error("Missing required function environment variables.");
      return jsonResponse({ error: "تنظیمات سرویس ایمیل کامل نیست." }, 500);
    }

    const authClient = createClient(supabaseUrl, publishableKey);
    const { data: authData, error: authError } = await authClient.auth.getUser(token);

    if (authError || !authData.user) {
      return jsonResponse({ error: "نشست کاربری معتبر نیست." }, 401);
    }

    const userId = authData.user.id;
    const adminClient = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("role, is_active")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) throw profileError;

    if (
      !profile?.is_active ||
      !["owner", "admin", "support"].includes(profile.role)
    ) {
      return jsonResponse({ error: "شما اجازه ارسال اعلان پشتیبانی را ندارید." }, 403);
    }

    const { data: message, error: messageError } = await adminClient
      .from("support_ticket_messages")
      .select("id, ticket_id, sender_id, sender_type, message")
      .eq("id", messageId)
      .eq("ticket_id", ticketId)
      .maybeSingle();

    if (messageError) throw messageError;

    if (
      !message ||
      message.sender_type !== "staff" ||
      message.sender_id !== userId
    ) {
      return jsonResponse({ error: "پیام پشتیبانی معتبر نیست." }, 403);
    }

    const { data: ticket, error: ticketError } = await adminClient
      .from("support_tickets")
      .select("id, ticket_number, full_name, email, subject, reply_token")
      .eq("id", ticketId)
      .maybeSingle();

    if (ticketError) throw ticketError;
    if (!ticket?.email) {
      return jsonResponse({ error: "ایمیل گیرنده برای این درخواست ثبت نشده است." }, 400);
    }

    const from = Deno.env.get("RESEND_FROM_EMAIL")
      ?? "Mekano Support <onboarding@resend.dev>";
    const safeName = escapeHtml(ticket.full_name ?? "مشتری مکانو");
    const safeSubject = escapeHtml(ticket.subject ?? "درخواست پشتیبانی");
    const safeMessage = escapeHtml(message.message).replace(/\n/g, "<br />");
    const ticketNumber = String(ticket.ticket_number);

    const inboundDomain = (Deno.env.get("RESEND_INBOUND_DOMAIN") ?? "voruerexue.resend.app").trim().toLowerCase();
    const replyTo = `ticket-${ticket.reply_token}@${inboundDomain}`;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `mekano-support-reply-${message.id}`,
      },
      body: JSON.stringify({
        from,
        to: [ticket.email],
        reply_to: [replyTo],
        subject: `پاسخ جدید پشتیبانی مکانو - درخواست #${ticketNumber}`,
        html: `
          <div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:600px;margin:0 auto;color:#172033;line-height:2">
            <div style="padding:24px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px">
              <h2 style="margin:0 0 12px">پاسخ جدید از پشتیبانی مکانو</h2>
              <p>سلام ${safeName}،</p>
              <p>برای درخواست «${safeSubject}» با شماره #${ticketNumber} پاسخ جدیدی ثبت شده است:</p>
              <div style="padding:16px;background:#fff;border:1px solid #e2e8f0;border-radius:12px">${safeMessage}</div>
              <p style="margin-bottom:0">با احترام،<br />تیم پشتیبانی مکانو</p>
            </div>
          </div>
        `,
        text: `سلام ${ticket.full_name}،\nبرای درخواست «${ticket.subject}» با شماره #${ticketNumber} پاسخ جدیدی ثبت شده است:\n\n${message.message}\n\nتیم پشتیبانی مکانو`,
      }),
    });

    const emailResult = await emailResponse.json().catch(() => ({}));

    if (!emailResponse.ok) {
      console.error("Resend rejected support notification:", emailResponse.status, emailResult);
      return jsonResponse({
        sent: false,
        error: "پاسخ ثبت شد، اما سرویس ایمیل ارسال آن را نپذیرفت.",
        providerStatus: emailResponse.status,
      }, 502);
    }

    return jsonResponse({ sent: true, emailId: emailResult.id ?? null });
  } catch (error) {
    console.error("send-support-ticket-reply failed:", error);
    return jsonResponse({ error: "ارسال اعلان ایمیل با خطا مواجه شد." }, 500);
  }
});