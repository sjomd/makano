export const TRANSACTION_STATUS = {
  succeeded: { label: "موفق", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  pending: { label: "در انتظار", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  failed: { label: "ناموفق", className: "bg-rose-500/10 text-rose-500" },
  cancelled: { label: "لغوشده", className: "bg-slate-500/10 text-muted" },
};

export function formatTransactionDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
