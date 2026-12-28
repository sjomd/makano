import { supabase } from "@/services/supabase";
import { processImage } from "@/utils/image/proccessImage";

const BUCKET = "articles-images";

export async function uploadArticleImage(file, kind = "inline") {
  const preset = kind === "cover" ? "articleCover" : "articleInline";
  const processedFile = await processImage(file, preset);
  const folder = kind === "cover" ? "covers" : "inline";
  const filePath = `${folder}/${crypto.randomUUID()}.webp`;

  const { error } = await supabase.storage.from(BUCKET).upload(filePath, processedFile, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

function getStoragePath(url) {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;

  try {
    return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
  } catch {
    return null;
  }
}

export async function removeArticleImage(url) {
  const path = getStoragePath(url);
  if (!path) return;

  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.error("Article image removal failed:", error);
}

export function getArticleContentImageUrls(content = "") {
  if (typeof DOMParser === "undefined") return [];
  const document = new DOMParser().parseFromString(content, "text/html");
  return [...new Set([...document.querySelectorAll("img[src]")].map((img) => img.getAttribute("src")).filter(Boolean))];
}


const BATCH_ARTICLE_SLUGS = [
  "ramsar-travel-guide",
  "masal-highlands-travel-guide",
  "chalous-road-trip-guide",
  "lahijan-travel-guide",
  "rasht-food-travel-guide",
  "kish-island-travel-guide",
  "tehran-city-break-guide",
  "yazd-historic-city-guide",
  "isfahan-two-day-itinerary",
  "shiraz-two-day-travel-guide",
];

export async function importBatchArticleCoverImages(articles, onProgress) {
  const targets = articles.filter(
    (article) =>
      BATCH_ARTICLE_SLUGS.includes(article.slug) &&
      article.cover_image &&
      !getStoragePath(article.cover_image),
  );

  const results = [];
  for (let index = 0; index < targets.length; index += 1) {
    const article = targets[index];
    onProgress?.({ current: index + 1, total: targets.length, title: article.title });

    let uploadedUrl = null;
    try {
      const { data, error } = await supabase.functions.invoke(
        "import-stay-gallery-images",
        { body: { action: "image", url: article.cover_image } },
      );
      if (error) throw error;
      if (!data?.data) throw new Error(data?.error || "دریافت تصویر از منبع ناموفق بود.");

      const binary = atob(data.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);

      const mimeType = data.contentType || "image/jpeg";
      const extension = mimeType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      const file = new File([bytes], `${article.slug}.${extension}`, { type: mimeType });
      uploadedUrl = await uploadArticleImage(file, "cover");

      const { error: updateError } = await supabase
        .from("articles")
        .update({ cover_image: uploadedUrl })
        .eq("id", article.id);
      if (updateError) throw updateError;

      results.push({ slug: article.slug, success: true });
    } catch (error) {
      if (uploadedUrl) await removeArticleImage(uploadedUrl);
      results.push({
        slug: article.slug,
        success: false,
        error: error?.message || "خطای نامشخص",
      });
    }
  }

  return results;
}
