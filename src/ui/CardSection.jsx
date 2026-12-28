import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Section from "./Sections";
import { Skeleton, StayCardSkeleton } from "./Skeletons";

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
                  <div
                    key={index}
                    className="flex min-h-24 w-full items-center gap-3 rounded-full border border-border/80 bg-card p-2.5 pr-3 shadow-sm sm:min-h-28 sm:gap-4 sm:p-3 sm:pr-4"
                  >
                    <Skeleton className="h-16 w-16 shrink-0 rounded-full sm:h-20 sm:w-20" />
                    <div className="min-w-0 flex-1">
                      <Skeleton className="h-4 w-24 max-w-full rounded-full sm:h-5" />
                    </div>
                    <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                  </div>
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
