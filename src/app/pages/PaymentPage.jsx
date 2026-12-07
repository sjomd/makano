import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  HiOutlineCalendar,
  HiOutlineUsers,
  HiOutlineLocationMarker,
  HiOutlineUser,
  HiOutlinePhone,
  HiOutlineCreditCard,
  HiArrowRight,
} from "react-icons/hi";
import { calcNights, formatPersianDateRange } from "@/utils/dateUtils";
import useAuth from "@/hooks/auth/useAuth";
import { useGetUserBookings } from "@/ui/booking/useGetUserBookings";
import NeonSpinner from "@/ui/NeonSpinner";
import PaymentReceipt from "@/ui/payment/PaymentReceipt";
import OnlineGatewayForm from "@/ui/payment/OnlineGatewayForm";
import TripPaymentTimer from "@/ui/booking/TripPaymentTimer";
import PriceBreakdownBox from "@/ui/payment/PriceBreakdownBox";
import { useCreatePaymentAttempt } from "@/ui/payment/useCreatePaymentAttempt";

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { userBookings, isLoading } = useGetUserBookings();
  const {
    createAttemptAsync,
    isPending,
    isError,
    error,
  } = useCreatePaymentAttempt();

  const [step, setStep] = useState("review");
  const [attemptId, setAttemptId] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const booking =
    userBookings.find((item) => String(item.id) === String(bookingId)) ?? null;

  if (isLoading) return <NeonSpinner />;

  if (!booking) {
    return (
      <div className="bg-card border border-border rounded-[26px] p-10 text-center text-sm font-PeydaBold text-main shadow-xl">
        اطلاعات رزرو یافت نشد.
      </div>
    );
  }

  const finalAmount = booking.total_amount ?? 0;
  const isExpired =
    !booking.expires_at || new Date(booking.expires_at).getTime() <= Date.now();
  const canProceed = booking.status === "pending_payment" && !isExpired;

  if (step === "receipt" && receipt) {
    return <PaymentReceipt booking={booking} receipt={receipt} />;
  }

  if (step === "gateway") {
    return (
      <OnlineGatewayForm
        amount={finalAmount}
        bookingCode={booking.booking_code}
        attemptId={attemptId}
        onSuccess={(paymentReceipt) => {
          setReceipt({ ...paymentReceipt, amount: finalAmount });
          setStep("receipt");
        }}
      />
    );
  }

  const createAttempt = async () => {
    try {
      const result = await createAttemptAsync(booking.id);
      const id = result?.attempt_id ?? result?.id;
      if (!id) throw new Error("شناسه پرداخت از سرور دریافت نشد.");
      setAttemptId(id);
      setStep("gateway");
    } catch {
      // React Query exposes the error below; keep the user on the review step.
    }
  };

  return (
    <div className="container mt-30 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-card border border-border rounded-[26px] p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[16px] sm:text-lg font-PeydaBlack text-main">
              تایید اطلاعات و پرداخت رزرو
            </h1>
            <p className="text-xs text-muted font-mono mt-0.5">
              کد رزرو: {booking.booking_code}
            </p>
          </div>
          {booking.status === "pending_payment" && booking.expires_at && (
            <TripPaymentTimer deadline={booking.expires_at} />
          )}
        </div>

        <div className="bg-card border border-border rounded-[26px] p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-3.5 pb-4 border-b border-border/60">
            {booking.stays?.cover_image && (
              <img
                src={booking.stays.cover_image}
                alt={booking.stays.title ?? "اقامتگاه"}
                className="w-24 h-20 rounded-2xl object-cover border border-border shrink-0"
              />
            )}
            <div className="min-w-0">
              <span className="text-[11px] text-primary font-PeydaBold">اطلاعات اقامتگاه</span>
              <h2 className="text-sm sm:text-[16px] font-PeydaBold text-main truncate mt-0.5">
                {booking.stays?.title ?? "اقامتگاه"}
              </h2>
              {booking.stays?.cities?.name && (
                <p className="text-xs text-muted font-PeydaLight flex items-center gap-x-1 mt-1">
                  <HiOutlineLocationMarker className="text-primary text-sm shrink-0" />
                  <span>{booking.stays.cities.name}</span>
                  {booking.stays.neighborhood && <span>· {booking.stays.neighborhood}</span>}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlineCalendar className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">تاریخ اقامت ({calcNights(booking.check_in, booking.check_out)} شب)</span>
                <span className="font-PeydaBold text-main">
                  {formatPersianDateRange(booking.check_in, booking.check_out)}
                </span>
              </div>
            </div>
            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlineUsers className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">تعداد نفرات</span>
                <span className="font-PeydaBold text-main">{booking.guest_count} مهمان</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-[26px] p-4 sm:p-5 shadow-xl space-y-3">
          <h3 className="text-sm font-PeydaBold text-main">مشخصات مشتری</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlineUser className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">نام و نام خانوادگی</span>
                <span className="font-PeydaBold text-main">
                  {user?.user_metadata?.fullName ?? user?.user_metadata?.full_name ?? user?.email ?? "—"}
                </span>
              </div>
            </div>
            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlinePhone className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">شماره تماس</span>
                <span className="font-mono text-main" dir="ltr">{user?.phone ?? "—"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="lg:col-span-5 bg-card border border-border rounded-[26px] p-4 sm:p-5 shadow-xl space-y-4">
        <h3 className="text-sm font-PeydaBold text-main">روش پرداخت</h3>
        <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary flex items-center justify-between gap-3">
          <div className="flex items-center gap-x-2.5">
            <HiOutlineCreditCard className="text-primary text-xl shrink-0" />
            <div>
              <span className="text-xs sm:text-sm font-PeydaBold text-main block">درگاه پرداخت آزمایشی</span>
              <span className="text-[11px] text-muted font-PeydaLight block">محیط تست؛ بدون تراکنش بانکی واقعی</span>
            </div>
          </div>
          <span className="w-4 h-4 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
            <span className="w-2 h-2 rounded-full bg-primary" />
          </span>
        </div>

        <PriceBreakdownBox booking={booking} />
        {isError && (
          <p role="alert" className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
            {error?.message || "ایجاد درخواست پرداخت ناموفق بود."}
          </p>
        )}
        {booking.status !== "pending_payment" && (
          <p className="text-xs text-muted bg-base border border-border rounded-xl px-3 py-2">
            این رزرو در وضعیت قابل پرداخت نیست.
          </p>
        )}
        <div className="flex items-center gap-x-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={() => navigate(-1)}
            className="w-1/4 py-3 rounded-xl text-center bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-PeydaBold text-rose-400 disabled:opacity-50 inline-flex items-center justify-center gap-x-1 transition-all cursor-pointer"
          >
            <HiArrowRight className="text-xs" />
            <span>بازگشت</span>
          </button>
          <button
            type="button"
            disabled={!canProceed || isPending}
            onClick={createAttempt}
            className="w-3/4 py-3 px-4 rounded-2xl bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none text-white text-xs sm:text-sm font-PeydaBold shadow-lg shadow-primary/25 transition-all cursor-pointer flex items-center justify-center gap-x-2"
          >
            <HiOutlineCreditCard className="text-base" />
            <span>
              {isPending
                ? "در حال ایجاد درخواست..."
                : isExpired
                  ? "مهلت پرداخت منقضی شده"
                  : "ورود به درگاه پرداخت"}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
