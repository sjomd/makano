import { useState } from "react";
import {
  HiOutlinePhotograph,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCollection,
} from "react-icons/hi";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 15 * 1024 * 1024;

export default function StayMediaManager({
  coverImage,
  gallery,
  onCoverChange,
  onAddGallery,
  onRemoveGallery,
}) {
  const [error, setError] = useState("");

  function validateFiles(files) {
    const valid = files.filter(
      (file) => ACCEPTED_TYPES.includes(file.type) && file.size <= MAX_FILE_SIZE,
    );

    if (valid.length !== files.length) {
      setError("فقط تصاویر JPG، PNG و WebP تا حداکثر ۱۵ مگابایت قابل قبول هستند.");
    } else {
      setError("");
    }

    return valid;
  }

  function handleCoverUpload(event) {
    const file = validateFiles(Array.from(event.target.files || []))[0];
    if (file) {
      onCoverChange({ file, preview: URL.createObjectURL(file) });
    }
    event.target.value = "";
  }

  function handleGalleryUpload(event) {
    const files = validateFiles(Array.from(event.target.files || []));
    if (!files.length) return;

    onAddGallery(
      files.map((file) => ({
        id: "new-" + crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
      })),
    );
    event.target.value = "";
  }

  return (
    <div className="space-y-5 rounded-[28px] border border-border bg-card p-5 shadow-xl">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-x-1.5 text-xs font-PeydaBold text-main">
            <HiOutlinePhotograph className="text-[16px] text-primary" />
            عکس اصلی اقامتگاه
          </span>
          {coverImage && (
            <button
              type="button"
              onClick={() => onCoverChange(null)}
              className="cursor-pointer text-[11px] text-rose-400 hover:underline"
            >
              حذف تصویر
            </button>
          )}
        </div>

        <label className="group relative block h-52 cursor-pointer overflow-hidden rounded-2xl border border-dashed border-border bg-base transition-all hover:border-primary/60">
          {coverImage?.preview ? (
            <>
              <img src={coverImage.preview} alt="تصویر اصلی اقامتگاه" className="h-full w-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="rounded-xl bg-card/90 px-3.5 py-2 text-xs font-PeydaBold text-main">تغییر عکس اصلی</span>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-muted">
              <HiOutlinePhotograph className="text-3xl text-primary" />
              <span className="text-xs font-PeydaBold text-main">انتخاب عکس اصلی</span>
              <span className="text-[10px]">JPG، PNG یا WebP · حداکثر ۱۵ مگابایت</span>
            </div>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverUpload} className="hidden" />
        </label>
      </div>

      <div className="space-y-2.5 border-t border-border/60 pt-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-x-1.5 text-xs font-PeydaBold text-main">
            <HiOutlineCollection className="text-[16px] text-primary" />
            گالری تصاویر ({gallery.length})
          </span>
          <label className="flex cursor-pointer items-center gap-x-1 text-[11px] font-PeydaBold text-primary hover:underline">
            <HiOutlinePlus className="text-sm" />
            افزودن عکس
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleGalleryUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {gallery.map((image) => (
            <div key={image.id} className="group relative h-24 overflow-hidden rounded-xl border border-border bg-base">
              <img src={image.preview} alt="تصویر گالری" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemoveGallery(image)}
                title="حذف از گالری"
                className="absolute left-1.5 top-1.5 cursor-pointer rounded-lg bg-black/70 p-1.5 text-xs text-rose-400 transition-all hover:bg-rose-500 hover:text-white"
              >
                <HiOutlineTrash />
              </button>
            </div>
          ))}
          <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-base text-muted transition-all hover:border-primary/60 hover:text-primary">
            <HiOutlinePlus className="text-lg" />
            <span className="text-[10px] font-PeydaBold">آپلود</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleGalleryUpload} className="hidden" />
          </label>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
