import { useState } from "react";
import { Link } from "react-router";
import { HiCheck, HiX, HiArrowLeft } from "react-icons/hi";
import { RECENT_REQUESTS } from "./overviewData";

export default function RecentRequestsCard() {
  const [requests, setRequests] = useState(RECENT_REQUESTS);

  const handleAction = (id) =>
    setRequests((prev) => prev.filter((item) => item.id !== id));

  return (
    <div className="bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-PeydaBold text-main">
          آخرین درخواست‌های رزرو
        </h2>
        <Link
          to="/admin/booking-requests"
          className="text-xs font-PeydaBold text-primary hover:underline flex items-center gap-x-1"
        >
          <span>مشاهده همه</span>
          <HiArrowLeft className="text-xs" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-border/70 text-[11px] text-muted font-PeydaMedium">
              <th className="pb-3 pr-2">کد / مسافر</th>
              <th className="pb-3">اقامتگاه</th>
              <th className="pb-3">تاریخ</th>
              <th className="pb-3">مبلغ (تومان)</th>
              <th className="pb-3 text-center">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50 text-xs">
            {requests.map(({ id, guest, stay, dates, price }) => (
              <tr key={id} className="hover:bg-base/60 transition-colors">
                <td className="py-3.5 pr-2">
                  <span className="font-PeydaBold text-main block">
                    {guest}
                  </span>
                  <span className="text-[10px] text-muted font-mono">{id}</span>
                </td>
                <td className="py-3.5 text-muted">{stay}</td>
                <td className="py-3.5 text-muted whitespace-nowrap">{dates}</td>
                <td className="py-3.5 font-mono font-bold text-main">
                  {price}
                </td>
                <td className="py-3.5">
                  <div className="flex items-center justify-center gap-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleAction(id)}
                      title="تایید"
                      className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white transition-all cursor-pointer"
                    >
                      <HiCheck className="text-sm" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(id)}
                      title="رد درخواست"
                      className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white transition-all cursor-pointer"
                    >
                      <HiX className="text-sm" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {requests.length === 0 && (
          <p className="text-center text-xs text-muted py-6">
            تمام درخواست‌ها بررسی شدند!
          </p>
        )}
      </div>
    </div>
  );
}
