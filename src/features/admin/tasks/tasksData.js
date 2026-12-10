export const TASK_STATUS_MAP = {
  todo: { label: "در انتظار", cls: "bg-slate-500/10 text-slate-400 border-slate-500/20" },
  in_progress: { label: "در حال انجام", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
  done: { label: "انجام‌شده", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  cancelled: { label: "لغوشده", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
};

export const PRIORITY_MAP = {
  low: { label: "عادی", cls: "bg-slate-500/10 text-slate-400 border-slate-500/20" },
  medium: { label: "متوسط", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  high: { label: "بالا", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  urgent: { label: "فوری", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
};

export const ROLE_BADGE_MAP = {
  owner: { label: "مالک", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  admin: { label: "مدیر", cls: "bg-primary/10 text-primary border-primary/20" },
  developer: { label: "توسعه‌دهنده", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
  blogger: { label: "بلاگر", cls: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
};

export const TASK_STATUSES = ["todo", "in_progress", "done", "cancelled"];
export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

export function formatTaskDate(value) {
  if (!value) return "بدون سررسید";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "تاریخ نامعتبر";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
