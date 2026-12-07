import { STAY_CATEGORIES, STAY_CITIES } from "./staysData";

const AMENITIES_LIST = [
  "استخر آب گرم",
  "جکوزی",
  "باربیکیو",
  "سیستم صوتی",
  "پارکینگ اختصاصی",
  "اینترنت پرسرعت",
  "تراس با ویو",
  "آلاچیق",
];

export default function StayDetailsForm({ form, onChange, onToggleAmenity }) {
  const inputCls =
    "w-full bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none transition-all";

  return (
    <div className="bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-xl space-y-5">
      <h3 className="text-xs sm:text-sm font-PeydaBold text-main border-b border-border/60 pb-3">
        مشخصات، نرخ‌گذاری و امکانات
      </h3>

      {/* اطلاعات پایه */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            عنوان اقامتگاه
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => onChange("title", e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              شهر
            </label>
            <select
              value={form.city}
              onChange={(e) => onChange("city", e.target.value)}
              className={inputCls}
            >
              {STAY_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              دسته‌بندی
            </label>
            <select
              value={form.category}
              onChange={(e) => onChange("category", e.target.value)}
              className={inputCls}
            >
              {STAY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              وضعیت انتشار
            </label>
            <select
              value={form.status}
              onChange={(e) => onChange("status", e.target.value)}
              className={inputCls}
            >
              <option value="active">فعال (قابل رزرو)</option>
              <option value="maintenance">در حال تعمیر</option>
              <option value="inactive">غیرفعال</option>
            </select>
          </div>
        </div>
      </div>

      {/* نرخ‌گذاری و ظرفیت */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border/60">
        <div className="space-y-1.5 col-span-2 sm:col-span-1">
          <label className="text-xs font-PeydaMedium text-muted block">
            نرخ عادی (تومان)
          </label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => onChange("price", e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
        <div className="space-y-1.5 col-span-2 sm:col-span-1">
          <label className="text-xs font-PeydaMedium text-muted block">
            نرخ آخر هفته
          </label>
          <input
            type="number"
            value={form.weekendPrice}
            onChange={(e) => onChange("weekendPrice", e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            ظرفیت (نفر)
          </label>
          <input
            type="number"
            min="1"
            value={form.capacity}
            onChange={(e) => onChange("capacity", e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            اتاق خواب
          </label>
          <input
            type="number"
            min="0"
            value={form.rooms}
            onChange={(e) => onChange("rooms", e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
      </div>

      {/* توضیحات */}
      <div className="space-y-1.5 pt-2 border-t border-border/60">
        <label className="text-xs font-PeydaMedium text-muted block">
          توضیحات کامل اقامتگاه (سئو و معرفی)
        </label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => onChange("description", e.target.value)}
          placeholder="توضیحات دقیق درباره دسترسی، ویو، قوانین خاص و امکانات اقامتگاه..."
          className={`${inputCls} resize-none leading-6`}
        />
      </div>

      {/* امکانات */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        <label className="text-xs font-PeydaMedium text-muted block">
          امکانات اقامتگاه
        </label>
        <div className="flex flex-wrap gap-2">
          {AMENITIES_LIST.map((item) => {
            const active = form.amenities.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => onToggleAmenity(item)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-PeydaBold border transition-all cursor-pointer ${
                  active
                    ? "bg-primary/20 text-primary border-primary/50"
                    : "bg-base text-muted border-border hover:text-main"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
