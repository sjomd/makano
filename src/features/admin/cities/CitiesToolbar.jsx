import { HiOutlineSearch, HiOutlinePlus } from "react-icons/hi";
import AdminModal from "../ui/AdminModal";

export default function CitiesToolbar({
  search,
  onSearchChange,
  onOpenCreate,
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="relative flex-1 max-w-md">
        <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-[16px] pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="جستجوی نام شهر، استان یا اسلاگ..."
          className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
        />
      </div>

      <AdminModal.Open opens="city-form">
        <button
          type="button"
          onClick={onOpenCreate}
          className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-4 py-2.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-x-1.5 cursor-pointer shrink-0"
        >
          <HiOutlinePlus className="text-base" />
          <span>افزودن شهر</span>
        </button>
      </AdminModal.Open>
    </div>
  );
}
