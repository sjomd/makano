import { useEffect, useRef, useState } from "react";
import { HiOutlinePhotograph, HiOutlineX } from "react-icons/hi";

const EMPTY_CITY = {
  name: "",
  slug: "",
  isNorthern: false,
};

const toSlug = (str) =>
  str
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "");

export default function CityFormModal({
  city,
  onSave,
  onClose,
  isPending = false,
}) {
  const [form, setForm] = useState(EMPTY_CITY);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    setForm(
      city
        ? {
            name: city.name ?? "",
            slug: city.slug ?? "",
            isNorthern: city.is_northern ?? false,
          }
        : EMPTY_CITY,
    );

    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(false);
    setError("");
  }, [city]);

  // Release preview URL when it changes or component unmounts
  useEffect(() => {
    if (!previewUrl) return;

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("فرمت تصویر باید JPG، PNG یا WebP باشد.");
      event.target.value = "";
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("حجم تصویر نباید بیشتر از ۱۵ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveImage(false);
  }

  function handleRemoveImage() {
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();
    const slug = toSlug(form.slug || name);

    if (!name) {
      setError("نام شهر را وارد کنید.");
      return;
    }

    if (!slug) {
      setError("اسلاگ معتبر وارد کنید.");
      return;
    }

    try {
      await onSave?.({
        name,
        slug,
        isNorthern: form.isNorthern,
        imageFile,
        removeImage,
        currentImageUrl: city?.image_url ?? null,
      });
    } catch {
      // Error notification is handled by mutation hook.
      return;
    }
    onClose?.();
  }

  const inputCls =
    "w-full bg-card border border-border focus:border-primary rounded-2xl px-3.5 py-3 text-xs text-main outline-none transition-all";

  const imageSource = previewUrl || (!removeImage ? city?.image_url : null);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Image */}
      <div className="space-y-2">
        <label className="text-xs font-PeydaMedium text-main">تصویر شهر</label>

        <div className="relative w-full h-44 rounded-2xl border border-border bg-card overflow-hidden">
          {imageSource ? (
            <img
              src={imageSource}
              alt={form.name || "تصویر شهر"}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted">
              <HiOutlinePhotograph className="text-3xl" />
              <span className="text-xs">تصویری انتخاب نشده</span>
            </div>
          )}

          {imageSource && (
            <button
              type="button"
              onClick={handleRemoveImage}
              disabled={isPending}
              className="absolute top-3 left-3 p-2 rounded-xl bg-black/60 text-white hover:bg-rose-500 transition-colors"
              title="حذف تصویر"
            >
              <HiOutlineX />
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          disabled={isPending}
          className="hidden"
          id="city-image-input"
        />

        <label
          htmlFor="city-image-input"
          className={`block text-center rounded-xl border border-dashed border-border p-3 text-xs text-muted cursor-pointer hover:border-primary hover:text-primary transition-colors ${
            isPending ? "opacity-50 pointer-events-none" : ""
          }`}
        >
          {imageSource ? "تغییر تصویر" : "انتخاب تصویر"}
        </label>

        <p className="text-[10px] text-muted">
          JPG، PNG یا WebP · حداکثر ۱۵ مگابایت
        </p>
      </div>

      {/* Name */}
      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted">نام شهر</label>

        <input
          value={form.name}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              name: e.target.value,
            }))
          }
          placeholder="مثلاً رامسر"
          className={inputCls}
          disabled={isPending}
        />
      </div>

      {/* Slug */}
      <div className="space-y-1.5">
        <label className="text-xs font-PeydaMedium text-muted">
          اسلاگ آدرس
        </label>

        <input
          dir="ltr"
          value={form.slug}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              slug: e.target.value,
            }))
          }
          placeholder="ramsar"
          className={`${inputCls} text-left font-mono`}
          disabled={isPending}
        />
      </div>

      {/* Northern city */}
      <label className="flex items-center gap-2 text-xs text-main cursor-pointer">
        <input
          type="checkbox"
          checked={form.isNorthern}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              isNorthern: e.target.checked,
            }))
          }
          disabled={isPending}
          className="accent-primary"
        />
        این شهر در دسته شهرهای شمالی قرار دارد.
      </label>

      {error && (
        <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border/60">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="px-4 py-2.5 rounded-2xl bg-card border border-border text-xs text-muted"
        >
          انصراف
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 rounded-2xl bg-primary text-white text-xs font-PeydaBold disabled:opacity-50"
        >
          {isPending ? "در حال ذخیره..." : city ? "ذخیره تغییرات" : "ثبت شهر"}
        </button>
      </div>
    </form>
  );
}
