export default function BookingDetailsModal({
  payload: booking,
  onCloseModal,
}) {
  if (!booking) return null;

  return (
    <div className="space-y-4">
      <div className="border-b border-border/60 pb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-PeydaBlack text-main">
            جزئیات رزرو{" "}
            <span className="font-mono text-primary">{booking.code}</span>
          </h3>
          <p className="text-[11px] text-muted font-PeydaLight mt-0.5">
            {booking.stayTitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="bg-base border border-border/70 rounded-2xl p-3 space-y-1">
          <span className="text-[11px] text-muted block">رزروکننده</span>
          <span className="font-PeydaBold text-main">{booking.guestName}</span>
        </div>

        <div className="bg-base border border-border/70 rounded-2xl p-3 space-y-1">
          <span className="text-[11px] text-muted block">شماره تماس</span>
          <span className="font-mono text-main">{booking.phone || "—"}</span>
        </div>

        <div className="bg-base border border-border/70 rounded-2xl p-3 space-y-1">
          <span className="text-[11px] text-muted block">بازه زمانی</span>
          <span className="font-PeydaBold text-main">{booking.dateRange}</span>
        </div>

        <div className="bg-base border border-border/70 rounded-2xl p-3 space-y-1">
          <span className="text-[11px] text-muted block">
            تعداد نفرات و مبلغ
          </span>
          <span className="font-PeydaBold text-main">
            {booking.guests ?? 1} نفر ·{" "}
            {Number(booking.price || 0).toLocaleString("fa-IR")} تومان
          </span>
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onCloseModal}
          className="px-4 py-2 rounded-2xl bg-base border border-border text-xs font-PeydaBold text-muted hover:text-main transition-all cursor-pointer"
        >
          بستن
        </button>
      </div>
    </div>
  );
}
