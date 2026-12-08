import { useState } from "react";
import { HiOutlineCalendar, HiOutlineUsers, HiOutlinePhone, HiOutlineLocationMarker, HiCheck, HiX } from "react-icons/hi";
import { formatPersianDateRange } from "@/utils/dateUtils";
import { formatToman } from "@/utils/helpers";
import { useManageBooking } from "@/hooks/bookings/useManageBooking";

const STATUS_LABELS = {
  pending_approval: "در انتظار تأیید",
  pending_payment: "در انتظار پرداخت",
  paid: "پرداخت‌شده · در انتظار ورود",
  checked_in: "اقامت در حال انجام",
  completed: "تمام‌شده",
  cancelled_by_guest: "لغوشده توسط مسافر",
  cancelled_by_host: "لغوشده توسط میزبان",
  expired: "مهلت پرداخت به پایان رسیده",
  cancelled: "لغوشده",
};

function formatDateTime(value) {
  return value ? new Date(value).toLocaleString("fa-IR") : "—";
}

function DetailCell({ label, children }) {
  return (
    <div className="bg-base border border-border/70 rounded-2xl p-3 space-y-1 min-w-0">
      <span className="text-[11px] text-muted block">{label}</span>
      <div className="text-xs font-PeydaBold text-main break-words">{children || "—"}</div>
    </div>
  );
}

export default function BookingDetailsModal({ payload: booking, onClose }) {
  const [reason, setReason] = useState("");
  const { manage, isPending } = useManageBooking();

  if (!booking) return null;

  const canCancel = ["pending_approval", "pending_payment", "paid"].includes(booking.status);
  const canCheckIn = booking.status === "paid";
  const canComplete = booking.status === "checked_in";
  const stay = booking.stays;

  const handleAction = (action) => {
    if (action === "cancel") {
      const trimmedReason = reason.trim();
      if (!trimmedReason || !window.confirm("از لغو این رزرو مطمئن هستید؟")) return;
      manage({ bookingId: booking.id, action, reason: trimmedReason }, { onSuccess: onClose });
      return;
    }

    const message = action === "check_in"
      ? "ورود مهمان برای این رزرو ثبت شود؟"
      : "این رزرو به‌عنوان تمام‌شده ثبت شود؟";
    if (!window.confirm(message)) return;
    manage({ bookingId: booking.id, action }, { onSuccess: onClose });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-3">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-PeydaBlack text-main">
            رزرو <span className="font-mono text-primary">{booking.booking_code}</span>
          </h3>
          <p className="text-[11px] text-muted mt-1 truncate">{stay?.title || "اقامتگاه"}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] border border-primary/30 bg-primary/10 text-primary shrink-0">
          {STATUS_LABELS[booking.status] || booking.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <DetailCell label="نام رزروکننده">{booking.customer?.full_name || "مهمان"}</DetailCell>
        <DetailCell label="شماره تماس">
          {booking.customer?.phone ? (
            <a href={"tel:" + booking.customer.phone} className="inline-flex items-center gap-1 text-primary" dir="ltr">
              <HiOutlinePhone /> {booking.customer.phone}
            </a>
          ) : "—"}
        </DetailCell>
        <DetailCell label="اقامتگاه">{stay?.title}</DetailCell>
        <DetailCell label="شهر و محله">
          <span className="inline-flex items-center gap-1">
            <HiOutlineLocationMarker className="text-primary shrink-0" />
            {stay?.cities?.name || "—"} {stay?.neighborhood ? "· " + stay.neighborhood : ""}
          </span>
        </DetailCell>
        <DetailCell label="تاریخ اقامت">
          <span className="inline-flex items-center gap-1">
            <HiOutlineCalendar className="text-primary shrink-0" />
            {formatPersianDateRange(booking.check_in, booking.check_out)}
          </span>
        </DetailCell>
        <DetailCell label="تعداد مهمان">
          <span className="inline-flex items-center gap-1">
            <HiOutlineUsers className="text-primary shrink-0" />
            {booking.guest_count} نفر
          </span>
        </DetailCell>
        <DetailCell label="مبلغ کل"><span className="text-primary">{formatToman(booking.total_amount)} تومان</span></DetailCell>
        <DetailCell label="مبلغ پایه کل">{formatToman(booking.base_amount)} تومان</DetailCell>
        <DetailCell label="قیمت پایه هر شب">{formatToman(booking.base_price_per_night)} تومان</DetailCell>
        <DetailCell label="تخفیف">{formatToman(booking.discount_amount)} تومان</DetailCell>
        <DetailCell label="افزایش آخر هفته">{formatToman(booking.weekend_markup_amount)} تومان</DetailCell>
        <DetailCell label="افزایش تعطیلات">{formatToman(booking.holiday_markup_amount)} تومان</DetailCell>
        <DetailCell label="هزینه مهمان اضافه">{formatToman(booking.extra_guest_amount)} تومان</DetailCell>
        <DetailCell label="شناسه پرداخت">
          <span className="font-mono text-[10px]">{booking.payment_reference || "پرداخت ثبت نشده"}</span>
        </DetailCell>
        <DetailCell label="زمان ثبت درخواست">{formatDateTime(booking.created_at)}</DetailCell>
        <DetailCell label="زمان تأیید">{formatDateTime(booking.approved_at)}</DetailCell>
        <DetailCell label="زمان پرداخت">{formatDateTime(booking.paid_at)}</DetailCell>
        <DetailCell label="مهلت پرداخت">{formatDateTime(booking.expires_at)}</DetailCell>
        <DetailCell label="زمان لغو">{formatDateTime(booking.cancelled_at)}</DetailCell>
      </div>

      {booking.cancellation_reason && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
          <p className="text-[11px] text-rose-400 font-PeydaBold mb-1">دلیل لغو / انقضا</p>
          <p className="text-xs text-main leading-5">{booking.cancellation_reason}</p>
        </div>
      )}

      {(canCancel || canCheckIn || canComplete) && (
        <div className="border-t border-border/60 pt-4 space-y-3">
          <h4 className="text-xs font-PeydaBold text-main">عملیات مدیریتی</h4>
          {canCancel && (
            <div className="space-y-2">
              <label className="text-[11px] text-muted" htmlFor="booking-cancel-reason">دلیل لغو رزرو (الزامی)</label>
              <textarea
                id="booking-cancel-reason"
                rows={2}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="دلیل لغو را برای ثبت در سوابق وارد کنید..."
                className="w-full resize-y bg-base border border-border focus:border-rose-500 rounded-xl px-3 py-2 text-xs text-main outline-none"
              />
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {canCheckIn && (
              <button type="button" disabled={isPending} onClick={() => handleAction("check_in")}
                className="py-2.5 px-3 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 hover:bg-violet-500 hover:text-white text-xs font-PeydaBold inline-flex items-center justify-center gap-1.5 disabled:opacity-50">
                <HiCheck /> ثبت ورود مهمان
              </button>
            )}
            {canComplete && (
              <button type="button" disabled={isPending} onClick={() => handleAction("complete")}
                className="py-2.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white text-xs font-PeydaBold inline-flex items-center justify-center gap-1.5 disabled:opacity-50">
                <HiCheck /> ثبت اقامت تمام‌شده
              </button>
            )}
            {canCancel && (
              <button type="button" disabled={isPending || !reason.trim()} onClick={() => handleAction("cancel")}
                className="py-2.5 px-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-PeydaBold inline-flex items-center justify-center gap-1.5 disabled:opacity-40">
                <HiX /> {isPending ? "در حال ثبت..." : "لغو رزرو"}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-end pt-1">
        <button type="button" onClick={onClose}
          className="px-4 py-2 rounded-2xl bg-base border border-border text-xs font-PeydaBold text-muted hover:text-main transition-all">
          بستن
        </button>
      </div>
    </div>
  );
}
