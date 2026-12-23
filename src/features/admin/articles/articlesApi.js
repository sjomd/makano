import { supabase } from "@/services/supabase";
import { getArticleContentImageUrls, removeArticleImage, uploadArticleImage } from "./articleImagesApi";

const ARTICLE_FIELDS = "id,title,slug,category,status,excerpt,content,cover_image,views,created_by,created_at,updated_at,published_at";

export async function getArticleById(id) {
  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_FIELDS)
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function getArticles() {
  const { data, error } = await supabase
    .from("articles")
    .select(ARTICLE_FIELDS)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createArticle(payload, userId) {
  const { coverFile, removeCover, ...articlePayload } = payload;
  let uploadedCover = null;

  try {
    if (coverFile) uploadedCover = await uploadArticleImage(coverFile, "cover");

    const { data, error } = await supabase
      .from("articles")
      .insert({
        ...articlePayload,
        cover_image: uploadedCover,
        created_by: userId,
        published_at: articlePayload.status === "published" ? new Date().toISOString() : null,
      })
      .select(ARTICLE_FIELDS)
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    if (uploadedCover) await removeArticleImage(uploadedCover);
    throw error;
  }
}

export async function updateArticle(id, payload) {
  const { coverFile, removeCover, ...articlePayload } = payload;
  const { data: previous, error: previousError } = await supabase
    .from("articles")
    .select("cover_image,content,published_at")
    .eq("id", id)
    .single();
  if (previousError) throw previousError;

  let uploadedCover = null;
  const nextCover = coverFile
    ? null
    : removeCover
      ? null
      : previous.cover_image;

  try {
    if (coverFile) uploadedCover = await uploadArticleImage(coverFile, "cover");

    const { data, error } = await supabase
      .from("articles")
      .update({
        ...articlePayload,
        cover_image: uploadedCover || nextCover,
        published_at: articlePayload.status === "published"
          ? (previous.published_at || new Date().toISOString())
          : null,
      })
      .eq("id", id)
      .select(ARTICLE_FIELDS)
      .single();
    if (error) throw error;

    if ((coverFile || removeCover) && previous.cover_image) {
      await removeArticleImage(previous.cover_image);
    }

    const nextImageUrls = new Set(getArticleContentImageUrls(articlePayload.content));
    const removedImageUrls = getArticleContentImageUrls(previous.content)
      .filter((url) => !nextImageUrls.has(url));
    await Promise.all(removedImageUrls.map(removeArticleImage));

    return data;
  } catch (error) {
    if (uploadedCover) await removeArticleImage(uploadedCover);
    throw error;
  }
}

export async function deleteArticle(id) {
  const { data: article, error: readError } = await supabase
    .from("articles")
    .select("cover_image,content")
    .eq("id", id)
    .single();
  if (readError) throw readError;

  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) throw error;

  const imageUrls = [
    article.cover_image,
    ...getArticleContentImageUrls(article.content),
  ].filter(Boolean);
  await Promise.all([...new Set(imageUrls)].map(removeArticleImage));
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
