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
      className="group flex w-28 shrink-0 snap-start flex-col items-center text-center sm:w-32 lg:w-full"
    >
      <div className="w-full rounded-t-full border border-transparent p-0.5 transition-all duration-300 group-hover:border-cyan-400 group-hover:shadow-lg group-hover:shadow-blue-500/20">
        <div className="aspect-[3/4] w-full overflow-hidden rounded-t-full rounded-b-sm">
          <img
            src={image_url}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </div>
      </div>

      <h3 className="mt-3 text-center text-sm font-bold text-main transition-colors duration-300 group-hover:text-primary sm:text-base">
        {name}
      </h3>
    </Link>
  );
}

export default CityCard;
