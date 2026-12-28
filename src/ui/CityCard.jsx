import { Link } from "react-router";

function CityCard({
  name,
  slug,
  image_url,
  link = `/stays?city-ilike=${slug}`,
  size = "default",
}) {
  const sizeClasses =
    size === "large" ? "w-40 sm:w-48 lg:w-56 xl:w-60" : "w-32 sm:w-40 lg:w-44";

  return (
    <Link
      to={link}
      className={`group flex ${sizeClasses} shrink-0 snap-start flex-col items-center text-center transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4`}
    >
      <div className="relative w-full">
        <div className="absolute -inset-1 rounded-t-[999px] rounded-b-md bg-primary/0 blur-md transition-all duration-500 group-hover:bg-primary/20" />
        <div className="relative rounded-t-[999px] rounded-b-md border border-primary/20 bg-card p-1 transition-all duration-300 group-hover:border-primary/60 group-hover:shadow-[0_12px_30px_-14px_var(--color-primary)]">
          <div className="aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-sm">
            <img
              src={image_url}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          </div>
        </div>
      </div>

      <h3 className="mt-3 text-sm font-bold font-PeydaMedium text-main transition-colors duration-300 group-hover:text-primary sm:mt-4 sm:text-[16px]">
        {name}
      </h3>
      <span className="mt-2 h-0.5 w-5 rounded-full bg-primary/25 transition-all duration-300 group-hover:w-10 group-hover:bg-primary" />
    </Link>
  );
}

export default CityCard;
