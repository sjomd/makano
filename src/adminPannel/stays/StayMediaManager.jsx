import {
  HiOutlinePhotograph,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCollection,
} from "react-icons/hi";

export default function StayMediaManager({
  coverImage,
  gallery,
  onCoverChange,
  onAddGallery,
  onRemoveGallery,
}) {
  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onCoverChange({ file, preview: URL.createObjectURL(file) });
  };

  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const mapped = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    onAddGallery(mapped);
  };

  return (
    <div className="bg-card border border-border rounded-[28px] p-5 space-y-5 shadow-xl">
      {/* عکس اصلی (Cover) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-PeydaBold text-main flex items-center gap-x-1.5">
            <HiOutlinePhotograph className="text-primary text-[16px]" />
            <span>عکس اصلی اقامتگاه</span>
          </span>
          {coverImage && (
            <button
              type="button"
              onClick={() => onCoverChange(null)}
              className="text-[11px] text-rose-400 hover:underline cursor-pointer"
            >
              حذف تصویر
            </button>
          )}
        </div>

        <label className="relative block h-52 rounded-2xl bg-base border border-dashed border-border hover:border-primary/60 overflow-hidden cursor-pointer transition-all group">
          {coverImage?.preview ? (
            <>
              <img
                src={coverImage.preview}
                alt="تصویر اصلی"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="px-3.5 py-2 rounded-xl bg-card/90 text-xs font-PeydaBold text-main">
                  تغییر عکس اصلی
                </span>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted gap-1.5 px-4 text-center">
              <HiOutlinePhotograph className="text-3xl text-primary" />
              <span className="text-xs font-PeydaBold text-main">
                انتخاب عکس اصلی
              </span>
              <span className="text-[10px]">فرمت‌های JPG، PNG یا WebP</span>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleCoverUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* گالری تصاویر */}
      <div className="space-y-2.5 pt-2 border-t border-border/60">
        <div className="flex items-center justify-between">
          <span className="text-xs font-PeydaBold text-main flex items-center gap-x-1.5">
            <HiOutlineCollection className="text-primary text-[16px]" />
            <span>گالری تصاویر ({gallery.length})</span>
          </span>
          <label className="text-[11px] font-PeydaBold text-primary hover:underline flex items-center gap-x-1 cursor-pointer">
            <HiOutlinePlus className="text-sm" />
            <span>افزودن عکس</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {gallery.map((img) => (
            <div
              key={img.id}
              className="relative h-24 rounded-xl overflow-hidden border border-border group bg-base"
            >
              <img
                src={img.preview}
                alt="گالری"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveGallery(img.id)}
                title="حذف از گالری"
                className="absolute top-1.5 left-1.5 p-1.5 rounded-lg bg-black/70 text-rose-400 hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
              >
                <HiOutlineTrash className="text-xs" />
              </button>
            </div>
          ))}

          <label className="h-24 rounded-xl bg-base border border-dashed border-border hover:border-primary/60 flex flex-col items-center justify-center text-muted hover:text-primary gap-1 cursor-pointer transition-all">
            <HiOutlinePlus className="text-lg" />
            <span className="text-[10px] font-PeydaBold">آپلود</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
