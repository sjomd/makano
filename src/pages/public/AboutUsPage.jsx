import { Link } from "react-router";
import {
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineSupport,
  HiOutlineHome,
  HiArrowLeft,
} from "react-icons/hi";

const STATS = [
  { label: "اقامتگاه فعال و تایید شده", value: "+۴,۵۰۰" },
  { label: "شهر و مقصد گردشگری", value: "+۱۲۰" },
  { label: "رضایت مسافران مکانو", value: "۹۸.۴٪" },
  { label: "پشتیبانی آنلاین و تلفنی", value: "۲۴/۷" },
];

const VALUES = [
  {
    icon: HiOutlineShieldCheck,
    title: "ضمانت تطابق و تحویل",
    desc: "تمامی ویلاها پیش از انتشار بررسی می‌شوند تا اقامتگاهی دقیقاً مطابق با تصاویر تحویل بگیرید.",
  },
  {
    icon: HiOutlineSparkles,
    title: "رزرو آنی و بی‌واسطه",
    desc: "شفافیت کامل در قیمت‌گذاری، تقویم بروز و امکان رزرو فوری بدون نیاز به انتظار طولانی.",
  },
  {
    icon: HiOutlineSupport,
    title: "پشتیبانی در تمام مراحل سفر",
    desc: "از لحظه جستجو تا پایان اقامت و تحویل کلید، تیم پشتیبانی مکانو در کنار شماست.",
  },
];

export default function AboutUsPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 py-10 space-y-10" dir="rtl">
      {/* بخش معرفی برند (Hero) */}
      <section className="relative bg-card border border-border rounded-[32px] p-8 sm:p-12 text-center overflow-hidden shadow-2xl">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <span className="relative z-10 inline-flex items-center gap-x-1.5 px-3.5 py-1 rounded-full text-[11px] font-PeydaBold bg-primary/15 text-primary border border-primary/30 mb-4">
          <HiOutlineHome className="text-sm" />
          <span>داستان مکانو</span>
        </span>
        <h1 className="relative z-10 text-xl sm:text-2xl font-PeydaBlack text-main">
          تجربه‌ای امن و مدرن از اجاره اقامتگاه در سراسر ایران
        </h1>
        <p className="relative z-10 text-xs sm:text-sm text-muted font-PeydaLight mt-3 max-w-2xl mx-auto leading-7">
          مکانو با هدف حذف دغدغه‌های اقامت در سفر شکل گرفت؛ پلتفرمی که مسافران
          را بدون واسطه به میزبانان تاییدشده متصل می‌کند تا هر سفر به تجربه‌ای
          ماندگار تبدیل شود.
        </p>
      </section>

      {/* آمار کلیدی پلتفرم */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map(({ label, value }) => (
          <div
            key={label}
            className="bg-base border border-border rounded-3xl p-6 text-center space-y-1.5 shadow-lg"
          >
            <span className="text-2xl sm:text-3xl font-PeydaBlack text-primary block">
              {value}
            </span>
            <span className="text-xs text-muted font-PeydaMedium block">
              {label}
            </span>
          </div>
        ))}
      </section>

      {/* ارزش‌ها و مزیت‌های رقابتی */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {VALUES.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-card border border-border rounded-3xl p-6 space-y-3 hover:border-primary/40 transition-colors"
          >
            <div className="w-11 h-11 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
              <Icon className="text-2xl" />
            </div>
            <h2 className="text-sm font-PeydaBold text-main">{title}</h2>
            <p className="text-xs text-muted font-PeydaLight leading-6">
              {desc}
            </p>
          </div>
        ))}
      </section>

      {/* دعوت به اقدام (CTA) */}
      <section className="bg-gradient-to-r from-primary/20 via-card to-card border border-primary/30 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm sm:text-base font-PeydaBold text-main">
            آماده شروع سفر بعدی خود هستید؟
          </h3>
          <p className="text-xs text-muted font-PeydaLight mt-1">
            از میان هزاران ویلا و سوئیت، اقامتگاه ایده‌آل خود را همین حالا پیدا
            کنید.
          </p>
        </div>
        <Link
          to="/stays"
          className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-6 py-3.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-x-2 shrink-0"
        >
          <span>مشاهده اقامتگاه‌ها</span>
          <HiArrowLeft className="text-sm" />
        </Link>
      </section>
    </main>
  );
}
