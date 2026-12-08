export const SEARCH_BY_OPTIONS = [
  { value: "all", label: "همه موارد" },
  { value: "title", label: "نام اقامتگاه" },
  { value: "city", label: "شهر" },
  { value: "id", label: "کد اقامتگاه" },
];

export const STAY_CATEGORIES = [
  "ویلا استخردار",
  "ساحلی",
  "کلبه جنگلی",
  "سوئیت مدرن",
];

export const STAY_CITIES = ["رامسر", "کردان", "متل قو", "ماسال", "فومن"];

export const STAY_STATUS_MAP = {
  active: {
    label: "فعال",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  maintenance: {
    label: "تعمیر",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  inactive: {
    label: "غیرفعال",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
};

export const INITIAL_STAYS = [
  {
    id: "ST-201",
    title: "ویلا دوبلکس استخردار رامسر",
    city: "رامسر",
    category: "ویلا استخردار",
    price: 4800000,
    capacity: 6,
    rooms: 2,
    status: "active",
  },
  {
    id: "ST-202",
    title: "ویلا ساحلی لوکس متل قو",
    city: "متل قو",
    category: "ساحلی",
    price: 5500000,
    capacity: 8,
    rooms: 3,
    status: "active",
  },
  {
    id: "ST-203",
    title: "کلبه سوئیسی جنگلی ماسال",
    city: "ماسال",
    category: "کلبه جنگلی",
    price: 3200000,
    capacity: 4,
    rooms: 1,
    status: "maintenance",
  },
  {
    id: "ST-204",
    title: "ویلا مدرن حیاط‌دار کردان",
    city: "کردان",
    category: "ویلا استخردار",
    price: 4400000,
    capacity: 6,
    rooms: 2,
    status: "active",
  },
];
