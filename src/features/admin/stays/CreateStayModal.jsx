import { useState } from "react";
import AdminModal from "../ui/AdminModal";
import { STAY_CATEGORIES, STAY_CITIES } from "./staysData";

const INITIAL_STATE = {
  title: "",
  city: "رامسر",
  category: "ویلا استخردار",
  price: "",
  capacity: 6,
  rooms: 2,
};

export default function CreateStayModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("عنوان اقامتگاه الزامی است.");
    if (!Number(form.price) || Number(form.price) <= 0)
      return setError("نرخ پایه هر شب را وارد کنید.");

    onCreate({
      ...form,
      title: form.title.trim(),
      price: Number(form.price),
      capacity: Number(form.capacity) || 1,
      rooms: Number(form.rooms) || 1,
      status: "active",
    });
    setForm(INITIAL_STATE);
    setError("");
    onClose?.();
  };

  const inputCls =
    "w-full bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none transition-all";

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title="ساخت اقامتگاه جدید"
      subtitle="پس از ایجاد، می‌توانید عکس اصلی، گالری و جزئیات تکمیلی را در صفحه اختصاصی آن تنظیم کنید"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-PeydaMedium text-muted block">
            عنوان اقامتگاه
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="مثلاً: ویلا استخردار ساحلی رامسر"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              شهر
            </label>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={inputCls}
            >
              {STAY_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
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
              {STAY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5 col-span-3 sm:col-span-1">
            <label className="text-xs font-PeydaMedium text-muted block">
              نرخ شب (تومان)
            </label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="4500000"
              className={`${inputCls} font-mono`}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-PeydaMedium text-muted block">
              ظرفیت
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
              اتاق خواب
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
            className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold shadow-lg shadow-primary/30 cursor-pointer"
          >
            ایجاد اقامتگاه
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
