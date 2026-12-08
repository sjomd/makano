import { Link } from "react-router";
import {
  HiOutlinePencil,
  HiOutlineLocationMarker,
  HiOutlineEye,
  HiOutlineEyeOff,
} from "react-icons/hi";
import { getStayStatus } from "./staysData";
import { formatToman } from "@/utils/helpers";

export default function StayItem({ stay, onToggleStatus, isUpdating }) {
  const { id, title, cities, price_per_night, is_active } = stay;
  const status = getStayStatus(is_active);
  const detailUrl = "/admin/stays/" + id;

  return (
    <div className="bg-card md:bg-transparent border md:border-0 md:border-b border-border/60 last:border-b-0 rounded-2xl md:rounded-none p-3.5 md:px-3 md:py-3.5 shadow-md md:shadow-none flex items-center justify-between md:grid md:grid-cols-12 gap-3 hover:bg-base/50 transition-colors">
      <span className="hidden md:block md:col-span-2 font-mono text-xs text-muted">
        {id}
      </span>

      <Link to={detailUrl} className="min-w-0 flex-1 md:col-span-4 space-y-1 md:space-y-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-PeydaBold text-main hover:text-primary truncate transition-colors">
            {title}
          </span>
          <span className={"md:hidden px-2 py-0.5 rounded-full text-[10px] font-PeydaBold border shrink-0 " + status.className}>
            {status.label}
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted md:hidden">
          <span className="inline-flex items-center gap-x-1">
            <HiOutlineLocationMarker className="text-primary text-xs" />
            {cities?.name || "بدون شهر"} · <span className="font-mono">{id}</span>
          </span>
          <span className="font-mono font-bold text-main">
            {Number(price_per_night).toLocaleString("fa-IR")}{" "}
            <span className="text-[10px] font-normal text-muted">تومان</span>
          </span>
        </div>
      </Link>

      <span className="hidden md:block md:col-span-2 text-xs text-muted">
        {cities?.name || "—"}
      </span>
      <span className="hidden md:block md:col-span-2 font-mono text-xs font-bold text-main">
        {formatToman(price_per_night)}
      </span>
      <div className="hidden md:block md:col-span-1">
        <span className={"inline-flex px-2.5 py-1 rounded-full text-[10px] font-PeydaBold border " + status.className}>
          {status.label}
        </span>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-end gap-1.5 md:col-span-1 shrink-0">
        <Link
          to={detailUrl}
          title="مدیریت اقامتگاه"
          aria-label="مدیریت اقامتگاه"
          className="p-2 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-white transition-all"
        >
          <HiOutlinePencil className="text-sm" />
        </Link>
        <button
          type="button"
          onClick={() => onToggleStatus(stay)}
          disabled={isUpdating}
          title={is_active ? "غیرفعال کردن اقامتگاه" : "فعال کردن اقامتگاه"}
          aria-label={is_active ? "غیرفعال کردن اقامتگاه" : "فعال کردن اقامتگاه"}
          className="p-2 rounded-xl bg-base border border-border text-muted hover:text-primary hover:border-primary/40 transition-all cursor-pointer disabled:opacity-50"
        >
          {is_active ? <HiOutlineEyeOff className="text-sm" /> : <HiOutlineEye className="text-sm" />}
        </button>
      </div>
    </div>
  );
}
