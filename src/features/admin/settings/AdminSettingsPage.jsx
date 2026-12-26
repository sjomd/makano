import { useEffect, useState } from "react";
import {
  HiOutlineCurrencyDollar,
  HiOutlineClock,
  HiOutlinePhone,
  HiOutlineLightningBolt,
  HiOutlineCheck,
  HiOutlineRefresh,
} from "react-icons/hi";

import { useGetSettings } from "@/hooks/settings/useGetSettings";
import { useUpdateAutoBookingStatus } from "./useUpdateAutoBookingStatus";
import { useUpdateSettings } from "./useUpdateSettings";
import { AdminSettingsSkeleton } from "@/ui/Skeletons";

const DEFAULT_SETTINGS = {
  weekend_markup_percent: 0,
  holiday_markup_percent: 0,
  platform_commission_percent: 0,
  default_check_in: "14:00",
  default_check_out: "12:00",
  min_nights_limit: 1,
  support_phone: "",
  extraGuest_markup_percent: 0,
};

export default function AdminSettingsPage() {
  const { settings, isLoading, error: getSettingsError } = useGetSettings();
  const {
    updateStatus,
    isPending: isUpdatingAutomation,
    error: automationError,
  } = useUpdateAutoBookingStatus();
  const { updateSettings, isPending, updateSettingsError } =
    useUpdateSettings();
  const [form, setForm] = useState(DEFAULT_SETTINGS);
  const [savedNotice, setSavedNotice] = useState(false);
  const isDisabled = isPending || isLoading;
  useEffect(() => {
    if (settings) {
      setForm({
        ...DEFAULT_SETTINGS,
        ...settings,
      });
    }
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedNotice(false);
  };

  const handleReset = () => {
    if (settings) setForm({ ...DEFAULT_SETTINGS, ...settings });
    setSavedNotice(false);
  };
  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      weekend_markup_percent: Number(form.weekend_markup_percent),
      holiday_markup_percent: Number(form.holiday_markup_percent),
      platform_commission_percent: Number(form.platform_commission_percent),
      extraGuest_markup_percent: Number(form.extraGuest_markup_percent),
      min_nights_limit: Number(form.min_nights_limit),
      default_check_in: form.default_check_in,
      default_check_out: form.default_check_out,
      support_phone: form.support_phone,
    };

    updateSettings(payload, {
      onSuccess: () => setSavedNotice(true),
    });
  };
  const isAutoBookingEnabled = settings?.auto_booking_enabled ?? false;

  if (isLoading) {
    return <AdminSettingsSkeleton />;
  }

  if (getSettingsError) {
    return (
      <p className="text-sm text-red-500">
        دریافت تنظیمات با خطا مواجه شد: {getSettingsError.message}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl sm:p-5">
        <div>
          <h1 className="text-lg font-PeydaBlack text-main">
            تنظیمات کلی پلتفرم
          </h1>
          <p className="mt-1 text-xs text-muted font-PeydaLight">
            مدیریت قیمت‌گذاری، قوانین اقامت، پشتیبانی و اتوماسیون رزروها
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={isDisabled}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-base px-3.5 py-2 text-xs font-PeydaBold text-muted transition hover:bg-card disabled:opacity-50"
          >
            <HiOutlineRefresh />
            بازنشانی
          </button>

          <button
            type="submit"
            disabled={isDisabled}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-PeydaBold text-white transition hover:bg-primary-hover disabled:opacity-50"
          >
            <HiOutlineCheck />
            {isDisabled ? "در حال ذخیره..." : "ذخیره تنظیمات"}
          </button>
        </div>
      </div>

      {savedNotice && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500">
          تنظیمات با موفقیت ذخیره شد.
        </p>
      )}

      <section className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-xl sm:p-5">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <HiOutlineCurrencyDollar className="text-lg text-primary" />
          <h2 className="text-sm font-PeydaBold text-main">
            قیمت‌گذاری و کمیسیون
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["weekend_markup_percent", "افزایش آخر هفته (%)"],
            ["holiday_markup_percent", "افزایش تعطیلات (%)"],
            ["extraGuest_markup_percent", "هزینه نفر اضافه (تومان)"],
            ["platform_commission_percent", "کمیسیون پلتفرم (%)"],
          ].map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs text-muted">{label}</label>
              <input
                type="number"
                min="0"
                dir="ltr"
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="w-full rounded-2xl border border-border bg-base px-3.5 py-2.5 text-left font-mono text-sm text-main outline-none focus:border-primary"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-xl sm:p-5">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <HiOutlineClock className="text-lg text-primary" />
          <h2 className="text-sm font-PeydaBold text-main">
            قوانین ورود، خروج و رزرو
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["default_check_in", "ساعت ورود", "time"],
            ["default_check_out", "ساعت خروج", "time"],
            ["min_nights_limit", "حداقل شب رزرو", "number"],
          ].map(([key, label, type]) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs text-muted">{label}</label>
              <input
                type={type}
                min={type === "number" ? 1 : undefined}
                dir="ltr"
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="w-full rounded-2xl border border-border bg-base px-3.5 py-2.5 font-mono text-sm text-main outline-none focus:border-primary"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-xl sm:p-5">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3">
            <HiOutlinePhone className="text-lg text-primary" />
            <h2 className="text-sm font-PeydaBold text-main">پشتیبانی</h2>
          </div>

          <label className="text-xs text-muted">شماره تماس پشتیبانی</label>
          <input
            type="text"
            dir="ltr"
            value={form.support_phone}
            onChange={(e) => handleChange("support_phone", e.target.value)}
            placeholder="021-91000000"
            className="w-full rounded-2xl border border-border bg-base px-3.5 py-2.5 text-left font-mono text-sm text-main outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-xl sm:p-5">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3">
            <HiOutlineLightningBolt className="text-lg text-primary" />
            <h2 className="text-sm font-PeydaBold text-main">
              اتوماسیون رزروها
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-base p-3.5">
            <div>
              <p className="text-xs font-PeydaBold text-main">
                {isAutoBookingEnabled
                  ? "اتوماسیون فعال است"
                  : "اتوماسیون غیرفعال است"}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                پردازش خودکار درخواست‌ها بر اساس قوانین سیستم
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="فعال‌سازی اتوماسیون رزرو"
              aria-checked={isAutoBookingEnabled}
              disabled={isUpdatingAutomation}
              onClick={() => updateStatus(!isAutoBookingEnabled)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-50 ${
                isAutoBookingEnabled
                  ? "border-primary bg-primary"
                  : "border-border bg-card"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  isAutoBookingEnabled ? "-translate-x-6" : "-translate-x-1"
                }`}
              />
            </button>
          </div>

          {automationError && (
            <p className="text-xs text-red-500">{automationError.message}</p>
          )}
        </div>
      </section>
    </form>
  );
}
