import { useRef } from "react";
import {
  HiChevronDown,
  HiChevronRight,
  HiChevronLeft,
  HiOutlineLocationMarker,
} from "react-icons/hi";
import RequestCardSlide from "./RequestCardSlide";

export default function StayRequestRow({
  group,
  isOpen,
  onToggle,
  onDecision,
}) {
  const sliderRef = useRef(null);
  const { stayId, stayTitle, city, requests } = group;

  const scrollSlider = (dir) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: dir * 310, behavior: "smooth" });
  };

  return (
    <section
      className={`bg-card border rounded-2xl transition-all shadow-lg overflow-hidden ${isOpen ? "border-primary/50" : "border-border hover:border-border/90"}`}
    >
      {/* ردیف هدر اقامتگاه (قابل کلیک) */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 sm:px-5 sm:py-4 text-right flex items-center justify-between gap-3 cursor-pointer"
      >
        <div className="min-w-0 flex items-center gap-x-3">
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-xl bg-base border border-border font-mono text-[11px] text-muted shrink-0">
            {stayId}
          </span>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-PeydaBold text-main truncate">
              {stayTitle}
            </h3>
            <span className="text-[11px] text-muted inline-flex items-center gap-x-1 mt-0.5">
              <HiOutlineLocationMarker className="text-primary text-xs" />
              {city} <span className="sm:hidden font-mono">· {stayId}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-x-2.5 shrink-0">
          <span className="px-3 py-1 rounded-full text-[11px] font-PeydaBold bg-primary/15 text-primary border border-primary/30">
            {requests.length} درخواست
          </span>
          <HiChevronDown
            className={`text-lg text-muted transition-transform duration-300 ${isOpen ? "rotate-180 text-primary" : ""}`}
          />
        </div>
      </button>

      {/* بخش بازشونده: اسلایدر کارت‌های درخواست */}
      {isOpen && (
        <div className="border-t border-border/60 p-4 sm:p-5 bg-base/30 space-y-3">
          {requests.length > 1 && (
            <div className="hidden sm:flex items-center justify-between">
              <span className="text-[11px] text-muted font-PeydaLight">
                برای مقایسه درخواست‌ها به صورت افقی اسکرول کنید
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollSlider(1)}
                  aria-label="قبلی"
                  className="p-1.5 rounded-xl bg-card border border-border hover:border-primary/50 text-muted hover:text-main cursor-pointer"
                >
                  <HiChevronRight className="text-base" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollSlider(-1)}
                  aria-label="بعدی"
                  className="p-1.5 rounded-xl bg-card border border-border hover:border-primary/50 text-muted hover:text-main cursor-pointer"
                >
                  <HiChevronLeft className="text-base" />
                </button>
              </div>
            </div>
          )}

          <div
            ref={sliderRef}
            className="flex items-stretch gap-3.5 overflow-x-auto snap-x snap-mandatory pb-1 scroll-smooth"
          >
            {requests.map((req) => (
              <RequestCardSlide
                key={req.id}
                request={req}
                onDecision={(reqId, status) =>
                  onDecision(stayId, reqId, status)
                }
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
