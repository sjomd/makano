import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { Plus, FileText, Images, LoaderCircle } from "lucide-react";
import { getArticles, deleteArticle, setArticleStatus } from "./articlesApi";
import ArticlesToolbar from "./ArticlesToolbar";
import ArticleItem from "./ArticleItem";
import { AdminTableSkeleton } from "@/ui/Skeletons";
import { useConfirm } from "@/context/ConfirmContext";
import { importBatchArticleCoverImages } from "./articleImagesApi";

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(value))
  : "—";

export default function AdminArticlesPage() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isImportingImages, setIsImportingImages] = useState(false);
  const [importProgress, setImportProgress] = useState(null);

  const loadArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      setArticles(await getArticles());
    } catch (error) {
      console.error("Failed to load articles:", error);
      toast.error("دریافت مقالات با خطا مواجه شد.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getArticles()
      .then((data) => { if (active) setArticles(data); })
      .catch((error) => {
        console.error("Failed to load articles:", error);
        toast.error("دریافت مقالات با خطا مواجه شد.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((article) => {
      if (categoryFilter !== "all" && article.category !== categoryFilter) return false;
      if (statusFilter !== "all" && article.status !== statusFilter) return false;
      return !q || [article.title, article.slug, article.id].some((value) => String(value ?? "").toLowerCase().includes(q));
    });
  }, [articles, search, categoryFilter, statusFilter]);

  const handleImportArticleImages = async () => {
    setIsImportingImages(true);
    setImportProgress(null);
    try {
      const results = await importBatchArticleCoverImages(articles, setImportProgress);
      const succeeded = results.filter((item) => item.success).length;
      const failed = results.length - succeeded;
      if (succeeded) toast.success(`${succeeded} تصویر با موفقیت به Storage منتقل شد.`);
      if (failed) toast.error(`${failed} تصویر منتقل نشد؛ جزئیات در Console ثبت شد.`);
      if (!results.length) toast.success("تصویر خارجیِ نیازمند انتقالی برای این ۱۰ مقاله باقی نمانده است.");
      results.filter((item) => !item.success).forEach((item) => console.error(`Image import failed: ${item.slug}`, item.error));
      await loadArticles();
    } catch (error) {
      console.error("Batch article image import failed:", error);
      toast.error("انتقال تصاویر با خطا متوقف شد.");
    } finally {
      setIsImportingImages(false);
      setImportProgress(null);
    }
  };

  const handleTogglePublish = async (article) => {
    try {
      await setArticleStatus(article);
      toast.success(article.status === "published" ? "مقاله به پیش‌نویس تبدیل شد." : "مقاله منتشر شد.");
      await loadArticles();
    } catch (error) {
      console.error("Failed to update article status:", error);
      toast.error(error.code === "23505" ? "این آدرس قبلاً استفاده شده است." : "تغییر وضعیت مقاله انجام نشد.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await confirm({ title: "حذف مقاله", message: "از حذف این مقاله مطمئن هستید؟ این عملیات قابل بازگشت نیست.", confirmText: "بله، حذف شود" });
    if (!confirmed) return;
    try {
      await deleteArticle(id);
      setArticles((current) => current.filter((article) => article.id !== id));
      toast.success("مقاله حذف شد.");
    } catch (error) {
      console.error("Failed to delete article:", error);
      toast.error("حذف مقاله انجام نشد.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-[11px] text-muted">مدیریت محتوا</p>
          <h1 className="font-PeydaBold text-xl text-main">مقالات</h1>
          <p className="mt-1 text-xs text-muted">مقاله‌ها را در محیط ویرایشگر اختصاصی بنویس و مدیریت کن.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleImportArticleImages} disabled={isImportingImages} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-PeydaBold text-main transition hover:bg-muted/10 disabled:cursor-not-allowed disabled:opacity-60">
            {isImportingImages ? <LoaderCircle size={16} className="animate-spin" /> : <Images size={16} />}
            {isImportingImages ? `در حال انتقال ${importProgress?.current || 0} از ${importProgress?.total || 10}` : "انتقال گروهی تصاویر مقالات"}
          </button>
          <button type="button" onClick={() => navigate("/admin/articles/new")} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-PeydaBold text-white shadow-lg shadow-primary/20 transition hover:bg-primary-hover">
            <Plus size={16} /> نوشتن مقاله جدید
          </button>
        </div>
      </div>

      <ArticlesToolbar
        search={search}
        onSearchChange={setSearch}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onOpenCreate={() => navigate("/admin/articles/new")}
      />

      {isLoading ? (
        <AdminTableSkeleton rows={6} columns={5} />
      ) : !filteredArticles.length ? (
        <div className="rounded-[24px] border border-border bg-card p-10 text-center shadow-sm">
          <FileText size={28} className="mx-auto mb-3 text-muted/60" />
          <p className="text-sm font-PeydaBold text-main">مقاله‌ای با این فیلتر یافت نشد</p>
          <p className="mt-1 text-xs text-muted">می‌توانی یک مقاله جدید بنویسی یا فیلترها را تغییر بدهی.</p>
        </div>
      ) : (
        <div className="rounded-[24px] border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="hidden grid-cols-12 gap-3 border-b border-border/70 px-3 pb-3 text-[11px] text-muted md:grid">
            <span className="col-span-5">مقاله</span><span className="col-span-2">دسته‌بندی</span>
            <span className="col-span-2">بازدید / بروزرسانی</span><span className="col-span-1">وضعیت</span>
            <span className="col-span-2 pl-2 text-left">عملیات</span>
          </div>
          <div className="space-y-2.5 md:space-y-0">
            {filteredArticles.map((article) => (
              <ArticleItem
                key={article.id}
                article={{ ...article, updatedAt: formatDate(article.updated_at) }}
                onEdit={(item) => navigate(`/admin/articles/${item.id}/edit`)}
                onDelete={handleDelete}
                onTogglePublish={() => handleTogglePublish(article)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
