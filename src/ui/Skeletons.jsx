export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`mekano-skeleton ${className}`} />;
}

export function StayCardSkeleton({ compact = false }) {
  return (
    <div className={`min-w-0 overflow-hidden rounded-2xl border border-border bg-card ${compact ? "w-65 sm:w-70 shrink-0" : ""}`}>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex grow flex-col p-4 sm:p-[1.125rem]">
        <Skeleton className="mb-2 h-4 w-3/4" />
        <Skeleton className="mb-1.5 h-3 w-11/12" />
        <div className="mt-auto flex flex-col items-end pt-4">
          <div className="flex w-full items-baseline justify-between gap-2">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-4 w-2/5" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CityCardSkeleton() {
  return (
    <div className="flex min-h-24 w-full items-center gap-3 rounded-full border border-border/80 bg-card p-2.5 pr-3 shadow-sm sm:min-h-28 sm:gap-4 sm:p-3 sm:pr-4">
      <Skeleton className="h-16 w-16 shrink-0 rounded-full sm:h-20 sm:w-20" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-4 w-24 max-w-full rounded-full sm:h-5" />
      </div>
      <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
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


export function SpecialOfferSkeleton() {
  return (
    <section className="w-full py-8">
      <div className="mx-auto max-w-[1570px] px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-4xl border border-border bg-card lg:grid-cols-12">
          <Skeleton className="aspect-[16/10] w-full rounded-none sm:aspect-[16/9] lg:col-span-6 lg:aspect-auto lg:min-h-110" />
          <div className="flex flex-col justify-between space-y-5 p-6 sm:p-8 lg:col-span-6 lg:p-9">
            <div className="space-y-4">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-8 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-3"><Skeleton className="h-10 w-28 rounded-xl" /><Skeleton className="h-10 w-32 rounded-xl" /></div>
              <div className="grid grid-cols-1 gap-4 border-t border-border/50 pt-5 sm:grid-cols-2"><Skeleton className="h-16 w-full rounded-xl" /><Skeleton className="h-16 w-full rounded-xl" /></div>
            </div>
            <div className="flex items-end justify-between gap-4 border-t border-border/60 pt-5"><Skeleton className="h-8 w-1/3" /><Skeleton className="h-12 w-44 rounded-xl" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ListRowsSkeleton({ count = 4 }) {
  return (
    <div className="space-y-4" role="status" aria-label="در حال بارگذاری">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-3 w-2/3" />
          <div className="mt-4 flex flex-wrap gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StayGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="در حال بارگذاری">
      {Array.from({ length: count }, (_, index) => <StayCardSkeleton key={index} />)}
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-5" role="status" aria-label="در حال بارگذاری">
      <Skeleton className="h-5 w-32" />
      <div className="space-y-5 rounded-3xl border border-border bg-card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-6 w-52" /></div>
          <Skeleton className="h-7 w-32 rounded-full" />
        </div>
        <div className="flex items-center gap-4">
          <Skeleton className="h-24 w-32 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-3"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-28" /></div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 10 }, (_, index) => <Skeleton key={index} className="h-16 rounded-2xl" />)}
        </div>
      </div>
    </div>
  );
}

export function TransactionPageSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="در حال بارگذاری">
      <div className="space-y-2"><Skeleton className="h-6 w-44" /><Skeleton className="h-3 w-72 max-w-full" /></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-24 rounded-2xl" />)}
      </div>
      <div className="space-y-3">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-20 rounded-2xl" />)}</div>
    </div>
  );
}

export function SupportPageSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="در حال بارگذاری">
      <div className="space-y-2"><Skeleton className="h-6 w-48" /><Skeleton className="h-3 w-80 max-w-full" /></div>
      <div className="grid min-h-[540px] grid-cols-1 gap-4 lg:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.5fr)]">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        <div className="space-y-4 rounded-2xl border border-border bg-card p-4"><Skeleton className="h-12 w-2/3" /><Skeleton className="h-24 w-3/4 self-start rounded-2xl" /><Skeleton className="h-20 w-2/3 rounded-2xl" /><Skeleton className="mt-auto h-24 w-full rounded-xl" /></div>
      </div>
    </div>
  );
}


export function AuthPageSkeleton() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center px-4 py-10" dir="rtl" role="status" aria-label="در حال بارگذاری فرم ورود">
      <section className="relative w-full max-w-md overflow-hidden rounded-[32px] border border-border bg-card p-6 shadow-2xl sm:p-8">
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-border bg-base p-1.5">
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="mb-7 flex flex-col items-center gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3 w-64 max-w-full" />
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
          <Skeleton className="mt-2 h-12 w-full rounded-2xl" />
          <div className="border-t border-border/60 pt-5">
            <Skeleton className="mx-auto h-3 w-44" />
          </div>
        </div>
      </section>
    </main>
  );
}

export function AdminTableSkeleton({ rows = 6, columns = 5 }) {
  return <div className="overflow-hidden rounded-2xl border border-border bg-card" role="status" aria-label="در حال بارگذاری جدول">
    <div className="flex gap-4 border-b border-border bg-base px-4 py-4">{Array.from({length:columns},(_,i)=><Skeleton key={i} className="h-3 flex-1" />)}</div>
    <div className="divide-y divide-border/70">{Array.from({length:rows},(_,r)=><div key={r} className="flex items-center gap-4 px-4 py-5">{Array.from({length:columns},(_,c)=><Skeleton key={c} className={`h-4 flex-1 ${c===0?"max-w-40":"max-w-28"}`} />)}</div>)}</div>
  </div>;
}
export function AdminSettingsSkeleton() {
  return <div className="max-w-5xl space-y-5" role="status" aria-label="در حال بارگذاری تنظیمات">
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5"><div className="space-y-2"><Skeleton className="h-6 w-44"/><Skeleton className="h-3 w-72 max-w-full"/></div><div className="flex gap-2"><Skeleton className="h-10 w-24 rounded-xl"/><Skeleton className="h-10 w-32 rounded-xl"/></div></div>
    <section className="space-y-5 rounded-3xl border border-border bg-card p-5"><Skeleton className="h-5 w-40"/><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({length:4},(_,i)=><div key={i} className="space-y-2"><Skeleton className="h-3 w-28"/><Skeleton className="h-11 w-full rounded-2xl"/></div>)}</div></section>
    <section className="space-y-5 rounded-3xl border border-border bg-card p-5"><Skeleton className="h-5 w-48"/><div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{Array.from({length:3},(_,i)=><div key={i} className="space-y-2"><Skeleton className="h-3 w-24"/><Skeleton className="h-11 w-full rounded-2xl"/></div>)}</div></section>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{Array.from({length:2},(_,i)=><section key={i} className="space-y-4 rounded-3xl border border-border bg-card p-5"><Skeleton className="h-5 w-32"/><Skeleton className="h-11 w-full rounded-2xl"/><Skeleton className="h-16 w-full rounded-2xl"/></section>)}</div>
  </div>;
}
export function AdminStayFormSkeleton() {
  return <div className="space-y-5" role="status" aria-label="در حال بارگذاری فرم اقامتگاه">
    <div className="flex items-center justify-between gap-4"><div className="space-y-2"><Skeleton className="h-6 w-48"/><Skeleton className="h-3 w-64"/></div><Skeleton className="h-10 w-28 rounded-xl"/></div>
    <section className="space-y-4 rounded-3xl border border-border bg-card p-5"><Skeleton className="h-5 w-36"/><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{Array.from({length:6},(_,i)=><div key={i} className="space-y-2"><Skeleton className="h-3 w-28"/><Skeleton className="h-11 w-full rounded-xl"/></div>)}</div><Skeleton className="h-24 w-full rounded-xl"/></section>
    <section className="space-y-4 rounded-3xl border border-border bg-card p-5"><Skeleton className="h-5 w-32"/><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({length:8},(_,i)=><Skeleton key={i} className="h-10 rounded-xl"/>)}</div></section>
    <section className="space-y-4 rounded-3xl border border-border bg-card p-5"><Skeleton className="h-5 w-32"/><div className="grid grid-cols-2 gap-4 sm:grid-cols-3">{Array.from({length:3},(_,i)=><Skeleton key={i} className="aspect-[4/3] rounded-2xl"/>)}</div></section>
  </div>;
}
