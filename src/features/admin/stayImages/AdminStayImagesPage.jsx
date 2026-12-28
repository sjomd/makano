import { useEffect, useMemo, useState } from "react";
import { HiOutlineCloudDownload, HiOutlinePhotograph, HiOutlineRefresh, HiOutlineCheckCircle } from "react-icons/hi";
import { supabase } from "@/services/supabase";
import toast from "react-hot-toast";

const BUCKET = "stays-images";
const FUNCTION = "import-stay-gallery-images";

async function compressToWebp(base64, contentType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: contentType });
  const bitmap = await createImageBitmap(blob);
  const max = 1800;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d", { alpha: false }).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const output = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!output) throw new Error("تبدیل تصویر به WebP ناموفق بود.");
  return output;
}

export default function AdminStayImagesPage() {
  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [progress, setProgress] = useState({});
  const [selected, setSelected] = useState({});
  const [query, setQuery] = useState("");
  const [allBusy, setAllBusy] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from("stays").select("id,title,source_url,cover_image,cities(name),stay_images(id,image_url,display_order)").not("source_url", "is", null).order("id");
    if (error) toast.error("دریافت اقامتگاه‌ها ناموفق بود.");
    else setStays(data || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => stays.filter((s) => !query || (s.title + " " + s.cities?.name).toLowerCase().includes(query.toLowerCase())), [stays, query]);

  async function discover(stay) {
    setBusyId(stay.id);
    setProgress((p) => ({ ...p, [stay.id]: "در حال بررسی صفحه منبع..." }));
    try {
      const { data, error } = await supabase.functions.invoke(FUNCTION, { body: { action: "discover", url: stay.source_url } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSelected((s) => ({ ...s, [stay.id]: data.urls || [] }));
      setProgress((p) => ({ ...p, [stay.id]: (data.urls?.length || 0) + " تصویر پیدا شد؛ تصاویر را بررسی و انتخاب کن." }));
      if (!data.urls?.length) toast.error("تصویری در صفحه منبع پیدا نشد.");
    } catch (e) {
      setProgress((p) => ({ ...p, [stay.id]: e.message || "خطا در استخراج تصاویر" }));
      toast.error("استخراج تصاویر ناموفق بود.");
    } finally { setBusyId(null); }
  }

  async function importStay(stay) {
    const urls = selected[stay.id] || [];
    if (!urls.length) return;
    setBusyId(stay.id);
    let completed = 0;
    try {
      const existing = new Set((stay.stay_images || []).map((x) => x.image_url));
      const newPaths = [];
      for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        if (existing.has(url)) continue;
        setProgress((p) => ({ ...p, [stay.id]: "فشرده‌سازی " + (i + 1) + " از " + urls.length }));
        const { data, error } = await supabase.functions.invoke(FUNCTION, { body: { action: "image", url } });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        const webp = await compressToWebp(data.data, data.contentType);
        const path = "stays/" + stay.id + "/" + crypto.randomUUID() + ".webp";
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, webp, { contentType: "image/webp", upsert: false });
        if (uploadError) throw uploadError;
        const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
        newPaths.push(publicData.publicUrl);
        completed++;
        setProgress((p) => ({ ...p, [stay.id]: completed + " تصویر از " + urls.length + " فشرده و آپلود شد." }));
      }
      if (newPaths.length) {
        const { error: insertError } = await supabase.from("stay_images").insert(newPaths.map((image_url, index) => ({ stay_id: stay.id, image_url, display_order: (stay.stay_images?.length || 0) + index + 1 })));
        if (insertError) throw insertError;
        if (!stay.cover_image || stay.cover_image.includes("wikimedia") || stay.cover_image.includes("http")) {
          const { error: updateError } = await supabase.from("stays").update({ cover_image: newPaths[0] }).eq("id", stay.id);
          if (updateError) throw updateError;
        }
      }
      toast.success(completed ? completed + " تصویر در Storage ذخیره شد." : "تصاویر جدیدی برای آپلود وجود نداشت.");
      await load();
    } catch (e) {
      toast.error(e.message || "انتقال تصاویر ناموفق بود.");
      setProgress((p) => ({ ...p, [stay.id]: "خطا پس از انتقال " + completed + " تصویر: " + (e.message || "") }));
    } finally { setBusyId(null); }
  }

  async function importAll() {
    setAllBusy(true);
    for (const stay of filtered) {
      if ((selected[stay.id] || []).length) await importStay(stay);
    }
    setAllBusy(false);
  }

  return <section className="space-y-6">
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs text-primary font-PeydaBold mb-2">کتابخانه رسانه مکانو</p><h1 className="text-2xl font-PeydaBlack text-main">مدیریت تصاویر اقامتگاه‌ها</h1><p className="text-sm text-muted mt-2">استخراج تصاویر کاور و گالری، فشرده‌سازی WebP و ذخیره در Storage مکانو</p></div>
      <button disabled={allBusy || !filtered.some((s) => selected[s.id]?.length)} onClick={importAll} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm text-white disabled:opacity-40"><HiOutlineCloudDownload className="text-lg"/>{allBusy ? "در حال انتقال..." : "فشرده‌سازی و آپلود همه موارد انتخاب‌شده"}</button>
    </header>
    <div className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجوی اقامتگاه یا شهر..." className="w-full sm:max-w-sm rounded-xl border border-border bg-base px-4 py-3 text-sm text-main outline-none focus:border-primary"/><span className="text-xs text-muted">{filtered.length} اقامتگاه دارای لینک منبع</span></div>
    {loading ? <div className="p-8 text-center text-muted">در حال دریافت اقامتگاه‌ها...</div> : <div className="grid gap-4 xl:grid-cols-2">{filtered.map((stay) => <article key={stay.id} className="rounded-2xl border border-border bg-card p-4 space-y-4">
      <div className="flex items-start justify-between gap-3"><div><h2 className="font-PeydaBold text-main">{stay.title}</h2><p className="text-xs text-muted mt-1">{stay.cities?.name || "—"} · شناسه {stay.id}</p></div><span className="shrink-0 rounded-lg bg-base px-2 py-1 text-[11px] text-muted">{stay.stay_images?.length || 0} تصویر در گالری</span></div>
      <a href={stay.source_url} target="_blank" rel="noreferrer" className="block truncate text-xs text-primary underline" dir="ltr">{stay.source_url}</a>
      <div className="flex flex-wrap gap-2"><button disabled={busyId === stay.id || allBusy} onClick={() => discover(stay)} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs text-main disabled:opacity-40"><HiOutlineRefresh/> استخراج تصاویر صفحه</button><button disabled={busyId === stay.id || allBusy || !selected[stay.id]?.length} onClick={() => importStay(stay)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs text-white disabled:opacity-40"><HiOutlineCloudDownload/> انتقال {selected[stay.id]?.length || 0} تصویر</button></div>
      {progress[stay.id] && <p className="text-xs text-muted" role="status">{progress[stay.id]}</p>}
      {selected[stay.id]?.length > 0 && <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{selected[stay.id].map((url, i) => <label key={url} className="relative overflow-hidden rounded-xl border border-border bg-base"><img src={url} alt={"تصویر پیشنهادی " + (i + 1)} loading="lazy" className="aspect-square w-full object-cover"/><span className="absolute top-2 right-2 rounded bg-black/70 p-1"><input type="checkbox" defaultChecked className="accent-primary" onChange={(e) => setSelected((s) => ({ ...s, [stay.id]: e.target.checked ? [...(s[stay.id] || [])] : (s[stay.id] || []).filter((x) => x !== url) }))}/></span></label>)}</div>}
      <div className="flex items-center gap-2 text-[11px] text-muted"><HiOutlinePhotograph/> کاور و تمام تصاویر انتخاب‌شده به WebP تبدیل می‌شوند.</div>\n      {(stay.stay_images?.length > 0 || stay.cover_image) && <div className="space-y-2 border-t border-border pt-3"><p className="text-xs font-PeydaBold text-main">لینک‌های ذخیره‌شده در Storage</p>{stay.cover_image && <a href={stay.cover_image} target="_blank" rel="noreferrer" dir="ltr" className="block truncate text-[11px] text-primary underline">کاور: {stay.cover_image}</a>}{(stay.stay_images || []).map((image) => <a key={image.id} href={image.image_url} target="_blank" rel="noreferrer" dir="ltr" className="block truncate text-[11px] text-muted underline">{image.image_url}</a>)}</div>}
    </article>)}</div>}
    {!loading && !filtered.length && <div className="rounded-2xl border border-border p-8 text-center text-muted">اقامتگاهی با لینک منبع پیدا نشد.</div>}
  </section>;
}