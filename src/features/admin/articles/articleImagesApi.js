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
