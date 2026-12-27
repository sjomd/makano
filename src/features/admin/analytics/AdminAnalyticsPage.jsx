import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import {
  HiOutlineCurrencyDollar,
  HiOutlineHome,
  HiOutlineCalendar,
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineRefresh,
  HiOutlineCreditCard,
  HiOutlineSearch,
} from "react-icons/hi";
import { getAdminAnalyticsData } from "./adminAnalyticsApi";
import { formatToman } from "@/utils/helpers";
import { TransactionPageSkeleton } from "@/ui/Skeletons";

const COMMISSION_RATE = 10;
const RANGES = [
  { id: "today", label: "امروز", days: 1 },
  { id: "week", label: "۷ روز", days: 7 },
  { id: "month", label: "این ماه", days: 30 },
  { id: "year", label: "امسال", days: 365 },
];

const money = (value) => formatToman(Math.round(Number(value) || 0));
const number = (value) => Number(value || 0).toLocaleString("fa-IR");
const dateOnly = (value) => String(value || "").slice(0, 10);
const asDate = (value) => new Date(value + "T12:00:00");
const toISODate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
};
const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};
const todayISO = () => toISODate(new Date());
const getRange = (range) => {
  const end = todayISO();
  const now = new Date();
  if (range === "year")
    return { start: toISODate(new Date(now.getFullYear(), 0, 1)), end };
  if (range === "month")
    return {
      start: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)),
      end,
    };
  const days = range === "today" ? 1 : 7;
  return { start: toISODate(addDays(now, -(days - 1))), end };
};
const overlaps = (start, end, from, to) => start < to && end > from;
const confirmed = new Set(["paid", "checked_in", "completed"]);
const activeBooking = (booking) => confirmed.has(booking.status);

function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section
      className={`rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-PeydaBold text-main">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-[11px] text-muted">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function StatCard({
  title,
  value,
  unit,
  detail,
  icon: Icon,
  tone = "blue",
  to,
}) {
  const tones = {
    blue: "bg-primary/10 text-primary",
    green: "bg-emerald-500/10 text-emerald-500",
    amber: "bg-amber-500/10 text-amber-500",
    violet: "bg-violet-500/10 text-violet-500",
  };
  const body = (
    <div className="h-full rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted">{title}</span>
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tones[tone]}`}
        >
          <Icon className="text-xl" />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
        <strong className="text-xl font-PeydaBlack text-main sm:text-2xl">
          {value}
        </strong>
        {unit && <span className="text-[10px] text-muted">{unit}</span>}
      </div>
      {detail && <p className="mt-2 text-[10px] text-muted">{detail}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

function RangeTabs({ value, onChange }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-border bg-base p-1">
      {RANGES.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={`rounded-xl px-3.5 py-2 text-[11px] font-PeydaBold transition-colors ${value === item.id ? "bg-primary text-white shadow-sm" : "text-muted hover:text-main"}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function RevenueBars({ items, unit = "تومان" }) {
  const max = Math.max(...items.map((item) => item.value), 1);
  if (!items.length)
    return (
      <div className="py-12 text-center text-xs text-muted">
        در این بازه داده‌ای برای نمایش وجود ندارد.
      </div>
    );
  const chartMinWidth = items.length > 10 ? `${items.length * 30}px` : "100%";
  return (
    <div className="-mx-1 overflow-x-auto overscroll-x-contain px-1 pb-2 [scrollbar-width:thin]">
      <div
        className="flex h-56 items-end gap-2 border-b border-border/70 pb-2 pt-5 sm:gap-3"
        style={{ minWidth: chartMinWidth }}
      >
        {items.map((item, index) => (
          <div
            key={item.label + index}
            className="group flex h-full min-w-[24px] flex-1 flex-col items-center justify-end gap-2"
          >
            <span className="max-w-full truncate text-[9px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
              {unit === "تومان" ? money(item.value) : number(item.value)}
            </span>
            <div className="flex h-full w-full max-w-12 items-end overflow-hidden rounded-t-xl bg-base p-1">
              <div
                title={
                  unit === "تومان"
                    ? money(item.value) + " تومان"
                    : number(item.value)
                }
                style={{ height: Math.max(3, (item.value / max) * 100) + "%" }}
                className="w-full rounded-t-lg bg-primary/80 transition-all group-hover:bg-primary"
              />
            </div>
            <span className="max-w-full truncate whitespace-nowrap text-[9px] text-muted sm:text-[10px]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StayPerformanceTable({ rows }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("rate");
  const filteredRows = useMemo(
    () =>
      rows
        .filter((stay) =>
          stay.title.toLowerCase().includes(search.trim().toLowerCase()),
        )
        .filter(
          (stay) =>
            status === "all" ||
            (status === "active" ? stay.is_active : !stay.is_active),
        )
        .sort((a, b) => {
          if (sort === "revenue") return b.revenue - a.revenue;
          if (sort === "bookings") return b.bookingCount - a.bookingCount;
          if (sort === "rate-asc") return a.rate - b.rate;
          return b.rate - a.rate;
        }),
    [rows, search, status, sort],
  );

  return (
    <>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <HiOutlineSearch className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-base text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجوی نام اقامتگاه..."
            className="h-10 w-full rounded-xl border border-border bg-base pr-9 pl-3 text-xs text-main outline-none transition focus:border-primary"
          />
        </label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-10 rounded-xl border border-border bg-base px-3 text-xs text-main outline-none focus:border-primary"
        >
          <option value="all">همه اقامتگاه‌ها</option>
          <option value="active">فقط فعال‌ها</option>
          <option value="inactive">فقط غیرفعال‌ها</option>
        </select>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="h-10 rounded-xl border border-border bg-base px-3 text-xs text-main outline-none focus:border-primary"
        >
          <option value="rate">بیشترین ضریب اشغال</option>
          <option value="rate-asc">کمترین ضریب اشغال</option>
          <option value="revenue">بیشترین فروش</option>
          <option value="bookings">بیشترین تعداد رزرو</option>
        </select>
      </div>
      <div className="mb-2 flex items-center justify-between text-[10px] text-muted">
        <span>{number(filteredRows.length)} اقامتگاه</span>
        <span>برای دیدن موارد بیشتر، داخل جدول اسکرول کنید.</span>
      </div>
      <div className="max-h-[480px] overflow-auto rounded-xl border border-border [scrollbar-width:thin]">
        <table className="w-full min-w-[650px] text-right text-xs">
          <thead className="sticky top-0 z-10 border-b border-border bg-card text-[10px] text-muted">
            <tr>
              <th className="px-3 py-3">اقامتگاه</th>
              <th className="py-3">شب رزروشده</th>
              <th className="py-3">شب خالی</th>
              <th className="py-3">تعداد رزرو</th>
              <th className="py-3">فروش</th>
              <th className="py-3">ضریب اشغال</th>
              <th className="py-3">وضعیت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {filteredRows.map((stay) => (
              <tr key={stay.id}>
                <td className="px-3 py-3 font-PeydaBold text-main">
                  {stay.title}
                </td>
                <td className="py-3">{number(stay.nights)}</td>
                <td className="py-3">
                  {number(Math.max(0, stay.capacity - stay.nights))}
                </td>
                <td className="py-3">{number(stay.bookingCount)}</td>
                <td className="whitespace-nowrap py-3 font-PeydaBold text-main">
                  {money(stay.revenue)} تومان
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-base">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: stay.rate + "%" }}
                      />
                    </div>
                    <span>
                      {stay.rate.toLocaleString("fa-IR", {
                        maximumFractionDigits: 1,
                      })}
                      ٪
                    </span>
                  </div>
                </td>
                <td className="py-3">
                  <span
                    className={`rounded-lg px-2 py-1 text-[10px] ${stay.is_active ? "bg-emerald-500/10 text-emerald-500" : "bg-base text-muted"}`}
                  >
                    {stay.is_active ? "فعال" : "غیرفعال"}
                  </span>
                </td>
              </tr>
            ))}
            {!filteredRows.length && (
              <tr>
                <td
                  colSpan="7"
                  className="py-10 text-center text-xs text-muted"
                >
                  اقامتگاهی با این فیلتر پیدا نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function makeChart(transactions, range) {
  const bounds = getRange(range);
  const successful = transactions.filter(
    (item) =>
      item.status === "succeeded" &&
      dateOnly(item.completed_at || item.created_at) >= bounds.start &&
      dateOnly(item.completed_at || item.created_at) <= bounds.end,
  );
  const groups = new Map();
  if (range === "year") {
    for (let i = 0; i < 12; i++) {
      const date = new Date(new Date().getFullYear(), i, 1);
      groups.set(toISODate(date).slice(0, 7), {
        label: date.toLocaleDateString("fa-IR", { month: "short" }),
        value: 0,
      });
    }
  } else {
    const days = range === "today" ? 1 : range === "week" ? 7 : 30;
    for (let i = days - 1; i >= 0; i--) {
      const date = addDays(new Date(), -i);
      const key = toISODate(date);
      groups.set(key, {
        label: date.toLocaleDateString("fa-IR", {
          day: "numeric",
          month: days > 7 ? "numeric" : undefined,
        }),
        value: 0,
      });
    }
  }
  successful.forEach((item) => {
    const key =
      range === "year"
        ? dateOnly(item.completed_at || item.created_at).slice(0, 7)
        : dateOnly(item.completed_at || item.created_at);
    if (groups.has(key)) groups.get(key).value += Number(item.amount || 0);
  });
  return [...groups.values()];
}

function getOccupancy(stays, bookings, transactions, range) {
  const bounds = getRange(range);
  const from = asDate(bounds.start);
  const to = addDays(asDate(bounds.end), 1);
  const totalNights = Math.max(1, Math.round((to - from) / 86400000));
  const activeStays = stays.filter((stay) => stay.is_active);
  const capacity = activeStays.length * totalNights;
  let occupied = 0;
  const rows = activeStays
    .map((stay) => {
      const occupiedDates = new Set();
      const stayBookings = bookings.filter(
        (booking) =>
          booking.stay_id === stay.id &&
          activeBooking(booking) &&
          overlaps(
            dateOnly(booking.check_in),
            dateOnly(booking.check_out),
            bounds.start,
            toISODate(to),
          ),
      );
      stayBookings.forEach((booking) => {
        const start =
          asDate(dateOnly(booking.check_in)) < from
            ? from
            : asDate(dateOnly(booking.check_in));
        const end =
          asDate(dateOnly(booking.check_out)) > to
            ? to
            : asDate(dateOnly(booking.check_out));
        for (let day = new Date(start); day < end; day = addDays(day, 1))
          occupiedDates.add(toISODate(day));
      });
      const nights = occupiedDates.size;
      occupied += nights;
      const bookingIds = new Set(stayBookings.map((booking) => booking.id));
      const periodRevenue = transactions
        .filter(
          (item) =>
            item.status === "succeeded" &&
            bookingIds.has(item.booking_id) &&
            dateOnly(item.completed_at || item.created_at) >= bounds.start &&
            dateOnly(item.completed_at || item.created_at) <= bounds.end,
        )
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);
      return {
        ...stay,
        nights,
        bookingCount: stayBookings.length,
        revenue: periodRevenue,
        capacity: totalNights,
        rate: totalNights ? (nights / totalNights) * 100 : 0,
      };
    })
    .sort((a, b) => b.rate - a.rate);
  return {
    capacity,
    occupied,
    available: Math.max(0, capacity - occupied),
    rate: capacity ? (occupied / capacity) * 100 : 0,
    rows,
  };
}

function getPeriodRevenue(transactions, range) {
  const { start, end } = getRange(range);
  return transactions
    .filter(
      (item) =>
        item.status === "succeeded" &&
        dateOnly(item.completed_at || item.created_at) >= start &&
        dateOnly(item.completed_at || item.created_at) <= end,
    )
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function dateLabel(value) {
  if (!value) return "—";
  return asDate(dateOnly(value)).toLocaleDateString("fa-IR", {
    day: "numeric",
    month: "short",
  });
}

export default function AdminAnalyticsPage({ mode = "finance" }) {
  const [range, setRange] = useState("month");
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["adminAnalytics"],
    queryFn: getAdminAnalyticsData,
    staleTime: 60_000,
  });

  if (isLoading) return <TransactionPageSkeleton />;
  if (isError)
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-500">
        دریافت اطلاعات مدیریتی ناموفق بود: {error?.message}
      </div>
    );

  const { bookings, stays, transactions } = data;
  const occupancy = getOccupancy(stays, bookings, transactions, range);
  const revenue = getPeriodRevenue(transactions, range);
  const commission = Math.round((revenue * COMMISSION_RATE) / 100);
  const paidTransactions = transactions.filter(
    (item) => item.status === "succeeded",
  );
  const pendingTransactions = transactions.filter(
    (item) => item.status === "pending",
  );
  const failedTransactions = transactions.filter((item) =>
    ["failed", "cancelled"].includes(item.status),
  );
  const periodBookings = bookings.filter(
    (booking) =>
      dateOnly(booking.created_at) >= getRange(range).start &&
      dateOnly(booking.created_at) <= getRange(range).end,
  );
  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending_approval",
  );
  const today = todayISO();
  const checkins = bookings.filter(
    (booking) =>
      booking.status === "paid" && dateOnly(booking.check_in) === today,
  );
  const checkouts = bookings.filter(
    (booking) =>
      ["paid", "checked_in"].includes(booking.status) &&
      dateOnly(booking.check_out) === today,
  );
  const recentBookings = bookings.slice(0, 6);
  const topStays = occupancy.rows.slice(0, 6);
  const chart = makeChart(transactions, range);
  const isFinance = mode === "finance";

  return (
    <main className="space-y-6" dir="rtl">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-PeydaBlack text-main">
            {isFinance ? "مدیریت مالی و عملکرد فروش" : "پیشخوان مدیریت"}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {isFinance
              ? "گزارش زنده فروش، درآمد، تراکنش‌ها و ضریب اشغال اقامتگاه‌ها"
              : "نمای کلی و زنده وضعیت کسب‌وکار مکانو"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RangeTabs value={range} onChange={setRange} />
          <button
            type="button"
            onClick={() => refetch()}
            className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs text-muted hover:text-primary"
          >
            <HiOutlineRefresh className={isFetching ? "animate-spin" : ""} />{" "}
            بروزرسانی
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={isFinance ? "فروش قطعی در بازه" : "فروش این بازه"}
          value={money(revenue)}
          unit="تومان"
          detail={`${number(paidTransactions.length)} پرداخت موفق در کل سامانه`}
          icon={HiOutlineCurrencyDollar}
          tone="green"
          to="/admin/transactions"
        />
        <StatCard
          title="برآورد سهم مکانو"
          value={money(commission)}
          unit="تومان"
          detail={`محاسبه بر اساس کمیسیون ${COMMISSION_RATE}٪`}
          icon={HiOutlineChartBar}
          tone="violet"
        />
        <StatCard
          title="ضریب اشغال اقامتگاه‌ها"
          value={
            occupancy.rate.toLocaleString("fa-IR", {
              maximumFractionDigits: 1,
            }) + "٪"
          }
          detail={`${number(occupancy.occupied)} شب رزروشده از ${number(occupancy.capacity)} شب قابل‌فروش`}
          icon={HiOutlineHome}
          tone="blue"
        />
        <StatCard
          title="درخواست‌های در انتظار"
          value={number(pendingBookings.length)}
          detail="نیازمند بررسی مدیر"
          icon={HiOutlineClipboardList}
          tone="amber"
          to="/admin/booking-requests"
        />
      </section>

      {isFinance ? (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard
              title="خالص برآوردی پس از سهم مکانو"
              value={money(revenue - commission)}
              unit="تومان"
              detail="فروش قطعی منهای کمیسیون تخمینی"
              icon={HiOutlineCurrencyDollar}
              tone="green"
            />
            <StatCard
              title="پرداخت‌های در انتظار"
              value={number(pendingTransactions.length)}
              detail="تراکنش‌هایی که هنوز نهایی نشده‌اند"
              icon={HiOutlineCreditCard}
              tone="amber"
            />
            <StatCard
              title="پرداخت ناموفق یا لغوشده"
              value={number(failedTransactions.length)}
              detail="تعداد تلاش‌های ناموفق و لغوشده"
              icon={HiOutlineCreditCard}
              tone="blue"
            />
          </section>
          <Panel
            title="روند فروش"
            subtitle="مبالغ پرداخت موفق بر اساس تاریخ تکمیل پرداخت"
          >
            <RevenueBars items={chart} />
          </Panel>
          <Panel
            title="اشغال و ظرفیت اقامتگاه‌ها"
            subtitle="محاسبه بر اساس شب اقامت؛ روز خروج جزو شب‌های رزرو محسوب نمی‌شود."
          >
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-emerald-500/10 p-4">
                <p className="text-[11px] text-muted">شب‌های رزروشده</p>
                <strong className="mt-2 block text-xl font-PeydaBlack text-emerald-500">
                  {number(occupancy.occupied)}
                </strong>
              </div>
              <div className="rounded-2xl bg-primary/10 p-4">
                <p className="text-[11px] text-muted">شب‌های خالی</p>
                <strong className="mt-2 block text-xl font-PeydaBlack text-primary">
                  {number(occupancy.available)}
                </strong>
              </div>
              <div className="rounded-2xl bg-base p-4">
                <p className="text-[11px] text-muted">کل ظرفیت شبانه</p>
                <strong className="mt-2 block text-xl font-PeydaBlack text-main">
                  {number(occupancy.capacity)}
                </strong>
              </div>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-base">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: occupancy.rate + "%" }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-muted">
              <span>
                اشغال{" "}
                {occupancy.rate.toLocaleString("fa-IR", {
                  maximumFractionDigits: 1,
                })}
                ٪
              </span>
              <span>
                خالی{" "}
                {(100 - occupancy.rate).toLocaleString("fa-IR", {
                  maximumFractionDigits: 1,
                })}
                ٪
              </span>
            </div>
          </Panel>
          <Panel
            title="عملکرد اقامتگاه‌ها"
            subtitle="رتبه‌بندی و جست‌وجوی اقامتگاه‌ها بر اساس عملکرد در بازه انتخابی"
          >
            <StayPerformanceTable rows={occupancy.rows} />
          </Panel>
          <Panel title="وضعیت تراکنش‌ها" subtitle="آمار کلی تراکنش‌های ثبت‌شده">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-border p-4">
                <p className="text-[11px] text-muted">پرداخت موفق</p>
                <strong className="mt-2 block text-xl text-emerald-500">
                  {number(paidTransactions.length)}
                </strong>
              </div>
              <div className="rounded-2xl border border-border p-4">
                <p className="text-[11px] text-muted">در انتظار</p>
                <strong className="mt-2 block text-xl text-amber-500">
                  {number(pendingTransactions.length)}
                </strong>
              </div>
              <div className="rounded-2xl border border-border p-4">
                <p className="text-[11px] text-muted">ناموفق / لغوشده</p>
                <strong className="mt-2 block text-xl text-main">
                  {number(failedTransactions.length)}
                </strong>
              </div>
            </div>
            <Link
              to="/admin/transactions"
              className="mt-4 inline-flex items-center gap-1 text-xs font-PeydaBold text-primary"
            >
              مشاهده همه تراکنش‌ها <HiOutlineChartBar />
            </Link>
          </Panel>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="روند فروش" subtitle="پرداخت‌های موفق در بازه انتخابی">
              <RevenueBars items={chart} />
            </Panel>
            <Panel
              title="برنامه ورود و خروج امروز"
              subtitle="رزروهای قطعی با تاریخ ورود یا خروج امروز"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-emerald-500/10 p-4">
                  <p className="text-[11px] text-muted">ورود امروز</p>
                  <strong className="mt-2 block text-2xl font-PeydaBlack text-emerald-500">
                    {number(checkins.length)}
                  </strong>
                </div>
                <div className="rounded-2xl bg-amber-500/10 p-4">
                  <p className="text-[11px] text-muted">خروج امروز</p>
                  <strong className="mt-2 block text-2xl font-PeydaBlack text-amber-500">
                    {number(checkouts.length)}
                  </strong>
                </div>
              </div>
              {[
                ...checkins.map((b) => ({ ...b, operation: "ورود" })),
                ...checkouts.map((b) => ({ ...b, operation: "خروج" })),
              ]
                .slice(0, 6)
                .map((booking) => (
                  <div
                    key={booking.id + booking.operation}
                    className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-PeydaBold text-main">
                        {booking.stays?.title || "اقامتگاه"}
                      </p>
                      <p className="mt-1 text-[10px] text-muted">
                        رزرو #{booking.booking_code || booking.id}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2 py-1 text-[10px] ${booking.operation === "ورود" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}
                    >
                      {booking.operation}
                    </span>
                  </div>
                ))}
              {!checkins.length && !checkouts.length && (
                <p className="mt-4 text-center text-xs text-muted">
                  برای امروز ورود یا خروجی ثبت نشده است.
                </p>
              )}
            </Panel>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel
              title="آخرین رزروها"
              subtitle="جدیدترین درخواست‌ها و رزروهای ثبت‌شده"
              action={
                <Link to="/admin/bookings" className="text-[11px] text-primary">
                  مشاهده همه
                </Link>
              }
            >
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-PeydaBold text-main">
                        {booking.stays?.title || "اقامتگاه"}
                      </p>
                      <p className="mt-1 text-[10px] text-muted">
                        {dateLabel(booking.check_in)} تا{" "}
                        {dateLabel(booking.check_out)}
                      </p>
                    </div>
                    <div className="shrink-0 text-left">
                      <p className="text-xs font-PeydaBold text-main">
                        {money(booking.total_amount)} تومان
                      </p>
                      <p className="mt-1 text-[10px] text-muted">
                        {booking.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel
              title="عملکرد اقامتگاه‌ها"
              subtitle="بیشترین ضریب اشغال در بازه انتخابی"
              action={
                <Link to="/admin/finance" className="text-[11px] text-primary">
                  گزارش مالی
                </Link>
              }
            >
              <div className="space-y-4">
                {topStays.map((stay) => (
                  <div key={stay.id}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-PeydaBold text-main">
                        {stay.title}
                      </span>
                      <span className="shrink-0 text-muted">
                        {stay.rate.toLocaleString("fa-IR", {
                          maximumFractionDigits: 1,
                        })}
                        ٪
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-base">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: stay.rate + "%" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard
              title="تعداد رزروهای ثبت‌شده در بازه"
              value={number(periodBookings.length)}
              icon={HiOutlineCalendar}
              tone="blue"
              to="/admin/bookings"
            />
            <StatCard
              title="اقامتگاه‌های فعال"
              value={number(stays.filter((stay) => stay.is_active).length)}
              icon={HiOutlineHome}
              tone="green"
              to="/admin/stays"
            />
            <StatCard
              title="کل تراکنش‌های موفق"
              value={number(paidTransactions.length)}
              icon={HiOutlineCreditCard}
              tone="violet"
              to="/admin/transactions"
            />
          </div>
        </>
      )}
      <p className="text-[10px] leading-6 text-muted">
        توجه: سهم مکانو در این گزارش با نرخ ثابت {COMMISSION_RATE}٪ به‌صورت
        برآورد محاسبه شده است؛ تا زمانی که مبلغ کمیسیون و تسویه در هر رزرو
        به‌صورت مستقل ذخیره نشود، این عدد نباید به‌عنوان مانده قطعی حسابداری
        تلقی شود. ضریب اشغال بر اساس رزروهای پرداخت‌شده، در حال اقامت و
        تکمیل‌شده محاسبه شده و رزروهای لغوشده یا در انتظار پرداخت را شامل
        نمی‌شود.
      </p>
    </main>
  );
}
