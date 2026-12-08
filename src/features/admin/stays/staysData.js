export const SEARCH_BY_OPTIONS = [
  { value: "all", label: "همه موارد" },
  { value: "title", label: "نام اقامتگاه" },
  { value: "city", label: "شهر" },
  { value: "id", label: "شناسه" },
];

export function getStayStatus(isActive) {
  return isActive
    ? {
        label: "فعال",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
      }
    : {
        label: "غیرفعال",
        className: "bg-rose-500/15 text-rose-400 border-rose-500/30",
      };
}

export function normalizeSearch(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک");
}
