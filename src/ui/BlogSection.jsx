import { useEffect, useState } from "react";
import { Link } from "react-router";
import { HiChevronRight } from "react-icons/hi";
import BlogCard from "./BlogCard";
import { Skeleton } from "./Skeletons";
import { getPublishedArticles } from "@/features/blog/blogApi";

function BlogSection() {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublishedArticles(4)
      .then((items) => { if (active) setArticles(items); })
      .catch((error) => console.error("Failed to load home blog articles:", error))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, []);

  if (isLoading) {
    return (
      <section className="w-full py-10" dir="rtl">
        <div className="mx-auto max-w-382.5 px-4 sm:px-6 lg:px-8">
          <div className="mb-6 space-y-2 text-right sm:mb-8">
            <Skeleton className="h-7 w-60" />
            <Skeleton className="h-3.5 w-80 max-w-full" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="flex flex-1 flex-col space-y-3 p-3 sm:p-4">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <div className="mt-auto border-t border-border pt-3"><Skeleton className="h-3 w-24" /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!articles.length) return null;

  return (
    <section className="w-full py-10" dir="rtl">
      <div className="mx-auto max-w-382.5 px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between text-right sm:mb-8">
          <div>
            <h2 className="mb-1.5 font-PeydaBlack text-xl text-main sm:text-2xl">مجلات و راهنمای سفر مکانو</h2>
            <p className="text-xs text-muted sm:text-sm">خواندنی‌ترین مطالب برای برنامه‌ریزی یک سفر بی‌نقص و خاطره‌انگیز</p>
          </div>
          <Link to="/blog" className="hidden items-center gap-x-1 text-xs font-PeydaBold text-primary transition-colors hover:text-primary-hover sm:flex sm:text-sm">
            <span>مشاهده همه مقالات</span><HiChevronRight className="rotate-180 text-sm"/>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 text-right sm:gap-5 lg:grid-cols-4">
          {articles.map((article) => <BlogCard key={article.id} article={article}/>)}
        </div>
        <Link to="/blog" className="mt-5 flex items-center justify-center gap-1 text-xs font-PeydaBold text-primary sm:hidden">مشاهده همه مقالات <HiChevronRight className="rotate-180"/></Link>
      </div>
    </section>
  );
}

export default BlogSection;
