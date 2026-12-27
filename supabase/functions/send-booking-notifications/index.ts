import { createClient } from "npm:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });
}
function esc(v: unknown) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c] ?? c);
}
function dateFa(v: string) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone:"Asia/Tehran", year:"numeric", month:"long", day:"numeric" }).format(new Date(v + "T12:00:00+03:30"));
}
function money(v: unknown) { return new Intl.NumberFormat("fa-IR").format(Number(v || 0)) + " تومان"; }

const templates: Record<string, { subject:string; title:string; intro:string }> = {
  booking_requested: { subject:"درخواست رزرو شما ثبت شد", title:"درخواست رزرو ثبت شد", intro:"درخواست رزرو شما با موفقیت ثبت شد. پس از بررسی، نتیجه از طریق ایمیل به شما اطلاع داده می‌شود." },
  booking_approved: { subject:"درخواست رزرو شما تأیید شد", title:"درخواست رزرو تأیید شد", intro:"درخواست شما تأیید شده است. لطفاً برای نهایی‌کردن رزرو، پرداخت را پیش از پایان مهلت انجام دهید." },
  booking_rejected: { subject:"درخواست رزرو شما پذیرفته نشد", title:"درخواست رزرو پذیرفته نشد", intro:"متأسفانه درخواست رزرو شما تأیید نشد. دلیل اعلام‌شده را در جزئیات زیر می‌توانید ببینید." },
  booking_paid: { subject:"پرداخت موفق؛ رزرو شما قطعی شد", title:"رزرو شما قطعی شد", intro:"پرداخت با موفقیت انجام شد و رزرو شما نهایی شده است." },
  booking_cancelled_by_guest: { subject:"لغو رزرو شما ثبت شد", title:"رزرو لغو شد", intro:"درخواست لغو رزرو شما ثبت شد." },
  booking_cancelled_by_host: { subject:"اطلاع‌رسانی درباره لغو رزرو", title:"رزرو توسط میزبان لغو شد", intro:"رزرو شما توسط میزبان یا مدیریت مکانو لغو شده است." },
  booking_expired: { subject:"مهلت پرداخت رزرو به پایان رسید", title:"مهلت پرداخت به پایان رسید", intro:"به دلیل تکمیل‌نشدن پرداخت در مهلت تعیین‌شده، درخواست رزرو شما منقضی شد." },
  booking_checked_in: { subject:"وضعیت اقامت شما به‌روزرسانی شد", title:"به اقامتگاه خوش آمدید", intro:"ورود شما ثبت شد و وضعیت اقامت به «در حال اقامت» تغییر کرد." },
  booking_completed: { subject:"اقامت شما در مکانو به پایان رسید", title:"امیدواریم اقامت خوبی داشته باشید", intro:"اقامت شما با موفقیت به پایان رسید. از انتخاب مکانو سپاسگزاریم." },
  payment_failed: { subject:"پرداخت رزرو ناموفق بود", title:"پرداخت ناموفق بود", intro:"پرداخت رزرو شما با موفقیت انجام نشد. در صورت باقی‌بودن مهلت پرداخت، می‌توانید دوباره تلاش کنید." },
};

async function sendEmail(apiKey:string, from:string, to:string, event:any, booking:any, customerName:string) {
  const t = templates[event.event_type];
  if (!t) throw new Error("Unsupported event type: " + event.event_type);
  const stay = esc(booking.stays?.title || "اقامتگاه مکانو");
  const reason = esc(booking.cancellation_reason || "");
  const checkIn = dateFa(booking.check_in);
  const checkOut = dateFa(booking.check_out);
  const rows = [
    ["کد رزرو", esc(booking.booking_code)],
    ["اقامتگاه", stay],
    ["تاریخ ورود", checkIn],
    ["تاریخ خروج", checkOut],
    ["تعداد مهمان", new Intl.NumberFormat("fa-IR").format(booking.guest_count)],
    ["مبلغ کل", money(booking.total_amount)],
    ...(event.event_type === "booking_approved" && booking.expires_at ? [["مهلت پرداخت", new Intl.DateTimeFormat("fa-IR", { dateStyle:"medium", timeStyle:"short", timeZone:"Asia/Tehran" }).format(new Date(booking.expires_at))]] : []),
    ...(reason ? [["توضیحات", reason]] : []),
  ].map(r => '<tr><td style="padding:9px 0;color:#64748b">' + r[0] + '</td><td style="padding:9px 0;text-align:left;font-weight:600">' + r[1] + '</td></tr>').join("");
  const html = '<div dir="rtl" style="background:#f8fafc;padding:32px 12px;font-family:Tahoma,Arial,sans-serif;color:#172033;line-height:2"><div style="max-width:600px;margin:auto;background:#fff;border:1px solid #e2e8f0;border-radius:18px;overflow:hidden"><div style="padding:28px 30px;background:#111827;color:#fff"><div style="font-size:13px;color:#cbd5e1">MEKANO</div><h1 style="font-size:22px;margin:10px 0 0">' + t.title + '</h1></div><div style="padding:28px 30px"><p>سلام ' + esc(customerName || "همراه مکانو") + '،</p><p>' + t.intro + '</p><div style="margin:22px 0;padding:18px 20px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px"><table style="width:100%;border-collapse:collapse;font-size:14px">' + rows + '</table></div><p>با احترام،<br/>تیم مکانو</p></div></div></div>';
  const text = "سلام " + (customerName || "همراه مکانو") + "،\n" + t.intro + "\nکد رزرو: " + booking.booking_code + "\nاقامتگاه: " + (booking.stays?.title || "اقامتگاه مکانو") + "\nورود: " + checkIn + "\nخروج: " + checkOut + "\nمبلغ: " + money(booking.total_amount) + (booking.cancellation_reason ? "\nتوضیحات: " + booking.cancellation_reason : "") + "\nتیم مکانو";
  const res = await fetch("https://api.resend.com/emails", {
    method:"POST",
    headers:{ Authorization:"Bearer " + apiKey, "Content-Type":"application/json", "Idempotency-Key":"mekano-booking-event-" + event.id },
    body:JSON.stringify({ from, to:[to], subject:t.subject, html, text }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Resend " + res.status + ": " + JSON.stringify(data));
  return data;
}

Deno.serve(async (req:Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return reply({ error:"Method not allowed" },405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!url || !serviceKey || !resendKey) return reply({ error:"Email worker configuration is incomplete." },500);
    const db = createClient(url, serviceKey, { auth:{ persistSession:false, autoRefreshToken:false } });
    const { data:events, error:claimError } = await db.rpc("claim_booking_email_events", { p_limit:15 });
    if (claimError) throw claimError;
    const from = Deno.env.get("RESEND_FROM_EMAIL") || "Mekano Support <onboarding@resend.dev>";
    const results:Array<{id:number;status:string}> = [];
    for (const event of (events || []) as any[]) {
      try {
        const { data:b, error:be } = await db.from("bookings").select("id,booking_code,user_id,check_in,check_out,guest_count,total_amount,expires_at,cancellation_reason,stays(title)").eq("id",event.booking_id).single();
        if (be) throw be;
        if (!b.user_id) throw new Error("Booking has no linked customer account.");
        const [u,p] = await Promise.all([
          db.auth.admin.getUserById(b.user_id),
          db.from("profiles").select("full_name").eq("id",b.user_id).maybeSingle(),
        ]);
        if (u.error) throw u.error;
        if (p.error) throw p.error;
        if (!u.data.user?.email) throw new Error("Customer email address is unavailable.");
        const sent = await sendEmail(resendKey,from,u.data.user.email,event,b,p.data?.full_name || u.data.user.user_metadata?.full_name || "");
        const { error:doneError } = await db.from("booking_email_events").update({ status:"sent",sent_at:new Date().toISOString(),provider_message_id:sent.id || null,last_error:null }).eq("id",event.id);
        if (doneError) throw doneError;
        results.push({id:event.id,status:"sent"});
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        const next = new Date(Date.now() + Math.min(60,2 ** Math.min(event.attempt_count,6))*60000).toISOString();
        const { error:updateError } = await db.from("booking_email_events").update({ status:event.attempt_count >= 8 ? "failed" : "pending",last_error:msg.slice(0,1000),next_attempt_at:next }).eq("id",event.id);
        if (updateError) console.error("Could not update failed event",updateError);
        console.error("Booking email failed",event.id,msg);
        results.push({id:event.id,status:"retry_scheduled"});
      }
    }
    return reply({ processed:results.length,results });
  } catch (e) {
    console.error("send-booking-notifications failed",e);
    return reply({ error:"Could not process booking email notifications." },500);
  }
});
