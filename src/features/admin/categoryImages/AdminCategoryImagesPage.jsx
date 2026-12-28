import { useEffect, useState } from "react";
import { HiOutlinePhotograph, HiOutlineUpload, HiOutlineTrash } from "react-icons/hi";
import { supabase } from "@/services/supabase";
import { processImage } from "@/utils/image/proccessImage";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const BUCKET = "home-category-images";
const categories = [
  { key: "ecotourism", title: "بومگردی", description: "فضاهای بومی و اقامتگاه‌های سنتی" },
  { key: "cottage", title: "سوئیسی", description: "کلبه‌های سوئیسی و جنگلی" },
  { key: "suite", title: "سوئیت", description: "سوئیت‌های اقامتی" },
  { key: "villa", title: "ویلایی", description: "ویلاهای مستقل" },
  { key: "apartment", title: "آپارتمان", description: "اقامتگاه‌های آپارتمانی" },
];

export default function AdminCategoryImagesPage() {
  const queryClient = useQueryClient();
  const [busyKey, setBusyKey] = useState(null);
  const [previews, setPreviews] = useState({});

  const { data: savedImages = [], isLoading, error } = useQuery({
    queryKey: ["home-category-backgrounds"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("home_category_backgrounds")
        .select("category_key,image_url,storage_path");
      if (error) throw error;
      return data || [];
    },
  });

  useEffect(() => () => {
    Object.values(previews).forEach((url) => URL.revokeObjectURL(url));
  }, [previews]);

  async function handleUpload(category, file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("لطفاً یک فایل تصویری انتخاب کنید.");
      return;
    }

    setBusyKey(category.key);
    const previewUrl = URL.createObjectURL(file);
    setPreviews((current) => ({ ...current, [category.key]: previewUrl }));

    let uploadedPath = null;
    try {
      const optimized = await processImage(file, "category");
      uploadedPath = `categories/${category.key}-${crypto.randomUUID()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(uploadedPath, optimized, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        });
      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(uploadedPath);

      const { error: saveError } = await supabase
        .from("home_category_backgrounds")
        .upsert({
          category_key: category.key,
          image_url: publicData.publicUrl,
          storage_path: uploadedPath,
          updated_at: new Date().toISOString(),
        }, { onConflict: "category_key" });
      if (saveError) throw saveError;

      const previous = savedImages.find((item) => item.category_key === category.key);
      if (previous?.storage_path && previous.storage_path !== uploadedPath) {
        await supabase.storage.from(BUCKET).remove([previous.storage_path]);
      }

      toast.success(`تصویر دسته «${category.title}» ذخیره شد.`);
      await queryClient.invalidateQueries({ queryKey: ["home-category-backgrounds"] });
    } catch (uploadError) {
      if (uploadedPath) {
        await supabase.storage.from(BUCKET).remove([uploadedPath]);
      }
      toast.error(uploadError.message || "بارگذاری تصویر ناموفق بود.");
    } finally {
      setPreviews((current) => {
        const next = { ...current };
        delete next[category.key];
        return next;
      });
      setBusyKey(null);
    }
  }

  async function handleRemove(category) {
    const current = savedImages.find((item) => item.category_key === category.key);
    if (!current) return;

    setBusyKey(category.key);
    try {
      const { error: deleteError } = await supabase
        .from("home_category_backgrounds")
        .delete()
        .eq("category_key", category.key);
      if (deleteError) throw deleteError;

      if (current.storage_path) {
        const { error: storageError } = await supabase.storage
          .from(BUCKET)
          .remove([current.storage_path]);
        if (storageError) throw storageError;
      }

      toast.success("تصویر پس‌زمینه حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["home-category-backgrounds"] });
    } catch (removeError) {
      toast.error(removeError.message || "حذف تصویر ناموفق بود.");
    } finally {
      setBusyKey(null);
    }
  }

  if (isLoading) return <div className="p-8 text-center text-muted">در حال دریافت تصاویر دسته‌بندی‌ها...</div>;
  if (error) return <p className="text-sm text-rose-500">دریافت تصاویر ناموفق بود: {error.message}</p>;

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-xs font-PeydaBold text-primary">مدیریت رسانه صفحه اصلی</p>
        <h1 className="text-2xl font-PeydaBlack text-main">تصاویر دسته‌بندی‌ها</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          برای هر دسته یک تصویر پس‌زمینه بارگذاری کن. تصاویر پیش از ذخیره به WebP تبدیل و فشرده می‌شوند تا حجم پایین و کیفیت بصری مناسب حفظ شود.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const saved = savedImages.find((item) => item.category_key === category.key);
          const preview = previews[category.key];
          const imageUrl = preview || saved?.image_url;
          const isBusy = busyKey === category.key;

          return (
            <article key={category.key} className="overflow-hidden rounded-3xl border border-border bg-card">
              <div className="relative aspect-[16/10] overflow-hidden bg-base">
                {imageUrl ? (
                  <img src={imageUrl} alt={category.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                    <HiOutlinePhotograph className="text-3xl" />
                    <span className="text-xs">هنوز تصویری انتخاب نشده</span>
                  </div>
                )}
                {imageUrl && <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />}
                <div className="absolute bottom-4 right-4 text-white">
                  <h2 className="font-PeydaBlack text-lg">{category.title}</h2>
                  <p className="mt-1 text-[11px] text-white/80">{category.description}</p>
                </div>
                {saved && !preview && (
                  <span className="absolute left-3 top-3 rounded-lg bg-emerald-500/90 px-2.5 py-1 text-[10px] text-white">تصویر فعال</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 p-4">
                <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-xs font-PeydaBold text-white transition hover:bg-primary-hover has-[:disabled]:opacity-50">
                  <HiOutlineUpload className="text-base" />
                  {isBusy ? "در حال پردازش..." : saved ? "جایگزینی تصویر" : "انتخاب تصویر"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    disabled={!!busyKey}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      handleUpload(category, file);
                    }}
                  />
                </label>
                {saved && (
                  <button
                    type="button"
                    disabled={!!busyKey}
                    onClick={() => handleRemove(category)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/20 px-3 py-2.5 text-xs text-rose-500 transition hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    <HiOutlineTrash className="text-base" />
                    حذف
                  </button>
                )}
              </div>
              <p className="px-4 pb-4 text-[10px] text-muted">فرمت ذخیره‌سازی: WebP · حداکثر حجم خروجی هدف: ۳۵۰ کیلوبایت</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
