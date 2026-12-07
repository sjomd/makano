import { Link } from "react-router";
import { HiCheckCircle, HiArrowLeft } from "react-icons/hi";
import { formatToman } from "@/utils/helpers";

export default function PaymentReceipt({ booking, receipt }) {
  const amount = receipt?.amount ?? booking.total_amount;

  return (
    <div className="max-w-lg mx-auto bg-card border border-border rounded-[28px] p-6 sm:p-7 shadow-2xl text-center space-y-5">
      <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
        <HiCheckCircle className="text-4xl" />
      </div>
      <div className="space-y-1">
        <h2 className="text-[16px] sm:text-lg font-PeydaBlack text-main">
          پرداخت با موفقیت انجام شد
        </h2>
        <p className="text-xs text-muted font-PeydaLight">
          رزرو شما نهایی شد و اطلاعات اقامتگاه در بخش سفرهای من در دسترس است.
        </p>
      </div>
      <div className="bg-base border border-border rounded-2xl p-4 space-y-3 text-xs text-right">
        <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
          <span className="text-muted">شناسه پرداخت (کد رهگیری):</span>
          <span className="font-mono font-bold text-emerald-400 tracking-wider">
            {receipt.refId}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted">کد رزرو:</span>
          <span className="font-mono font-bold text-main">
            {booking.booking_code}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted">اقامتگاه:</span>
          <span className="font-PeydaBold text-main truncate max-w-[60%]">
            {booking.stays?.title}
          </span>
        </div>

        {receipt.cardMask && (
          <div className="flex items-center justify-between">
            <span className="text-muted">شماره کارت:</span>
            <span className="font-mono text-main" dir="ltr">
              {receipt.cardMask}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2.5 border-t border-border/60">
          <span className="text-muted">مبلغ پرداخت‌شده:</span>
          <span className="font-PeydaBlack text-sm text-main">
            {formatToman
              ? formatToman(amount)
              : Number(amount || 0).toLocaleString("fa-IR")}{" "}
            تومان
          </span>
        </div>
      </div>
      <Link
        to="/profile/trips"
        className="w-full py-3 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-PeydaBold shadow-lg shadow-primary/25 transition-all inline-flex items-center justify-center gap-x-2"
      >
        <span>مشاهده در سفرهای من</span>
        <HiArrowLeft className="text-sm" />
      </Link>
    </div>
  );
}
