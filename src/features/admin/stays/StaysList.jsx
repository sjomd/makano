import StayItem from "./StayItem";

export default function StaysList({ stays, onToggleStatus, isUpdating }) {
  if (!stays.length) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-1 shadow-xl">
        <p className="text-xs sm:text-sm font-PeydaBold text-main">
          اقامتگاهی با این مشخصات یافت نشد
        </p>
        <p className="text-[11px] text-muted font-PeydaLight">
          فیلتر یا عبارت جستجو را تغییر دهید.
        </p>
      </div>
    );
  }

  return (
    <div className="md:bg-card md:border md:border-border md:rounded-[28px] md:p-5 md:shadow-xl">
      <div className="hidden md:grid md:grid-cols-12 gap-3 px-3 pb-3 border-b border-border/70 text-[11px] text-muted font-PeydaMedium">
        <span className="col-span-2">شناسه</span>
        <span className="col-span-4">اقامتگاه</span>
        <span className="col-span-2">شهر</span>
        <span className="col-span-2">نرخ پایه شب (تومان)</span>
        <span className="col-span-1">وضعیت</span>
        <span className="col-span-1 text-left pl-3">عملیات</span>
      </div>

      <div className="space-y-2.5 md:space-y-0">
        {stays.map((stay) => (
          <StayItem
            key={stay.id}
            stay={stay}
            onToggleStatus={onToggleStatus}
            isUpdating={isUpdating}
          />
        ))}
      </div>
    </div>
  );
}
