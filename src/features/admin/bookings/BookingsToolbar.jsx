import { HiOutlineSearch } from "react-icons/hi";
import { BOOKING_STATUSES } from "./bookingsData";

export default function BookingsToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  counts = {},
}) {
  return (
    <div className="bg-card border border-border rounded-[24px] p-3.5 sm:p-4 shadow-xl space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-base pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جستجو با کد رزرو، نام مسافر یا نام اقامتگاه..."
            className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
          />
        </div>

        <span className="text-xs text-muted font-PeydaMedium px-1">
          {counts.all ?? 0} رزرو ثبت‌شده
        </span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {BOOKING_STATUSES.map((item) => {
          const active = status === item.key;
          const count = counts[item.key] ?? 0;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onStatusChange(item.key)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-PeydaBold whitespace-nowrap border transition-all cursor-pointer inline-flex items-center gap-x-1.5 ${
                active
                  ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                  : "bg-base text-muted border-border hover:text-main"
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  active ? "bg-white/20 text-white" : "bg-card text-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
