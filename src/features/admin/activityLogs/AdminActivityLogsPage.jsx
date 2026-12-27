import { useMemo, useState } from "react";
import { Navigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import DatePickerModule from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";
import DateObject from "react-date-object";
import {
  HiOutlineRefresh,
  HiOutlineSearch,
  HiOutlineClipboardList,
} from "react-icons/hi";
import useAuth from "@/hooks/auth/useAuth";
import { getAdminActivityLogs } from "./adminActivityLogsApi";
import { AdminTableSkeleton } from "@/ui/Skeletons";
import "./activity-calendar.css";

const ACTION_LABELS = {
  create: "ایجاد",
  update: "ویرایش",
  delete: "حذف",
  status_change: "تغییر وضعیت",
  role_change: "تغییر نقش",
  publish: "انتشار مقاله",
};

const ENTITY_LABELS = {
  articles: "مقالات",
  bookings: "رزروها",
  stays: "اقامتگاه‌ها",
  cities: "شهرها",
  profiles: "کاربران و مدیران",
  tasks: "تسک‌ها",
  reviews: "نظرات",
  support_tickets: "تیکت‌های پشتیبانی",
  support_ticket_messages: "پیام‌های پشتیبانی",
  settings: "تنظیمات",
  payment_attempts: "تلاش‌های پرداخت",
};

const FIELD_LABELS = {
  title: "عنوان",
  slug: "نامک",
  category: "دسته‌بندی",
  status: "وضعیت",
  excerpt: "خلاصه",
  role: "نقش",
  is_active: "وضعیت حساب",
  can_manage_users: "مدیریت کاربران",
  can_manage_roles: "مدیریت نقش‌ها",
  check_in: "تاریخ ورود",
  check_out: "تاریخ خروج",
  guest_count: "تعداد مهمان",
  total_amount: "مبلغ کل",
  price_per_night: "قیمت هر شب",
  is_visible: "نمایش نظر",
  priority: "اولویت",
  assigned_to: "مسئول",
  due_at: "مهلت انجام",
  name: "نام",
  is_northern: "شمالی بودن شهر",
};

const ROLE_LABELS = {
  owner: "مالک",
  admin: "مدیر",
  developer: "توسعه‌دهنده",
};

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function toGregorianDate(value) {
  if (!value) return "";
  return value.convert(gregorian, gregorian_en).format("YYYY-MM-DD");
}

function toPersianDate(value) {
  if (!value) return null;
  return new DateObject({
    date: value,
    calendar: gregorian,
    locale: gregorian_en,
  }).convert(persian, persian_fa);
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "فعال" : "غیرفعال";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function ActivityDetails({ log }) {
  const fields = log.changed_fields ?? [];
  if (!fields.length) {
    return (
      <p className="text-xs text-muted">
        جزئیات تغییری برای این فعالیت ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-xs text-right">
        <thead>
          <tr className="text-muted border-b border-border">
            <th className="py-2 px-3 font-PeydaBold">فیلد</th>
            <th className="py-2 px-3 font-PeydaBold">مقدار قبلی</th>
            <th className="py-2 px-3 font-PeydaBold">مقدار جدید</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field} className="border-b border-border/60 last:border-0">
              <td className="py-2 px-3 text-main font-PeydaBold">
                {FIELD_LABELS[field] ?? field}
              </td>
              <td className="py-2 px-3 text-muted break-all">
                {formatValue(log.old_values?.[field])}
              </td>
              <td className="py-2 px-3 text-main break-all">
                {formatValue(log.new_values?.[field])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminActivityLogsPage() {
  const { profile } = useAuth();
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("all");
  const [entity, setEntity] = useState("all");
  const [actor, setActor] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const DatePicker = DatePickerModule?.default ?? DatePickerModule;

  const {
    data: logs = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin-activity-logs"],
    queryFn: getAdminActivityLogs,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  const actors = useMemo(
    () => [
      ...new Map(logs.map((log) => [log.actor_id, log.actor_name])).entries(),
    ],
    [logs],
  );

  const filteredLogs = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return logs.filter((log) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          log.actor_name,
          log.summary,
          log.entity,
          log.entity_id,
          ...(log.changed_fields ?? []),
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLocaleLowerCase().includes(normalizedSearch),
          );
      const date = log.created_at?.slice(0, 10) ?? "";
      return (
        matchesSearch &&
        (action === "all" || log.action === action) &&
        (entity === "all" || log.entity === entity) &&
        (actor === "all" || log.actor_id === actor) &&
        (!fromDate || date >= fromDate) &&
        (!toDate || date <= toDate)
      );
    });
  }, [logs, search, action, entity, actor, fromDate, toDate]);

  if (!["owner", "admin", "developer", "demo"].includes(profile?.role)) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <HiOutlineClipboardList className="text-xl" />
            </span>
            <div>
              <h1 className="text-xl font-PeydaBlack text-main">
                گزارش فعالیت مدیران
              </h1>
              <p className="text-xs text-muted mt-1">
                ردیابی تغییرات و عملیات انجام‌شده در پنل مکانو
              </p>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-PeydaBold text-main hover:border-primary/50 disabled:opacity-50"
        >
          <HiOutlineRefresh className={isFetching ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3">
          <label className="relative xl:col-span-2">
            <HiOutlineSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جست‌وجوی مدیر، عملیات یا شناسه..."
              className="w-full rounded-xl border border-border bg-base py-2.5 pr-9 pl-3 text-xs text-main outline-none focus:border-primary"
            />
          </label>
          <select
            value={action}
            onChange={(event) => setAction(event.target.value)}
            className="rounded-xl border border-border bg-base px-3 py-2.5 text-xs text-main outline-none focus:border-primary"
          >
            <option value="all">همه عملیات‌ها</option>
            {Object.entries(ACTION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={entity}
            onChange={(event) => setEntity(event.target.value)}
            className="rounded-xl border border-border bg-base px-3 py-2.5 text-xs text-main outline-none focus:border-primary"
          >
            <option value="all">همه بخش‌ها</option>
            {Object.entries(ENTITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={actor}
            onChange={(event) => setActor(event.target.value)}
            className="rounded-xl border border-border bg-base px-3 py-2.5 text-xs text-main outline-none focus:border-primary"
          >
            <option value="all">همه مدیران</option>
            {actors
              .filter(([id]) => id)
              .map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setAction("all");
              setEntity("all");
              setActor("all");
              setFromDate("");
              setToDate("");
            }}
            className="rounded-xl border border-border px-3 py-2.5 text-xs text-muted hover:text-main hover:border-primary/50"
          >
            پاک‌کردن فیلترها
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <label className="flex items-center gap-2">
            از تاریخ
            <DatePicker
              value={toPersianDate(fromDate)}
              onChange={(date) =>
                setFromDate(date ? toGregorianDate(date) : "")
              }
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              className="mekano-activity-calendar"
              format="YYYY/MM/DD"
              placeholder="انتخاب تاریخ"
              inputClass="w-36 rounded-lg border border-border bg-base px-3 py-2 text-xs text-main outline-none focus:border-primary"
              containerClassName="inline-block"
              editable={false}
            />
          </label>
          <label className="flex items-center gap-2">
            تا تاریخ
            <DatePicker
              value={toPersianDate(toDate)}
              onChange={(date) => setToDate(date ? toGregorianDate(date) : "")}
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              className="mekano-activity-calendar"
              format="YYYY/MM/DD"
              placeholder="انتخاب تاریخ"
              inputClass="w-36 rounded-lg border border-border bg-base px-3 py-2 text-xs text-main outline-none focus:border-primary"
              containerClassName="inline-block"
              editable={false}
            />
          </label>
          <span className="mr-auto">
            {filteredLogs.length.toLocaleString("fa-IR")} فعالیت
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 sm:p-5">
            <AdminTableSkeleton rows={7} columns={4} />
          </div>
        ) : isError ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-rose-500">
              دریافت گزارش‌ها با خطا مواجه شد.
            </p>
            <p className="text-xs text-muted">{error?.message}</p>
            <button
              onClick={() => refetch()}
              className="rounded-xl bg-primary px-4 py-2 text-xs text-white"
            >
              تلاش مجدد
            </button>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <HiOutlineClipboardList className="mx-auto text-3xl text-muted" />
            <p className="text-sm font-PeydaBold text-main">
              فعالیتی برای نمایش وجود ندارد
            </p>
            <p className="text-xs text-muted">
              با انجام عملیات مدیریتی، گزارش آن در این بخش ثبت می‌شود.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredLogs.map((log) => (
              <details key={log.id} className="group">
                <summary className="list-none cursor-pointer px-4 py-4 sm:px-5 hover:bg-base/60">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-center">
                    <div className="min-w-0 flex items-start gap-3">
                      <span className="mt-0.5 rounded-xl bg-primary/10 px-2.5 py-2 text-[10px] font-PeydaBold text-primary">
                        {ACTION_LABELS[log.action] ?? log.action}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-PeydaBold text-main">
                          {log.summary}{" "}
                          <span className="text-muted font-PeydaMedium">
                            در {ENTITY_LABELS[log.entity] ?? log.entity}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-muted truncate">
                          {log.actor_name} ·{" "}
                          {ROLE_LABELS[log.actor_role] ?? log.actor_role}
                          {log.entity_id ? ` · شناسه: ${log.entity_id}` : ""}
                        </p>
                      </div>
                    </div>
                    <time className="text-[11px] text-muted sm:text-left">
                      {formatDate(log.created_at)}
                    </time>
                  </div>
                </summary>
                <div className="border-t border-border bg-base/40 px-4 py-4 sm:px-5 space-y-3">
                  <p className="text-xs font-PeydaBold text-main">
                    جزئیات تغییرات
                  </p>
                  <ActivityDetails log={log} />
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
      <p className="text-[11px] leading-6 text-muted">
        گزارش‌ها فقط برای مدیران مجاز قابل مشاهده‌اند. اطلاعات حساس مانند شماره
        تماس، اطلاعات بانکی، محتوای پیام‌ها و متن کامل مقالات در گزارش ذخیره
        نمی‌شود.
      </p>
    </div>
  );
}
