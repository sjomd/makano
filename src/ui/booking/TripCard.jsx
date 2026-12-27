import {
  HiOutlineLocationMarker,
  HiOutlineCalendar,
  HiOutlineUsers,
  HiArrowLeft,
  HiOutlineCreditCard,
  HiOutlineX,
} from "react-icons/hi";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { STATUS_META } from "./tripsConfig";
import { formatToman } from "@/utils/helpers";
import TripCardHeader from "./TripCardHeader";
import TripPaymentTimer from "./TripPaymentTimer";
import { calcNights, formatPersianDateRange } from "@/utils/dateUtils";
import { useCancelBooking } from "./useCancelBooking";
import { useConfirm } from "@/context/ConfirmContext";

export default function TripCard({ trip }) {
  const meta = STATUS_META[trip.status] || STATUS_META.pending_approval;
  const navigate = useNavigate();
  const { cancelBooking, isPending: isCancelling } = useCancelBooking();
  const confirm = useConfirm();
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    if (!trip.expires_at) return undefined;
    const timerId = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timerId);
  }, [trip.expires_at]);
  const isPaymentExpired = trip.expires_at && new Date(trip.expires_at).getTime() <= currentTime;

  const handleCancel = async () => {
    const confirmed = await confirm({
      title: "لغو درخواست رزرو",
      message: "از لغو این درخواست رزرو مطمئن هستید؟ این عملیات قابل بازگشت نیست.",
      confirmText: "بله، لغو رزرو",
    });
    if (confirmed) cancelBooking(trip.id);
  };

  return (
    <div className="group relative bg-base border border-border hover:border-primary/40 rounded-[26px] p-4 sm:p-5 transition-all duration-300 shadow-lg hover:shadow-2xl overflow-hidden">
      <div className={`absolute top-0 right-0 bottom-0 w-1.5 ${meta.dotClass}`} />

      <TripCardHeader meta={meta} bookingCode={trip.booking_code} />

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 min-w-0">
          <div className="relative w-full sm:w-32 h-40 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-border">
            <img
              src={trip.stays?.cover_image}
              alt={trip.stays?.title || "اقامتگاه"}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent sm:hidden" />
            <span className="absolute bottom-2 right-2 bg-card/85 backdrop-blur-md text-main text-[10px] font-PeydaBold px-2.5 py-0.5 rounded-lg border border-border">
              {calcNights(trip.check_in, trip.check_out)} شب اقامت
            </span>
          </div>

          <div className="space-y-3 min-w-0 flex-1 w-full">
            <div>
              <h3 className="text-sm sm:text-[16px] font-PeydaBold text-main truncate group-hover:text-primary transition-colors">
                {trip.stays?.title || "اقامتگاه"}
              </h3>
              <span className="text-xs text-muted flex items-center gap-x-1 mt-1 font-PeydaLight">
                <HiOutlineLocationMarker className="text-primary text-sm shrink-0" />
                <span className="truncate">{trip.stays?.cities?.name || "—"}</span>
                {trip.stays?.neighborhood && <span>· {trip.stays.neighborhood}</span>}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <div className="bg-card border border-border rounded-xl px-3 py-1.5 flex items-center gap-x-1.5">
                <HiOutlineCalendar className="text-primary text-sm shrink-0" />
                <span className="text-muted">اقامت:</span>
                <span className="font-PeydaBold text-main">
                  {formatPersianDateRange(trip.check_in, trip.check_out)}
                </span>
              </div>

              <div className="bg-card border border-border rounded-xl px-3 py-1.5 flex items-center gap-x-1.5">
                <HiOutlineUsers className="text-primary text-sm shrink-0" />
                <span className="font-PeydaBold text-main">{trip.guest_count} مهمان</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-r border-border/60 lg:pr-5 shrink-0 lg:min-w-52.5">
          {meta.showTimer && trip.expires_at && (
            <TripPaymentTimer deadline={trip.expires_at} />
          )}

          <div className="flex lg:flex-col items-center lg:items-end justify-between gap-2">
            <span className="text-[11px] text-muted font-PeydaLight">مبلغ کل فاکتور</span>
            <div className="flex items-baseline gap-x-1">
              <span className="text-[16px] sm:text-lg font-PeydaBold text-main">
                {formatToman(trip.total_amount)}
              </span>
              <span className="text-[10px] text-muted font-PeydaLight">تومان</span>
            </div>
          </div>

          {meta.canPay && (
            <button
              type="button"
              disabled={Boolean(isPaymentExpired)}
              onClick={() => navigate(`/payment/${trip.id}`, { state: { booking: trip } })}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-PeydaBold flex items-center justify-center gap-x-1.5 transition-all cursor-pointer bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <HiOutlineCreditCard className="text-base" />
              <span>{isPaymentExpired ? "مهلت پرداخت منقضی شده" : meta.actionText}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate(`/profile/trips/${trip.id}`)}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-PeydaBold flex items-center justify-center gap-x-1.5 transition-all cursor-pointer bg-card hover:bg-primary/10 hover:border-primary/40 hover:text-primary text-main border border-border"
          >
            <span>جزئیات رزرو</span>
            <HiArrowLeft className="text-xs" />
          </button>

          {trip.status === "pending_approval" && (
            <p className="text-[11px] text-sky-400 text-center leading-5">
              پس از تأیید میزبان، امکان پرداخت برای شما فعال می‌شود.
            </p>
          )}

          {meta.canCancel && (
            <button
              type="button"
              disabled={isCancelling}
              onClick={handleCancel}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-PeydaBold flex items-center justify-center gap-x-1.5 transition-all cursor-pointer bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <HiOutlineX className="text-sm" />
              <span>{isCancelling ? "در حال لغو..." : "لغو درخواست رزرو"}</span>
            </button>
          )}

          {trip.cancellation_reason && (
            <p className="text-[11px] text-muted leading-5">
              دلیل لغو: {trip.cancellation_reason}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
