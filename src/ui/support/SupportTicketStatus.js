export const TICKET_STATUSES = {
  new: { label: "جدید", className: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  in_progress: { label: "در حال بررسی", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  waiting_for_customer: { label: "منتظر پاسخ مشتری", className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  waiting_for_support: { label: "منتظر پاسخ پشتیبانی", className: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  resolved: { label: "پاسخ داده‌شده", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  closed: { label: "بسته‌شده", className: "bg-base text-muted" },
};

export const TICKET_PRIORITIES = {
  low: { label: "کم" },
  normal: { label: "معمولی" },
  high: { label: "زیاد" },
  urgent: { label: "فوری" },
};

export function formatTicketDate(value, withTime = true) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: withTime ? "short" : "long",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}
