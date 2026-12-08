import {
  HiOutlineViewGrid,
  HiOutlineClipboardList,
  HiOutlineCalendar,
  HiOutlineCheckCircle,
  HiOutlineHome,
  HiOutlineLocationMarker,
  HiOutlineDocumentText,
  HiOutlineChartPie,
  HiOutlineCreditCard,
  HiOutlineTicket,
  HiOutlineSupport,
  HiOutlineMail,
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
      { to: "/admin/coupons", label: "کدهای تخفیف", icon: HiOutlineTicket },
    ],
  },
  {
    title: "پشتیبانی و تعامل",
    items: [
      {
        to: "/admin/tickets",
        label: "تیکت‌ها",
        icon: HiOutlineSupport,
        badge: "۲",
      },
      {
        to: "/admin/contact-messages",
        label: "پیام‌های تماس با ما",
        icon: HiOutlineMail,
      },
      { to: "/admin/reviews", label: "نظرات", icon: HiOutlineChatAlt2 },
    ],
  },
  {
    title: "کاربران و سیستم",
    items: [
      { to: "/admin/users", label: "کاربران", icon: HiOutlineUsers },
      { to: "/admin/admins", label: "مدیران", icon: HiOutlineShieldCheck },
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
  "/admin/cities": "مدیریت شهرها",
  "/admin/articles": "مدیریت مقالات",
  "/admin/finance": "مدیریت مالی",
  "/admin/transactions": "تراکنش‌ها",
  "/admin/coupons": "کدهای تخفیف",
  "/admin/tickets": "تیکت‌های پشتیبانی",
  "/admin/contact-messages": "پیام‌های تماس با ما",
  "/admin/reviews": "مدیریت نظرات",
  "/admin/users": "مدیریت کاربران",
  "/admin/admins": "مدیریت مدیران",
  "/admin/settings": "تنظیمات کلی",
};
