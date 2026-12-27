import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router";
import {
  HiArrowRight,
  HiOutlineCalendar,
  HiOutlineLocationMarker,
  HiOutlineUsers,
} from "react-icons/hi";
import { getBookingById } from "@/services/bookingsApi";
import { formatPersianDateRange } from "@/utils/dateUtils";
import { formatToman } from "@/utils/helpers";
import { DetailPageSkeleton } from "@/ui/Skeletons";

const STATUS_LABELS = {
  pending_approval: "در انتظار تأیید میزبان",
  pending_payment: "در انتظار پرداخت",
  paid: "پرداخت‌شده · در انتظار ورود",
  checked_in: "اقامت در حال انجام",
  completed: "اقامت تمام‌شده",
  cancelled_by_guest: "لغوشده توسط شما",
  cancelled_by_host: "لغوشده توسط میزبان",
  expired: "مهلت پرداخت به پایان رسیده",
  cancelled: "لغوشده",
};

function formatDateTime(value) {
  return value ? new Date(value).toLocaleString("fa-IR") : "—";
}

function formatAmount(value) {
  return value == null ? "—" : `${formatToman(value)} تومان`;
}

function DetailItem({ label, children }) {
  return (
    <div className="rounded-2xl border border-border bg-base p-3 min-w-0">
      <p className="text-[11px] text-muted mb-1">{label}</p>
      <div className="text-xs font-PeydaBold text-main break-words">{children ?? "—"}</div>
    </div>
  );
}

export default function UserBookingDetailsPage({ user }) {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timerId);
  }, []);

  const {
    data: booking,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user-booking", bookingId, user?.id],
    queryFn: () => getBookingById(bookingId, user.id),
    enabled: Boolean(bookingId && user?.id),
  });

  if (isLoading) return <DetailPageSkeleton />;

  if (error || !booking) {
    return (
      <section className="max-w-4xl mx-auto rounded-3xl border border-border bg-base p-6 space-y-3">
        <p className="text-sm text-rose-400">
          {error?.message || "رزرو موردنظر پیدا نشد."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/profile/trips")}
          className="inline-flex items-center gap-2 text-xs text-primary"
        >
          <HiArrowRight /> بازگشت به سفرهای من
        </button>
      </section>
    );
  }

  const stay = booking.stays;
  const paymentExpired =
    booking.expires_at && new Date(booking.expires_at).getTime() <= currentTime;

  return (
    <section className="max-w-4xl mx-auto space-y-5">
      <button
        type="button"
        onClick={() => navigate("/profile/trips")}
        className="inline-flex items-center gap-2 text-xs text-muted hover:text-primary transition-colors"
      >
        <HiArrowRight /> بازگشت به سفرهای من
      </button>

      <div className="rounded-[26px] border border-border bg-base p-4 sm:p-6 shadow-lg space-y-5">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <p className="text-[11px] text-muted mb-1">جزئیات رزرو</p>
            <h1 className="text-base sm:text-lg font-PeydaBlack text-main">
              کد پیگیری: <span className="font-mono text-primary">{booking.booking_code || booking.id}</span>
            </h1>
          </div>
          <span className="self-start sm:self-auto rounded-full border border-primary/30 bg-primary/10 text-primary px-3 py-1.5 text-[11px]">
            {STATUS_LABELS[booking.status] || booking.status}
          </span>
        </header>

        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {stay?.cover_image && (
            <img
              src={stay.cover_image}
              alt={stay.title || "اقامتگاه"}
              className="w-full sm:w-32 h-40 sm:h-24 rounded-2xl object-cover border border-border"
            />
          )}
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-sm font-PeydaBold text-main">{stay?.title || "اقامتگاه"}</h2>
            <p className="text-xs text-muted flex items-center gap-1">
              <HiOutlineLocationMarker className="text-primary shrink-0" />
              {stay?.cities?.name || "—"}{stay?.neighborhood ? ` · ${stay.neighborhood}` : ""}
            </p>
            <Link
              to={`/stays/${booking.stay_id}`}
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              مشاهده صفحه اقامتگاه
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <DetailItem label="تاریخ اقامت">
            <span className="inline-flex items-center gap-1">
              <HiOutlineCalendar className="text-primary shrink-0" />
              {formatPersianDateRange(booking.check_in, booking.check_out)}
            </span>
          </DetailItem>
          <DetailItem label="تعداد مهمان">
            <span className="inline-flex items-center gap-1">
              <HiOutlineUsers className="text-primary shrink-0" />
              {booking.guest_count} نفر
            </span>
          </DetailItem>
          <DetailItem label="مبلغ کل رزرو">{formatAmount(booking.total_amount)}</DetailItem>
          <DetailItem label="مبلغ پایه کل">{formatAmount(booking.base_amount)}</DetailItem>
          <DetailItem label="قیمت پایه هر شب">{formatAmount(booking.base_price_per_night)}</DetailItem>
          <DetailItem label="تخفیف">{formatAmount(booking.discount_amount)}</DetailItem>
          <DetailItem label="افزایش آخر هفته">{formatAmount(booking.weekend_markup_amount)}</DetailItem>
          <DetailItem label="افزایش تعطیلات">{formatAmount(booking.holiday_markup_amount)}</DetailItem>
          <DetailItem label="هزینه مهمان اضافه">{formatAmount(booking.extra_guest_amount)}</DetailItem>
          <DetailItem label="شناسه پرداخت">
            <span className="font-mono text-[10px]">{booking.payment_reference || "پرداخت ثبت نشده"}</span>
          </DetailItem>
          <DetailItem label="زمان ثبت درخواست">{formatDateTime(booking.created_at)}</DetailItem>
          <DetailItem label="زمان تأیید میزبان">{formatDateTime(booking.approved_at)}</DetailItem>
          <DetailItem label="زمان پرداخت">{formatDateTime(booking.paid_at)}</DetailItem>
          <DetailItem label="مهلت پرداخت">{formatDateTime(booking.expires_at)}</DetailItem>
          <DetailItem label="زمان لغو">{formatDateTime(booking.cancelled_at)}</DetailItem>
        </div>

        {booking.cancellation_reason && (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-3">
            <p className="text-xs font-PeydaBold text-rose-400 mb-1">دلیل لغو / انقضا</p>
            <p className="text-xs leading-6 text-main">{booking.cancellation_reason}</p>
          </div>
        )}

        {booking.status === "pending_payment" && (
          <div className="border-t border-border/70 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {paymentExpired ? "مهلت پرداخت این رزرو به پایان رسیده است." : "برای نهایی‌شدن رزرو، پرداخت را تکمیل کنید."}
            </p>
            {!paymentExpired && (
              <button
                type="button"
                onClick={() => navigate(`/payment/${booking.id}`, { state: { booking } })}
                className="rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-5 py-2.5 transition-colors"
              >
                ادامه پرداخت
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
