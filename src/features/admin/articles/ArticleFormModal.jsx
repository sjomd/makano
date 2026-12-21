import { useEffect, useState } from "react";
import AdminModal from "../ui/AdminModal";
import { ARTICLE_CATEGORIES } from "./articlesData";

const EMPTY_ARTICLE = { title: "", slug: "", category: ARTICLE_CATEGORIES[0], status: "draft", excerpt: "", content: "" };
const toSlug = (str) => str.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\u0600-\u06FF-]/g, "");

export default function ArticleFormModal({ isOpen, initialArticle, onClose, onSave, isSaving = false }) {
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(initialArticle ? { ...EMPTY_ARTICLE, ...initialArticle } : EMPTY_ARTICLE);
    setError("");
  }, [initialArticle, isOpen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const slug = toSlug(form.slug || title);
    if (!title) return setError("عنوان مقاله را وارد کنید.");
    if (!slug) return setError("اسلاگ معتبر برای آدرس مقاله وارد کنید.");
    if (!form.content.trim()) return setError("متن مقاله را وارد کنید.");
    setError("");
    onSave({ title, slug, category: form.category, status: form.status, excerpt: form.excerpt.trim(), content: form.content.trim() });
  };

  const inputCls = "w-full bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none transition-all";

  return (
    <AdminModal isOpen={isOpen} onClose={onClose} title={initialArticle ? "ویرایش مقاله" : "ایجاد مقاله جدید"}
      subtitle="محتوای سئو، خلاصه مقاله و وضعیت انتشار در بلاگ مکانو" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">عنوان مقاله</label>
          <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان جذاب و سئوپسند مقاله..." className={inputCls} disabled={isSaving} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5"><label className="text-xs font-PeydaMedium text-muted block">اسلاگ (Slug)</label>
            <input type="text" dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="ramsar-villa-guide" className={`${inputCls} font-mono text-left`} disabled={isSaving} /></div>
          <div className="space-y-1.5"><label className="text-xs font-PeydaMedium text-muted block">دسته‌بندی</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} disabled={isSaving}>
              {ARTICLE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select></div>
          <div className="space-y-1.5"><label className="text-xs font-PeydaMedium text-muted block">وضعیت</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls} disabled={isSaving}>
              <option value="draft">پیش‌نویس</option><option value="published">منتشر شده</option>
            </select></div>
        </div>
        <div className="space-y-1.5"><label className="text-xs font-PeydaMedium text-muted block">خلاصه مقاله (Meta Description)</label>
          <textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="خلاصه کوتاه مقاله..." className={`${inputCls} resize-none leading-6`} disabled={isSaving} /></div>
        <div className="space-y-1.5"><label className="text-xs font-PeydaMedium text-muted block">متن کامل مقاله</label>
          <textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="متن مقاله را اینجا بنویسید..." className={`${inputCls} resize-y leading-7`} disabled={isSaving} /></div>
        {error && <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2">{error}</p>}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2.5 rounded-2xl bg-base border border-border text-xs font-PeydaBold text-muted hover:text-main cursor-pointer disabled:opacity-50">انصراف</button>
          <button type="submit" disabled={isSaving} className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold shadow-lg shadow-primary/30 cursor-pointer disabled:opacity-50">
            {isSaving ? "در حال ذخیره..." : initialArticle ? "ذخیره تغییرات" : "ثبت مقاله"}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
