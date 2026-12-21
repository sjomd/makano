import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import useAuth from "@/hooks/auth/useAuth";
import { getArticles, createArticle, updateArticle, deleteArticle, setArticleStatus } from "./articlesApi";
import ArticlesToolbar from "./ArticlesToolbar";
import ArticleItem from "./ArticleItem";
import ArticleFormModal from "./ArticleFormModal";

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(value))
  : "—";

export default function AdminArticlesPage() {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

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

  useEffect(() => { loadArticles(); }, [loadArticles]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((article) => {
      if (categoryFilter !== "all" && article.category !== categoryFilter) return false;
      if (statusFilter !== "all" && article.status !== statusFilter) return false;
      return !q || [article.title, article.slug, article.id].some((value) => String(value ?? "").toLowerCase().includes(q));
    });
  }, [articles, search, categoryFilter, statusFilter]);

  const handleSaveArticle = async (payload) => {
    setIsSaving(true);
    try {
      if (editingArticle) {
        await updateArticle(editingArticle.id, payload);
        toast.success("تغییرات مقاله ذخیره شد.");
      } else {
        await createArticle(payload, user?.id);
        toast.success("مقاله جدید ایجاد شد.");
      }
      setModalOpen(false);
      setEditingArticle(null);
      await loadArticles();
    } catch (error) {
      console.error("Failed to save article:", error);
      toast.error(error.code === "23505" ? "این آدرس (Slug) قبلاً استفاده شده است." : "ذخیره مقاله انجام نشد.");
    } finally {
      setIsSaving(false);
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
    if (!window.confirm("از حذف این مقاله مطمئن هستید؟ این عملیات قابل بازگشت نیست.")) return;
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
    <div className="space-y-4">
      <ArticlesToolbar
        search={search}
        onSearchChange={setSearch}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onOpenCreate={() => { setEditingArticle(null); setModalOpen(true); }}
      />

      {isLoading ? (
        <div className="bg-card border border-border rounded-[24px] p-10 text-center text-xs text-muted">در حال دریافت مقالات...</div>
      ) : !filteredArticles.length ? (
        <div className="bg-card border border-border rounded-[24px] p-8 text-center shadow-xl">
          <p className="text-xs sm:text-sm font-PeydaBold text-main">مقاله‌ای با این فیلتر یافت نشد</p>
        </div>
      ) : (
        <div className="md:bg-card md:border md:border-border md:rounded-[28px] md:p-5 md:shadow-xl">
          <div className="hidden md:grid md:grid-cols-12 gap-3 px-3 pb-3 border-b border-border/70 text-[11px] text-muted font-PeydaMedium">
            <span className="col-span-5">مقاله</span><span className="col-span-2">دسته‌بندی</span>
            <span className="col-span-2">بازدید / بروزرسانی</span><span className="col-span-1">وضعیت</span>
            <span className="col-span-2 text-left pl-2">عملیات</span>
          </div>
          <div className="space-y-2.5 md:space-y-0">
            {filteredArticles.map((article) => (
              <ArticleItem key={article.id} article={{ ...article, updatedAt: formatDate(article.updated_at) }}
                onEdit={(item) => { setEditingArticle(item); setModalOpen(true); }}
                onDelete={handleDelete} onTogglePublish={() => handleTogglePublish(article)} />
            ))}
          </div>
        </div>
      )}

      <ArticleFormModal isOpen={modalOpen} initialArticle={editingArticle}
        isSaving={isSaving}
        onClose={() => { if (!isSaving) { setModalOpen(false); setEditingArticle(null); } }}
        onSave={handleSaveArticle} />
    </div>
  );
}
