export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`mekano-skeleton ${className}`} />;
}

export function StayCardSkeleton({ compact = false }) {
  return (
    <div className={`min-w-0 overflow-hidden rounded-2xl border border-border bg-card ${compact ? "w-65 sm:w-70 shrink-0" : ""}`}>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function CityCardSkeleton() {
  return (
    <div className="relative flex h-70 w-50 shrink-0 flex-col overflow-hidden rounded-2xl shadow-md sm:h-80 sm:w-57.5">
      <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
      <div className="absolute inset-x-0 bottom-0 z-10 p-4">
        <Skeleton className="h-5 w-2/5 bg-white/20" />
      </div>
    </div>
  );
}

export function StayDetailSkeleton() {
  return (
    <div className="container w-full space-y-7 py-5" dir="rtl">
      <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-2xl sm:grid-cols-4">
        <Skeleton className="col-span-2 row-span-2 aspect-[4/3] sm:aspect-auto" />
        <Skeleton className="aspect-[4/3]" />
        <Skeleton className="aspect-[4/3]" />
        <Skeleton className="aspect-[4/3]" />
        <Skeleton className="aspect-[4/3]" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
        <div className="space-y-4 lg:col-span-4">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen w-full bg-base px-4 py-8 text-main" dir="rtl" role="status" aria-label="در حال بارگذاری">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-9 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <StayCardSkeleton key={index} />)}
        </div>
      </div>
    </div>
  );
}
