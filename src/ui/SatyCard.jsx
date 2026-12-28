import { HiOutlineLocationMarker, HiStar } from "react-icons/hi";
import { Link } from "react-router"; // یا "react-router-dom"
import { formatToman } from "../utils/helpers";
import FavoriteButton from "./FavoriteButton";
import useFavorite from "@/hooks/favorite/useFavorite";
import useToggleFavorite from "@/hooks/favorite/useToggleFavorite";
function StayCard({
  id,
  title,
  cities,
  neighborhood,
  capacity,
  rooms_count,
  price_per_night,
  discount,
  rating,
  cover_image,
}) {
  const { favoriteIds } = useFavorite();
  const { toggleFavorite, isPending } = useToggleFavorite(id);
  // محاسبه قیمت نهایی در صورت وجود تخفیف
  const finalPrice = discount
    ? price_per_night * (1 - discount / 100)
    : price_per_night;

  const isFavorite = favoriteIds.has(id);
  return (
    // block و w-full باعث می‌شوند کارت در موبایل عرض کامل بگیرد
    <Link
      to={`/stays/${id}`}
      className="w-full h-full bg-card rounded-[1.35rem] overflow-hidden border border-border/70 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col relative group"
    >
      {/* بخش تصویر */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-base">
        <img
          src={cover_image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {/* دکمه لایک */}
        <FavoriteButton
          isLoading={isPending}
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          variant="icon"
          className="absolute top-3 left-3 z-10"
        />
        {/* برچسب تخفیف */}
        {discount > 0 && (
          <div className="absolute top-3 right-3 bg-red-500 text-white text-[11px] font-PeydaBlack px-2.5 py-1 rounded-lg z-10">
            {discount}٪ تخفیف
          </div>
        )}

        {/* امتیاز */}
        {rating && (
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg flex items-center gap-x-1 z-10">
            <span className="font-SansRegular">({rating})</span>
            <HiStar className="text-yellow-400" />
          </div>
        )}
      </div>
      {/* بخش اطلاعات */}
      <div className="p-4 sm:p-[1.125rem] flex flex-col grow">
        <h3 className="font-PeydaBold  text-main text-sm sm:text-[16px] leading-6 mb-2 line-clamp-2 min-h-12">
          {title}
        </h3>

        <div className="flex items-center gap-x-1 text-muted text-xs mb-1.5">
          <HiOutlineLocationMarker className="shrink-0" />
          <span className="font-SansRegular line-clamp-1">
            {cities?.name}، {neighborhood} | {rooms_count} اتاق خواب | تا{" "}
            {capacity} نفر
          </span>
        </div>
        {/* بخش قیمت (دیزاین و منطق خودت با استایل‌های اصلاح‌شده) */}
        <div className="mt-auto pt-4 flex flex-col items-end">
          <div className="flex items-baseline gap-x-2 w-full justify-between">
            <span className="text-[11px] text-muted font-SansRegular">
              هر شب از
            </span>

            <div className="flex items-baseline gap-x-2">
              <span
                className={`text-primary ${
                  discount
                    ? "line-through text-sm text-muted opacity-70 font-SansMedium"
                    : "font-PeydaBlack sm:text-lg"
                }`}
              >
                {formatToman(price_per_night)}
              </span>

              <div className="flex items-baseline gap-x-1">
                <span className="font-PeydaBlack text-primary sm:text-lg">
                  {discount > 0 && formatToman(finalPrice)}
                </span>
                <span className="text-[11px] font-SansRegular text-muted">
                  تومان
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
export default StayCard;
