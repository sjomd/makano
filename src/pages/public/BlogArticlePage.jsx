import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowRight, Clock3 } from "lucide-react";
import { getPublishedArticleBySlug, getArticleReadingMinutes, formatArticleDate, sanitizeArticleHtml } from "@/features/blog/blogApi";

export default function BlogArticlePage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadedSlug, setLoadedSlug] = useState(null);

  useEffect(() => {
    let active = true;
    getPublishedArticleBySlug(slug)
      .then((item) => {
        if (!active) return;
        setArticle(item || null);
        setNotFound(!item);
        setLoadedSlug(slug);
      })
      .catch((error) => {
        console.error("Failed to load article:", error);
        if (active) { setNotFound(true); setArticle(null); setLoadedSlug(slug); }
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!article) return;
    document.title = `${article.title} | مجله مکانو`;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.name = "description";
      document.head.appendChild(description);
    }
    const previousDescription = description.content;
    description.content = article.excerpt || article.title;
    return () => {
      document.title = "مکانو";
      description.content = previousDescription;
    };
  }, [article]);

  if (isLoading || loadedSlug !== slug) return <div className="min-h-[60vh] animate-pulse bg-base" />;
  if (notFound || !article) {
    return <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center" dir="rtl">
      <h1 className="font-PeydaBold text-xl text-main">مقاله پیدا نشد</h1>
      <p className="mt-2 text-sm text-muted">این مقاله وجود ندارد یا دیگر منتشر نشده است.</p>
      <Link to="/blog" className="mt-5 rounded-xl bg-primary px-5 py-3 text-xs font-PeydaBold text-white">بازگشت به مجله مکانو</Link>
    </div>;
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12" dir="rtl">
      <Link to="/blog" className="mb-7 inline-flex items-center gap-2 text-xs text-muted transition hover:text-primary"><ArrowRight size={15}/> بازگشت به مجله</Link>
      <header className="mb-8">
        <span className="mb-4 inline-flex rounded-full bg-primary/10 px-3 py-1.5 text-xs text-primary">{article.category}</span>
        <h1 className="mt-3 font-PeydaBlack text-2xl leading-[1.8] text-main sm:text-4xl">{article.title}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <time dateTime={article.published_at}>{formatArticleDate(article.published_at)}</time>
          <span className="inline-flex items-center gap-1"><Clock3 size={14}/>{getArticleReadingMinutes(article.content).toLocaleString("fa-IR")} دقیقه مطالعه</span>
        </div>
        {article.excerpt && <p className="mt-6 border-r-2 border-primary pr-4 text-sm leading-8 text-muted sm:text-base">{article.excerpt}</p>}
      </header>
      {article.cover_image && <img src={article.cover_image} alt={article.title} fetchPriority="high" className="mb-9 max-h-[520px] w-full rounded-2xl object-cover"/>}
      <div className="article-editor-content text-sm leading-9 text-main sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(article.content) }}/>
    </article>
  );
}
