import { useEffect, useState } from "react";
import { DetailPageSkeleton } from "@/ui/Skeletons";
import { useLocation, useNavigate, useParams } from "react-router";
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
import PaymentReceipt from "@/ui/payment/PaymentReceipt";
import OnlineGatewayForm from "@/ui/payment/OnlineGatewayForm";
import TripPaymentTimer from "@/ui/booking/TripPaymentTimer";
import PriceBreakdownBox from "@/ui/payment/PriceBreakdownBox";

import { useCreatePaymentAttempt } from "@/ui/payment/useCreatePaymentAttempt";

export default function PaymentPage({ onCompletePayment, isPaying = false }) {
  const { bookingId } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const { userBookings, isLoading } = useGetUserBookings(); //
  const { createAttempt, isPending, data } =
    useCreatePaymentAttempt();

  const naviagte = useNavigate();
  const [step, setStep] = useState("review"); // review | gateway | receipt
  const [receipt, setReceipt] = useState(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timerId);
  }, []);

  const booking =
    state?.booking ??
    userBookings.find((b) => String(b.id) === String(bookingId)) ??
    null;

  if (!state?.booking && isLoading) return <DetailPageSkeleton />; //[cite: 5]

  if (!booking) {
    return (
      <div className="bg-card border border-border rounded-[26px] p-10 text-center text-sm font-PeydaBold text-main shadow-xl">
        اطلاعات رزرو یافت نشد.
      </div>
    );
  }

  const finalAmount = booking.total_amount ?? booking.totalPrice ?? 0;

  if (step === "receipt" && receipt) {
    return (
      <div className="flex min-h-[calc(100dvh-150px)] items-center justify-center px-4 py-8">
        <PaymentReceipt booking={booking} receipt={receipt} />
      </div>
    );
  }

  if (step === "gateway") {
    return (
      <div className="flex min-h-[calc(100dvh-150px)] items-center justify-center px-4 py-8">
      <OnlineGatewayForm
        amount={finalAmount}
        bookingCode={booking.booking_code}
        attemptId={data?.attempt_id}
        isSubmitting={isPaying}
        onBack={() => setStep("review")}
        onSuccess={async (txData) => {
          await onCompletePayment?.(booking, txData);
          setReceipt({ ...txData, amount: finalAmount });
          setStep("receipt");
        }}
      />
      </div>
    );
  }

  const nights = calcNights(booking.check_in, booking.check_out); //
  const isExpired =
    booking.expires_at && new Date(booking.expires_at).getTime() <= currentTime;
  const canProceed = booking.status === "pending_payment" && Boolean(booking.expires_at) && !isExpired; //
  async function createPaymentAttempt() {
    if (!canProceed || isPending) return;
    createAttempt(booking.id, {
      onSuccess: () => setStep("gateway"),
    });
  }
  return (
    <div className="container mx-auto grid min-h-[calc(100dvh-150px)] grid-cols-1 items-start gap-5 py-6 lg:grid-cols-12 lg:items-center">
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

          {booking.status === "pending_payment" &&
            booking.expires_at && ( //
              <TripPaymentTimer deadline={booking.expires_at} /> //[cite: 8]
            )}
        </div>

        <div className="bg-card border border-border rounded-[26px] p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-3.5 pb-4 border-b border-border/60">
            {booking.stays?.cover_image && (
              <img
                src={booking.stays.cover_image}
                alt={booking.stays.title}
                className="w-24 h-20 rounded-2xl object-cover border border-border shrink-0"
              />
            )}
            <div className="min-w-0">
              <span className="text-[11px] text-primary font-PeydaBold">
                اطلاعات اقامتگاه
              </span>
              <h2 className="text-sm sm:text-[16px] font-PeydaBold text-main truncate mt-0.5">
                {booking.stays?.title}
              </h2>
              {booking.stays?.cities?.name && (
                <p className="text-xs text-muted font-PeydaLight flex items-center gap-x-1 mt-1">
                  <HiOutlineLocationMarker className="text-primary text-sm shrink-0" />
                  <span>{booking.stays.cities.name}</span>/
                  <span>{booking.stays.neighborhood}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlineCalendar className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">
                  تاریخ اقامت ({nights} شب)
                </span>
                <span className="font-PeydaBold text-main">
                  {formatPersianDateRange(
                    booking.check_in,
                    booking.check_out,
                  )}{" "}
                </span>
              </div>
            </div>

            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlineUsers className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">
                  تعداد نفرات
                </span>
                <span className="font-PeydaBold text-main">
                  {booking.guest_count} مهمان
                </span>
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
                <span className="text-[11px] text-muted block">
                  نام و نام خانوادگی
                </span>
                <span className="font-PeydaBold text-main">
                  {user.user_metadata.fullName}
                </span>
              </div>
            </div>

            <div className="bg-base border border-border/70 rounded-2xl p-3 flex items-center gap-x-2.5">
              <HiOutlinePhone className="text-primary text-[16px] shrink-0" />
              <div>
                <span className="text-[11px] text-muted block">شماره تماس</span>
                <span className="font-mono text-main" dir="ltr">
                  {user.phone}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="sticky bottom-[5.25rem] z-30 -mx-4 space-y-4 border border-border bg-card/95 p-4 shadow-[0_-12px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:static sm:mx-0 sm:rounded-[26px] sm:p-5 sm:shadow-xl lg:col-span-5">
        <h3 className="text-sm font-PeydaBold text-main">روش پرداخت</h3>

        <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary flex items-center justify-between gap-3">
          <div className="flex items-center gap-x-2.5">
            <HiOutlineCreditCard className="text-primary text-xl shrink-0" />
            <div>
              <span className="text-xs sm:text-sm font-PeydaBold text-main block">
                درگاه پرداخت آنلاین
              </span>
              <span className="text-[11px] text-muted font-PeydaLight block">
                پرداخت اینترنتی با تمامی کارت‌های عضو شتاب
              </span>
            </div>
          </div>
          <span className="w-4 h-4 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
            <span className="w-2 h-2 rounded-full bg-primary" />
          </span>
        </div>

        <PriceBreakdownBox booking={booking} />
        <div className="flex items-center gap-x-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={() => naviagte(-1)}
            className="w-1/4 py-3 rounded-xl text-center bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-PeydaBold text-rose-400 disabled:opacity-50 inline-flex items-center justify-center gap-x-1 transition-all cursor-pointer"
          >
            <HiArrowRight className="text-xs" />
            <span>بازگشت</span>
          </button>
          <button
            type="button"
            disabled={isPending || !canProceed}
            onClick={createPaymentAttempt}
            className="w-3/4 py-3 px-4 rounded-2xl bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none text-white text-xs sm:text-sm font-PeydaBold shadow-lg shadow-primary/25 transition-all cursor-pointer flex items-center justify-center gap-x-2"
          >
            <HiOutlineCreditCard className="text-base" />
            <span>
              {booking.status !== "pending_payment"
                ? "این رزرو در انتظار پرداخت نیست"
                : isExpired
                  ? "مهلت پرداخت منقضی شده"
                  : "ورود به درگاه پرداخت آنلاین"}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
