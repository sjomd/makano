export const ARTICLE_CATEGORIES = [
  "راهنمای سفر",
  "معرفی اقامتگاه",
  "نکات رزرو",
];

export const ARTICLE_STATUS_MAP = {
  published: {
    label: "منتشر شده",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  draft: {
    label: "پیش‌نویس",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
};

export const INITIAL_ARTICLES = [
  {
    id: "ART-301",
    title: "راهنمای اجاره ویلای استخردار در رامسر؛ نکاتی که باید بدانید",
    slug: "ramsar-pool-villa-guide",
    category: "راهنمای سفر",
    status: "published",
    views: 1420,
    updatedAt: "۱۴ آذر",
    excerpt:
      "بررسی بهترین محله‌های رامسر، دمای استخر آب گرم در فصول مختلف و نکات رزرو مستقیم.",
    content:
      "در این راهنما تمامی نکات کلیدی برای انتخاب یک ویلای استخردار تمیز و استاندارد در رامسر را مرور می‌کنیم...",
  },
  {
    id: "ART-302",
    title: "سفر به ییلاقات ماسال در پاییز؛ بهترین زمان و اقامتگاه‌ها",
    slug: "masal-autumn-trip-guide",
    category: "راهنمای سفر",
    status: "published",
    views: 985,
    updatedAt: "۱۱ آذر",
    excerpt:
      "چگونه در اوج زیبایی اقیانوس ابر ماسال، اقامتی راحت و بی‌دغدغه برنامه‌ریزی کنید.",
    content:
      "ماسال به دلیل آب‌وهوای کوهستانی و جنگلی در پاییز حال‌وهوای متفاوتی دارد...",
  },
  {
    id: "ART-303",
    title: "چرا رزرو مستقیم اقامتگاه باعث صرفه‌جویی و شفافیت بیشتر می‌شود؟",
    slug: "why-direct-booking-matters",
    category: "نکات رزرو",
    status: "draft",
    views: 0,
    updatedAt: "۰۹ آذر",
    excerpt:
      "مقایسه رزرو مستقیم با واسطه‌ها از نظر قیمت نهایی، هماهنگی تحویل کلید و پشتیبانی.",
    content:
      "در رزرو مستقیم، مسیر ارتباطی شفاف‌تر است و جزئیات هر اقامتگاه با دقت بیشتری بررسی می‌شود...",
  },
];
