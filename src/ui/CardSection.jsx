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
  cardComponent: CardComponent, // کامپوننت کارتی که قراره رندر بشه رو به عنوان پراپ می‌گیره
  isLoading = false,
  skeletonType = "stay",
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    direction: "rtl",
    align: "start",
    dragFree: true,
  });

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
          needSlider={true}
          onNext={scrollNext}
          onPrev={scrollPrev}
        />
      </Section.Header>

      <Section.Content>
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-4 sm:gap-5 py-2">
            {isLoading
              ? Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className={skeletonType === "city" ? "w-50 sm:w-57.5 flex shrink-0" : "w-65 sm:w-70 flex shrink-0"}>
                    {skeletonType === "city" ? <CityCardSkeleton /> : <StayCardSkeleton />}
                  </div>
                ))
              : data.map((item) => (
                  <div key={item.id} className={skeletonType === "city" ? "w-50 sm:w-57.5 flex shrink-0" : "w-65 sm:w-70 flex shrink-0"}>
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
