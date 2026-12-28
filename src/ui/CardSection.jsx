import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Section from "./Sections";
import { CityCardSkeleton, StayCardSkeleton } from "./Skeletons";

function CardSection({
  title,
  subtitle,
  to = "/",
  data = [],
  bg = "bg-transparent",
  cardComponent: CardComponent,
  isLoading = false,
  skeletonType = "stay",
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    direction: "rtl",
    align: "start",
    dragFree: true,
  });

  const isCitySection = skeletonType === "city";

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if ((!data.length && !isLoading) || !CardComponent) return null;

  return (
    <Section bg={`py-6 sm:py-8 ${bg}`}>
      <Section.Header>
        <Section.Titles title={title} subtitle={subtitle} />
        <Section.Actions
          to={to}
          needSlider={!isCitySection}
          onNext={scrollNext}
          onPrev={scrollPrev}
        />
      </Section.Header>

      <Section.Content>
        {isCitySection ? (
          <div
            dir="rtl"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
          >
            {isLoading
              ? Array.from({ length: 6 }, (_, index) => (
                  <CityCardSkeleton key={index} />
                ))
              : data.map((item) => (
                  <CardComponent key={item.id} {...item} />
                ))}
          </div>
        ) : (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-4 py-2 sm:gap-5">
              {isLoading
                ? Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="flex w-65 shrink-0 sm:w-70">
                      <StayCardSkeleton />
                    </div>
                  ))
                : data.map((item) => (
                    <div key={item.id} className="flex w-65 shrink-0 sm:w-70">
                      <CardComponent {...item} />
                    </div>
                  ))}
            </div>
          </div>
        )}
      </Section.Content>
    </Section>
  );
}

export default CardSection;
