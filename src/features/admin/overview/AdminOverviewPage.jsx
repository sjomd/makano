import { useState } from "react";
import { Link } from "react-router";
import { HiOutlinePlus } from "react-icons/hi";
import OverviewKpiCards from "./OverviewKpiCards";
import RevenueChartCard from "./RevenueChartCard";
import TodayCheckinsCard from "./TodayCheckinsCard";
import RecentRequestsCard from "./RecentRequestsCard";
import QuickTasksCard from "./QuickTasksCard.jsx";

const RANGES = [
  { id: "today", label: "امروز" },
  { id: "week", label: "۷ روز اخیر" },
  { id: "month", label: "این ماه" },
];

export default function AdminOverviewPage() {
  const [range, setRange] = useState("month");

  return (
    <div className="space-y-6">
      {/* ردیف ۱: فیلتر بازه زمانی و اقدامات سریع */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="bg-card border border-border p-1 rounded-2xl inline-flex items-center gap-x-1">
          {RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`px-4 py-2 rounded-xl text-xs font-PeydaBold transition-all cursor-pointer ${range === item.id ? "bg-primary text-white shadow-md shadow-primary/30" : "text-muted hover:text-main"}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-x-2.5">
          <Link
            to="/admin/stays"
            className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-4 py-2.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-x-1.5"
          >
            <HiOutlinePlus className="text-base" />
            <span>افزودن اقامتگاه</span>
          </Link>
          <Link
            to="/admin/bookings"
            className="bg-card hover:border-primary/50 text-main border border-border text-xs font-PeydaBold px-4 py-2.5 rounded-2xl transition-all flex items-center gap-x-1.5"
          >
            <HiOutlinePlus className="text-[16px] text-primary" />
            <span>ثبت رزرو دستی</span>
          </Link>
        </div>
      </div>

      {/* ردیف ۲: کارت‌های آمار کلیدی */}
      <OverviewKpiCards />

      {/* ردیف ۳: نمودار فروش و برنامه ورود/خروج امروز */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <RevenueChartCard />
        </div>
        <div className="lg:col-span-4">
          <TodayCheckinsCard />
        </div>
      </div>

      {/* ردیف ۴: آخرین درخواست‌های رزرو و تسک‌های تیم */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8">
          <RecentRequestsCard />
        </div>
        <div className="xl:col-span-4">
          <QuickTasksCard />
        </div>
      </div>
    </div>
  );
}
