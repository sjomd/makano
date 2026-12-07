export const ROLE_BADGE_MAP = {
  owner: {
    label: "Owner",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  admin: {
    label: "ادمین",
    cls: "bg-primary/15 text-primary border-primary/30",
  },
  support: {
    label: "پشتیبانی",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  blogger: {
    label: "بلاگر",
    cls: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
};

export const PRIORITY_MAP = {
  high: {
    label: "فوری",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  medium: {
    label: "متوسط",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  low: { label: "عادی", cls: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
};

export const TEAM_MEMBERS = [
  { id: "u1", name: "امید رضایی", role: "owner" },
  { id: "u2", name: "سارا کریمی", role: "admin" },
  { id: "u3", name: "علی محمدی", role: "support" },
  { id: "u4", name: "نگار شریفی", role: "blogger" },
];

// نقش کاربر لاگین‌شده را می‌توانی برای تست به 'admin'، 'support' یا 'blogger' تغییر دهی
export const CURRENT_USER = TEAM_MEMBERS[0];

export const INITIAL_TASKS = [
  {
    id: "TSK-101",
    title: "تایید بودجه کمپین پاییزی ویلاهای شمال",
    assigneeId: "u1",
    creatorId: "u4",
    priority: "high",
    due: "امروز ۱۶:۰۰",
    done: false,
  },
  {
    id: "TSK-102",
    title: "بررسی مغایرت قیمت آخر هفته ویلا رامسر در سایت",
    assigneeId: "u2",
    creatorId: "u3",
    priority: "high",
    due: "امروز ۱۴:۳۰",
    done: false,
  },
  {
    id: "TSK-103",
    title: "انتشار مقاله راهنمای سفر به ماسال با اسکیما سئو",
    assigneeId: "u4",
    creatorId: "u2",
    priority: "medium",
    due: "فردا ۱۲:۰۰",
    done: true,
  },
  {
    id: "TSK-104",
    title: "پیگیری تماس مسافر رزرو BK-5040 برای تحویل کلید",
    assigneeId: "u3",
    creatorId: "u1",
    priority: "low",
    due: "امروز ۱۸:۰۰",
    done: false,
  },
];
