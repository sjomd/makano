import { formatToman } from "@/utils/helpers";

const fmt = (val) => {
  const num = Number(val ?? 0);
  return formatToman ? formatToman(num) : num.toLocaleString("fa-IR");
};

export default function PriceBreakdownBox({ booking }) {
  const {
    base_amount = 0,
    weekend_markup_amount = 0,
    holiday_markup_amount = 0,
    extra_guest_amount = 0,
    discount_amount = 0,

    total_amount,
  } = booking;

  const rows = [
    {
      label: "مبلغ پایه کل",
      value: base_amount,
      show: base_amount > 0,
    },
    {
      label: "مبلغ افزایش آخر هفته",
      value: weekend_markup_amount,
      show: weekend_markup_amount > 0,
    },
    {
      label: "مبلغ افزایش تعطیلات",
      value: holiday_markup_amount,
      show: holiday_markup_amount > 0,
    },
    {
      label: "مبلغ افزایش قیمت مهمان اضافه",
      value: extra_guest_amount,
      show: extra_guest_amount > 0,
    },
    {
      label: "مبلغ تخفیف",
      value: discount_amount,
      show: discount_amount > 0,
    },
  ];

  return (
    <div className="bg-base/80 border border-border rounded-2xl p-3.5 sm:p-4 space-y-2.5 text-xs">
      <div className="flex items-center justify-between pb-2 border-b border-border/60">
        <span className="font-PeydaBold text-main">جزئیات قیمت رزرو</span>
        <span className="text-[11px] text-muted font-PeydaLight">تومان</span>
      </div>

      <div className="space-y-2">
        {rows.map(
          (row) =>
            row.show && (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 text-muted"
              >
                <div className="flex items-center gap-x-1.5 min-w-0">
                  <span className="font-PeydaLight truncate">{row.label}</span>
                  {Number(row.count) > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-card border border-border text-[10px] font-mono text-main shrink-0">
                      {row.count} {row.unit}
                    </span>
                  )}
                </div>
                <span className="font-PeydaMedium text-main shrink-0">
                  {fmt(row.value)} تومان
                </span>
              </div>
            ),
        )}

        {Number(booking?.discount_amount) > 0 && (
          <div className="flex items-center justify-between gap-2 text-emerald-400">
            <span className="font-PeydaLight">تخفیف</span>
            <span className="font-PeydaBold shrink-0">
              -{fmt(booking?.discount_amount)} تومان
            </span>
          </div>
        )}
      </div>

      <div className="pt-2.5 border-t border-border/60 flex items-center justify-between">
        <span className="text-xs sm:text-sm font-PeydaBold text-main">
          قیمت کل
        </span>
        <span className="text-[16px] sm:text-lg font-PeydaBlack text-primary">
          {fmt(total_amount)}{" "}
          <span className="text-[11px] font-PeydaLight text-muted">تومان</span>
        </span>
      </div>
    </div>
  );
}
