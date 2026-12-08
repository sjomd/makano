import { calcNights, formatPersianDateRange } from "@/utils/dateUtils";
import { formatToman } from "@/utils/helpers";
import {
  HiCheck,
  HiX,
  HiOutlinePhone,
  HiOutlineUsers,
  HiOutlineCalendar,
  HiExclamation,
} from "react-icons/hi";

import AdminModal from "../ui/AdminModal";
import RejectRequestForm from "./RejectRequestForm";
import { useApproveBooking } from "@/hooks/bookings/useApproveBooking";

export default function RequestCardSlide({ request }) {
  const {
    id,
    booking_code,
    guestName,
    phone,
    check_in: checkIn,
    check_out: checkOut,
    guest_count,
    total_amount,
    hasConflict,
    conflictReason,
    note,
  } = request;
  console.log(conflictReason);

  const { approve, isPending } = useApproveBooking();

  const isApproveDisabled = isPending || hasConflict;

  return (
    <article
      className={`snap-start shrink-0 w-68.75 sm:w-75 bg-base border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all ${
        hasConflict
          ? "border-amber-500/30"
          : "border-border hover:border-primary/50"
      }`}
    >
      <div className="space-y-3">
        {/* هدر کارت */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-PeydaBold text-main truncate">
              {guestName}
            </h4>

            <a
              href={`tel:${phone}`}
              className="inline-flex items-center gap-x-1 text-[11px] text-muted hover:text-primary font-mono mt-0.5"
            >
              <HiOutlinePhone className="text-xs" />
              <span className="dir-ltr">{phone}</span>
            </a>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-[10px] font-mono text-muted bg-card px-2 py-0.5 rounded-lg border border-border/70">
              {booking_code}
            </span>

            {hasConflict && (
              <span className="inline-flex items-center gap-x-0.5 text-[10px] font-PeydaBold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">
                <HiExclamation className="text-xs" />
                <span>تداخل تاریخ</span>
              </span>
            )}
          </div>
        </div>

        {/* بازه تاریخ و تعداد نفرات */}
        <div className="bg-card/80 border border-border/60 rounded-xl p-2.5 space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between text-main">
            <span className="inline-flex items-center gap-x-1 text-muted">
              <HiOutlineCalendar className="text-primary text-sm" />
              <span>{formatPersianDateRange(checkIn, checkOut)}</span>
            </span>

            <span className="font-PeydaBold text-primary">
              {calcNights(checkIn, checkOut)} شب
            </span>
          </div>

          <div className="flex items-center justify-between text-muted">
            <span className="inline-flex items-center gap-x-1">
              <HiOutlineUsers className="text-primary text-sm" />
              <span>{guest_count} نفر مهمان</span>
            </span>

            <span className="font-mono font-bold text-main text-xs">
              {formatToman(total_amount)}
              <span className="text-[10px] font-normal text-muted mr-1">
                تومان
              </span>
            </span>
          </div>
        </div>

        {/* پیام تداخل */}
        {hasConflict && (
          <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-2.5 py-2">
            <HiExclamation className="text-amber-400 text-sm shrink-0 mt-0.5" />

            <p className="text-[11px] text-amber-400 leading-5">
              {conflictReason}
            </p>
          </div>
        )}

        {/* یادداشت مهمان */}
        {note && (
          <p className="text-[11px] text-muted font-PeydaLight bg-card/40 rounded-xl px-2.5 py-2 line-clamp-2 leading-5">
            {note}
          </p>
        )}
      </div>

      {/* دکمه‌های تأیید و رد */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={isApproveDisabled}
          onClick={() => approve(id)}
          title={hasConflict ? conflictReason : "تأیید درخواست رزرو"}
          className={`py-2 rounded-xl text-xs font-PeydaBold flex items-center justify-center gap-x-1 transition-all ${
            isApproveDisabled
              ? "bg-gray-500/10 text-gray-500 cursor-not-allowed opacity-60"
              : "bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white cursor-pointer"
          }`}
        >
          <HiCheck className="text-sm" />
          <span>{hasConflict ? "غیرقابل تأیید" : "تأیید"}</span>
        </button>

        <AdminModal>
          <AdminModal.Open opens="reject-booking">
            <button
              disabled={isPending}
              type="button"
              className="py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white text-xs font-PeydaBold flex items-center justify-center gap-x-1 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <HiX className="text-sm" />
              <span>رد</span>
            </button>
          </AdminModal.Open>

          <AdminModal.Window name="reject-booking">
            <RejectRequestForm reqId={id} />
          </AdminModal.Window>
        </AdminModal>
      </div>
    </article>
  );
}
