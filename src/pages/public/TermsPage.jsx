import { HiOutlineScale, HiOutlineShieldExclamation } from "react-icons/hi";
import { CANCELLATION_POLICIES, GENERAL_TERMS } from "@/assets/staticData";

export default function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8" dir="rtl">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-x-1.5 px-3.5 py-1 rounded-full text-[11px] font-PeydaBold bg-primary/15 text-primary border border-primary/30">
          <HiOutlineScale className="text-sm" />
          <span>شفافیت و تعهدات طرفین</span>
        </span>
        <h1 className="text-xl sm:text-2xl font-PeydaBlack text-main">
          قوانین، مقررات و سیاست‌های لغو رزرو
        </h1>
        <p className="text-xs text-muted font-PeydaLight">
          مطالعه این قوانین به شما کمک می‌کند سفری آرام، شفاف و بدون چالش را
          تجربه کنید.
        </p>
      </div>
      {/* کارت‌های سیاست لغو رزرو */}
      <section className="space-y-4">
        <h2 className="text-sm sm:text-base font-PeydaBold text-main flex items-center gap-x-2">
          <HiOutlineShieldExclamation className="text-primary text-xl" />
          <span>انواع سیاست‌های استرداد وجه (کنسلی)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CANCELLATION_POLICIES.map(({ title, badge, color, desc }) => (
            <div
              key={title}
              className="bg-card border border-border rounded-3xl p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs sm:text-sm font-PeydaBold text-main">
                    {title}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-PeydaBold border ${color}`}
                  >
                    {badge}
                  </span>
                </div>
                <p className="text-xs text-muted font-PeydaLight leading-6">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* بندهای عمومی قوانین */}
      <section className="bg-base border border-border rounded-[28px] p-6 sm:p-8 space-y-5 shadow-xl">
        <h2 className="text-sm sm:text-base font-PeydaBold text-main border-b border-border/60 pb-3">
          مقررات عمومی اقامت و رزرو در مکانو
        </h2>
        <div className="space-y-4">
          {GENERAL_TERMS.map(({ title, text }) => (
            <div
              key={title}
              className="bg-card border border-border/70 rounded-2xl p-4 sm:p-5 space-y-1.5"
            >
              <h3 className="text-xs sm:text-sm font-PeydaBold text-primary">
                {title}
              </h3>
              <p className="text-xs text-muted font-PeydaLight leading-6">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
