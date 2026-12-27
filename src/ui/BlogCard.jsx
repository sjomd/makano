import { HiChevronRight, HiOutlineClock } from "react-icons/hi";
import { Link } from "react-router";
import { getArticleReadingMinutes } from "@/features/blog/blogApi";

function BlogCard({ article }) {
  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-xl focus:outline-none"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-base">
        {article.cover_image ? (
          <img src={article.cover_image} alt={article.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"/>
        ) : <div className="h-full w-full"/>}
        <div className="absolute right-2 top-2 rounded-lg border border-border bg-card/85 px-2 py-1 text-[10px] text-main shadow-sm backdrop-blur-md sm:right-3 sm:top-3 sm:text-[11px]">{article.category}</div>
      </div>
      <div className="flex flex-1 flex-col p-3 text-right sm:p-4">
        <div className="mb-1.5 flex items-center gap-x-1 text-[11px] text-muted sm:text-xs">
          <HiOutlineClock className="shrink-0 text-xs sm:text-sm"/>
          <span>{getArticleReadingMinutes(article.content).toLocaleString("fa-IR")} دقیقه مطالعه</span>
        </div>
        <h3 className="mb-2 line-clamp-2 text-xs font-PeydaBlack leading-relaxed text-main transition-colors group-hover:text-primary sm:text-sm">{article.title}</h3>
        {article.excerpt && <p className="mb-3 line-clamp-2 text-[11px] leading-6 text-muted">{article.excerpt}</p>}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-2.5 text-[11px] font-PeydaBold text-primary sm:pt-3 sm:text-xs">
          <span>مطالعه مقاله</span><HiChevronRight className="rotate-180 text-xs transition-transform group-hover:-translate-x-1 sm:text-sm"/>
        </div>
      </div>
    </Link>
  );
}

export default BlogCard;
