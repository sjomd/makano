import {
  HiOutlineCurrencyDollar,
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineSupport,
} from "react-icons/hi";

export const OVERVIEW_KPIS = [
  {
    title: "درآمد قطعی این ماه",
    value: "۲۴۸,۵۰۰,۰۰۰",
    unit: "تومان",
    trend: "+۱۴.۲٪",
    isUp: true,
    icon: HiOutlineCurrencyDollar,
    to: "/admin/finance",
  },
  {
    title: "نرخ اشغال اقامتگاه‌ها",
    value: "۷۸٪",
    unit: "۲۲ از ۲۸ ویلا",
    trend: "+۶.۵٪",
    isUp: true,
    icon: HiOutlineChartBar,
    to: "/admin/stays",
  },
  {
    title: "درخواست‌های در انتظار",
    value: "۴",
    unit: "نیاز به تایید",
    trend: "فوری",
    isUp: false,
    icon: HiOutlineClipboardList,
    to: "/admin/booking-requests",
  },
  {
    title: "تیکت‌ها و پیام‌های باز",
    value: "۶",
    unit: "پاسخ‌داده نشده",
    trend: "-۱۲٪",
    isUp: true,
    icon: HiOutlineSupport,
    to: "/admin/tickets",
  },
];

export const CHART_DATA = {
  revenue: [
    { label: "شنبه", value: 32, display: "۳۲ م" },
    { label: "یکشنبه", value: 45, display: "۴۵ م" },
    { label: "دوشنبه", value: 28, display: "۲۸ م" },
    { label: "سه‌شنبه", value: 58, display: "۵۸ م" },
    { label: "چهارشنبه", value: 74, display: "۷۴ م" },
    { label: "پنجشنبه", value: 95, display: "۹۵ م" },
    { label: "جمعه", value: 86, display: "۸۶ م" },
  ],
  bookings: [
    { label: "شنبه", value: 40, display: "۶ رزرو" },
    { label: "یکشنبه", value: 55, display: "۸ رزرو" },
    { label: "دوشنبه", value: 35, display: "۵ رزرو" },
    { label: "سه‌شنبه", value: 65, display: "۱۰ رزرو" },
    { label: "چهارشنبه", value: 80, display: "۱۲ رزرو" },
    { label: "پنجشنبه", value: 100, display: "۱۶ رزرو" },
    { label: "جمعه", value: 88, display: "۱۴ رزرو" },
  ],
};

export const TODAY_OPERATIONS = {
  checkin: [
    {
      id: 1,
      guest: "علی محمدی",
      stay: "ویلا استخردار رامسر",
      time: "۱۴:۰۰",
      phone: "۰۹۱۲۳۴۵۶۷۸۹",
    },
    {
      id: 2,
      guest: "سارا کریمی",
      stay: "کلبه چوبی ماسال",
      time: "۱۵:۳۰",
      phone: "۰۹۳۵۱۲۳۴۵۶۷",
    },
    {
      id: 3,
      guest: "رضا نادری",
      stay: "ویلا مدرن کردان",
      time: "۱۶:۰۰",
      phone: "۰۹۱۹۸۷۶۵۴۳۲",
    },
  ],
  checkout: [
    {
      id: 4,
      guest: "مریم احمدی",
      stay: "ویلا ساحلی متل قو",
      time: "۱۱:۳۰",
      phone: "۰۹۱۲۹۸۷۶۵۴۳",
    },
    {
      id: 5,
      guest: "پویا حسینی",
      stay: "سوئیت جنگلی فومن",
      time: "۱۲:۰۰",
      phone: "۰۹۱۰۲۳۴۵۶۷۸",
    },
  ],
};

export const RECENT_REQUESTS = [
  {
    id: "MK-1048",
    guest: "امیرحسین راد",
    stay: "ویلا دوبلکس رامسر",
    dates: "۱۴ تا ۱۶ آذر",
    price: "۱۲,۴۰۰,۰۰۰",
  },
  {
    id: "MK-1047",
    guest: "نگار شریفی",
    stay: "کلبه سوئیسی کردان",
    dates: "۱۸ تا ۲۰ آذر",
    price: "۹,۸۰۰,۰۰۰",
  },
  {
    id: "MK-1046",
    guest: "کیانوش بهرامی",
    stay: "ویلا استخردار متل قو",
    dates: "۲۱ تا ۲۳ آذر",
    price: "۱۸,۵۰۰,۰۰۰",
  },
  {
    id: "MK-1045",
    guest: "الهام موسوی",
    stay: "اقامتگاه بوم‌گردی ماسال",
    dates: "۲۵ تا ۲۶ آذر",
    price: "۴,۲۰۰,۰۰۰",
  },
];

export const INITIAL_TASKS = [
  {
    id: 1,
    title: "هماهنگی نظافت ویلای ساحلی متل قو",
    tag: "فوری",
    done: false,
  },
  {
    id: 2,
    title: "بررسی دمای استخر ویلا مدرن کردان",
    tag: "امروز",
    done: false,
  },
  { id: 3, title: "واریز وجه کنسلی رزرو #MK-1039", tag: "مالی", done: true },
  {
    id: 4,
    title: "تایید ۳ نظر جدید ثبت‌شده کاربران",
    tag: "محتوا",
    done: false,
  },
];
