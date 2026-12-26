import { useState } from "react";
import { HiX } from "react-icons/hi";
import { STAY_AMENITIES, STAY_CATEGORIES, STAY_CITIES } from "./staysData";

const EMPTY_FORM = {
  title: "",
  city: "رامسر",
  category: "ویلا استخردار",
  price: "",
  weekendPrice: "",
  capacity: 6,
  rooms: 2,
  status: "active",
  amenities: [],
};

function StayFormModalContent({
  isOpen,
  initialStay,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => initialStay ? { ...EMPTY_FORM, ...initialStay } : EMPTY_FORM);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const toggleAmenity = (item) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim())
      return setError("وارد کردن عنوان اقامتگاه الزامی است.");
    if (!Number(form.price) || Number(form.price) <= 0)
      return setError("نرخ پایه هر شب باید معتبر باشد.");

    onSave({
      ...form,
      price: Number(form.price),
      weekendPrice: Number(form.weekendPrice) || Number(form.price),
      capacity: Number(form.capacity) || 1,
      rooms: Number(form.rooms) || 1,
    });
    onClose();
  };

  const inputCls =
    "w-full bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none transition-all";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="w-full max-w-xl bg-card border border-border rounded-[28px] p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-border/60 pb-3.5">
          <h2 className="text-sm sm:text-base font-PeydaBlack text-main">
            {initialStay
              ? `ویرایش اقامتگاه (${initialStay.id})`
              : "افزودن اقامتگاه جدید"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-base text-muted hover:text-main cursor-pointer"
          >
            <HiX className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              عنوان اقامتگاه
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="مثلاً: ویلا دوبلکس استخردار رامسر"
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
                onChange={(e) => setForm({ ...form, city: e.target.value })}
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
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              >
                {STAY_CATEGORIES.filter((c) => c !== "همه").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-PeydaMedium text-muted block">
                وضعیت
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputCls}
              >
                <option value="active">فعال</option>
                <option value="maintenance">در حال تعمیر</option>
                <option value="inactive">غیرفعال</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <label className="text-xs font-PeydaMedium text-muted block">
                نرخ عادی (تومان)
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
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
                onChange={(e) =>
                  setForm({ ...form, weekendPrice: e.target.value })
                }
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
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-PeydaMedium text-muted block">
                تعداد اتاق
              </label>
              <input
                type="number"
                min="0"
                value={form.rooms}
                onChange={(e) => setForm({ ...form, rooms: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-PeydaMedium text-muted block">
              امکانات ثبت‌شده
            </label>
            <div className="flex flex-wrap gap-2">
              {STAY_AMENITIES.map((item) => {
                const selected = form.amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-PeydaBold border transition-all cursor-pointer ${
                      selected
                        ? "bg-primary/20 text-primary border-primary/50"
                        : "bg-base text-muted border-border"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl bg-base border border-border text-xs font-PeydaBold text-muted hover:text-main cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold shadow-lg shadow-primary/30 cursor-pointer"
            >
              {initialStay ? "ذخیره تغییرات" : "ثبت اقامتگاه"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StayFormModal(props) {
  const key = `${props.isOpen}-${props.initialStay?.id ?? "new"}`;
  return <StayFormModalContent key={key} {...props} />;
}
