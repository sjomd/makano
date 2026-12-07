import { useState } from "react";
import { HiOutlineQuestionMarkCircle, HiChevronDown } from "react-icons/hi";
import { FAQ_ITEMS } from "@/assets/staticData";

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-8" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-x-1.5 px-3.5 py-1 rounded-full text-[11px] font-PeydaBold bg-primary/15 text-primary border border-primary/30">
          <HiOutlineQuestionMarkCircle className="text-sm" />
          <span>مرکز راهنمای مکانو</span>
        </span>
        <h1 className="text-xl sm:text-2xl font-PeydaBlack text-main">
          سوالات متداول
        </h1>
        <p className="text-xs text-muted font-PeydaLight">
          پاسخ سریع به پرتکرارترین پرسش‌ها درباره نحوه رزرو، پرداخت و تحویل
          اقامتگاه
        </p>
      </div>

      <div className="space-y-3.5">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className={`bg-card border rounded-3xl transition-colors ${isOpen ? "border-primary/50 shadow-lg" : "border-border"}`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full p-5 text-right flex items-center justify-between gap-4 cursor-pointer"
              >
                <h2 className="text-xs sm:text-sm font-PeydaBold text-main">
                  {item.q}
                </h2>
                <HiChevronDown
                  className={`text-lg text-primary shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 pt-1 text-xs text-muted font-PeydaLight leading-7 border-t border-border/50">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
