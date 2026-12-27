import { useState } from "react";
import { Navigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import useAuth from "@/hooks/auth/useAuth";
import { supabase, supabaseUrl } from "@/services/supabase";
import { processImage } from "@/utils/image/proccessImage";

const BUCKETS = {
  cities: "cities-images",
  stays: "stays-images",
};

function getStorageAsset(url, bucket) {
  if (!url || !supabaseUrl) return null;

  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = url.indexOf(marker);
  if (index === -1 || !url.startsWith(supabaseUrl)) return null;

  try {
    return {
      bucket,
      path: decodeURIComponent(url.slice(index + marker.length).split("?")[0]),
    };
  } catch {
    return null;
  }
}

function addReference(groups, url, bucket, preset, reference) {
  const asset = getStorageAsset(url, bucket);
  if (!asset || asset.path.includes("/optimized/")) return;

  const key = `${bucket}:${asset.path}`;
  if (!groups.has(key)) {
    groups.set(key, {
      ...asset,
      preset,
      refs: [],
    });
  }

  groups.get(key).refs.push(reference);
}

async function getLegacyImageGroups() {
  const [citiesResult, staysResult, galleryResult] = await Promise.all([
    supabase
      .from("cities")
      .select("id, name, slug, image_url, is_northern")
      .not("image_url", "is", null),
    supabase
      .from("stays")
      .select("id, title, cover_image")
      .not("cover_image", "is", null),
    supabase
      .from("stay_images")
      .select("id, stay_id, image_url, display_order"),
  ]);

  const failed = [citiesResult, staysResult, galleryResult].find((item) => item.error);
  if (failed) throw failed.error;

  const groups = new Map();

  for (const city of citiesResult.data ?? []) {
    addReference(groups, city.image_url, BUCKETS.cities, "city", {
      type: "city",
      row: city,
    });
  }

  for (const stay of staysResult.data ?? []) {
    addReference(groups, stay.cover_image, BUCKETS.stays, "stay", {
      type: "stayCover",
      row: stay,
    });
  }

  for (const image of galleryResult.data ?? []) {
    addReference(groups, image.image_url, BUCKETS.stays, "stay", {
      type: "stayImage",
      row: image,
    });
  }

  return [...groups.values()];
}

function getImageLabel(group) {
  return group.refs
    .map(({ type, row }) => {
      if (type === "city") return `شهر ${row.name}`;
      if (type === "stayCover") return `کاور: ${row.title}`;
      return `گالری اقامتگاه #${row.stay_id}`;
    })
    .join("، ");
}

function getMimeType(path, fallback) {
  if (fallback && ["image/jpeg", "image/png", "image/webp"].includes(fallback)) {
    return fallback;
  }

  const extension = path.split(".").pop()?.toLowerCase();
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  return "image/jpeg";
}

async function updateReference(reference, imageUrl) {
  const { type, row } = reference;

  if (type === "city") {
    const { error } = await supabase.rpc("update_city", {
      p_city_id: row.id,
      p_name: row.name,
      p_slug: row.slug,
      p_image_url: imageUrl,
      p_is_northern: row.is_northern,
    });
    if (error) throw error;
    return;
  }

  const table = type === "stayCover" ? "stays" : "stay_images";
  const values = type === "stayCover"
    ? { cover_image: imageUrl }
    : { image_url: imageUrl };
  const id = row.id;

  const { data, error } = await supabase
    .from(table)
    .update(values)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
  if (!data) throw new Error("رکورد تصویر در پایگاه داده پیدا نشد.");
}

async function migrateImage(group) {
  const sourceResponse = await fetch(
    `${supabaseUrl}/storage/v1/object/public/${group.bucket}/${group.path.split("/").map(encodeURIComponent).join("/")}`,
    { cache: "no-store" },
  );
  if (!sourceResponse.ok) {
    throw new Error(`دریافت تصویر اصلی ناموفق بود (HTTP ${sourceResponse.status}).`);
  }

  const sourceBlob = await sourceResponse.blob();
  const fileName = group.path.split("/").pop() || "image";
  const sourceFile = new File(
    [sourceBlob],
    fileName,
    { type: getMimeType(group.path, sourceBlob.type) },
  );
  const optimizedFile = await processImage(sourceFile, group.preset);

  const stayReference = group.refs.find((item) => item.type !== "city");
  const folder = group.bucket === BUCKETS.cities
    ? "cities/optimized"
    : `stays/${stayReference?.row.stay_id ?? stayReference?.row.id}/optimized`;
  const newPath = `${folder}/${crypto.randomUUID()}.webp`;

  const { error: uploadError } = await supabase.storage
    .from(group.bucket)
    .upload(newPath, optimizedFile, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data: publicUrlData } = supabase.storage
    .from(group.bucket)
    .getPublicUrl(newPath);
  const newUrl = publicUrlData.publicUrl;

  const verification = await fetch(newUrl, { method: "GET", cache: "no-store" });
  if (!verification.ok) {
    await supabase.storage.from(group.bucket).remove([newPath]);
    throw new Error("تصویر WebP آپلود شد اما دسترسی عمومی آن تأیید نشد.");
  }

  const updatedReferences = [];

  try {
    for (const reference of group.refs) {
      await updateReference(reference, newUrl);
      updatedReferences.push(reference);
    }
  } catch (error) {
    let rollbackFailed = false;

    for (const reference of updatedReferences.reverse()) {
      try {
        await updateReference(reference, `${supabaseUrl}/storage/v1/object/public/${group.bucket}/${group.path.split("/").map(encodeURIComponent).join("/")}`);
      } catch {
        rollbackFailed = true;
      }
    }

    // Keep the new object if any database reference could not be restored.
    if (!rollbackFailed) {
      await supabase.storage.from(group.bucket).remove([newPath]);
    }

    throw new Error(
      rollbackFailed
        ? `${error.message} بازگردانی کامل نشد؛ فایل جدید برای جلوگیری از قطع تصویر نگه داشته شد.`
        : error.message,
    );
  }

  return {
    label: getImageLabel(group),
    oldSize: sourceBlob.size,
    newSize: optimizedFile.size,
    saved: sourceBlob.size - optimizedFile.size,
    newUrl,
  };
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function AdminImageOptimizationPage() {
  const { profile } = useAuth();
  const [isMigrating, setIsMigrating] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [results, setResults] = useState([]);
  const [hasRun, setHasRun] = useState(false);

  const {
    data: groups = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["legacy-image-optimization-inventory"],
    queryFn: getLegacyImageGroups,
    staleTime: 0,
  });

  if (!["owner", "admin"].includes(profile?.role)) {
    return <Navigate to="/admin" replace />;
  }

  async function handleMigration() {
    if (isMigrating || groups.length === 0) return;

    setIsMigrating(true);
    setResults([]);
    setHasRun(false);
    setProgress({ current: 0, total: groups.length });

    const completed = [];

    for (let index = 0; index < groups.length; index += 1) {
      setProgress({ current: index + 1, total: groups.length });

      try {
        const result = await migrateImage(groups[index]);
        completed.push({ ...result, status: "success" });
      } catch (migrationError) {
        completed.push({
          label: getImageLabel(groups[index]),
          status: "error",
          message: migrationError.message || "خطای نامشخص",
        });
      }

      setResults([...completed]);
    }

    setIsMigrating(false);
    setHasRun(true);
    await refetch();
  }

  const successful = results.filter((item) => item.status === "success");
  const failed = results.filter((item) => item.status === "error");
  const totalSaved = successful.reduce((sum, item) => sum + item.saved, 0);

  return (
    <div className="space-y-6" dir="rtl">
      <header className="space-y-2">
        <h1 className="text-xl font-PeydaBlack text-main">بهینه‌سازی تصاویر قدیمی</h1>
        <p className="max-w-3xl text-sm leading-7 text-muted">
          تصاویر شهرها، کاور اقامتگاه‌ها و گالری‌هایی که در Supabase ذخیره شده‌اند،
          با همان پردازش WebP پروژه و تنظیمات جدید فشرده می‌شوند.
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-PeydaBold text-main">تصاویر نیازمند پردازش</p>
            <p className="mt-1 text-xs text-muted">
              {isLoading ? "در حال بررسی فایل‌ها..." : `${groups.length.toLocaleString("fa-IR")} تصویر یکتا`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isLoading || isMigrating}
            className="rounded-xl border border-border px-4 py-2 text-xs text-main disabled:opacity-50"
          >
            بررسی مجدد
          </button>
        </div>

        {isError && (
          <p role="alert" className="text-sm text-rose-500">
            دریافت فهرست تصاویر ناموفق بود: {error?.message}
          </p>
        )}

        {!isLoading && !isError && groups.length === 0 && (
          <p className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-600">
            تصویر قدیمیِ متصل به اطلاعات شهرها و اقامتگاه‌ها برای پردازش پیدا نشد.
          </p>
        )}

        {groups.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {groups.map((group) => (
              <div
                key={`${group.bucket}:${group.path}`}
                className="rounded-xl border border-border/70 bg-base px-3 py-3"
              >
                <p className="text-xs font-PeydaBold text-main">{getImageLabel(group)}</p>
                <p className="mt-1 break-all text-[10px] text-muted">
                  {group.bucket} / {group.path}
                </p>
              </div>
            ))}
          </div>
        )}

        {isMigrating && (
          <div className="space-y-2">
            <div className="h-2 overflow-hidden rounded-full bg-base">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(progress.current / Math.max(progress.total, 1)) * 100}%` }}
              />
            </div>
            <p className="text-xs text-muted">
              پردازش تصویر {progress.current.toLocaleString("fa-IR")} از {progress.total.toLocaleString("fa-IR")}
            </p>
          </div>
        )}

        <div className="rounded-xl bg-amber-500/10 p-4 text-xs leading-7 text-amber-700 dark:text-amber-300">
          برای ایمنی، فایل‌های اصلی حذف نمی‌شوند. ابتدا نسخه WebP جدید ساخته و بررسی می‌شود،
          سپس آدرس رکوردها به نسخه جدید تغییر می‌کند. فایل اصلی تا زمان بررسی نهایی باقی می‌ماند.
          تصاویر خارجی مثل Unsplash و فایل‌های استفاده‌نشده در این مرحله تغییر نمی‌کنند.
        </div>

        <button
          type="button"
          onClick={handleMigration}
          disabled={isLoading || isError || isMigrating || groups.length === 0}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-PeydaBold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isMigrating ? "در حال بهینه‌سازی..." : "شروع بهینه‌سازی تصاویر قدیمی"}
        </button>
      </section>

      {hasRun && (
        <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div>
            <h2 className="text-base font-PeydaBold text-main">گزارش عملیات</h2>
            <p className="mt-1 text-xs text-muted">
              موفق: {successful.length.toLocaleString("fa-IR")} · ناموفق: {failed.length.toLocaleString("fa-IR")}
              {successful.length > 0 ? ` · کاهش حجم انتقالی: ${formatBytes(totalSaved)}` : ""}
            </p>
          </div>

          <div className="space-y-2">
            {results.map((item, index) => (
              <div key={index} className="rounded-xl border border-border/70 p-3">
                <p className="text-xs font-PeydaBold text-main">{item.label}</p>
                {item.status === "success" ? (
                  <p className="mt-1 text-xs text-emerald-600">
                    {formatBytes(item.oldSize)} ← {formatBytes(item.newSize)}
                    {item.saved > 0 ? ` · ${formatBytes(item.saved)} کاهش` : " · بدون کاهش حجم"}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-rose-500">{item.message}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
