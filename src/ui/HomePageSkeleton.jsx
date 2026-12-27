import { Skeleton, StayCardSkeleton, CityCardSkeleton } from "./Skeletons";

function HomePageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-base text-main" dir="rtl" role="status" aria-label="در حال بارگذاری صفحه اصلی">
      {/* Hero: same height and proportions as Hero.jsx */}
      <section className="relative mb-10 w-full lg:mb-28">
        <div className="relative h-87.5 w-full overflow-hidden bg-card sm:h-112.5 lg:h-130 lg:rounded-b-[40px] 2xl:h-175">
          <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
          <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col items-start justify-center px-4 min-[450px]:px-8">
            <Skeleton className="mb-3 h-9 w-3/4 bg-white/15 sm:h-12 sm:w-2/3 lg:h-14" />
            <Skeleton className="mb-2 h-9 w-1/2 bg-white/15 sm:h-12 lg:h-14" />
            <Skeleton className="mb-8 mt-3 h-4 w-2/3 max-w-md bg-white/15" />
            <Skeleton className="h-11 w-36 rounded-full bg-white/15" />
          </div>
        </div>
        <div className="mx-auto mt-4 hidden h-16 w-full max-w-5xl rounded-2xl px-4 lg:block">
          <Skeleton className="h-full w-full rounded-2xl" />
        </div>
      </section>

      {/* Category tiles: same fixed heights and responsive widths as CategoriesSection */}
      <section className="w-full py-2.5">
        <div className="mx-auto max-w-7xl px-3">
          <div className="mb-6 space-y-2 sm:mb-8">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>
          <div className="flex h-25 w-full gap-3 overflow-hidden pb-4 sm:h-45 lg:h-55 lg:gap-4">
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-full w-27.5 shrink-0 rounded-4xl lg:flex-1" />)}
          </div>
        </div>
      </section>

      {/* City and stay carousels: actual section headings and card widths */}
      <HomeCarouselSkeleton type="city" />
      <HomeCarouselSkeleton />
      <HomeCarouselSkeleton />
      <HomeCarouselSkeleton type="city" />

      {/* Special offer feature panel */}
      <section className="w-full py-8">
        <div className="mx-auto max-w-[1570px] px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-4xl border border-border bg-card lg:grid-cols-2">
            <Skeleton className="aspect-[16/10] w-full rounded-none sm:aspect-[16/9] lg:aspect-auto lg:min-h-110" />
            <div className="space-y-5 p-6 sm:p-8 lg:p-9">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-3"><Skeleton className="h-10 w-28 rounded-xl" /><Skeleton className="h-10 w-32 rounded-xl" /></div>
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="flex items-center justify-between border-t border-border pt-5"><Skeleton className="h-8 w-1/3" /><Skeleton className="h-12 w-44 rounded-xl" /></div>
            </div>
          </div>
        </div>
      </section>

      {/* Blog cards */}
      <section className="w-full py-10">
        <div className="mx-auto max-w-382.5 px-4 sm:px-6 lg:px-8">
          <div className="mb-6 space-y-2 sm:mb-8"><Skeleton className="h-7 w-60" /><Skeleton className="h-3.5 w-80 max-w-full" /></div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => <BlogCardSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* Trust banner */}
      <section className="w-full py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-8 rounded-3xl border border-border bg-card p-6 sm:p-10 lg:p-12">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <div className="grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => <div key={i} className="space-y-3 rounded-2xl border border-border p-5"><Skeleton className="h-8 w-8 rounded-lg" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-full" /></div>)}
            </div>
          </div>
        </div>
      </section>

      {/* SEO footer links */}
      <section className="w-full border-t border-border bg-base py-10">
        <div className="container mx-auto space-y-4 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-64" /><Skeleton className="h-3.5 w-full max-w-4xl" />
          <div className="flex flex-wrap gap-5">{Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-4 w-28" />)}</div>
        </div>
      </section>
    </div>
  );
}

function HomeCarouselSkeleton({ type = "stay" }) {
  const isCity = type === "city";
  return (
    <section className="w-full py-6 sm:py-8">
      <div className="xl:container mx-auto px-3 py-2.5">
        <div className="mb-6 flex items-end justify-between sm:mb-8">
          <div className="space-y-2"><Skeleton className="h-7 w-44 sm:w-56" /><Skeleton className="h-3.5 w-60 max-w-full" /></div>
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="flex gap-4 overflow-hidden py-2 sm:gap-5">
          {Array.from({ length: 4 }, (_, i) => <div key={i} className={isCity ? "w-50 shrink-0 sm:w-57.5" : "w-65 shrink-0 sm:w-70"}>{isCity ? <CityCardSkeleton /> : <StayCardSkeleton compact />}</div>)}
        </div>
      </div>
    </section>
  );
}

function BlogCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-1 flex-col space-y-3 p-3 sm:p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="mt-auto border-t border-border pt-3"><Skeleton className="h-3 w-24" /></div>
      </div>
    </div>
  );
}

export default HomePageSkeleton;
