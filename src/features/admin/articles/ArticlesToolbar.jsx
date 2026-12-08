import { HiOutlineSearch, HiOutlinePlus } from "react-icons/hi";
import { ARTICLE_CATEGORIES } from "./articlesData";

export default function ArticlesToolbar({
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  onOpenCreate,
}) {
  const selectCls =
    "bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs font-PeydaMedium text-main outline-none cursor-pointer";

  return (
    <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="relative flex-1 max-w-md">
        <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-[16px] pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="جستجوی عنوان یا اسلاگ مقاله..."
          className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          aria-label="فیلتر دسته‌بندی مقاله"
          className={selectCls}
        >
          <option value="all">همه دسته‌ها</option>
          {ARTICLE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="فیلتر وضعیت مقاله"
          className={selectCls}
        >
          <option value="all">همه وضعیت‌ها</option>
          <option value="published">منتشر شده</option>
          <option value="draft">پیش‌نویس</option>
        </select>

        <button
          type="button"
          onClick={onOpenCreate}
          className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-4 py-2.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-x-1.5 cursor-pointer shrink-0"
        >
          <HiOutlinePlus className="text-base" />
          <span>مقاله جدید</span>
        </button>
      </div>
    </div>
  );
}
