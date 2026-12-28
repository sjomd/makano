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
  const cityColumns = data.length > 5 ? "lg:grid-cols-6" : "lg:grid-cols-5";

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
            className={`grid grid-flow-col auto-cols-[7rem] gap-4 overflow-x-auto overscroll-x-contain px-1 pb-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:auto-cols-[8rem] sm:gap-5 lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-5 lg:gap-x-6 lg:gap-y-7 lg:overflow-visible lg:px-0 lg:pb-0 ${cityColumns}`}
          >
            {isLoading
              ? Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="flex w-full shrink-0 snap-start flex-col items-center"
                  >
                    <Skeleton className="aspect-[3/4] w-full rounded-t-full rounded-b-sm" />
                    <Skeleton className="mt-3 h-4 w-16 rounded-full sm:h-5" />
                  </div>
                ))
              : data.map((item) => <CardComponent key={item.id} {...item} />)}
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
