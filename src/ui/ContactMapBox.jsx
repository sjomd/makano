import { HiOutlineLocationMarker, HiOutlineExternalLink } from "react-icons/hi";

export default function ContactMapBox() {
  return (
    <div className="bg-card border border-border rounded-[28px] p-3 shadow-xl space-y-3">
      {/* کانتینر اصلی نقشه - آماده جایگذاری Leaflet / Mapbox */}
      <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-base border border-border overflow-hidden flex items-center justify-center">
        {/* پترن شبیه‌ساز نقشه دارک */}
        <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#3b82f6_1px,transparent_1px),linear-gradient(to_bottom,#3b82f6_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute w-56 h-56 bg-primary/15 rounded-full blur-3xl pointer-events-none" />

        {/* پین لوکیشن با انیمیشن پالس */}
        <div className="relative z-10 flex flex-col items-center">
          <span className="animate-ping absolute inline-flex h-10 w-10 rounded-full bg-primary opacity-40" />
          <div className="relative w-12 h-12 rounded-2xl bg-primary text-white shadow-lg shadow-primary/40 flex items-center justify-center">
            <HiOutlineLocationMarker className="text-2xl" />
          </div>
          <span className="mt-2.5 px-3 py-1 rounded-full bg-card/90 backdrop-blur-md border border-border text-[11px] font-PeydaBold text-main shadow-md">
            دفتر مرکزی مکانو
          </span>
        </div>
      </div>

      {/* نوار اطلاعات پایین نقشه و لینک مسیریابی */}
      <div className="flex items-center justify-between px-3 py-1">
        <span className="text-[11px] text-muted font-PeydaLight">
          مختصات: ۳۵.۷۲۱۹° شمالی، ۵۱.۳۳۴۷° شرقی
        </span>
        <a
          href="https://maps.google.com"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-PeydaBold text-primary hover:underline flex items-center gap-x-1"
        >
          <span>مسیریابی روی نقشه</span>
          <HiOutlineExternalLink className="text-sm" />
        </a>
      </div>
    </div>
  );
}
