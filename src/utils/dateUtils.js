// import { DateObject } from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
import holidays from "../assets/holidays.json";
import DateObject from "react-date-object";
// تبدیل اعداد فارسی به انگلیسی
export const toEnDigits = (str = "") =>
  String(str).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

// تبدیل اعداد انگلیسی به فارسی
export const toFaDigits = (num = "") =>
  String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

// تبدیل تاریخ جلالی به روز برای محاسبات اختلاف
export const jalaliToDays = (dateStr) => {
  if (!dateStr) return 0;
  const cleanStr = toEnDigits(dateStr);
  const [y, m, d] = cleanStr.split("/").map(Number);
  if (!y || !m || !d) return 0;

  const monthDays = m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30;
  const leapDays = Math.floor((y * 8 + 29) / 33);
  return y * 365 + leapDays + monthDays + d;
};
// تبدیل تاریخ میلادی (مثل "2026-11-17") به رشته شمسی ("1405/08/26")
export const gregorianToJalali = (dateStr) => {
  if (!dateStr) return "";
  const clean = toEnDigits(String(dateStr)).trim();

  // اگر تاریخ از قبل شمسی بود (سال با 13 یا 14 شروع می‌شد) دست نزن
  if (/^(13|14)\d{2}/.test(clean)) return clean.replace(/-/g, "/");

  const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const dateObj = match
    ? new Date(
        Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
      )
    : new Date(clean);

  if (Number.isNaN(dateObj.getTime())) return clean;

  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dateObj);

  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const d = parts.find((p) => p.type === "day")?.value;

  return `${y}/${m}/${d}`;
};
export const calcNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  const jIn = gregorianToJalali(checkIn);
  const jOut = gregorianToJalali(checkOut);
  const diff = jalaliToDays(jOut) - jalaliToDays(jIn);
  return diff > 0 ? diff : 0;
};
export const formatJalaliRange = (checkIn, checkOut) => {
  if (!checkIn || checkOut) return "";
  const [y1, m1, d1] = toEnDigits(checkIn).split("/").map(Number);
  if (!m1 || !d1) return "";

  const month1Name = PERSIAN_MONTHS[m1 - 1];

  if (!checkOut) {
    return `ورود: ${toFaDigits(d1)} ${month1Name}`;
  }

  const [y2, m2, d2] = toEnDigits(checkOut).split("/").map(Number);
  if (!m2 || !d2) return ` ورود: ${toFaDigits(d1)} ${month1Name}`;

  const month2Name = PERSIAN_MONTHS[m2 - 1];

  if (y1 === y2 && m1 === m2) {
    return `${toFaDigits(d1)} تا ${toFaDigits(d2)} ${month1Name}`;
  }

  return `${toFaDigits(d1)} ${month1Name} تا ${toFaDigits(d2)} ${month2Name}`;
};
// دریافت تمام شب‌های بین ورود و خروج با تقویم شمسی
export const getDatesInRange = (startDate, endDate) => {
  if (!startDate || !endDate) return [];

  const currentDate = new DateObject({
    date: toEnDigits(startDate),
    calendar: persian,
    locale: persian_fa,
  });

  const end = new DateObject({
    date: toEnDigits(endDate),
    calendar: persian,
    locale: persian_fa,
  });

  const dates = [];

  while (currentDate.toUnix() < end.toUnix()) {
    dates.push({
      date: toEnDigits(currentDate.format("YYYY/MM/DD")),
      dayIndex: currentDate.weekDay.index,
    });

    currentDate.add(1, "day");
  }

  return dates;
};

// تفکیک شب‌های عادی، آخر هفته و تعطیلات رسمی
export const calculateNightsBreakdown = (
  checkIn,
  checkOut,
  holidaysList = holidays,
) => {
  const dates = getDatesInRange(checkIn, checkOut);

  return dates.reduce(
    (acc, item) => {
      const { date, dayIndex } = item;

      const year = date.split("/")[0];
      const yearHolidays = holidaysList[year] || [];

      const foundHoliday = yearHolidays.some(
        (holiday) => toEnDigits(holiday.date) === date,
      );

      // در تقویم فارسی:
      // پنجشنبه = 5
      // جمعه = 6
      const isWeekend = dayIndex === 5 || dayIndex === 6;

      if (foundHoliday) {
        acc.holidayNights += 1;
        acc.details.push({
          date,
          type: "holiday",
        });
      } else if (isWeekend) {
        acc.weekendNights += 1;
        acc.details.push({
          date,
          type: "weekend",
        });
      } else {
        acc.normalNights += 1;
        acc.details.push({
          date,
          type: "normal",
        });
      }

      acc.totalNights += 1;

      return acc;
    },
    {
      totalNights: 0,
      normalNights: 0,
      weekendNights: 0,
      holidayNights: 0,
      details: [],
    },
  );
};
const toDate = (val) => {
  if (!val) return null;
  if (val instanceof Date) return val;
  if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    const [y, m, d] = val.trim().split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  return new Date(val);
};

const getPersianParts = (date) => {
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    day: "numeric",
    month: "long",
  }).formatToParts(date);

  return {
    day: parts.find((p) => p.type === "day")?.value ?? "",
    month: parts.find((p) => p.type === "month")?.value ?? "",
  };
};

export function formatPersianDateRange(checkInRaw, checkOutRaw) {
  const start = toDate(checkInRaw);
  const end = toDate(checkOutRaw);
  if (!start || Number.isNaN(start.getTime()))
    return `${checkInRaw ?? ""} تا ${checkOutRaw ?? ""}`;
  if (!end || Number.isNaN(end.getTime()))
    return `${getPersianParts(start).day} ${getPersianParts(start).month}`;

  const s = getPersianParts(start);
  const e = getPersianParts(end);

  // اگر ماه یکسان باشد: «۲۰ تا ۲۲ دی»
  if (s.month === e.month) {
    return s.day === e.day
      ? `${s.day} ${s.month}`
      : `${s.day} تا ${e.day} ${s.month}`;
  }

  // اگر ماه متفاوت باشد (مثلاً آذر به دی): «۲۷ آذر تا ۱ دی»
  return `${s.day} ${s.month} تا ${e.day} ${e.month}`;
}
