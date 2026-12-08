export default function StayDetailsForm({
  form,
  options,
  settings,
  amenityIds,
  ruleIds,
  onChange,
  onToggleAmenity,
  onToggleRule,
}) {
  const inputClass =
    "w-full rounded-2xl border border-border bg-base px-3.5 py-2.5 text-xs text-main outline-none focus:border-primary";

  return (
    <div className="space-y-5 rounded-[28px] border border-border bg-card p-5 shadow-xl sm:p-6">
      <div className="border-b border-border/60 pb-3">
        <h3 className="text-sm font-PeydaBold text-main">اطلاعات اقامتگاه</h3>
        <p className="mt-1 text-[11px] text-muted">اطلاعات از جداول اصلی مکانو دریافت و ذخیره می‌شوند.</p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs text-muted">عنوان اقامتگاه</label>
        <input value={form.title} onChange={(event) => onChange("title", event.target.value)} className={inputClass} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">شهر</label>
          <select value={form.city_id ?? ""} onChange={(event) => onChange("city_id", event.target.value)} className={inputClass}>
            <option value="">بدون شهر</option>
            {options.cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">نوع ملک</label>
          <select value={form.property_type_id ?? ""} onChange={(event) => onChange("property_type_id", event.target.value)} className={inputClass}>
            <option value="">انتخاب نوع ملک</option>
            {options.propertyTypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">موقعیت جغرافیایی</label>
          <select value={form.region_type_id ?? ""} onChange={(event) => onChange("region_type_id", event.target.value)} className={inputClass}>
            <option value="">انتخاب موقعیت</option>
            {options.regionTypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">محله / محدوده</label>
          <input value={form.neighborhood} onChange={(event) => onChange("neighborhood", event.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 space-y-1.5">
          <label className="block text-xs text-muted">قیمت پایه هر شب (تومان)</label>
          <input type="number" min="1" value={form.price_per_night} onChange={(event) => onChange("price_per_night", event.target.value)} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">تخفیف (%)</label>
          <input type="number" min="0" max="100" value={form.discount} onChange={(event) => onChange("discount", event.target.value)} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">اتاق خواب</label>
          <input type="number" min="0" value={form.rooms_count} onChange={(event) => onChange("rooms_count", event.target.value)} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">ظرفیت پایه</label>
          <input type="number" min="1" value={form.capacity} onChange={(event) => onChange("capacity", event.target.value)} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs text-muted">ظرفیت اضافه</label>
          <input type="number" min="0" value={form.extra_capacity} onChange={(event) => onChange("extra_capacity", event.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3.5">
        <p className="text-xs font-PeydaBold text-main">نرخ‌گذاری خودکار مکانو</p>
        <p className="mt-1 text-[11px] leading-5 text-muted">
          قیمت آخر هفته و تعطیلات از تنظیمات مرکزی محاسبه می‌شود؛ برای این اقامتگاه قیمت جداگانه ثبت نمی‌کنیم.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-main">
          <span>آخر هفته: <b>{settings?.weekend_markup_percent ?? "—"}٪</b></span>
          <span>تعطیلات: <b>{settings?.holiday_markup_percent ?? "—"}٪</b></span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs text-muted">توضیحات کامل</label>
        <textarea rows={5} value={form.description} onChange={(event) => onChange("description", event.target.value)} className={inputClass + " resize-y leading-6"} />
      </div>

      <div className="space-y-2 border-t border-border/60 pt-4">
        <h4 className="text-xs font-PeydaBold text-main">امکانات اقامتگاه</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {options.amenities.map((item) => (
            <label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-base px-3 py-2 text-xs text-main">
              <input type="checkbox" checked={amenityIds.includes(item.id)} onChange={() => onToggleAmenity(item.id)} className="accent-primary" />
              {item.name}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t border-border/60 pt-4">
        <h4 className="text-xs font-PeydaBold text-main">قوانین اقامتگاه</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {options.rules.map((item) => (
            <label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-base px-3 py-2 text-xs text-main">
              <input type="checkbox" checked={ruleIds.includes(item.id)} onChange={() => onToggleRule(item.id)} className="accent-primary" />
              {item.name}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t border-border/60 pt-4">
        <h4 className="text-xs font-PeydaBold text-main">موقعیت روی نقشه (اختیاری)</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-[11px] text-muted">Latitude</label>
            <input type="number" step="any" dir="ltr" value={form.latitude} onChange={(event) => onChange("latitude", event.target.value)} className={inputClass + " text-left font-mono"} />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] text-muted">Longitude</label>
            <input type="number" step="any" dir="ltr" value={form.longitude} onChange={(event) => onChange("longitude", event.target.value)} className={inputClass + " text-left font-mono"} />
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border bg-base p-3.5 text-xs text-main">
        <input type="checkbox" checked={form.is_active} onChange={(event) => onChange("is_active", event.target.checked)} className="accent-primary" />
        اقامتگاه فعال و قابل نمایش در سایت باشد
      </label>
    </div>
  );
}
