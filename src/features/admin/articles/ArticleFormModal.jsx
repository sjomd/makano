import { useEffect, useState } from "react";
import { HiOutlinePhotograph, HiOutlineTrash } from "react-icons/hi";
import AdminModal from "../ui/AdminModal";
import { ARTICLE_CATEGORIES } from "./articlesData";
import ArticleEditor from "./ArticleEditor";

const EMPTY_ARTICLE = {
  title: "",
  slug: "",
  category: ARTICLE_CATEGORIES[0],
  status: "draft",
  excerpt: "",
  content: "",
  cover_image: null,
};

const toSlug = (str) => str.trim().toLowerCase().replace(/\\s+/g, "-").replace(/[^a-z0-9\\u0600-\\u06FF-]/g, "");

function ArticleFormModalContent({ isOpen, initialArticle, onClose, onSave, isSaving = false }) {
  const [form, setForm] = useState(() => initialArticle ? { ...EMPTY_ARTICLE, ...initialArticle } : EMPTY_ARTICLE);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(initialArticle?.cover_image || null);
  const [removeCover, setRemoveCover] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  function handleCoverChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    setRemoveCover(false);
  }

  function handleRemoveCover() {
    setCoverFile(null);
    setCoverPreview(null);
    setRemoveCover(true);
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const slug = toSlug(form.slug || title);
    const plainContent = (form.content || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();

    if (!title) return setError("عنوان مقاله را وارد کنید.");
    if (!slug) return setError("اسلاگ معتبر برای آدرس مقاله وارد کنید.");
    if (!plainContent && !form.content.includes("<img")) return setError("متن مقاله را وارد کنید.");

    setError("");
    onSave({
      title,
      slug,
      category: form.category,
      status: form.status,
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      coverFile,
      removeCover,
    });
  };

  const inputCls = "w-full rounded-2xl border border-border bg-base px-3.5 py-2.5 text-xs text-main outline-none transition-all focus:border-primary";

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={initialArticle ? "ویرایش مقاله" : "ایجاد مقاله جدید"}
      subtitle="اطلاعات سئو، تصویر شاخص و محتوای مقاله"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-PeydaMedium text-muted">عنوان مقاله</label>
          <input
            type="text"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="عنوان جذاب و سئوپسند مقاله..."
            className={inputCls}
            disabled={isSaving}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-PeydaMedium text-muted">اسلاگ (Slug)</label>
            <input
              type="text"
              dir="ltr"
              value={form.slug}
              onChange={(event) => updateField("slug", event.target.value)}
              placeholder="ramsar-villa-guide"
              className={`${inputCls} text-left font-mono`}
              disabled={isSaving}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-PeydaMedium text-muted">دسته‌بندی</label>
            <select value={form.category} onChange={(event) => updateField("category", event.target.value)} className={inputCls} disabled={isSaving}>
              {ARTICLE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-PeydaMedium text-muted">وضعیت</label>
            <select value={form.status} onChange={(event) => updateField("status", event.target.value)} className={inputCls} disabled={isSaving}>
              <option value="draft">پیش‌نویس</option>
              <option value="published">منتشر شده</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-PeydaMedium text-muted">خلاصه مقاله (Meta Description)</label>
          <textarea
            rows={2}
            value={form.excerpt}
            onChange={(event) => updateField("excerpt", event.target.value)}
            placeholder="خلاصه کوتاه مقاله..."
            className={`${inputCls} resize-none leading-6`}
            disabled={isSaving}
          />
          <p className="text-left text-[10px] text-muted" dir="ltr">{form.excerpt.length}/160</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-PeydaMedium text-muted">تصویر شاخص مقاله</label>
            {coverPreview && (
              <button type="button" onClick={handleRemoveCover} disabled={isSaving} className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 disabled:opacity-50">
                <HiOutlineTrash /> حذف تصویر
              </button>
            )}
          </div>
          <label className="group relative flex min-h-36 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-base transition hover:border-primary/50">
            {coverPreview ? (
              <>
                <img src={coverPreview} alt="پیش‌نمایش تصویر شاخص" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute bottom-2 rounded-lg bg-black/65 px-3 py-1.5 text-[11px] text-white">تغییر تصویر شاخص</span>
              </>
            ) : (
              <span className="flex flex-col items-center gap-2 py-7 text-muted">
                <HiOutlinePhotograph className="text-2xl text-primary" />
                <span className="text-xs">انتخاب تصویر شاخص</span>
                <span className="text-[10px]">JPG، PNG یا WebP · حداکثر ۱۵ مگابایت</span>
              </span>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverChange} className="hidden" disabled={isSaving} />
          </label>
          <p className="text-[10px] text-muted">تصویر هنگام ذخیره به WebP تبدیل و تا حدود ۳۵۰ کیلوبایت فشرده می‌شود.</p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-PeydaMedium text-muted">محتوای مقاله</label>
          <ArticleEditor value={form.content} onChange={(content) => updateField("content", content)} disabled={isSaving} />
        </div>

        {error && <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-400">{error}</p>}

        <div className="flex items-center justify-end gap-2.5 border-t border-border pt-3">
          <button type="button" onClick={onClose} disabled={isSaving} className="cursor-pointer rounded-2xl border border-border bg-base px-4 py-2.5 text-xs font-PeydaBold text-muted hover:text-main disabled:opacity-50">انصراف</button>
          <button type="submit" disabled={isSaving} className="cursor-pointer rounded-2xl bg-primary px-5 py-2.5 text-xs font-PeydaBold text-white shadow-lg shadow-primary/30 hover:bg-primary-hover disabled:opacity-50">
            {isSaving ? "در حال ذخیره..." : initialArticle ? "ذخیره تغییرات" : "ثبت مقاله"}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

export default function ArticleFormModal(props) {
  const key = `${props.isOpen}-${props.initialArticle?.id ?? "new"}`;
  return <ArticleFormModalContent key={key} {...props} />;
}
