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
    containScroll: "trimSnaps",
  });

  const isCitySection = skeletonType === "city";

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  if ((!data.length && !isLoading) || !CardComponent) return null;

  return (
    <Section bg={`py-6 sm:py-8 ${bg}`}>
      <Section.Header>
        <Section.Titles title={title} subtitle={subtitle} />
        <Section.Actions
          to={to}
          needSlider={true}
          onNext={scrollNext}
          onPrev={scrollPrev}
        />
      </Section.Header>

      <Section.Content>
        <div
          ref={emblaRef}
          className={isCitySection ? "overflow-hidden" : "overflow-hidden"}
        >
          <div
            className={
              isCitySection
                ? "flex touch-pan-y cursor-grab gap-5 px-1 py-4 active:cursor-grabbing sm:gap-6 lg:gap-7"
                : "flex gap-4 py-2 sm:gap-5"
            }
          >
            {isLoading
              ? Array.from({ length: isCitySection ? 6 : 4 }, (_, index) => (
                  <div
                    key={index}
                    className={
                      isCitySection
                        ? "flex w-32 shrink-0 flex-col items-center sm:w-40 lg:w-44"
                        : "flex w-65 shrink-0 sm:w-70"
                    }
                  >
                    {isCitySection ? (
                      <>
                        <Skeleton className="aspect-[3/4] w-full rounded-t-[999px] rounded-b-md" />
                        <Skeleton className="mt-4 h-4 w-16 rounded-full" />
                        <Skeleton className="mt-2 h-1 w-6 rounded-full" />
                      </>
                    ) : (
                      <StayCardSkeleton />
                    )}
                  </div>
                ))
              : data.map((item) => (
                  <div
                    key={item.id}
                    className={
                      isCitySection
                        ? "flex w-32 shrink-0 sm:w-40 lg:w-44"
                        : "flex w-65 shrink-0 sm:w-70"
                    }
                  >
                    <CardComponent {...item} />
                  </div>
                ))}
          </div>
        </div>
      </Section.Content>
    </Section>
  );
}

export default CardSection;
