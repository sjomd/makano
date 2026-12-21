import { supabase } from "@/services/supabase";

const ARTICLE_FIELDS = "id,title,slug,category,status,excerpt,content,views,created_by,created_at,updated_at,published_at";

export async function getArticles() {
  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_FIELDS)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createArticle(payload, userId) {
  const { data, error } = await supabase
    .from("articles")
    .insert({ ...payload, created_by: userId, published_at: payload.status === "published" ? new Date().toISOString() : null })
    .select(ARTICLE_FIELDS)
    .single();
  if (error) throw error;
  return data;
}

export async function updateArticle(id, payload) {
  const { data, error } = await supabase
    .from("articles")
    .update(payload)
    .eq("id", id)
    .select(ARTICLE_FIELDS)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteArticle(id) {
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) throw error;
}

export async function setArticleStatus(article) {
  const status = article.status === "published" ? "draft" : "published";
  const { data, error } = await supabase
    .from("articles")
    .update({
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
    })
    .eq("id", article.id)
    .select(ARTICLE_FIELDS)
    .single();
  if (error) throw error;
  return data;
}
