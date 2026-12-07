import {
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineGlobe,
} from "react-icons/hi";
import { ARTICLE_STATUS_MAP } from "./articlesData";

export default function ArticleItem({
  article,
  onEdit,
  onDelete,
  onTogglePublish,
}) {
  const { id, title, slug, category, status, views, updatedAt } = article;
  const { label, cls } = ARTICLE_STATUS_MAP[status] || ARTICLE_STATUS_MAP.draft;

  return (
    <div className="bg-card md:bg-transparent border md:border-0 md:border-b border-border/60 last:border-b-0 rounded-2xl md:rounded-none p-3.5 md:px-3 md:py-3.5 shadow-md md:shadow-none flex items-center justify-between md:grid md:grid-cols-12 gap-3 hover:bg-base/50 transition-colors">
      {/* عنوان و اطلاعات موبایل */}
      <div className="min-w-0 flex-1 md:col-span-5 space-y-1 md:space-y-0">
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-PeydaBold text-main truncate">
            {title}
          </span>
          <span
            className={`md:hidden px-2 py-0.5 rounded-full text-[10px] font-PeydaBold border shrink-0 ${cls}`}
          >
            {label}
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted md:hidden">
          <span className="truncate">
            {category} · <span className="font-mono">{slug}</span>
          </span>
          <span className="inline-flex items-center gap-x-1 font-mono shrink-0">
            <HiOutlineEye className="text-primary text-xs" />
            {Number(views).toLocaleString("fa-IR")}
          </span>
        </div>
      </div>

      {/* ستون‌های دسکتاپ */}
      <span className="hidden md:block md:col-span-2 text-xs text-muted truncate">
        {category}
      </span>
      <span className="hidden md:inline-flex md:items-center md:gap-x-1 md:col-span-2 font-mono text-xs text-muted">
        <HiOutlineEye className="text-primary text-sm shrink-0" />
        {Number(views).toLocaleString("fa-IR")} ·{" "}
        <span className="font-sans">{updatedAt}</span>
      </span>
      <div className="hidden md:block md:col-span-1">
        <span
          className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-PeydaBold border ${cls}`}
        >
          {label}
        </span>
      </div>

      {/* دکمه‌های عملیات */}
      <div className="flex items-center justify-end gap-1.5 md:col-span-2 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePublish(id)}
          title={status === "published" ? "تبدیل به پیش‌نویس" : "انتشار مقاله"}
          className="p-2 rounded-xl bg-base hover:border-primary/50 border border-border text-muted hover:text-primary transition-all cursor-pointer"
        >
          <HiOutlineGlobe className="text-sm" />
        </button>
        <button
          type="button"
          onClick={() => onEdit(article)}
          title="ویرایش مقاله"
          className="p-2 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-white transition-all cursor-pointer"
        >
          <HiOutlinePencil className="text-sm" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(id)}
          title="حذف مقاله"
          className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white transition-all cursor-pointer"
        >
          <HiOutlineTrash className="text-sm" />
        </button>
      </div>
    </div>
  );
}
