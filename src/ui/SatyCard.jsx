import { useState } from "react";
import { HiOutlineLocationMarker, HiStar, HiArrowLeft } from "react-icons/hi";
import { Link } from "react-router";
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
  const [isTouchExpanded, setIsTouchExpanded] = useState(false);
  const { favoriteIds } = useFavorite();
  const { toggleFavorite, isPending } = useToggleFavorite(id);

  const finalPrice = discount
    ? price_per_night * (1 - discount / 100)
    : price_per_night;
  const isFavorite = favoriteIds.has(id);

  const handleCardClick = (event) => {
    // On touch devices, the first tap previews the immersive card;
    // the next tap follows the existing stay-details link.
    if (
      window.matchMedia("(hover: none)").matches &&
      !isTouchExpanded
    ) {
      event.preventDefault();
      setIsTouchExpanded(true);
    }
  };

  const expandedClass = isTouchExpanded
    ? "is-touch-expanded"
    : "";

  return (
    <Link
      to={`/stays/${id}`}
      onClick={handleCardClick}
      className={`group relative isolate flex min-h-[390px] w-full flex-col overflow-hidden rounded-[28px] border border-border/70 bg-card text-right shadow-[0_3px_18px_rgba(15,23,42,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-border hover:shadow-[0_18px_42px_rgba(15,23,42,0.16)] sm:min-h-[410px] ${expandedClass}`}
    >
      {/* One image serves both layouts: the white panel masks its lower part
          in the resting state and reveals the full image on hover/touch. */}
      <img
        src={cover_image}
        alt={title}
        loading="lazy"
        className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
      />

      <div
        className={`pointer-events-none absolute inset-0 -z-[1] bg-gradient-to-t from-black/85 via-black/25 to-black/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${isTouchExpanded ? "opacity-100" : ""}`}
      />

      {/* Image labels */}
      <div className="absolute left-3 top-3 z-20 flex items-start gap-2">
        <FavoriteButton
          isLoading={isPending}
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          variant="icon"
          className="pointer-events-auto"
        />
        {rating && (
          <span className="inline-flex h-10 items-center gap-1 rounded-full border border-white/20 bg-black/45 px-3 text-xs text-white backdrop-blur-md">
            <HiStar className="text-amber-300" />
            <span className="font-SansMedium">{rating}</span>
          </span>
        )}
      </div>

      {discount > 0 && (
        <span className="absolute right-3 top-3 z-20 rounded-full bg-white px-3 py-1.5 text-[11px] font-PeydaBold text-primary shadow-sm">
          {discount}٪ تخفیف
        </span>
      )}

      {/* Classic white information panel */}
      <div
        className={`relative mt-auto flex min-h-[176px] flex-col rounded-t-[24px] bg-card p-4 transition-all duration-500 ease-out group-hover:min-h-[220px] group-hover:bg-transparent group-hover:text-white sm:p-5 ${isTouchExpanded ? "min-h-[220px] bg-transparent text-white" : ""}`}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 min-h-12 flex-1 font-PeydaBold text-[15px] leading-6 text-main transition-colors duration-500 group-hover:text-white sm:text-base">
            {title}
          </h3>
          <div className="shrink-0 text-left">
            {discount > 0 && (
              <span className="mb-0.5 block text-[10px] text-muted line-through transition-colors group-hover:text-white/65">
                {formatToman(price_per_night)}
              </span>
            )}
            <span className="block whitespace-nowrap font-PeydaBlack text-[15px] text-primary transition-colors group-hover:text-white sm:text-base">
              {formatToman(finalPrice)}
            </span>
            <span className="block text-left text-[10px] text-muted transition-colors group-hover:text-white/75">
              تومان / شب
            </span>
          </div>
        </div>

        <div className="mb-3 flex min-w-0 items-center gap-1.5 text-xs text-muted transition-colors duration-500 group-hover:text-white/80">
          <HiOutlineLocationMarker className="shrink-0 text-sm" />
          <span className="truncate font-SansRegular">
            {[cities?.name, neighborhood].filter(Boolean).join("، ")}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-muted transition-colors duration-500 group-hover:text-white/80">
          {rooms_count != null && <span>{rooms_count} اتاق خواب</span>}
          {rooms_count != null && capacity != null && <span className="text-border group-hover:text-white/40">•</span>}
          {capacity != null && <span>ظرفیت {capacity} نفر</span>}
        </div>

        <span className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-PeydaBold text-white transition-all duration-500 group-hover:bg-white group-hover:text-gray-900 group-hover:shadow-lg group-hover:shadow-black/10">
          مشاهده و رزرو اقامتگاه
          <HiArrowLeft className="text-base transition-transform duration-300 group-hover:-translate-x-1" />
        </span>
      </div>

      {/* A touch hint is only visible on devices without hover. */}
      <span className="pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 text-[9px] text-white/70 opacity-0 [@media(hover:none)]:opacity-100">
        برای پیش‌نمایش، لمس کن
      </span>
    </Link>
  );
}

export default StayCard;
