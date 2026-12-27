export const TRIP_TABS = [
  { id: "active", label: "سفرهای فعلی" },
  { id: "past", label: "سفرهای گذشته" },
];

export const STATUS_META = {
  pending_approval: {
    label: "در انتظار تأیید میزبان",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    dotClass: "bg-sky-400 animate-pulse",
    actionText: "در انتظار تأیید",
    showTimer: false,
    canCancel: true,
  },
  pending_payment: {
    label: "در انتظار پرداخت",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-400 animate-pulse",
    actionText: "پرداخت آنلاین",
    showTimer: true,
    canPay: true,
    canCancel: true,
  },
  paid: {
    label: "پرداخت‌شده · در انتظار ورود",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-400",
    actionText: "اطلاعات و موقعیت اقامتگاه",
    showTimer: false,
    canViewStay: true,
  },
  checked_in: {
    label: "اقامت در حال انجام",
    badgeClass: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    dotClass: "bg-violet-400",
    actionText: "اطلاعات و موقعیت اقامتگاه",
    showTimer: false,
    canViewStay: true,
  },
  completed: {
    label: "اقامت تمام‌شده",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    dotClass: "bg-purple-400",
    actionText: "اطلاعات و موقعیت اقامتگاه",
    showTimer: false,
    canViewStay: true,
  },
  cancelled_by_guest: {
    label: "لغو‌شده توسط شما",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
    showTimer: false,
  },
  cancelled_by_host: {
    label: "لغو‌شده توسط میزبان",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
    showTimer: false,
  },
  expired: {
    label: "مهلت پرداخت به پایان رسیده",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
    showTimer: false,
  },
  cancelled: {
    label: "لغوشده",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
    showTimer: false,
  },
};

// Kept as an empty compatibility export; the dashboard now loads bookings from Supabase.
export const MOCK_TRIPS = [];
