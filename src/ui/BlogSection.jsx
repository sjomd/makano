import { useEffect, useState } from "react";
import { Link } from "react-router";
import { HiChevronRight } from "react-icons/hi";
import BlogCard from "./BlogCard";
import { getPublishedArticles } from "@/features/blog/blogApi";

function BlogSection() {
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    let active = true;
    getPublishedArticles(4)
      .then((items) => active && setArticles(items))
      .catch((error) => console.error("Failed to load home blog articles:", error));
    return () => { active = false; };
  }, []);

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
