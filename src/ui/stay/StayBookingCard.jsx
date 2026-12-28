import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  HiOutlineCalendar,
  HiOutlineUsers,
  HiOutlineClock,
  HiOutlineShieldCheck,
  HiPlus,
  HiMinus,
  HiChevronDown,
} from "react-icons/hi";
import AppCalendar from "../AppCalendar";
import { Skeleton } from "@/ui/Skeletons";
import BookingInvoice from "./BookingInvoice";
import { useBookingStore } from "./useBookingStore";
import { useGetSettings } from "@/hooks/settings/useGetSettings";
import {
  calculateDiscountPrice,
  calculateExtraGuests,
  calculateSurcharge,
  formatToman,
} from "@/utils/helpers";
import { calculateNightsBreakdown, formatJalaliRange } from "@/utils/dateUtils";
import useCreateBooking from "./useCreateBooking";
import { useNavigate } from "react-router";
import useAuth from "@/hooks/auth/useAuth";
import { getStayUnavailableDates } from "@/services/bookingsApi";

export default function StayBookingCard({ stay }) {
  // ۱. فراخوانی تمام هوک‌ها در بالاترین سطح (رعایت Rules of Hooks)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isBookingSheetOpen, setIsBookingSheetOpen] = useState(false);

  useEffect(() => {
    if (!isBookingSheetOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsBookingSheetOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isBookingSheetOpen]);
  const { checkIn, checkOut, guests, setGuests, setDates } = useBookingStore();
  const { settings, isLoading: isLoadingSettings } = useGetSettings();
  const navigate = useNavigate();
  const { createBooking, isPending: isBookingPending } = useCreateBooking();
  const {
    data: unavailableRanges = [],
    isLoading: isLoadingUnavailableDates,
    isError: hasUnavailableDatesError,
  } = useQuery({
    queryKey: ["stay-unavailable-dates", stay?.id],
    queryFn: () => getStayUnavailableDates(stay.id),
    enabled: Boolean(stay?.id),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
  // استخراج ایمن مقادیر با مقادیر پیش‌فرض (جلوگیری از کرش در صورت نبودن stay)
  const {
    price_per_night = 0,
    discount = 0,
    capacity = 1,
    extra_capacity = 0,
  } = stay || {};

  const maxCapacity = capacity + extra_capacity;
  const appSettings = settings;

  // محاسبه قیمت پایه هر شب (با احتساب تخفیف)
  const finalPricePerNight = useMemo(() => {
    return discount
      ? calculateDiscountPrice(price_per_night, discount)
      : price_per_night;
  }, [price_per_night, discount]);

  // ۲. مغز متفکر محاسبات فاکتور (با Dependency Array کامل)
  const invoiceData = useMemo(() => {
    if (!checkIn || !checkOut) return null;

    const {
      normalNights = 0,
      weekendNights = 0,
      holidayNights = 0,
      totalNights = 0,
    } = calculateNightsBreakdown(checkIn, checkOut);

    if (totalNights <= 0) return null;

    // استخراج درصدها و هزینه‌ها از تنظیمات به صورت ایمن
    const weekendPercent = appSettings?.weekend_markup_percent || 0;
    const holidayPercent = appSettings?.holiday_markup_percent || 0;
    const extraGuestFee = appSettings?.extraGuest_markup_percent || 0;

    // محاسبه مبالغ هر بخش
    const normalTotal = normalNights * finalPricePerNight;
    const weekendTotal = calculateSurcharge(
      finalPricePerNight,
      weekendPercent,
      weekendNights,
    );
    const holidayTotal = calculateSurcharge(
      finalPricePerNight,
      holidayPercent,
      holidayNights,
    );

    const extraGuestsCount = Math.max(0, guests - capacity);
    const extraGuestsTotal = calculateExtraGuests(
      extraGuestsCount,
      extraGuestFee,
      totalNights,
    );

    const totalPayable =
      normalTotal + weekendTotal + holidayTotal + extraGuestsTotal;

    return {
      totalNights,
      normalNights,
      normalTotal,
      weekendNights,
      weekendPercent,
      weekendTotal,
      holidayNights,
      holidayPercent,
      holidayTotal,
      extraGuestsCount,
      extraGuestFee,
      extraGuestsTotal,
      totalPayable,
    };
  }, [checkIn, checkOut, guests, capacity, finalPricePerNight, appSettings]);
  const { user } = useAuth();
  // ۳. حالا بعد از هوک‌ها، وضعیت لودینگ را چک می‌کنیم
  if (!stay || isLoadingSettings) {
    return (
      <div className="w-full lg:max-w-md xl:max-w-lg mx-auto rounded-[28px] border border-border bg-card p-5 shadow-2xl sm:p-6" role="status" aria-label="در حال بارگذاری اطلاعات رزرو">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-5">
          <div className="w-full space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-9 w-9 rounded-xl" />
        </div>
        <div className="space-y-3.5">
          <Skeleton className="h-[72px] w-full rounded-2xl" />
          <Skeleton className="h-[72px] w-full rounded-2xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
        <div className="mt-5 space-y-3 border-t border-border pt-4">
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      </div>
    );
  }

  const formattedDate = formatJalaliRange(checkIn, checkOut);

  function handleBookingAction() {
    if (!user) {
      navigate("/login");
      return;
    }

    if (isLoadingUnavailableDates || hasUnavailableDatesError) return;
    if (!invoiceData) {
      setIsCalendarOpen(true);
      return;
    }
    if (guests < 1 || guests > maxCapacity) return;

    createBooking({
      stayId: stay.id,
      checkIn,
      checkOut,
      guestCount: guests,
    });
  }
  return (
    <>
      <button type="button" onClick={() => setIsBookingSheetOpen(true)} className="lg:hidden fixed inset-x-0 bottom-0 z-[60] flex items-center justify-between gap-4 border-t border-border bg-card/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] text-right shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur-xl" aria-label="انتخاب تاریخ و تعداد مسافران">
        <span className="flex min-w-0 flex-col">
          <span className="text-[10px] text-muted">شروع قیمت هر شب</span>
          <span className="truncate text-base font-PeydaBlack text-main">{formatToman(finalPricePerNight)} تومان</span>
        </span>
        <span className="shrink-0 rounded-xl bg-primary px-5 py-3 text-xs font-PeydaBold text-white">انتخاب تاریخ و نفرات</span>
      </button>
      {isBookingSheetOpen && <button type="button" aria-label="بستن پنجره رزرو" onClick={() => setIsBookingSheetOpen(false)} className="lg:hidden fixed inset-0 z-[70] bg-black/45 backdrop-blur-[2px]" />}
      <div className={`${isBookingSheetOpen ? "fixed inset-x-0 top-0 bottom-0 z-[80] h-dvh max-h-dvh overflow-y-auto rounded-none pb-[env(safe-area-inset-bottom)] animate-slide-up lg:sticky lg:top-28 lg:h-auto lg:max-h-none lg:overflow-visible lg:rounded-[28px] lg:pb-0" : "hidden lg:block"} w-full lg:max-w-md xl:max-w-lg bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-2xl mx-auto`}>
        <div className="mb-3 flex items-center justify-between lg:hidden">
          <span className="font-PeydaBold text-main">جزئیات رزرو</span>
          <button type="button" onClick={() => setIsBookingSheetOpen(false)} className="rounded-full bg-base px-3 py-2 text-xs text-muted">بستن</button>
        </div>
      {/* ۱. هدر قیمت و نشانگر بازدید */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 pb-5 border-b border-border">
        <div className="flex flex-col items-start w-full sm:w-auto">
          <span className="text-[11px] text-muted block mb-1 font-PeydaLight">
            شروع قیمت هر شب
          </span>
          <div className="flex items-baseline gap-x-1.5">
            <span className="text-2xl sm:text-3xl font-PeydaBold text-main tracking-tight">
              {formatToman(finalPricePerNight)}
            </span>
            <span className="text-xs text-muted font-PeydaLight">تومان</span>
          </div>

          {discount > 0 && (
            <div className="flex items-center gap-x-2 mt-1">
              <span className="bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-PeydaBold px-2 py-0.5 rounded-lg">
                {discount}% تخفیف
              </span>
              <span className="text-xs text-muted line-through">
                {formatToman(price_per_night)}
              </span>
            </div>
          )}
        </div>

      </div>

      {/* ۲. کنترلرها و فرم */}
      <div className="space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3.5">
          {/* انتخابگر تاریخ */}
          <div
            onClick={() => setIsCalendarOpen((prev) => !prev)}
            className={`bg-base hover:opacity-90 border ${
              isCalendarOpen ? "border-primary" : "border-border"
            } rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all duration-200`}
          >
            <div className="flex items-center gap-x-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <HiOutlineCalendar className="text-lg" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-[11px] text-muted block mb-0.5 font-PeydaLight">
                  تاریخ اقامت
                </span>
                <span className="text-xs sm:text-sm font-PeydaBold text-main">
                  {formattedDate || "انتخاب کنید"}
                </span>
              </div>
            </div>
            <HiChevronDown
              className={`text-muted text-lg shrink-0 transition-transform duration-300 ${
                isCalendarOpen ? "rotate-180 text-primary" : ""
              }`}
            />
          </div>

          {/* انتخابگر تعداد نفرات */}
          <div className="bg-base border border-border rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-x-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <HiOutlineUsers className="text-lg" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-xs sm:text-sm font-PeydaBold text-main block">
                  تعداد مسافران
                </span>
                <span className="text-[9px] sm:text-[10px] text-muted block mt-0.5 font-PeydaLight">
                  {capacity} نفر استاندارد
                  {extra_capacity > 0 && ` (+${extra_capacity} نفر اضافه)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-x-2 bg-card border border-border p-1.5 rounded-xl shrink-0">
              <button
                type="button"
                disabled={guests >= maxCapacity}
                onClick={() => setGuests(Math.min(maxCapacity, guests + 1))}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-base border border-border hover:bg-primary hover:text-white active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-main flex items-center justify-center transition-all cursor-pointer"
              >
                <HiPlus className="text-xs" />
              </button>
              <span className="text-sm font-PeydaBold text-main min-w-[16px] sm:min-w-[20px] text-center tabular-nums">
                {guests}
              </span>
              <button
                type="button"
                disabled={guests <= 1}
                onClick={() => setGuests(Math.max(1, guests - 1))}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-base border border-border hover:bg-primary hover:text-white active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-main flex items-center justify-center transition-all cursor-pointer"
              >
                <HiMinus className="text-xs" />
              </button>
            </div>
          </div>
        </div>

        {/* ۳. تقویم */}
        {isCalendarOpen && (
          <div className="pt-2 pb-1 animate-fadeIn">
            <div className="bg-base border border-border rounded-2xl p-2 sm:p-3 overflow-hidden shadow-inner">
              <AppCalendar
                getDayPrice={(_dateStr, _date, { isWeekend, isOfficialHoliday }) => {
                  const weekendPercent = appSettings?.weekend_markup_percent || 0;
                  const holidayPercent = appSettings?.holiday_markup_percent || 0;
                  const extraGuestFee = appSettings?.extraGuest_markup_percent || 0;
                  const extraGuestsCount = Math.max(0, guests - capacity);
                  const basePrice = isOfficialHoliday
                    ? calculateSurcharge(finalPricePerNight, holidayPercent)
                    : isWeekend
                      ? calculateSurcharge(finalPricePerNight, weekendPercent)
                      : finalPricePerNight;

                  return {
                    price: Math.round(basePrice + extraGuestsCount * extraGuestFee),
                  };
                }}
                unavailableRanges={unavailableRanges}
                customState={{
                  checkIn,
                  checkOut,
                  setDates: (start, end) => {
                    setDates(start, end);
                    if (start && end) {
                      setTimeout(() => setIsCalendarOpen(false), 250);
                    }
                  },
                }}
              />
              {isLoadingUnavailableDates && (
                <p className="mt-2 text-xs text-muted" role="status">
                  در حال بررسی تاریخ‌های رزروشده...
                </p>
              )}
              {hasUnavailableDatesError && (
                <p className="mt-2 text-xs text-red-500" role="alert">
                  دریافت وضعیت تقویم ناموفق بود. لطفاً صفحه را تازه‌سازی کنید.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ۴. کامپوننت فاکتور */}
        <BookingInvoice invoice={invoiceData} />

        {/* ۵. دکمه اکشن نهایی */}
        <button
          onClick={handleBookingAction}
          type="button"
          disabled={
            isBookingPending ||
            isLoadingSettings ||
            isLoadingUnavailableDates ||
            hasUnavailableDatesError
          }
          className="w-full bg-primary hover:bg-primary-hover text-white font-PeydaBold py-3.5 rounded-2xl shadow-lg shadow-primary/20 active:scale-[0.99] transition-all cursor-pointer text-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isBookingPending
            ? "در حال ثبت درخواست..."
            : invoiceData
              ? "ثبت درخواست رزرو"
              : "انتخاب تاریخ اقامت"}
        </button>
      </div>

      {/* ۶. فوتر تضمین */}
      <div className="mt-5 space-y-2 pt-4 border-t border-border text-[11px] text-muted">
        <div className="flex items-start gap-x-2">
          <HiOutlineClock className="text-amber-500 dark:text-amber-400 text-base shrink-0 mt-0.5" />
          <p className="leading-relaxed text-right">
            پس از تایید، تقویم به مدت{" "}
            <strong className="text-main">۳۰ دقیقه</strong> برای تکمیل پرداخت شما
            قفل می‌شود.
          </p>
        </div>
        <div className="flex items-center gap-x-2">
          <HiOutlineShieldCheck className="text-emerald-500 dark:text-emerald-400 text-base shrink-0" />
          <span>ضمانت تحویل اقامتگاه منطبق با تصاویر و مشخصات</span>
        </div>
      </div>
      </div>
    </>
  );
}
