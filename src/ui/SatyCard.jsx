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
  const { favoriteIds } = useFavorite();
  const { toggleFavorite, isPending } = useToggleFavorite(id);

  const finalPrice = discount
    ? price_per_night * (1 - discount / 100)
    : price_per_night;
  const isFavorite = favoriteIds.has(id);
  const numericRating = Number(rating);
  const hasRating = rating !== null && rating !== undefined && rating !== "" && Number.isFinite(numericRating) && numericRating > 0;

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


  return (
    <Link
      to={`/stays/${id}`}
      className="group relative isolate flex min-h-[460px] w-full flex-col overflow-hidden rounded-[28px] border border-border/70 bg-card text-right shadow-[0_3px_18px_rgba(15,23,42,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-border hover:shadow-[0_18px_42px_rgba(15,23,42,0.16)] sm:min-h-[490px]"
    >
      <img
        src={cover_image}
        alt={title}
        loading="lazy"
        className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
      />

      <div
        className={`pointer-events-none absolute inset-0 z-0 bg-linear-to-t from-black/90 via-black/30 to-black/5 opacity-100 transition-opacity duration-500 group-hover:opacity-0`}
      />

      <div className="absolute left-3 top-3 z-20 flex items-start gap-2">
        <FavoriteButton
          isLoading={isPending}
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          variant="icon"
        />
        {hasRating && (
          <span className="inline-flex h-10 items-center gap-1 rounded-full border border-white/20 bg-black/45 px-3 text-xs text-white backdrop-blur-md">
            <HiStar className="text-amber-300" />
            <span className="font-SansMedium">{numericRating.toFixed(1)}</span>
          </span>
        )}
      </div>

      <div className="absolute right-3 top-3 z-20 flex max-w-[65%] flex-col items-end gap-2">
        {cities?.name && (
          <span className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-2xl border border-border/70 bg-background/95 px-4 py-2 font-PeydaBold text-sm text-main shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-md sm:text-base">
            <HiOutlineLocationMarker className="shrink-0 text-base text-main" />
            <span className="truncate">{cities.name}</span>
          </span>
        )}
        {discount > 0 && (
          <span className="rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[11px] font-PeydaBold text-primary shadow-[0_3px_12px_rgba(0,0,0,0.18)] backdrop-blur-md">
            {discount}٪ تخفیف
          </span>
        )}
      </div>

      <div
        className="relative z-10 mt-auto flex min-h-[250px] flex-col bg-transparent p-4 transition-all duration-500 ease-out group-hover:min-h-[190px] group-hover:rounded-t-[24px] group-hover:bg-card sm:p-5"
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 min-h-12 flex-1 font-PeydaBold text-[15px] leading-6 text-white [text-shadow:0_2px_5px_rgba(0,0,0,0.95),0_4px_14px_rgba(0,0,0,0.85)] transition-colors duration-500 group-hover:text-[#1F2937] dark:group-hover:text-[#F9FAFB] group-hover:[text-shadow:none] sm:text-base">
            {title}
          </h3>
          <div className="shrink-0 text-left">
            {discount > 0 && (
              <span className="mb-0.5 block text-[10px] text-white/75 line-through [text-shadow:0_1px_4px_rgba(0,0,0,0.9)] transition-colors duration-500 group-hover:text-[#6B7280] dark:group-hover:text-[#D1D5DB]">
                {formatToman(price_per_night)}
              </span>
            )}
            <span className="block whitespace-nowrap font-PeydaBlack text-[15px] text-white [text-shadow:0_2px_6px_rgba(0,0,0,0.95),0_4px_14px_rgba(0,0,0,0.8)] transition-colors duration-500 group-hover:text-[#1F2937] dark:group-hover:text-[#F9FAFB] group-hover:[text-shadow:none] sm:text-base">
              {formatToman(finalPrice)}
            </span>
            <span className="block text-left text-[10px] text-white/85 [text-shadow:0_1px_4px_rgba(0,0,0,0.9)] transition-colors duration-500 group-hover:text-[#1F2937] dark:group-hover:text-[#F9FAFB]">
              تومان / شب
            </span>
          </div>
        </div>

        {stayFeatures.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {stayFeatures.map((feature) => (
              <span
                key={feature}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] text-white/90 transition-colors duration-500 group-hover:border-border/70 group-hover:bg-background/80 group-hover:text-muted"
              >
                <HiOutlineSparkles className="text-[11px]" />
                {feature}
              </span>
            ))}
          </div>
        )}

        <div className="mb-3 flex min-w-0 items-center gap-1.5 text-xs text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.95),0_3px_10px_rgba(0,0,0,0.85)] transition-colors duration-500 group-hover:text-[#1F2937] dark:group-hover:text-[#F9FAFB] group-hover:[text-shadow:none]">
          <HiOutlineLocationMarker className="shrink-0 text-sm" />
          <span className="truncate font-SansRegular">
            {[cities?.name, neighborhood].filter(Boolean).join("، ")}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {rooms_count != null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1.5 text-[10px] text-white transition-colors duration-500 group-hover:border-border/70 group-hover:bg-background/80 group-hover:text-muted">
              <HiOutlineHome className="text-xs" />
              {rooms_count} اتاق خواب
            </span>
          )}
          {capacity != null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1.5 text-[10px] text-white transition-colors duration-500 group-hover:border-border/70 group-hover:bg-background/80 group-hover:text-muted">
              <HiOutlineUserGroup className="text-xs" />
              ظرفیت {capacity} نفر
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1.5 text-[10px] text-white transition-colors duration-500 group-hover:border-border/70 group-hover:bg-background/80 group-hover:text-muted">
            <HiOutlineLocationMarker className="text-xs" />
            {cities?.name ?? "موقعیت اقامتگاه"}
          </span>
        </div>

        <span className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-PeydaBold text-gray-900 shadow-lg shadow-black/10 transition-all duration-500 group-hover:bg-primary group-hover:text-white group-hover:shadow-none [&_svg]:text-current">
          مشاهده و رزرو اقامتگاه
          <HiArrowLeft className="text-base transition-transform duration-300 group-hover:-translate-x-1" />
        </span>
      </div>

    </Link>
  );
}

export default StayCard;
