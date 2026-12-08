import { HiOutlinePencil, HiOutlineTrash, HiOutlineHome } from "react-icons/hi";

import AdminModal from "../ui/AdminModal";

export default function CityItem({ city, onSelectEdit, onSelectDelete }) {
  const { name, slug, image_url, is_northern, staysCount = 0 } = city;

  return (
    <div className="bg-card md:bg-transparent border md:border-0 md:border-b border-border/60 last:border-b-0 rounded-2xl md:rounded-none p-3.5 md:px-3 md:py-3.5 shadow-md md:shadow-none flex items-center justify-between md:grid md:grid-cols-12 gap-3 hover:bg-base/50 transition-colors">
      <div className="flex items-center gap-3 min-w-0 flex-1 md:col-span-5">
        <div className="w-12 h-12 shrink-0 rounded-xl overflow-hidden bg-base border border-border">
          {image_url ? (
            <img
              src={image_url}
              alt={name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted">
              <HiOutlineHome />
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-1">
          <span className="text-xs sm:text-sm font-PeydaBold text-main truncate block">
            {name}
          </span>

          <span className="text-[10px] text-muted">
            {is_northern ? "شهر شمالی" : "شهر معمولی"}
          </span>

          <span className="text-[10px] text-muted md:hidden block font-mono">
            {slug}
          </span>
        </div>
      </div>

      <span className="hidden md:block md:col-span-3 font-mono text-xs text-muted truncate">
        {slug}
      </span>

      <span className="hidden md:inline-flex md:items-center md:gap-x-1 md:col-span-2 text-xs font-PeydaBold text-main">
        <HiOutlineHome className="text-primary text-sm shrink-0" />
        <span className="font-mono">{staysCount}</span>
      </span>

      <div className="flex items-center justify-end gap-1.5 md:col-span-2 shrink-0">
        <AdminModal.Open opens="city-form">
          <button
            type="button"
            onClick={() => onSelectEdit?.(city)}
            title="ویرایش شهر"
            className="p-2 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-white transition-all cursor-pointer"
          >
            <HiOutlinePencil className="text-sm" />
          </button>
        </AdminModal.Open>

        <AdminModal.Open opens="delete-city">
          <button
            type="button"
            onClick={() => onSelectDelete?.(city)}
            title="حذف شهر"
            className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white transition-all cursor-pointer"
          >
            <HiOutlineTrash className="text-sm" />
          </button>
        </AdminModal.Open>
      </div>
    </div>
  );
}
