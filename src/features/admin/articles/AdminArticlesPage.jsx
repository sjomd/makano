import { useMemo, useState } from "react";
import { INITIAL_ARTICLES } from "./articlesData";
import ArticlesToolbar from "./ArticlesToolbar";
import ArticleItem from "./ArticleItem";
import ArticleFormModal from "./ArticleFormModal";

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState(INITIAL_ARTICLES);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCat =
        categoryFilter === "all" || a.category === categoryFilter;
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      if (!matchCat || !matchStatus) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [articles, search, categoryFilter, statusFilter]);

  const handleSaveArticle = (payload) => {
    if (editingArticle) {
      setArticles((prev) =>
        prev.map((item) =>
          item.id === editingArticle.id
            ? { ...item, ...payload, updatedAt: "هم‌اکنون" }
            : item,
        ),
      );
    } else {
      const nextCode = `ART-${301 + articles.length}`;
      setArticles((prev) => [
        { ...payload, id: nextCode, views: 0, updatedAt: "هم‌اکنون" },
        ...prev,
      ]);
    }
    setEditingArticle(null);
  };

  const handleTogglePublish = (id) => {
    setArticles((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "published" ? "draft" : "published",
              updatedAt: "هم‌اکنون",
            }
          : item,
      ),
    );
  };

  const handleDelete = (id) => {
    setArticles((prev) => prev.filter((item) => item.id !== id));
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
        onOpenCreate={() => {
          setEditingArticle(null);
          setModalOpen(true);
        }}
      />

      {!filteredArticles.length ? (
        <div className="bg-card border border-border rounded-[24px] p-8 text-center shadow-xl">
          <p className="text-xs sm:text-sm font-PeydaBold text-main">
            مقاله‌ای با این فیلتر یافت نشد
          </p>
        </div>
      ) : (
        <div className="md:bg-card md:border md:border-border md:rounded-[28px] md:p-5 md:shadow-xl">
          <div className="hidden md:grid md:grid-cols-12 gap-3 px-3 pb-3 border-b border-border/70 text-[11px] text-muted font-PeydaMedium">
            <span className="col-span-5">مقاله</span>
            <span className="col-span-2">دسته‌بندی</span>
            <span className="col-span-2">بازدید / بروزرسانی</span>
            <span className="col-span-1">وضعیت</span>
            <span className="col-span-2 text-left pl-2">عملیات</span>
          </div>

          <div className="space-y-2.5 md:space-y-0">
            {filteredArticles.map((article) => (
              <ArticleItem
                key={article.id}
                article={article}
                onEdit={(item) => {
                  setEditingArticle(item);
                  setModalOpen(true);
                }}
                onDelete={handleDelete}
                onTogglePublish={handleTogglePublish}
              />
            ))}
          </div>
        </div>
      )}

      <ArticleFormModal
        isOpen={modalOpen}
        initialArticle={editingArticle}
        onClose={() => {
          setModalOpen(false);
          setEditingArticle(null);
        }}
        onSave={handleSaveArticle}
      />
    </div>
  );
}
