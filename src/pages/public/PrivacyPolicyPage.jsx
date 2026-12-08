import { Link } from "react-router";
import {
  HiOutlineLockClosed,
  HiOutlineShieldCheck,
  HiArrowLeft,
} from "react-icons/hi";
import { PRIVACY_SECTIONS } from "@/assets/staticData";

export default function PrivacyPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8" dir="rtl">
      {/* هدر صفحه */}
      <div className="text-center space-y-2.5">
        <span className="inline-flex items-center gap-x-1.5 px-3.5 py-1 rounded-full text-[11px] font-PeydaBold bg-primary/15 text-primary border border-primary/30">
          <HiOutlineLockClosed className="text-sm" />
          <span>حفاظت از داده‌های کاربران</span>
        </span>
        <h1 className="text-xl sm:text-2xl font-PeydaBlack text-main">
          حریم خصوصی و امنیت اطلاعات
        </h1>
        <p className="text-xs text-muted font-PeydaLight max-w-lg mx-auto leading-6">
          ما در مکانو متعهد به حفاظت کامل از اطلاعات شخصی، هویتی و مالی شما در
          تمامی مراحل رزرو و اقامت هستیم.
        </p>
      </div>

      {/* گرید بخش‌های حریم خصوصی */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PRIVACY_SECTIONS.map(({ title, desc }) => (
          <div
            key={title}
            className="bg-card border border-border rounded-3xl p-6 space-y-3 hover:border-primary/40 transition-colors shadow-lg"
          >
            <div className="flex items-center gap-x-2.5">
              <span className="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <HiOutlineShieldCheck className="text-lg" />
              </span>
              <h2 className="text-xs sm:text-sm font-PeydaBold text-main">
                {title}
              </h2>
            </div>
            <p className="text-xs text-muted font-PeydaLight leading-7">
              {desc}
            </p>
          </div>
        ))}
      </section>

      {/* باکس تعهد امنیتی و ارتباط با پشتیبانی */}
      <section className="bg-base border border-border rounded-[28px] p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1 text-center sm:text-right">
          <h3 className="text-sm font-PeydaBold text-main">
            سوال یا ابهامی درباره اطلاعات حساب خود دارید؟
          </h3>
          <p className="text-xs text-muted font-PeydaLight">
            کارشناسان امنیت و پشتیبانی مکانو آماده پاسخگویی به سوالات شما درباره
            مدیریت داده‌های کاربری هستند.
          </p>
        </div>
        <Link
          to="/contact-us"
          className="bg-card hover:border-primary/50 text-main border border-border text-xs font-PeydaBold px-5 py-3 rounded-2xl transition-all flex items-center gap-x-2 shrink-0"
        >
          <span>تماس با پشتیبانی</span>
          <HiArrowLeft className="text-xs text-primary" />
        </Link>
      </section>
    </main>
  );
}
