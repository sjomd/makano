import {
  HiOutlineExclamationCircle,
  HiOutlineRefresh,
  HiOutlineHome,
} from "react-icons/hi";
import { Link } from "react-router";

export default function ErrorFallback({ error, resetErrorBoundary }) {
  const handleReload = () => {
    if (resetErrorBoundary) resetErrorBoundary();
    else window.location.reload();
  };

  return (
    <div
      className="min-h-[80vh] flex items-center justify-center px-4 py-12"
      dir="rtl"
    >
      <div className="relative w-full max-w-md bg-card border border-border rounded-[32px] p-8 text-center shadow-2xl overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-56 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto mb-4">
          <HiOutlineExclamationCircle className="text-3xl" />
        </div>

        <h2 className="relative z-10 text-base sm:text-lg font-PeydaBold text-main">
          مشکلی در ارتباط پیش آمد!
        </h2>
        <p className="relative z-10 text-xs text-muted font-PeydaLight mt-2 leading-6">
          متاسفانه در بارگذاری اطلاعات خطایی رخ داده است. لطفاً اتصال اینترنت
          خود را بررسی کرده و دوباره تلاش کنید.
        </p>

        {error?.message && (
          <pre className="relative z-10 mt-4 p-3 rounded-xl bg-base border border-border text-[10px] text-rose-400 font-mono dir-ltr overflow-x-auto">
            {error.message}
          </pre>
        )}

        <div className="relative z-10 flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={handleReload}
            className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-5 py-3 rounded-2xl shadow-lg shadow-primary/25 transition-all flex items-center gap-x-2 cursor-pointer"
          >
            <HiOutlineRefresh className="text-base" />
            <span>تلاش مجدد</span>
          </button>
          <Link
            to="/"
            className="bg-base hover:border-primary/40 text-main border border-border text-xs font-PeydaBold px-4 py-3 rounded-2xl transition-all flex items-center gap-x-1.5"
          >
            <HiOutlineHome className="text-base text-muted" />
            <span>خانه</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
