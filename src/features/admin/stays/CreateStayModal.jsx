import { useEffect, useState } from "react";
import { useStayFormOptions } from "@/hooks/stays/useStayFormOptions";

const EMPTY_FORM = {
  title: "",
  city_id: "",
  property_type_id: "",
  region_type_id: "",
  neighborhood: "",
  price_per_night: "",
  discount: 0,
  capacity: 4,
  extra_capacity: 0,
  rooms_count: 0,
  description: "",
  is_active: true,
  latitude: "",
  longitude: "",
};

export default function CreateStayModal({ onCreate, onClose, isPending = false }) {
  const { options, isLoading, isError, error: optionsError } = useStayFormOptions();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!options) return;
    setForm((current) => ({
      ...current,
      city_id: current.city_id || String(options.cities[0]?.id ?? ""),
      property_type_id: current.property_type_id || String(options.propertyTypes[0]?.id ?? ""),
      region_type_id: current.region_type_id || String(options.regionTypes[0]?.id ?? ""),
    }));
  }, [options]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) return setError("عنوان اقامتگاه الزامی است.");
    if (!form.city_id || !form.property_type_id || !form.region_type_id) {
      return setError("شهر، نوع ملک و موقعیت جغرافیایی را انتخاب کنید.");
    }
    if (!Number.isFinite(Number(form.price_per_night)) || Number(form.price_per_night) <= 0) {
      return setError("قیمت پایه هر شب باید بیشتر از صفر باشد.");
    }
    if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
      return setError("ظرفیت پایه باید حداقل یک نفر باشد.");
    }
    if (Number(form.discount) < 0 || Number(form.discount) > 100) {
      return setError("درصد تخفیف باید بین صفر تا صد باشد.");
    }
    if (Number(form.extra_capacity) < 0 || Number(form.rooms_count) < 0) {
      return setError("ظرفیت اضافه و تعداد اتاق نمی‌توانند منفی باشند.");
    }

    try {
      await onCreate({
        form: {
          ...form,
          title: form.title.trim(),
          price_per_night: Number(form.price_per_night),
          discount: Number(form.discount) || 0,
          capacity: Number(form.capacity),
          extra_capacity: Number(form.extra_capacity) || 0,
          rooms_count: Number(form.rooms_count) || 0,
        },
        amenityIds: [],
        ruleIds: [],
      });
      onClose?.();
    } catch (submitError) {
      setError(submitError.message || "ایجاد اقامتگاه ناموفق بود.");
    }
  }

  const inputClass =
    "w-full rounded-2xl border border-border bg-base px-3.5 py-2.5 text-xs text-main outline-none focus:border-primary";

  if (isLoading) return <p className="py-8 text-center text-sm text-muted">در حال دریافت گزینه‌ها...</p>;
  if (isError) return <p className="py-8 text-center text-sm text-rose-400">{optionsError?.message}</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="block text-xs text-muted">عنوان اقامتگاه</label>
        <input value={form.title} onChange={(event) => updateField("title", event.target.value)} placeholder="مثلاً ویلا استخردار ساحلی رامسر" className={inputClass} disabled={isPending} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">شهر</label>
          <select value={form.city_id} onChange={(event) => updateField("city_id", event.target.value)} className={inputClass} disabled={isPending}>
            <option value="">انتخاب شهر</option>
            {options.cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">نوع ملک</label>
          <select value={form.property_type_id} onChange={(event) => updateField("property_type_id", event.target.value)} className={inputClass} disabled={isPending}>
            <option value="">انتخاب نوع ملک</option>
            {options.propertyTypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">موقعیت جغرافیایی</label>
          <select value={form.region_type_id} onChange={(event) => updateField("region_type_id", event.target.value)} className={inputClass} disabled={isPending}>
            <option value="">انتخاب موقعیت</option>
            {options.regionTypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">محله / محدوده</label>
          <input value={form.neighborhood} onChange={(event) => updateField("neighborhood", event.target.value)} className={inputClass} disabled={isPending} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 space-y-1.5">
          <label className="block text-xs text-muted">قیمت پایه هر شب (تومان)</label>
          <input type="number" min="1" value={form.price_per_night} onChange={(event) => updateField("price_per_night", event.target.value)} className={inputClass} disabled={isPending} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">تخفیف (%)</label>
          <input type="number" min="0" max="100" value={form.discount} onChange={(event) => updateField("discount", event.target.value)} className={inputClass} disabled={isPending} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">اتاق خواب</label>
          <input type="number" min="0" value={form.rooms_count} onChange={(event) => updateField("rooms_count", event.target.value)} className={inputClass} disabled={isPending} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">ظرفیت پایه</label>
          <input type="number" min="1" value={form.capacity} onChange={(event) => updateField("capacity", event.target.value)} className={inputClass} disabled={isPending} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">ظرفیت اضافه</label>
          <input type="number" min="0" value={form.extra_capacity} onChange={(event) => updateField("extra_capacity", event.target.value)} className={inputClass} disabled={isPending} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs text-muted">توضیحات</label>
        <textarea rows={4} value={form.description} onChange={(event) => updateField("description", event.target.value)} className={inputClass + " resize-y leading-6"} disabled={isPending} />
      </div>

      {error && <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-400">{error}</p>}

      <div className="flex justify-end gap-2 border-t border-border/60 pt-3">
        <button type="button" onClick={onClose} disabled={isPending} className="rounded-xl border border-border bg-base px-4 py-2.5 text-xs text-muted">انصراف</button>
        <button type="submit" disabled={isPending} className="rounded-xl bg-primary px-5 py-2.5 text-xs font-PeydaBold text-white disabled:opacity-50">
          {isPending ? "در حال ایجاد..." : "ایجاد و ادامه تکمیل"}
        </button>
      </div>
    </form>
  );
}
