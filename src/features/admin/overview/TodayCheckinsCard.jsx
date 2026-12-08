import { useState } from "react";
import {
  HiOutlineLogin,
  HiOutlineLogout,
  HiOutlineClock,
} from "react-icons/hi";
import { TODAY_OPERATIONS } from "./overviewData";

export default function TodayCheckinsCard() {
  const [tab, setTab] = useState("checkin");
  const list = TODAY_OPERATIONS[tab];

  return (
    <div className="bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-xl space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-PeydaBold text-main">برنامه امروز</h2>
        <span className="text-[11px] text-primary bg-primary/10 px-2.5 py-1 rounded-full font-PeydaBold">
          {list.length} مورد
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 bg-base border border-border p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setTab("checkin")}
          className={`py-2 rounded-xl text-xs font-PeydaBold flex items-center justify-center gap-x-1.5 transition-all cursor-pointer ${tab === "checkin" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "text-muted hover:text-main"}`}
        >
          <HiOutlineLogin className="text-base" />
          <span>ورود امروز</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("checkout")}
          className={`py-2 rounded-xl text-xs font-PeydaBold flex items-center justify-center gap-x-1.5 transition-all cursor-pointer ${tab === "checkout" ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "text-muted hover:text-main"}`}
        >
          <HiOutlineLogout className="text-base" />
          <span>خروج امروز</span>
        </button>
      </div>

      <div className="space-y-2.5 flex-1">
        {list.map(({ id, guest, stay, time, phone }) => (
          <div
            key={id}
            className="bg-base border border-border/80 rounded-2xl p-3.5 flex items-center justify-between gap-2 hover:border-primary/40 transition-colors"
          >
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-PeydaBold text-main truncate">
                {guest}
              </p>
              <p className="text-[11px] text-muted truncate">{stay}</p>
            </div>
            <div className="text-left shrink-0 space-y-0.5">
              <span className="inline-flex items-center gap-x-1 text-[11px] font-mono text-primary font-bold">
                <HiOutlineClock className="text-xs" />
                {time}
              </span>
              <span className="block text-[10px] text-muted font-mono dir-ltr">
                {phone}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
