import { Skeleton, CityCardSkeleton, StayCardSkeleton, SpecialOfferSkeleton } from "./Skeletons";

function SectionHeadingSkeleton() {
  return (
    <div className="mb-6 flex items-center justify-between">
      <Skeleton className="h-7 w-36" />
      <Skeleton className="h-5 w-20" />
    </div>
  );
}

function HomePageSkeleton() {
  return (
    <main dir="rtl" className="min-h-screen w-full overflow-hidden bg-base text-main">
      <section className="mx-auto w-full max-w-7xl px-4 pt-5 sm:px-6">
        <div className="relative h-[360px] overflow-hidden rounded-3xl bg-card sm:h-[440px]">
          <div className="absolute inset-0 bg-black/5" />
          <div className="absolute inset-x-5 bottom-8 space-y-4 sm:inset-x-10 sm:bottom-12">
            <Skeleton className="h-8 w-2/3 max-w-md bg-black/10" />
            <Skeleton className="h-5 w-1/2 max-w-sm bg-black/10" />
            <Skeleton className="h-12 w-full max-w-xl rounded-xl bg-black/10" />
          </div>
        </div>
      </section>

      <section className="mx-auto mt-10 w-full max-w-7xl px-4 sm:px-6">
        <SectionHeadingSkeleton />
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-24 min-w-24 rounded-2xl" />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-12 w-full max-w-7xl px-4 sm:px-6">
        <SectionHeadingSkeleton />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }, (_, i) => <CityCardSkeleton key={i} />)}
        </div>
      </section>

      <section className="mx-auto mt-12 w-full max-w-7xl px-4 sm:px-6">
        <SectionHeadingSkeleton />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <StayCardSkeleton key={i} />)}
        </div>
      </section>

      <section className="mx-auto mt-12 w-full max-w-7xl px-4 sm:px-6">
        <SpecialOfferSkeleton />
      </section>

      <section className="mx-auto mt-12 w-full max-w-7xl px-4 pb-12 sm:px-6">
        <SectionHeadingSkeleton />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl bg-card p-3">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="mt-4 h-5 w-4/5" />
              <Skeleton className="mt-3 h-4 w-2/3" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default HomePageSkeleton;
