import { useEffect, useState } from "react";

const EMPTY_CITY = { name: "", slug: "", province: "" };

const toSlug = (str) =>
  str
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "");

export default function CityFormModal({ city, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY_CITY);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(
      city
        ? {
            name: city.name ?? "",
            slug: city.slug ?? "",
            province: city.province ?? "",
          }
        : EMPTY_CITY,
    );
    setError("");
  }, [city]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const slug = toSlug(form.slug || name);
    if (!name) return setError("نام شهر را وارد کنید.");
    if (!slug) return setError("اسلاگ معتبر برای آدرس شهر وارد کنید.");

    onSave?.({ name, slug, province: form.province.trim() || "عمومی" });
    onClose?.();
  };

  const inputCls =
    "w-full bg-card border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs text-main outline-none transition-all";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">
          نام شهر
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => {
            setForm({ ...form, name: e.target.value });
            setError("");
          }}
          placeholder="مثلاً: کلاردشت"
          className={inputCls}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">
          استان
        </label>
        <input
          type="text"
          value={form.province}
          onChange={(e) => setForm({ ...form, province: e.target.value })}
          placeholder="مثلاً: مازندران"
          className={inputCls}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted block">
          اسلاگ آدرس (Slug)
        </label>
        <input
          type="text"
          dir="ltr"
          value={form.slug}
          onChange={(e) => {
            setForm({ ...form, slug: e.target.value });
            setError("");
          }}
          placeholder="kelardasht"
          className={`${inputCls} font-mono text-left`}
        />
      </div>

      {error && (
        <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border/60">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-2xl bg-card border border-border text-xs font-PeydaBold text-muted hover:text-main cursor-pointer"
        >
          انصراف
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold shadow-lg shadow-primary/30 cursor-pointer"
        >
          {city ? "ذخیره تغییرات" : "ثبت شهر"}
        </button>
      </div>
    </form>
  );
}
