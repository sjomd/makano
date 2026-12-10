import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  HiCheck,
  HiArrowLeft,
  HiOutlineExclamationCircle,
} from "react-icons/hi";
import { AUTH_RULES } from "@/authentication/authValidation";
import { HiCheck, HiArrowLeft } from "react-icons/hi";
import { AUTH_RULES } from "@/features/authentication/authValidation";

export default function ContactForm({ onSubmitMessage }) {
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onTouched" });

  const onSubmit = async (data) => {
    setSubmitError("");
    setSuccess(false);
    try {
      await onSubmitMessage(data);
      reset();
      setSuccess(true);
    } catch (error) {
      setSubmitError(
        error?.message || "ارسال پیام انجام نشد. لطفاً دوباره تلاش کنید.",
      );
    }
  };

  const inputClass = (err) =>
    `w-full bg-base border rounded-2xl px-4 py-3 text-xs text-main outline-none transition-all ${err ? "border-rose-500/80 focus:border-rose-500" : "border-border focus:border-primary focus:ring-2 focus:ring-primary/20"}`;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-card border border-border rounded-[28px] p-6 sm:p-8 space-y-4 shadow-xl"
    >
      <div className="border-b border-border/60 pb-3">
        <h2 className="text-sm sm:text-[16px] font-PeydaBold text-main">
          ارسال درخواست به پشتیبانی
        </h2>
        <p className="mt-1 text-[11px] leading-6 text-muted">
          پیام شما به‌صورت یک درخواست پشتیبانی ثبت می‌شود و تیم مکانو آن را
          پیگیری می‌کند. برای مشاهده پاسخ در حساب کاربری، هنگام ارسال وارد حساب
          شوید.
        </p>
      </div>

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs leading-6 text-emerald-600 dark:text-emerald-400"
        >
          <HiCheck className="mt-0.5 shrink-0 text-base" />
          درخواست شما با موفقیت ثبت شد. در صورت ورود به حساب کاربری، پاسخ‌ها را
          از بخش تیکت‌های پشتیبانی پیگیری می‌کنید.
        </div>
      )}
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs leading-6 text-rose-500"
        >
          <HiOutlineExclamationCircle className="mt-0.5 shrink-0 text-base" />
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            نام و نام خانوادگی
          </label>
          <input
            type="text"
            autoComplete="name"
            placeholder="نام و نام خانوادگی"
            {...register("fullName", AUTH_RULES.fullName)}
            className={inputClass(errors.fullName)}
          />
          {errors.fullName && (
            <span className="text-[10px] text-rose-400 block">
              {errors.fullName.message}
            </span>
          )}
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            پست الکترونیک
          </label>
          <input
            type="email"
            autoComplete="email"
            dir="ltr"
            placeholder="example@gmail.com"
            {...register("email", AUTH_RULES.email)}
            className={`${inputClass(errors.email)} text-right font-mono`}
          />
          {errors.email && (
            <span className="text-[10px] text-rose-400 block">
              {errors.email.message}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">
          موضوع درخواست
        </label>
        <input
          type="text"
          maxLength={180}
          placeholder="مثلاً: پیگیری رزرو یا مشکل پرداخت"
          {...register("subject", {
            required: "موضوع درخواست الزامی است",
            minLength: { value: 3, message: "موضوع حداقل ۳ کاراکتر باشد" },
            maxLength: { value: 180, message: "موضوع حداکثر ۱۸۰ کاراکتر باشد" },
          })}
          className={inputClass(errors.subject)}
        />
        {errors.subject && (
          <span className="text-[10px] text-rose-400 block">
            {errors.subject.message}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">
          شرح درخواست
        </label>
        <textarea
          rows={5}
          maxLength={5000}
          placeholder="جزئیات درخواست خود را بنویسید..."
          {...register("message", {
            required: "متن پیام نمی‌تواند خالی باشد",
            minLength: { value: 10, message: "حداقل ۱۰ کاراکتر بنویسید" },
            maxLength: { value: 5000, message: "حداکثر ۵۰۰۰ کاراکتر مجاز است" },
          })}
          className={`${inputClass(errors.message)} resize-y min-h-32 leading-7`}
        />
        {errors.message && (
          <span className="text-[10px] text-rose-400 block">
            {errors.message.message}
          </span>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-7 py-3.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>
          {isSubmitting ? "در حال ثبت درخواست..." : "ثبت درخواست پشتیبانی"}
        </span>
        {!isSubmitting && <HiArrowLeft className="text-sm" />}
      </button>
    </form>
  );
}
