import { Link, useNavigate } from "react-router";
import { HiOutlineHome, HiOutlineSearch, HiArrowRight } from "react-icons/hi";

const POPULAR_CITIES = ["رامسر", "کردان", "کیانپارس", "متل قو", "ماسال"];

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-[80vh] flex items-center justify-center px-4 py-12"
      dir="rtl"
    >
      <div className="relative w-full max-w-lg bg-card border border-border rounded-[32px] p-8 sm:p-10 text-center shadow-2xl overflow-hidden">
        {/* نور نئونی پس‌زمینه */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

        <span className="relative z-10 inline-block text-7xl sm:text-8xl font-PeydaBlack bg-gradient-to-b from-primary to-primary/20 bg-clip-text text-transparent select-none leading-none">
          ۴۰۴
        </span>

        <h1 className="relative z-10 text-base sm:text-lg font-PeydaBold text-main mt-4">
          مسیرت رو گم کردی مسافر! 🧭
        </h1>
        <p className="relative z-10 text-xs text-muted font-PeydaLight mt-2 leading-6 max-w-sm mx-auto">
          صفحه یا اقامتگاهی که دنبالش می‌گردی وجود نداره یا جابه‌جا شده؛ اما
          صدها ویلای جذاب دیگه منتظرت هستن.
        </p>

        {/* دکمه‌های هدایت کاربر */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3 mt-7">
          <Link
            to="/"
            className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-6 py-3.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-x-2"
          >
            <HiOutlineHome className="text-base" />
            <span>صفحه اصلی مکانو</span>
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto bg-base hover:border-primary/50 text-main border border-border text-xs font-PeydaBold px-5 py-3.5 rounded-2xl transition-all flex items-center justify-center gap-x-2 cursor-pointer"
          >
            <HiArrowRight className="text-sm text-muted" />
            <span>صفحه قبلی</span>
          </button>
        </div>

        {/* لینک‌های داخلی برای سئو و نگهداشت کاربر */}
        <div className="relative z-10 mt-8 pt-6 border-t border-border/60">
          <span className="text-[11px] text-muted block mb-3">
            مقاصد پرطرفدار این هفته:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {POPULAR_CITIES.map((city) => (
              <Link
                key={city}
                to={`/stays?city=${city}`}
                className="bg-base hover:bg-primary/15 hover:text-primary hover:border-primary/30 border border-border text-muted text-[11px] font-PeydaMedium px-3 py-1.5 rounded-xl transition-all flex items-center gap-x-1"
              >
                <HiOutlineSearch className="text-xs" />
                <span>اجاره ویلا در {city}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
