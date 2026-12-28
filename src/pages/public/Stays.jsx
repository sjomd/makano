import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { HiArrowLeft, HiOutlineLocationMarker, HiOutlineSparkles, HiX } from "react-icons/hi";
import { useStays } from "@/hooks/stays/useStays";
import SatyCard from "@/ui/SatyCard";
import SortBy from "@/ui/SortBy";
import FilterBar from "@/ui/FilterBar";
import { ApartmentIcon, EcoLodgeIcon, EconomicIcon, LuxuryIcon, SwissCabinIcon, VillaIcon } from "@/ui/CategoryIcons";

const CATEGORIES = [
  { title: "ویلا", value: "villa", Icon: VillaIcon, description: "فضای اختصاصی و دلباز" },
  { title: "آپارتمان", value: "apartment", Icon: ApartmentIcon, description: "اقامتی راحت در شهر" },
  { title: "کلبه سوئیسی", value: "cottage", Icon: SwissCabinIcon, description: "دنج میان طبیعت" },
  { title: "بوم‌گردی", value: "ecotourism", Icon: EcoLodgeIcon, description: "تجربه‌ای محلی" },
  { title: "لوکس", value: "luxury", Icon: LuxuryIcon, description: "جزئیات خاص و متفاوت" },
  { title: "اقتصادی", value: "economic", Icon: EconomicIcon, description: "انتخابی به‌صرفه" },
];

const FILTER_LABELS = {
  city_id: "شهر",
  "city_id-eq": "شهر",
  "property_type-in": "نوع اقامتگاه",
  "amenities-in": "امکانات",
  "rules-in": "قوانین",
  "price_per_night-gte": "حداقل قیمت",
  "price_per_night-lte": "حداکثر قیمت",
  capacity_gte: "ظرفیت",
};

function Stays() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentFilter = Object.fromEntries(searchParams.entries());
  const { stays, isLoading, error } = useStays(currentFilter);
  const activeFilters = [...searchParams.entries()].filter(([key, value]) => key !== "sortBy" && value);

  const popularStays = useMemo(
    () => [...stays]
      .filter((stay) => Number(stay.rating) > 0 || Number(stay.booking_count) > 0)
      .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0) || Number(b.booking_count || 0) - Number(a.booking_count || 0))
      .slice(0, 4),
    [stays],
  );

  const popularIds = new Set(popularStays.map((stay) => stay.id));
  const otherStays = stays.filter((stay) => !popularIds.has(stay.id));

  const selectCategory = (value) => {
    const params = new URLSearchParams(searchParams);
    if (params.get("property_type-in") === value) params.delete("property_type-in");
    else params.set("property_type-in", value);
    setSearchParams(params);
  };

  const removeFilter = (key) => {
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    setSearchParams(params);
  };

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams);
    for (const key of [...params.keys()]) if (key !== "sortBy") params.delete(key);
    setSearchParams(params);
  };

  return (
    <main className="w-full pb-12">
      <div className="max-w-[1570px] mx-auto px-4 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card px-5 py-7 sm:px-8 sm:py-9 lg:px-11 lg:py-10 mb-6">
          <div className="absolute -left-12 -top-16 h-48 w-48 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-primary text-xs font-SansMedium">
                <HiOutlineSparkles className="text-sm" />
                برای سفر بعدی‌ات، از اینجا شروع کن
              </div>
              <h1 className="font-PeydaBlack text-main text-2xl sm:text-3xl lg:text-4xl leading-tight">جایی برای خاطره‌ساختن پیدا کن</h1>
              <p className="mt-2 max-w-xl text-sm sm:text-base leading-7 text-muted font-SansRegular">
                از کلبه‌ای دنج در دل طبیعت تا ویلایی کنار دریا؛ اقامتگاه مناسب سفرت را در مکانو پیدا کن.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted font-SansRegular">
              <HiOutlineLocationMarker className="text-lg text-primary" />
              <span>{isLoading ? "در حال بررسی اقامتگاه‌ها..." : stays.length.toLocaleString("fa-IR") + " اقامتگاه برای بررسی"}</span>
            </div>
          </div>
        </section>

        <section aria-label="دسته‌بندی اقامتگاه‌ها" className="mb-7">
          <div className="mb-3">
            <h2 className="font-PeydaBold text-main text-lg sm:text-xl">با چه حال‌وهوایی سفر می‌کنی؟</h2>
            <p className="mt-1 text-xs sm:text-sm text-muted font-SansRegular">یک سبک اقامت را انتخاب کن و گزینه‌ها را ببین.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map(({ title, value, Icon, description }) => {
              const isActive = searchParams.get("property_type-in") === value;
              return (
                <button key={value} type="button" onClick={() => selectCategory(value)} aria-pressed={isActive}
                  className={"group flex min-h-28 flex-col items-start justify-between rounded-2xl border p-3.5 text-right transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:min-h-32 sm:p-4 " + (isActive ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card hover:border-primary/40")}>
                  <span className={"flex h-10 w-10 items-center justify-center rounded-xl transition-colors " + (isActive ? "bg-primary text-white" : "bg-base text-primary group-hover:bg-primary/10")}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block font-PeydaBold text-sm text-main">{title}</span>
                    <span className="mt-0.5 block text-[11px] text-muted font-SansRegular">{description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <FilterBar />

        {activeFilters.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="ml-1 text-xs text-muted font-SansRegular">فیلترهای فعال:</span>
            {activeFilters.map(([key, value]) => (
              <button key={key} type="button" onClick={() => removeFilter(key)}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs text-primary transition-colors hover:bg-primary/10">
                <span>{(FILTER_LABELS[key] || key) + ": " + value}</span><HiX className="text-sm" />
              </button>
            ))}
            <button type="button" onClick={clearFilters} className="text-xs text-muted underline underline-offset-4 hover:text-primary">پاک کردن همه</button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="در حال بارگذاری اقامتگاه‌ها">
            {Array.from({ length: 8 }, (_, index) => <div key={index} className="min-h-80 animate-pulse rounded-2xl border border-border bg-card" />)}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center dark:border-red-900/50 dark:bg-red-950/20">
            <p className="font-PeydaBold text-main">دریافت اقامتگاه‌ها با مشکل روبه‌رو شد.</p>
            <p className="mt-2 text-sm text-muted">لطفاً چند لحظه بعد دوباره تلاش کن.</p>
          </div>
        ) : stays.length > 0 ? (
          <>
            {popularStays.length > 0 && (
              <section className="mb-9">
                <div className="mb-4">
                  <div className="mb-1 flex items-center gap-2 text-primary"><HiOutlineSparkles /><span className="text-xs font-SansMedium">بر اساس امتیاز و رزروها</span></div>
                  <h2 className="font-PeydaBlack text-main text-xl sm:text-2xl">اقامتگاه‌های محبوب</h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted">گزینه‌هایی که بیشتر مورد توجه مهمان‌ها بوده‌اند.</p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {popularStays.map((stay) => <SatyCard key={stay.id} {...stay} />)}
                </div>
              </section>
            )}
            {otherStays.length > 0 && (
              <section>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-PeydaBlack text-main text-xl sm:text-2xl">{popularStays.length ? "بقیه اقامتگاه‌ها" : "همه اقامتگاه‌ها"}</h2>
                    <p className="mt-1 text-sm text-muted font-SansRegular">{stays.length.toLocaleString("fa-IR")} نتیجه؛ اقامتگاه مناسب سفرت را انتخاب کن.</p>
                  </div>
                  <SortBy options={[
                    { value: "price_per_night-asc", label: "کمترین قیمت" },
                    { value: "price_per_night-desc", label: "بیشترین قیمت" },
                    { value: "rating-desc", label: "بیشترین امتیاز" },
                    { value: "booking_count-desc", label: "بیشترین رزروی" },
                    { value: "discount_percent-desc", label: "بیشترین تخفیف" },
                  ]} />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {otherStays.map((stay) => <SatyCard key={stay.id} {...stay} />)}
                </div>
              </section>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-border bg-card py-16 text-center">
            <p className="font-PeydaBold text-main">با این فیلترها اقامتگاهی پیدا نکردیم.</p>
            <p className="mt-2 text-sm text-muted">فیلترها را کمی تغییر بده تا گزینه‌های بیشتری ببینی.</p>
            {activeFilters.length > 0 && <button onClick={clearFilters} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm text-white">پاک کردن فیلترها <HiArrowLeft /></button>}
          </div>
        )}
      </div>
    </main>
  );
}

export default Stays;
