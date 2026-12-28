import {
  HiOutlineViewGrid,
  HiOutlineClipboardList,
  HiOutlineCalendar,
  HiOutlineCheckCircle,
  HiOutlineHome,
  HiOutlinePhotograph,
  HiOutlineLocationMarker,
  HiOutlineDocumentText,
  HiOutlineChartPie,
  HiOutlineCreditCard,
  HiOutlineSupport,
  HiOutlineChatAlt2,
  HiOutlineUsers,
  HiOutlineShieldCheck,
  HiOutlineCog,
} from "react-icons/hi";

export const ADMIN_NAV_GROUPS = [
  {
    title: "عملیات و رزرو",
    items: [
      { to: "/admin", label: "پیشخوان", icon: HiOutlineViewGrid, end: true },
      {
        to: "/admin/booking-requests",
        label: "درخواست‌های رزرو",
        icon: HiOutlineClipboardList,
        badge: "۴",
      },
      { to: "/admin/bookings", label: "رزروها", icon: HiOutlineCalendar },
      {
        to: "/admin/tasks",
        label: "تسک‌ها",
        icon: HiOutlineCheckCircle,
        badge: "۳",
      },
    ],
  },
  {
    title: "اقامتگاه و محتوا",
    items: [
      { to: "/admin/stays", label: "اقامتگاه‌ها", icon: HiOutlineHome },
      { to: "/admin/stay-images", label: "تصاویر اقامتگاه‌ها", icon: HiOutlinePhotograph },
      { to: "/admin/city-images", label: "تصاویر شهرها", icon: HiOutlinePhotograph },
      { to: "/admin/category-images", label: "تصاویر دسته‌بندی‌ها", icon: HiOutlinePhotograph },
      { to: "/admin/cities", label: "شهرها", icon: HiOutlineLocationMarker },
      { to: "/admin/articles", label: "مقالات", icon: HiOutlineDocumentText },
    ],
  },
  {
    title: "مالی و فروش",
    items: [
      { to: "/admin/finance", label: "مدیریت مالی", icon: HiOutlineChartPie },
      {
        to: "/admin/transactions",
        label: "تراکنش‌ها",
        icon: HiOutlineCreditCard,
      },
    ],
  },
  {
    title: "پشتیبانی و تعامل",
    items: [
      { to: "/admin/tickets", label: "صندوق پشتیبانی", icon: HiOutlineSupport },
      { to: "/admin/reviews", label: "نظرات", icon: HiOutlineChatAlt2 },
    ],
  },
  {
    title: "کاربران و سیستم",
    items: [
      { to: "/admin/users", label: "کاربران", icon: HiOutlineUsers },
      { to: "/admin/admins", label: "مدیران", icon: HiOutlineShieldCheck },
      { to: "/admin/activity-logs", label: "گزارش فعالیت‌ها", icon: HiOutlineClipboardList },
      { to: "/admin/settings", label: "تنظیمات کلی", icon: HiOutlineCog },
    ],
  },
];

export const ADMIN_PAGE_TITLES = {
  "/admin": "پیشخوان مدیریت",
  "/admin/booking-requests": "درخواست‌های رزرو",
  "/admin/bookings": "مدیریت رزروها",
  "/admin/tasks": "مدیریت تسک‌ها",
  "/admin/stays": "مدیریت اقامتگاه‌ها",
  "/admin/stay-images": "مدیریت تصاویر اقامتگاه‌ها",
  "/admin/city-images": "مدیریت تصاویر شهرها",
  "/admin/category-images": "مدیریت تصاویر دسته‌بندی‌ها",
  "/admin/cities": "مدیریت شهرها",
  "/admin/articles": "مدیریت مقالات",
  "/admin/finance": "مدیریت مالی",
  "/admin/transactions": "تراکنش‌ها",
  "/admin/tickets": "صندوق پشتیبانی",
  "/admin/reviews": "مدیریت نظرات",
  "/admin/users": "مدیریت کاربران",
  "/admin/admins": "مدیریت مدیران",
  "/admin/activity-logs": "گزارش فعالیت مدیران",
  "/admin/settings": "تنظیمات کلی",
};
