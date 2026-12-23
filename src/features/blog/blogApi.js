import { supabase } from "@/services/supabase";

const PUBLIC_ARTICLE_FIELDS =
  "id,title,slug,category,excerpt,content,cover_image,published_at,created_at,updated_at";

export async function getPublishedArticles(limit) {
  let query = supabase
    .from("articles")
    .select(PUBLIC_ARTICLE_FIELDS)
    .eq("status", "published")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  if (Number.isInteger(limit) && limit > 0) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getPublishedArticleBySlug(slug) {
  const { data, error } = await supabase
    .from("articles")
    .select(PUBLIC_ARTICLE_FIELDS)
    .eq("slug", slug)
    .eq("status", "published")
    .not("published_at", "is", null)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export function getArticleReadingMinutes(content = "") {
  const text = content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").trim();
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));
}

export function formatArticleDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" }).format(new Date(value));
}

// Only allow the formatting elements and safe URL attributes produced by the editor.
export function sanitizeArticleHtml(html = "") {
  if (typeof window === "undefined") return "";
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const allowedTags = new Set([
    "P", "BR", "H2", "H3", "STRONG", "B", "EM", "I", "U",
    "UL", "OL", "LI", "BLOCKQUOTE", "HR", "IMG", "A",
  ]);
  const allowedAttributes = {
    A: new Set(["href", "target", "rel"]),
    IMG: new Set(["src", "alt", "title", "width", "height"]),
  };

  const cleanNode = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (!allowedTags.has(child.tagName)) {
          child.replaceWith(...child.childNodes);
          return;
        }
        [...child.attributes].forEach((attribute) => {
          if (!allowedAttributes[child.tagName]?.has(attribute.name)) {
            child.removeAttribute(attribute.name);
          }
        });
        if (child.tagName === "A") {
          const href = child.getAttribute("href") || "";
          if (!/^(https?:|mailto:|\/|#)/i.test(href)) child.removeAttribute("href");
          child.setAttribute("rel", "noopener noreferrer");
        }
        if (child.tagName === "IMG") {
          const src = child.getAttribute("src") || "";
          if (!/^https:\/\//i.test(src)) child.remove();
        }
        if (child.isConnected) cleanNode(child);
      } else if (child.nodeType !== Node.TEXT_NODE) {
        child.remove();
      }
    });
  };

  cleanNode(parsed.body);
  return parsed.body.innerHTML;
}
