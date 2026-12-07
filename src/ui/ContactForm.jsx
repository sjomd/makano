import { useForm } from "react-hook-form";
import { HiCheck, HiArrowLeft } from "react-icons/hi";
import { AUTH_RULES } from "@/authentication/authValidation";

export default function ContactForm({ onSubmitMessage }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({ mode: "onTouched" });

  const onSubmit = async (data) => {
    await onSubmitMessage?.(data);
    reset();
  };

  const inputClass = (err) =>
    `w-full bg-base border rounded-2xl px-4 py-3 text-xs text-main outline-none transition-all ${err ? "border-rose-500/80 focus:border-rose-500" : "border-border focus:border-primary focus:ring-2 focus:ring-primary/20"}`;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-card border border-border rounded-[28px] p-6 sm:p-8 space-y-4 shadow-xl"
    >
      <h2 className="text-sm sm:text-[16px] font-PeydaBold text-main border-b border-border/60 pb-3">
        ارسال پیام مستقیم به پشتیبانی
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            نام و نام خانوادگی
          </label>
          <input
            type="text"
            placeholder="امید رضایی"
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
            پست الکترونیک (ایمیل)
          </label>
          <input
            type="email"
            placeholder="example@gmail.com"
            {...register("email", AUTH_RULES.email)}
            className={`${inputClass(errors.email)} dir-ltr text-right font-mono`}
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
          موضوع پیام
        </label>
        <input
          type="text"
          placeholder="مثلاً: پیگیری رزرو یا همکاری سازمانی"
          {...register("subject", { required: "موضوع پیام الزامی است" })}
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
          متن پیام
        </label>
        <textarea
          rows={4}
          placeholder="پیام خود را اینجا بنویسید..."
          {...register("message", {
            required: "متن پیام نمی‌تواند خالی باشد",
            minLength: { value: 10, message: "حداقل ۱۰ کاراکتر بنویسید" },
          })}
          className={`${inputClass(errors.message)} resize-none leading-6`}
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
        className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-7 py-3.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-x-2 cursor-pointer disabled:opacity-50"
      >
        {isSubmitSuccessful ? (
          <>
            <HiCheck className="text-base" />
            <span>پیام شما ثبت شد</span>
          </>
        ) : (
          <>
            <span>{isSubmitting ? "در حال ارسال..." : "ارسال پیام"}</span>
            <HiArrowLeft className="text-sm" />
          </>
        )}
      </button>
    </form>
  );
}
