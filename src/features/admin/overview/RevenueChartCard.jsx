import { useState } from "react";
import { CHART_DATA } from "./overviewData";

export default function RevenueChartCard() {
  const [metric, setMetric] = useState("revenue");
  const data = CHART_DATA[metric];

  return (
    <div className="bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-xl flex flex-col justify-between h-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-PeydaBold text-main">
            روند عملکرد هفتگی
          </h2>
          <span className="text-[11px] text-muted">
            مقایسه آمار روزانه رزروهای قطعی
          </span>
        </div>
        <div className="bg-base border border-border p-1 rounded-xl flex items-center gap-x-1">
          {[
            { id: "revenue", label: "درآمد" },
            { id: "bookings", label: "تعداد رزرو" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMetric(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-PeydaBold transition-all cursor-pointer ${metric === tab.id ? "bg-primary text-white shadow-md shadow-primary/30" : "text-muted hover:text-main"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ستون‌های نمودار */}
      <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 border-b border-border/60 pb-2">
        {data.map(({ label, value, display }) => (
          <div
            key={label}
            className="group flex-1 flex flex-col items-center gap-y-2 h-full justify-end"
          >
            <span className="text-[10px] font-PeydaBold text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {display}
            </span>
            <div className="w-full max-w-10 bg-base border border-border/60 rounded-t-2xl h-full flex items-end overflow-hidden p-1">
              <div
                style={{ height: `${value}%` }}
                className="w-full bg-linear-to-t from-primary/40 to-primary rounded-t-xl group-hover:brightness-125 transition-all duration-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
              />
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted font-PeydaMedium">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
