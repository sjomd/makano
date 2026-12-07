import { HiOutlineSearch, HiOutlinePlus } from "react-icons/hi";
import { SEARCH_BY_OPTIONS } from "./staysData";

const PLACEHOLDER_MAP = {
  all: "جستجو در نام، شهر یا کد اقامتگاه...",
  title: "نام اقامتگاه را وارد کنید...",
  city: "نام شهر (مثلاً رامسر، کردان)...",
  id: "کد اقامتگاه (مثلاً ST-201)...",
};

export default function StaysToolbar({
  search,
  onSearchChange,
  searchBy,
  onSearchByChange,
  statusFilter,
  onStatusFilterChange,
  onOpenCreateModal,
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      {/* بخش جستجو + منوی انتخاب معیار کنار آن */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 max-w-2xl">
        <select
          value={searchBy}
          onChange={(e) => onSearchByChange(e.target.value)}
          aria-label="معیار جستجو"
          className="bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs font-PeydaBold text-main outline-none cursor-pointer sm:w-40 shrink-0"
        >
          {SEARCH_BY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="relative flex-1">
          <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-[16px] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={PLACEHOLDER_MAP[searchBy] || PLACEHOLDER_MAP.all}
            className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
          />
        </div>
      </div>

      {/* فیلتر وضعیت + دکمه ساخت اقامتگاه جدید */}
      <div className="flex items-center justify-between sm:justify-end gap-2.5">
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="فیلتر وضعیت"
          className="bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs font-PeydaMedium text-main outline-none cursor-pointer"
        >
          <option value="all">همه وضعیت‌ها</option>
          <option value="active">فعال</option>
          <option value="maintenance">تعمیر</option>
          <option value="inactive">غیرفعال</option>
        </select>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-4 py-2.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-x-1.5 cursor-pointer shrink-0"
        >
          <HiOutlinePlus className="text-base" />
          <span>اقامتگاه جدید</span>
        </button>
      </div>
    </div>
  );
}
