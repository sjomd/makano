import { useSearchParams } from "react-router";
import { ArrowLeft, X } from "lucide-react";
import { useStays } from "@/hooks/stays/useStays";
import SatyCard from "@/ui/SatyCard";
import SortBy from "@/ui/SortBy";
import FilterBar from "@/ui/FilterBar";

const FILTER_LABELS = {
  city: "شهر",
  "city-eq": "شهر",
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
      <div className="mx-auto max-w-[1570px] px-4 sm:px-6 lg:px-8">
        <section className="mb-5 flex flex-col gap-3 border-b border-border/70 pb-5 pt-5 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:pb-6">
          <div>
            <h1 className="font-PeydaBlack text-xl leading-tight text-main sm:text-2xl">اقامتگاه‌های مکانو</h1>
            <p className="mt-1.5 font-SansRegular text-xs text-muted sm:text-sm">
              {isLoading ? "در حال بررسی اقامتگاه‌ها..." : `${stays.length.toLocaleString("fa-IR")} اقامتگاه برای انتخاب و رزرو`}
            </p>
          </div>
          {!isLoading && !error && stays.length > 0 && (
            <div className="text-xs text-muted sm:text-sm font-SansRegular">
              اقامتگاه مناسب سفرت رو پیدا کن
            </div>
          )}
        </section>

        <FilterBar />

        {activeFilters.length > 0 && (
          <div className="mb-5 mt-4 flex flex-wrap items-center gap-2">
            <span className="ml-1 font-SansRegular text-xs text-muted">فیلترهای فعال:</span>
            {activeFilters.map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={() => removeFilter(key)}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs text-primary transition-colors hover:bg-primary/10"
              >
                <span>{(FILTER_LABELS[key] || key) + ": " + value}</span>
                <X className="text-sm" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-muted underline underline-offset-4 hover:text-primary"
            >
              پاک کردن همه
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="در حال بارگذاری اقامتگاه‌ها">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="min-h-80 animate-pulse rounded-2xl border border-border bg-card" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center dark:border-red-900/50 dark:bg-red-950/20">
            <p className="font-PeydaBold text-main">دریافت اقامتگاه‌ها با مشکل روبه‌رو شد.</p>
            <p className="mt-2 text-sm text-muted">لطفاً چند لحظه بعد دوباره تلاش کن.</p>
          </div>
        ) : stays.length > 0 ? (
          <section>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-PeydaBlack text-lg text-main sm:text-xl">همه اقامتگاه‌ها</h2>
                <p className="mt-1 font-SansRegular text-xs text-muted sm:text-sm">
                  {stays.length.toLocaleString("fa-IR")} نتیجه؛ گزینه مناسب سفرت رو انتخاب کن.
                </p>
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
              {stays.map((stay) => <SatyCard key={stay.id} {...stay} />)}
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-border bg-card py-16 text-center">
            <p className="font-PeydaBold text-main">با این فیلترها اقامتگاهی پیدا نکردیم.</p>
            <p className="mt-2 text-sm text-muted">فیلترها را کمی تغییر بده تا گزینه‌های بیشتری ببینی.</p>
            {activeFilters.length > 0 && (
              <button onClick={clearFilters} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm text-white">
                پاک کردن فیلترها <ArrowLeft />
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default Stays;
