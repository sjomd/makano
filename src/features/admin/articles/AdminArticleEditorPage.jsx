import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import {
  ArrowRight, Eye, ImagePlus, LoaderCircle, Save, Send, Trash2,
  FileText, Settings2, Link2, Clock3
} from "lucide-react";
import useAuth from "@/hooks/auth/useAuth";
import { ARTICLE_CATEGORIES } from "./articlesData";
import { createArticle, getArticleById, updateArticle } from "./articlesApi";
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

const makeSlug = (value) => value
  .trim()
  .toLowerCase()
  .replace(/\s+/g, "-")
  .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
  .replace(/-+/g, "-")
  .replace(/^-|-$/g, "");

const inputClass = "w-full rounded-xl border border-border bg-base px-3.5 py-3 text-sm text-main outline-none transition focus:border-primary";
const labelClass = "mb-2 block text-xs font-PeydaMedium text-muted";

export default function AdminArticleEditorPage() {
  const { articleId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = Boolean(articleId);

  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    getArticles()
      .then((items) => {
        const article = items.find((item) => String(item.id) === String(articleId));
        if (!article) throw new Error("مقاله موردنظر پیدا نشد.");
        if (!active) return;
        setForm({ ...EMPTY_ARTICLE, ...article });
        setCoverPreview(article.cover_image || null);
      })
      .catch((loadError) => {
        console.error("Failed to load article:", loadError);
        toast.error(loadError.message || "دریافت مقاله انجام نشد.");
        navigate("/admin/articles", { replace: true });
      })
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [articleId, isEditing, navigate]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const preventLeave = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", preventLeave);
    return () => window.removeEventListener("beforeunload", preventLeave);
  }, [isDirty]);

  useEffect(() => () => {
    if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setIsDirty(true);
    setError("");
  };

  const plainText = useMemo(
    () => (form.content || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim(),
    [form.content]
  );
  const readingMinutes = Math.max(1, Math.ceil(plainText.split(/\s+/).filter(Boolean).length / 200));

  function handleTitleChange(value) {
    setForm((current) => ({
      ...current,
      title: value,
      ...(!slugTouched ? { slug: makeSlug(value) } : {}),
    }));
    setIsDirty(true);
    setError("");
  }

  function handleCoverChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("فقط فایل JPG، PNG یا WebP قابل قبول است.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("حجم تصویر نباید بیشتر از ۱۵ مگابایت باشد.");
      return;
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    setRemoveCover(false);
    setIsDirty(true);
  }

  function handleRemoveCover() {
    setCoverFile(null);
    setCoverPreview(null);
    setRemoveCover(true);
    setIsDirty(true);
  }

  async function handleSave(nextStatus = "draft") {
    const title = form.title.trim();
    const slug = makeSlug(form.slug || title);
    if (!title) return setError("عنوان مقاله را وارد کنید.");
    if (!slug) return setError("آدرس مقاله معتبر نیست.");
    if (!plainText && !form.content.includes("<img")) return setError("متن مقاله را وارد کنید.");

    setIsSaving(true);
    setError("");
    try {
      const payload = {
        title,
        slug,
        category: form.category,
        status: nextStatus,
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        coverFile,
        removeCover,
      };
      if (isEditing) {
        await updateArticle(articleId, payload);
        toast.success(nextStatus === "published" ? "مقاله منتشر شد." : "تغییرات ذخیره شد.");
      } else {
        const created = await createArticle(payload, user?.id);
        toast.success(nextStatus === "published" ? "مقاله منتشر شد." : "پیش‌نویس مقاله ذخیره شد.");
        setIsDirty(false);
        navigate(`/admin/articles/${created.id}/edit`, { replace: true });
        return;
      }
      setIsDirty(false);
      setForm((current) => ({ ...current, slug, status: nextStatus, cover_image: coverPreview }));
      setCoverFile(null);
      setRemoveCover(false);
    } catch (saveError) {
      console.error("Failed to save article:", saveError);
      const message = saveError?.code === "23505"
        ? "این آدرس قبلاً برای مقاله دیگری ثبت شده است."
        : saveError?.message || "ذخیره مقاله انجام نشد.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <div className="flex min-h-[55vh] items-center justify-center gap-3 text-sm text-muted"><LoaderCircle className="animate-spin" size={18} /> در حال بارگذاری مقاله...</div>;
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5 pb-10" dir="rtl">
      <header className="sticky top-[72px] z-30 -mx-4 border-b border-border bg-base/95 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => navigate("/admin/articles")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted transition hover:text-main" aria-label="بازگشت به مقالات">
              <ArrowRight size={18} />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-muted">مدیریت محتوا / مقالات</p>
              <h1 className="truncate font-PeydaBold text-base text-main sm:text-lg">{isEditing ? "ویرایش مقاله" : "نوشتن مقاله جدید"}</h1>
            </div>
            <span className="hidden rounded-full border border-border px-3 py-1 text-[10px] text-muted sm:inline-flex">{form.status === "published" ? "منتشر شده" : "پیش‌نویس"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[11px] text-muted md:inline-flex">
              {isSaving ? <><LoaderCircle size={13} className="animate-spin" /> در حال ذخیره</> : isDirty ? "تغییرات ذخیره‌نشده" : "همه تغییرات ذخیره شده"}
            </span>
            <button type="button" onClick={() => setShowPreview(true)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs text-main transition hover:border-primary/40">
              <Eye size={15} /> پیش‌نمایش
            </button>
            <button type="button" disabled={isSaving} onClick={() => handleSave("draft")} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-PeydaBold text-main transition hover:border-primary/40 disabled:opacity-50">
              <Save size={15} /> ذخیره پیش‌نویس
            </button>
            <button type="button" disabled={isSaving} onClick={() => handleSave("published")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-PeydaBold text-white shadow-lg shadow-primary/15 transition hover:bg-primary-hover disabled:opacity-50">
              {isSaving ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />}
              انتشار مقاله
            </button>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6 lg:p-8">
            <div className="mb-5 flex items-center gap-2 text-muted"><FileText size={16} /><span className="text-xs font-PeydaBold">محتوای اصلی</span></div>
            <input value={form.title} onChange={(event) => handleTitleChange(event.target.value)} placeholder="عنوان مقاله را اینجا بنویسید..." className="w-full border-0 bg-transparent p-0 text-2xl font-PeydaBold leading-[1.7] text-main outline-none placeholder:text-muted/45 sm:text-3xl lg:text-4xl" />
            <div className="my-5 h-px bg-border" />
            <ArticleEditor value={form.content} onChange={(content) => updateField("content", content)} disabled={isSaving} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
              <span>{plainText.split(/\s+/).filter(Boolean).length.toLocaleString("fa-IR")} کلمه</span>
              <span className="inline-flex items-center gap-1"><Clock3 size={13} /> حدود {readingMinutes.toLocaleString("fa-IR")} دقیقه مطالعه</span>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2"><ImagePlus size={16} className="text-primary" /><h2 className="text-sm font-PeydaBold text-main">تصویر شاخص</h2></div>
            <label className="group relative flex min-h-48 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-base transition hover:border-primary/50">
              {coverPreview ? (
                <>
                  <img src={coverPreview} alt="پیش‌نمایش تصویر شاخص مقاله" className="absolute inset-0 h-full w-full object-cover" />
                  <span className="absolute bottom-3 rounded-lg bg-black/70 px-3 py-2 text-xs text-white">تغییر تصویر</span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-2 py-10 text-muted"><ImagePlus size={25} className="text-primary" /><span className="text-sm">انتخاب تصویر شاخص</span><span className="text-[10px]">JPG، PNG یا WebP · حداکثر ۱۵ مگابایت</span></span>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverChange} className="hidden" disabled={isSaving} />
            </label>
            {coverPreview && <button type="button" onClick={handleRemoveCover} className="mt-3 inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300"><Trash2 size={14} /> حذف تصویر شاخص</button>}
            <p className="mt-2 text-[10px] leading-5 text-muted">تصویر هنگام ذخیره با پردازش فشرده‌سازی فعلی مکانو به WebP تبدیل می‌شود.</p>
          </section>
        </main>

        <aside className="space-y-4 xl:sticky xl:top-[145px]">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-2"><Settings2 size={16} className="text-primary" /><h2 className="text-sm font-PeydaBold text-main">تنظیمات انتشار</h2></div>
            <label className={labelClass}>دسته‌بندی</label>
            <select value={form.category} onChange={(event) => updateField("category", event.target.value)} className={inputClass + " mb-4"}>
              {ARTICLE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <label className={labelClass}>آدرس مقاله (Slug)</label>
            <div className="relative mb-2">
              <Link2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
              <input dir="ltr" value={form.slug} onChange={(event) => { setSlugTouched(true); updateField("slug", event.target.value); }} placeholder="article-url" className={inputClass + " pl-3 pr-9 text-left font-mono text-xs"} />
            </div>
            <p className="mb-4 text-[10px] leading-5 text-muted">آدرس به‌صورت خودکار از عنوان ساخته می‌شود؛ در صورت نیاز می‌توانی آن را تغییر بدهی.</p>
            <label className={labelClass}>خلاصه مقاله / توضیحات متا</label>
            <textarea rows={5} maxLength={300} value={form.excerpt} onChange={(event) => updateField("excerpt", event.target.value)} placeholder="خلاصه‌ای دقیق و ترغیب‌کننده برای نمایش در نتایج جست‌وجو..." className={inputClass + " resize-y leading-7"} />
            <div className="mt-1 flex justify-between text-[10px] text-muted"><span>پیشنهاد: حدود ۱۵۰ تا ۱۶۰ کاراکتر</span><span dir="ltr">{form.excerpt.length}/300</span></div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-xs font-PeydaBold text-main">چک‌لیست انتشار</h2>
            <ul className="space-y-2.5 text-[11px] text-muted">
              <li className={form.title.trim() ? "text-emerald-500" : ""}>{form.title.trim() ? "✓" : "○"} عنوان مقاله</li>
              <li className={plainText ? "text-emerald-500" : ""}>{plainText ? "✓" : "○"} محتوای مقاله</li>
              <li className={form.excerpt.trim() ? "text-emerald-500" : ""}>{form.excerpt.trim() ? "✓" : "○"} خلاصه و توضیحات متا</li>
              <li className={coverPreview ? "text-emerald-500" : ""}>{coverPreview ? "✓" : "○"} تصویر شاخص</li>
            </ul>
          </section>
        </aside>
      </div>

      {error && <div role="alert" className="fixed bottom-5 left-5 right-5 z-50 mx-auto max-w-xl rounded-xl border border-rose-500/30 bg-card px-4 py-3 text-xs text-rose-400 shadow-xl">{error}</div>}

      {showPreview && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-8" role="dialog" aria-modal="true" aria-label="پیش‌نمایش مقاله">
          <div className="mx-auto min-h-full max-w-4xl rounded-2xl bg-card p-5 text-main shadow-2xl sm:p-10" dir="rtl">
            <div className="mb-8 flex items-center justify-between border-b border-border pb-4">
              <span className="text-xs text-muted">پیش‌نمایش محتوا</span>
              <button type="button" onClick={() => setShowPreview(false)} className="rounded-lg border border-border px-3 py-2 text-xs">بستن پیش‌نمایش</button>
            </div>
            {coverPreview && <img src={coverPreview} alt="" className="mb-8 max-h-[420px] w-full rounded-xl object-cover" />}
            <p className="mb-3 text-xs text-primary">{form.category}</p>
            <h1 className="mb-5 text-3xl font-PeydaBold leading-relaxed">{form.title || "عنوان مقاله"}</h1>
            {form.excerpt && <p className="mb-8 border-r-2 border-primary pr-4 text-sm leading-8 text-muted">{form.excerpt}</p>}
            <div className="article-editor-content text-sm leading-9" dangerouslySetInnerHTML={{ __html: form.content || "<p>محتوای مقاله...</p>" }} />
          </div>
        </div>
      )}
    </div>
  );
}
