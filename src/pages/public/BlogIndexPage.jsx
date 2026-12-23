import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, BookOpen, Clock3 } from "lucide-react";
import toast from "react-hot-toast";
import { getPublishedArticles, getArticleReadingMinutes, formatArticleDate } from "@/features/blog/blogApi";

export default function BlogIndexPage() {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getPublishedArticles()
      .then((items) => active && setArticles(items))
      .catch((loadError) => {
        console.error("Failed to load public articles:", loadError);
        if (active) {
          setError(true);
          toast.error("دریافت مقالات با خطا مواجه شد.");
        }
      })
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.title = "مجله مکانو | راهنمای سفر و اقامت";
    return () => { document.title = "مکانو"; };
  }, []);

  return (
    <div className="mx-auto min-h-[65vh] max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-9 border-b border-border pb-7">
        <p className="mb-2 text-xs font-PeydaBold text-primary">مجله مکانو</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-PeydaBlack text-2xl text-main sm:text-3xl">مجلات و راهنمای سفر</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">ایده بگیر، مقصدت رو بهتر بشناس و برای یک اقامت خاطره‌انگیز آماده شو.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-xs text-muted"><BookOpen size={15}/>{articles.length.toLocaleString("fa-IR")} مقاله</span>
        </div>
      </header>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-2xl bg-card border border-border" />)}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted">بارگذاری مقالات ممکن نشد. لطفاً صفحه را دوباره بارگذاری کن.</div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <BookOpen size={30} className="mx-auto mb-3 text-muted"/>
          <h2 className="font-PeydaBold text-main">هنوز مقاله‌ای منتشر نشده</h2>
          <p className="mt-2 text-sm text-muted">به‌زودی مطالب تازه‌ای در مجله مکانو منتشر می‌کنیم.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link key={article.id} to={`/blog/${article.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
              <div className="aspect-[16/10] overflow-hidden bg-base">
                {article.cover_image ? <img src={article.cover_image} alt={article.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/> : <div className="flex h-full items-center justify-center text-muted"><BookOpen size={34}/></div>}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="mb-3 w-fit rounded-full bg-primary/10 px-3 py-1 text-[11px] text-primary">{article.category}</span>
                <h2 className="line-clamp-2 font-PeydaBold text-base leading-8 text-main transition group-hover:text-primary">{article.title}</h2>
                {article.excerpt && <p className="mt-2 line-clamp-3 text-xs leading-7 text-muted">{article.excerpt}</p>}
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4 mt-5 text-[11px] text-muted">
                  <span>{formatArticleDate(article.published_at)}</span>
                  <span className="inline-flex items-center gap-1"><Clock3 size={13}/>{getArticleReadingMinutes(article.content).toLocaleString("fa-IR")} دقیقه</span>
                  <span className="inline-flex items-center gap-1 text-primary">مطالعه <ArrowLeft size={13}/></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
