import { useEffect, useMemo, useState } from "react";
import { HiOutlineCloudDownload, HiOutlinePhotograph, HiOutlineRefresh } from "react-icons/hi";
import { supabase } from "@/services/supabase";
import { processImage } from "@/utils/image/proccessImage";
import toast from "react-hot-toast";

const BUCKET = "cities-images";
const FUNCTION = "import-stay-gallery-images";

function isAlreadyStored(url) {
  return typeof url === "string" && url.includes("/storage/v1/object/public/cities-images/");
}

export default function AdminCityImagesPage() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [allBusy, setAllBusy] = useState(false);
  const [progress, setProgress] = useState({});
  const [selected, setSelected] = useState({});
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("cities")
      .select("id,name,slug,image_url,is_northern")
      .order("name");
    if (error) toast.error("دریافت شهرها ناموفق بود.");
    else setCities(data || []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;

    supabase
      .from("cities")
      .select("id,name,slug,image_url,is_northern")
      .order("name")
      .then(({ data, error }) => {
        if (!active) return;
        if (error) toast.error("دریافت شهرها ناموفق بود.");
        else setCities(data || []);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cities.filter((city) => !q || city.name.toLowerCase().includes(q) || city.slug.toLowerCase().includes(q));
  }, [cities, query]);

  const pending = filtered.filter((city) => city.image_url && !isAlreadyStored(city.image_url));

  async function optimizeCity(city) {
    if (!city.image_url || isAlreadyStored(city.image_url)) return;
    setBusyId(city.id);
    let uploadedPath = null;
    try {
      setProgress((p) => ({ ...p, [city.id]: "دریافت تصویر منبع..." }));
      const { data, error } = await supabase.functions.invoke(FUNCTION, {
        body: { action: "image", url: city.image_url },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (!data?.data || !data?.contentType) throw new Error("فایل تصویر از منبع دریافت نشد.");

      const binary = atob(data.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const sourceFile = new File([new Blob([bytes], { type: data.contentType })], city.slug + ".image", { type: data.contentType });
      setProgress((p) => ({ ...p, [city.id]: "فشرده‌سازی تصویر به WebP..." }));
      const webp = await processImage(sourceFile, "city");
      uploadedPath = "cities/" + city.id + "-" + crypto.randomUUID() + ".webp";

      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(uploadedPath, webp, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(uploadedPath);
      const { error: updateError } = await supabase.rpc("update_city", {
        p_city_id: city.id,
        p_name: city.name,
        p_slug: city.slug,
        p_image_url: publicData.publicUrl,
        p_is_northern: city.is_northern,
      });
      if (updateError) throw updateError;

      setProgress((p) => ({ ...p, [city.id]: "تصویر با موفقیت بهینه و در Storage ذخیره شد." }));
      toast.success("تصویر " + city.name + " بهینه شد.");
      await load();
    } catch (error) {
      if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath]);
      const message = error?.message || "خطا در بهینه‌سازی تصویر";
      setProgress((p) => ({ ...p, [city.id]: "ناموفق: " + message }));
      toast.error("بهینه‌سازی تصویر " + city.name + " ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  }

  async function optimizeSelected() {
    setAllBusy(true);
    for (const city of pending) {
      if (selected[city.id]) await optimizeCity(city);
    }
    setAllBusy(false);
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-PeydaBold text-primary">کتابخانه رسانه مکانو</p>
          <h1 className="text-2xl font-PeydaBlack text-main">مدیریت تصاویر شهرها</h1>
          <p className="mt-2 text-sm text-muted">انتقال تصاویر فعلی شهرها به Storage، تبدیل به WebP و کاهش حجم؛ بدون تغییر تصاویر اقامتگاه‌ها.</p>
        </div>
        <button type="button" disabled={allBusy || !pending.some((city) => selected[city.id])} onClick={optimizeSelected} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm text-white disabled:opacity-40">
          <HiOutlineCloudDownload className="text-lg" />
          {allBusy ? "در حال بهینه‌سازی..." : "بهینه‌سازی موارد انتخاب‌شده"}
        </button>
      </header>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجوی شهر..." className="w-full rounded-xl border border-border bg-base px-4 py-3 text-sm text-main outline-none focus:border-primary sm:max-w-sm" />
        <div className="flex flex-wrap gap-3 text-xs text-muted">
          <span>{filtered.length} شهر</span>
          <span>{pending.length} تصویر نیازمند بهینه‌سازی</span>
        </div>
      </div>

      {loading ? <div className="p-8 text-center text-muted">در حال دریافت شهرها...</div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((city) => {
            const stored = isAlreadyStored(city.image_url);
            return (
              <article key={city.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="relative aspect-[16/10] bg-base">
                  {city.image_url ? <img src={city.image_url} alt={city.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-muted">تصویری ثبت نشده</div>}
                  <span className={"absolute right-3 top-3 rounded-lg px-2 py-1 text-[10px] " + (stored ? "bg-emerald-500/90 text-white" : "bg-black/70 text-white")}>{stored ? "بهینه‌شده در Storage" : city.image_url ? "لینک خارجی" : "بدون تصویر"}</span>
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div><h2 className="font-PeydaBold text-main">{city.name}</h2><p className="mt-1 text-[11px] text-muted">{city.is_northern ? "شهر شمالی" : "سایر شهرها"} · شناسه {city.id}</p></div>
                    <HiOutlinePhotograph className="text-xl text-muted" />
                  </div>
                  {city.image_url && <a href={city.image_url} target="_blank" rel="noreferrer" dir="ltr" className="block truncate text-[10px] text-primary underline">مشاهده لینک تصویر فعلی</a>}
                  <button type="button" disabled={!city.image_url || stored || busyId === city.id || allBusy} onClick={() => optimizeCity(city)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-xs text-white disabled:opacity-40">
                    <HiOutlineRefresh />
                    {stored ? "تصویر قبلاً بهینه شده" : busyId === city.id ? "در حال پردازش..." : "فشرده‌سازی و ذخیره در Storage"}
                  </button>
                  {city.image_url && !stored && <label className="flex cursor-pointer items-center gap-2 text-xs text-muted"><input type="checkbox" checked={!!selected[city.id]} onChange={(e) => setSelected((s) => ({ ...s, [city.id]: e.target.checked }))} className="accent-primary" /> انتخاب برای پردازش گروهی</label>}
                  {progress[city.id] && <p role="status" className="text-[11px] text-muted">{progress[city.id]}</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
