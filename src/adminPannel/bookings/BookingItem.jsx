import { HiOutlineEye } from "react-icons/hi";
import AdminModal from "../ui/AdminModal";
import { formatPersianDateRange } from "@/utils/dateUtils";
import { formatToman } from "@/utils/helpers";

const STATUS_STYLE = {
  cancelled_by_host: {
    label: "لغو شده توسط میزبان",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  cancelled_by_user: {
    label: "لغو شده توسط مسافر",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  expired: {
    label: "پایان مهلت پرداخت",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  pending_payment: {
    label: "در انتظار پرداخت",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  paid: {
    label: "پرداخت شده",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  awaiting_checkin: {
    label: "انتظار ورود",
    cls: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  checked_in: {
    label: "وارد شده",
    cls: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  },
  completed: {
    label: "تمام شده",
    cls: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  },
};
export default function BookingItem({ booking }) {
  const badge = STATUS_STYLE[booking.status] ?? {
    label: booking.status,
    cls: "bg-base text-muted border-border",
  };

  return (
    <div className="bg-card border border-border hover:border-primary/40 rounded-[22px] p-3.5 sm:px-5 sm:py-4 transition-all shadow-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
        {/* کد رزرو + نام رزروکننده + اقامتگاه (بازه زیر اقامتگاه در سایزهای بزرگ) */}
        <div className="min-w-0 flex-1 grid grid-cols-1 md:grid-cols-12 md:items-center gap-2 md:gap-3">
          <div className="flex items-center justify-between md:justify-start gap-2 md:col-span-4 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-lg bg-base border border-border font-mono text-[11px] text-primary shrink-0">
                {booking.booking_code}
              </span>
              <span className="text-xs sm:text-sm font-PeydaBold text-main truncate">
                {booking.customer.full_name}
              </span>
            </div>

            {/* وضعیت در موبایل */}
            <span
              className={`md:hidden px-2.5 py-0.5 rounded-full text-[10px] font-PeydaBold border shrink-0 ${badge.cls}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="md:col-span-5 min-w-0">
            <p className="hidden md:block text-xs sm:text-sm font-PeydaBold text-main truncate">
              {booking.stays.title}
            </p>
            <p className="hidden md:block text-[11px] text-muted font-PeydaLight mt-0.5">
              {formatPersianDateRange(booking.check_in, booking.check_out)}
            </p>
            <p className="md:hidden text-[11px] text-muted truncate">
              {booking.stays.title}
            </p>
          </div>

          {/* وضعیت در دسکتاپ */}
          <div className="hidden md:flex md:col-span-3 md:justify-center">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-PeydaBold border whitespace-nowrap ${badge.cls}`}
            >
              {badge.label}
            </span>
          </div>
        </div>

        {/* قیمت + بازه زمانی در موبایل (زیر قیمت) + دکمه جزئیات */}
        <div className="flex items-center justify-between md:justify-end gap-3 pt-2.5 md:pt-0 border-t md:border-t-0 border-border/60 shrink-0">
          <div className="flex flex-col items-start md:items-end">
            <span className="text-xs sm:text-sm font-PeydaBold text-main">
              {formatToman(booking.total_amount)}{" "}
              <span className="text-[10px] font-PeydaLight text-muted">
                تومان
              </span>
            </span>
            {/* بازه زمانی در سایزهای کوچک دقیقاً زیر قیمت */}
            <span className="md:hidden text-[11px] text-muted font-PeydaLight mt-0.5">
              {formatPersianDateRange(booking.check_in, booking.check_out)}
            </span>
          </div>

          <AdminModal.Open name="booking-details" payload={booking}>
            <button
              type="button"
              className="px-3 py-2 rounded-xl bg-base hover:bg-primary/15 border border-border hover:border-primary/40 text-xs font-PeydaBold text-main hover:text-primary inline-flex items-center gap-x-1.5 transition-all cursor-pointer shrink-0"
            >
              <HiOutlineEye className="text-sm" />
              <span>جزئیات</span>
            </button>
          </AdminModal.Open>
        </div>
      </div>
    </div>
  );
}
