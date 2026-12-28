import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/ui/accordion";
import { useAmenities, usePropertyTypes, useRegionTypes, useRules } from "@/hooks/stays/useFiltersData";
import { FilterBadgeList } from "./FilterBadgeList";
import Counter from "./Counter";
import RatingFilter from "./RatingFilter";
import { usePropertyStore } from "@/hooks/usePropertyStore";
import NeonSpinner from "./NeonSpinner";
import FilterButton from "./FilterButton";

export function MoreFiltersContent({ onClose }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    getUrlParams, setRating, rating, setGuests, guests, setRooms, rooms,
    propertyTypes: propertyTypeStore, regionTypes: regionTypeStore,
    amenities: amenitiesStore, rules: rulesStore, toggleArrayFilter,
    initFromUrl, resetSearch,
  } = usePropertyStore();

  useEffect(() => {
    initFromUrl(searchParams);
  }, [searchParams, initFromUrl]);

  const { amenities, isLoading: amenitiesLoading } = useAmenities();
  const { rules, isLoading: rulesLoading } = useRules();
  const { propertyTypes, isLoading: typesLoading } = usePropertyTypes();
  const { regionTypes, isLoading: regionsLoading } = useRegionTypes();
  const isLoading = typesLoading || regionsLoading || amenitiesLoading || rulesLoading;

  const handleApplyFilters = () => {
    const params = new URLSearchParams(getUrlParams());
    navigate(params.toString() ? `/stays?${params.toString()}` : "/stays");
    onClose?.();
  };

  function handleClear() {
    resetSearch?.();
    navigate("/stays");
    onClose?.();
  }

  if (isLoading) return <NeonSpinner className="mx-auto my-auto" />;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain hide-scrollbar -mx-1 px-1 pb-4">
        <Counter value={guests} onChange={setGuests} max={15} title="نفرات" />
        <Counter value={rooms} onChange={setRooms} max={8} title="اتاق" />

        <Accordion type="multiple" defaultValue={[]}>
          <AccordionItem value="rating" className="border-b border-border pb-2">
            <AccordionTrigger className="text-sm font-PeydaMedium text-main hover:text-primary transition-colors py-3">امتیاز</AccordionTrigger>
            <AccordionContent className="pt-2 pb-3">
              <RatingFilter selectedRating={rating} onSelect={(id) => setRating(rating !== id ? id : "")} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="property-type" className="border-b border-border pb-2">
            <AccordionTrigger className="text-sm font-PeydaMedium text-main hover:text-primary transition-colors py-3">نوع اقامتگاه</AccordionTrigger>
            <AccordionContent className="pt-2 pb-3">
              <FilterBadgeList items={propertyTypes} selectedValues={propertyTypeStore} onToggle={(slug) => toggleArrayFilter("propertyTypes", slug)} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="region-type" className="border-b border-border pb-2">
            <AccordionTrigger className="text-sm font-PeydaMedium text-main hover:text-primary transition-colors py-3">نوع منطقه</AccordionTrigger>
            <AccordionContent className="pt-2 pb-3">
              <FilterBadgeList items={regionTypes} selectedValues={regionTypeStore} onToggle={(slug) => toggleArrayFilter("regionTypes", slug)} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="amenities" className="border-b border-border pb-2">
            <AccordionTrigger className="text-sm font-PeydaMedium text-main hover:text-primary transition-colors py-3">امکانات رفاهی</AccordionTrigger>
            <AccordionContent className="pt-2 pb-3">
              <FilterBadgeList items={amenities} selectedValues={amenitiesStore} onToggle={(slug) => toggleArrayFilter("amenities", slug)} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="rules" className="border-b border-border pb-2">
            <AccordionTrigger className="text-sm font-PeydaMedium text-main hover:text-primary transition-colors py-3">قوانین و مقررات</AccordionTrigger>
            <AccordionContent className="pt-2 pb-3">
              <FilterBadgeList items={rules} selectedValues={rulesStore} onToggle={(slug) => toggleArrayFilter("rules", slug)} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="flex shrink-0 items-center gap-3 pt-4 border-t border-border font-PeydaBold">
        <FilterButton variant="clear" onClick={handleClear} type="button">پاک کردن</FilterButton>
        <FilterButton onClick={handleApplyFilters} type="button">نمایش اقامتگاه‌ها</FilterButton>
      </div>
    </div>
  );
}
