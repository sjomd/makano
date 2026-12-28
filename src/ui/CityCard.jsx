import { HiArrowLeft } from "react-icons/hi";
import { Link } from "react-router";

function CityCard({
  name,
  slug,
  image_url,
  link = `/stays?city-ilike=${slug}`,
}) {
  return (
    <Link
      to={link}
      dir="rtl"
      className="group flex min-h-24 w-full min-w-0 items-center gap-3 rounded-full border border-border/80 bg-card p-2.5 pr-3 shadow-sm transition-all duration-300 hover:border-primary/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:min-h-28 sm:gap-4 sm:p-3 sm:pr-4"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full sm:h-20 sm:w-20">
        <img
          src={image_url}
          alt={name}
          loading="lazy"
          className="h-full w-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-PeydaBold text-sm text-main transition-colors duration-300 group-hover:text-primary sm:text-base">
          {name}
        </h3>
      </div>

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-base text-muted transition-all duration-300 group-hover:-translate-x-1 group-hover:bg-primary group-hover:text-white">
        <HiArrowLeft className="text-base" />
      </span>
    </Link>
  );
}

export default CityCard;
