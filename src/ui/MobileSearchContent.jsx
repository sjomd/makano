import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { usePropertyStore } from "@/hooks/usePropertyStore";
import { useAllCities } from "@/hooks/cities/useAllCities";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";
import AppCalendar from "./AppCalendar";
import BudgetField from "./BudgetField";
import CityField from "./CityField";
import Counter from "./Counter";
import FilterButton from "./FilterButton";

function MobileSearchContent({ onClose }) {
  const [searchParams] = useSearchParams();
  const {
    city,
    formattedDate,
    guests,
    setGuests,
    totalBudget,
    nights,
    getUrlParams,
    resetSearch,
    initFromUrl,
  } = usePropertyStore();

  useEffect(() => {
    initFromUrl(searchParams);
  }, [searchParams, initFromUrl]);

  const { allCities } = useAllCities();
  const navigate = useNavigate();
  const findName = allCities?.find((item) => item.slug === city);

  const handleApplyFilters = () => {
    const rawParams = getUrlParams();
    const queryParams = new URLSearchParams(rawParams);
    navigate(`/stays?${queryParams.toString()}`);
    onClose?.();
  };

  function handleClear() {
    resetSearch?.();
    navigate("/stays");
    onClose?.();
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 pb-2">
      <div className="shrink-0 rounded-2xl border border-primary/15 bg-primary/5 px-4 py-3">
        <p className="text-sm font-PeydaBold text-main">
          سفر بعدی‌ات رو برنامه‌ریزی کن
        </p>
        <p className="mt-1 text-[11px] leading-5 text-muted">
          مقصد، تاریخ اقامت و بودجه‌ات رو انتخاب کن تا اقامتگاه مناسب رو پیدا کنیم.
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain hide-scrollbar">
        <Accordion
          type="multiple"
          defaultValue={["city"]}
          className="w-full space-y-2"
        >
          <AccordionItem value="city" className="border-b border-border pb-2">
            <AccordionTrigger className="py-3 text-sm font-PeydaMedium text-main transition-colors hover:text-primary">
              {city ? findName?.name || "مقصد انتخاب‌شده" : "مقصد"}
            </AccordionTrigger>
            <AccordionContent className="pb-3 pt-2">
              <CityField />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="date" className="border-b border-border pb-2">
            <AccordionTrigger className="py-3 text-sm font-PeydaMedium text-main transition-colors hover:text-primary">
              {formattedDate || "تاریخ ورود و خروج"}
            </AccordionTrigger>
            <AccordionContent className="pb-3 pt-2">
              <AppCalendar />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="capacity" className="border-b border-border pb-2">
            <AccordionTrigger className="py-3 text-sm font-PeydaMedium text-main transition-colors hover:text-primary">
              {guests > 1 ? `${guests} نفر` : "نفرات"}
            </AccordionTrigger>
            <AccordionContent className="pb-3 pt-2">
              <Counter
                value={guests}
                onChange={setGuests}
                max={15}
                title="نفرات"
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="Budget" className="border-b border-border pb-2">
            <AccordionTrigger className="py-3 text-sm font-PeydaMedium text-main transition-colors hover:text-primary">
              {totalBudget
                ? `${totalBudget} تومان ${nights > 0 ? `· ${nights} شب` : ""}`
                : "کل بودجه"}
            </AccordionTrigger>
            <AccordionContent className="pb-3 pt-2">
              <BudgetField />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="sticky bottom-0 z-10 flex shrink-0 items-center gap-3 border-t border-border bg-base pt-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] font-PeydaBold">
        <FilterButton variant="clear" onClick={handleClear}>
          پاک کردن
        </FilterButton>
        <FilterButton onClick={handleApplyFilters}>
          جستجو
        </FilterButton>
      </div>
    </div>
  );
}

export default MobileSearchContent;
