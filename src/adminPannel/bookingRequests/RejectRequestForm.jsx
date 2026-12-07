import { useRejectBooking } from "@/hooks/bookings/useRejectBooking";
import { useState } from "react";

const QUICK_REASONS = [
  "تداخل تاریخ با رزرو یا نظافت/تعمیرات",
  "عدم تطابق تعداد نفرات با ظرفیت اقامتگاه",
  "عدم امکان هماهنگی در ساعت ورود/خروج",
];

export default function RejectRequestForm({
  reqId,

  onClose,
}) {
  const [reason, setReason] = useState("");
  const { reject, isPending } = useRejectBooking();
  function handleConfirm(e) {
    e.preventDefault();
    if (!reqId || !reason) return;

    reject({ bookingId: reqId, reason });

    onClose?.();
  }
  return (
    <form className="space-y-4">
      <div className="space-y-0.5 border-b border-border/60 pb-3">
        <h3 className="text-sm sm:text-base font-PeydaBlack text-main">
          رد درخواست رزرو
        </h3>
        <p className="text-[11px] text-muted font-PeydaLight">
          عنوان اقامتگاه و نام مسافر
        </p>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-PeydaMedium text-muted block">
          انتخاب سریع دلیل رد:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_REASONS.map((item) => (
            <button
              disabled={isPending}
              key={item}
              type="button"
              onClick={() =>
                reason === item ? setReason("") : setReason(item)
              }
              className={`${reason === item ? "bg-primary text-main" : ""} px-3 py-1.5 rounded-xl text-[11px] font-PeydaMedium border bg-base border-border hover:text-main transition-all cursor-pointer`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">
          علت رد درخواست
        </label>
        <textarea
          rows={3}
          placeholder="علت رد شدن درخواست را بنویسید..."
          onChange={(e) => setReason(e.target.value)}
          disabled={isPending}
          defaultValue={reason}
          className="w-full bg-base border border-border focus:border-rose-500/60 rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none resize-none leading-6 transition-all"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          disabled={isPending}
          onClick={() => onClose?.()}
          className="px-4 py-2.5 rounded-2xl bg-base border border-border text-xs font-PeydaBold text-muted hover:text-main transition-all cursor-pointer"
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={isPending}
          onClick={handleConfirm}
          className="px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-PeydaBold shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
        >
          تایید رد درخواست
        </button>
      </div>
    </form>
  );
}
