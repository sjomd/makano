import { useState } from "react";
import {
  HiOutlineLocationMarker,
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineSparkles,
  HiStar,
  HiArrowLeft,
} from "react-icons/hi";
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
  features,
  amenities,
  property_amenity,
}) {
  const [isTouchExpanded, setIsTouchExpanded] = useState(false);
  const { favoriteIds } = useFavorite();
  const { toggleFavorite, isPending } = useToggleFavorite(id);

  const finalPrice = discount
    ? price_per_night * (1 - discount / 100)
    : price_per_night;
  const isFavorite = favoriteIds.has(id);

  // Only render feature labels that are actually supplied by the stay data.
  // Public stay queries return amenities through the property_amenity
  // junction relation: [{ amenities: { name, ... } }].
  const rawFeatures =
    features ??
    amenities ??
    property_amenity?.map((item) => item?.amenities).filter(Boolean) ??
    [];

  const stayFeatures = rawFeatures
    .map((feature) =>
      typeof feature === "string"
        ? feature
        : feature?.name ?? feature?.title ?? feature?.label,
    )
    .filter(Boolean)
    .slice(0, 3);

  const handleCardClick = (event) => {
    if (
      window.matchMedia("(hover: none)").matches &&
      !isTouchExpanded
    ) {
      event.preventDefault();
      setIsTouchExpanded(true);
    }
  };

  const overlayActive = isTouchExpanded
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100";
  const expandedText = isTouchExpanded ? "text-white" : "";
  const expandedMutedText = isTouchExpanded ? "text-white/80" : "";

  return (
    <Link
      to={`/stays/${id}`}
      onClick={handleCardClick}
      className="group relative isolate flex min-h-[460px] w-full flex-col overflow-hidden rounded-[28px] border border-border/70 bg-card text-right shadow-[0_3px_18px_rgba(15,23,42,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-border hover:shadow-[0_18px_42px_rgba(15,23,42,0.16)] sm:min-h-[490px]"
    >
      <img
        src={cover_image}
        alt={title}
        loading="lazy"
        className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
      />

      <div
        className={`pointer-events-none absolute inset-0 z-0 bg-linear-to-t from-black/90 via-black/30 to-black/5 transition-opacity duration-500 ${overlayActive}`}
      />

      <div className="absolute left-3 top-3 z-20 flex items-start gap-2">
        <FavoriteButton
          isLoading={isPending}
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          variant="icon"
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

      <div
        className={`relative z-10 mt-auto flex min-h-[190px] flex-col rounded-t-[24px] bg-card p-4 transition-all duration-500 ease-out group-hover:min-h-[250px] group-hover:bg-transparent sm:p-5 ${isTouchExpanded ? "min-h-[250px] bg-transparent" : ""}`}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className={`line-clamp-2 min-h-12 flex-1 font-PeydaBold text-[15px] leading-6 text-main transition-colors duration-500 group-hover:text-white sm:text-base ${expandedText}`}>
            {title}
          </h3>
          <div className="shrink-0 text-left">
            {discount > 0 && (
              <span className={`mb-0.5 block text-[10px] text-muted line-through transition-colors group-hover:text-white/65 ${isTouchExpanded ? "text-white/65" : ""}`}>
                {formatToman(price_per_night)}
              </span>
            )}
            <span className={`block whitespace-nowrap font-PeydaBlack text-[15px] text-primary transition-colors group-hover:text-white sm:text-base ${expandedText}`}>
              {formatToman(finalPrice)}
            </span>
            <span className={`block text-left text-[10px] text-muted transition-colors group-hover:text-white/75 ${isTouchExpanded ? "text-white/75" : ""}`}>
              تومان / شب
            </span>
          </div>
        </div>

        {stayFeatures.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {stayFeatures.map((feature) => (
              <span
                key={feature}
                className={`inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2.5 py-1 text-[10px] text-muted transition-colors duration-500 group-hover:border-white/25 group-hover:bg-white/10 group-hover:text-white/90 ${isTouchExpanded ? "border-white/25 bg-white/10 text-white/90" : ""}`}
              >
                <HiOutlineSparkles className="text-[11px]" />
                {feature}
              </span>
            ))}
          </div>
        )}

        <div className={`mb-3 flex min-w-0 items-center gap-1.5 text-xs text-muted transition-colors duration-500 group-hover:text-white/80 ${expandedMutedText}`}>
          <HiOutlineLocationMarker className="shrink-0 text-sm" />
          <span className="truncate font-SansRegular">
            {[cities?.name, neighborhood].filter(Boolean).join("، ")}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {rooms_count != null && (
            <span className={`inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2.5 py-1.5 text-[10px] text-muted transition-colors duration-500 group-hover:border-white/25 group-hover:bg-white/10 group-hover:text-white ${expandedMutedText}`}>
              <HiOutlineHome className="text-xs" />
              {rooms_count} اتاق خواب
            </span>
          )}
          {capacity != null && (
            <span className={`inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2.5 py-1.5 text-[10px] text-muted transition-colors duration-500 group-hover:border-white/25 group-hover:bg-white/10 group-hover:text-white ${expandedMutedText}`}>
              <HiOutlineUserGroup className="text-xs" />
              ظرفیت {capacity} نفر
            </span>
          )}
          <span className={`inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2.5 py-1.5 text-[10px] text-muted transition-colors duration-500 group-hover:border-white/25 group-hover:bg-white/10 group-hover:text-white ${expandedMutedText}`}>
            <HiOutlineLocationMarker className="text-xs" />
            {cities?.name ?? "موقعیت اقامتگاه"}
          </span>
        </div>

        <span className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-PeydaBold text-white transition-all duration-500 group-hover:bg-white group-hover:text-gray-900 group-hover:shadow-lg group-hover:shadow-black/10">
          مشاهده و رزرو اقامتگاه
          <HiArrowLeft className="text-base transition-transform duration-300 group-hover:-translate-x-1" />
        </span>
      </div>

      <span className={`pointer-events-none absolute bottom-2 left-1/2 z-20 -translate-x-1/2 text-[9px] text-white/70 [@media(hover:none)]:opacity-100 ${isTouchExpanded ? "hidden" : "opacity-0"}`}>
        برای پیش‌نمایش، لمس کن
      </span>
    </Link>
  );
}

export default StayCard;
