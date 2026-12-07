import { useState } from "react";
import {
  HiOutlineCreditCard,
  HiOutlineLockClosed,
  HiArrowRight,
} from "react-icons/hi";
import { useNavigate } from "react-router";
import { formatToman } from "@/utils/helpers";
import { useCancelPaymentAttempt } from "./useCancelPaymentAttempt";
import { useCompleteTestPayment } from "./useCompleteTestPayment";

export default function OnlineGatewayForm({
  amount,
  attemptId,
  bookingCode,
  onSuccess,
}) {
  const navigate = useNavigate();
  const [cardNumber, setCardNumber] = useState("");
  const [cvv2, setCvv2] = useState("");
  const [expMonth, setExpMonth] = useState("");
  const [expYear, setExpYear] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const { cancelAttemptAsync, isPending: isCancelling } =
    useCancelPaymentAttempt();
  const { completePaymentAsync, isPending: isPaying } =
    useCompleteTestPayment();

  const handleCardChange = (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
    setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1-"));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const rawCard = cardNumber.replace(/-/g, "");

    if (!attemptId) return setError("شناسه درخواست پرداخت معتبر نیست.");
    if (rawCard.length !== 16) return setError("شماره کارت باید ۱۶ رقم باشد.");
    if (cvv2.length < 3) return setError("کد CVV2 را صحیح وارد کنید.");
    if (expMonth.length !== 2 || expYear.length !== 2) {
      return setError("تاریخ انقضای کارت را وارد کنید.");
    }
    if (pin.length < 4) return setError("رمز دوم (پویا) را وارد کنید.");

    setError("");
    try {
      const result = await completePaymentAsync(attemptId);
      await onSuccess?.({
        refId:
          result?.payment_reference ??
          result?.reference ??
          result?.attempt_id ??
          attemptId,
        cardMask: `${rawCard.slice(0, 4)}-****-****-${rawCard.slice(-4)}`,
        paidAt: result?.paid_at ?? new Date().toISOString(),
      });
    } catch (paymentError) {
      setError(paymentError?.message || "پرداخت انجام نشد. دوباره تلاش کنید.");
    }
  };

  const handleCancel = async () => {
    if (!attemptId || isCancelling || isPaying) return;
    try {
      await cancelAttemptAsync(attemptId);
      navigate("/profile/trips");
    } catch (cancelError) {
      setError(cancelError?.message || "لغو درخواست پرداخت انجام نشد.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg mx-auto bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-2xl space-y-5"
    >
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <div className="flex items-center gap-x-2.5">
          <div className="w-10 h-10 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
            <HiOutlineCreditCard className="text-xl" />
          </div>
          <div>
            <h2 className="text-sm sm:text-[16px] font-PeydaBlack text-main">
              درگاه پرداخت آزمایشی
            </h2>
            <p className="text-[11px] text-muted font-mono">
              سفارش: {bookingCode}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCancel}
          disabled={isCancelling || isPaying}
          className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-PeydaBold text-rose-400 disabled:opacity-50 inline-flex items-center gap-x-1 transition-all cursor-pointer"
        >
          <HiArrowRight className="text-xs" />
          <span>انصراف</span>
        </button>
      </div>

      <div className="bg-base border border-border rounded-2xl p-3.5 flex items-center justify-between">
        <span className="text-xs text-muted font-PeydaMedium">مبلغ قابل پرداخت:</span>
        <span className="text-[16px] font-PeydaBlack text-primary">
          {formatToman(amount)} تومان
        </span>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">شماره کارت</label>
        <input
          type="text"
          dir="ltr"
          inputMode="numeric"
          value={cardNumber}
          onChange={handleCardChange}
          placeholder="6037-9975-****-****"
          className="w-full bg-base border border-border focus:border-primary rounded-2xl px-4 py-3 text-center font-mono text-sm tracking-widest text-main outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">کد CVV2</label>
          <input
            type="password"
            dir="ltr"
            inputMode="numeric"
            maxLength={4}
            value={cvv2}
            onChange={(event) => {
              setCvv2(event.target.value.replace(/\D/g, ""));
              setError("");
            }}
            placeholder="•••"
            className="w-full bg-base border border-border focus:border-primary rounded-2xl px-3 py-2.5 text-center font-mono text-sm text-main outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            تاریخ انقضا (ماه / سال)
          </label>
          <div className="grid grid-cols-2 gap-2" dir="ltr">
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={expMonth}
              onChange={(event) => {
                setExpMonth(event.target.value.replace(/\D/g, ""));
                setError("");
              }}
              placeholder="MM"
              className="w-full bg-base border border-border focus:border-primary rounded-2xl py-2.5 text-center font-mono text-sm text-main outline-none"
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={expYear}
              onChange={(event) => {
                setExpYear(event.target.value.replace(/\D/g, ""));
                setError("");
              }}
              placeholder="YY"
              className="w-full bg-base border border-border focus:border-primary rounded-2xl py-2.5 text-center font-mono text-sm text-main outline-none"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">رمز دوم اینترنتی (پویا)</label>
        <input
          type="password"
          dir="ltr"
          inputMode="numeric"
          maxLength={8}
          value={pin}
          onChange={(event) => {
            setPin(event.target.value.replace(/\D/g, ""));
            setError("");
          }}
          placeholder="رمز پویا"
          className="w-full bg-base border border-border focus:border-primary rounded-2xl px-4 py-2.5 text-center font-mono text-sm text-main outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPaying || isCancelling || !attemptId}
        className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs sm:text-sm font-PeydaBold shadow-lg shadow-emerald-500/25 transition-all cursor-pointer flex items-center justify-center gap-x-2"
      >
        <HiOutlineLockClosed className="text-base" />
        <span>{isPaying ? "در حال پردازش تراکنش..." : "پرداخت نهایی"}</span>
      </button>
    </form>
  );
}
