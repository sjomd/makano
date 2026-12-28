import { useSearchParams } from "react-router";
import { HiOutlineCurrencyDollar, HiOutlineLocationMarker } from "react-icons/hi";
import Modal from "./Modal";
import { PriceRangeContent } from "./PriceRangeContent";
import { TbFilterSearch } from "react-icons/tb";
import { MoreFiltersContent } from "./MorefiltersContent";
import CityFilterContent from "./CityFilterContent";
import ChoiceChip from "./ChoiceChip";

const QUICK_FILTERS = [
  { id: "pool", label: "استخردار", key: "amenities-in", value: "pool" },
  { id: "pet", label: "پت‌فرندلی", key: "rules-in", value: "pet" },
  { id: "villa", label: "ویلا", key: "property_type-in", value: "villa" },
  { id: "suite", label: "سوئیت", key: "property_type-in", value: "suite" },
];

function FilterBar() {
  const [searchParams, setSearchParams] = useSearchParams();

  const toggleQuickFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (params.get(key) === value) params.delete(key);
    else params.set(key, value);
    setSearchParams(params);
  };

  return (
    <div className="w-full bg-base z-40 py-3 sticky top-[9rem] lg:top-[4.5rem] mb-4">
      <div className="max-w-[1570px] mx-auto">
        <div className="flex items-center gap-x-3 overflow-x-auto no-scrollbar snap-x snap-mandatory">
          <Modal>
            <Modal.Open opens="city">
              <ChoiceChip label="شهر" icon={HiOutlineLocationMarker} />
            </Modal.Open>
            <Modal.Open opens="more">
              <ChoiceChip label="فیلترهای بیشتر" icon={TbFilterSearch} />
            </Modal.Open>
            <Modal.Open opens="price">
              <ChoiceChip label="قیمت" icon={HiOutlineCurrencyDollar} />
            </Modal.Open>

            <Modal.Window name="city" title="انتخاب شهر" fullHeight><CityFilterContent /></Modal.Window>
            <Modal.Window name="more" title="فیلترهای بیشتر" fullHeight><MoreFiltersContent /></Modal.Window>
            <Modal.Window name="price" title="بازه قیمت"><PriceRangeContent /></Modal.Window>
          </Modal>

          <div className="w-px h-6 bg-border/80 shrink-0 mx-1" />
          {QUICK_FILTERS.map((filter) => (
            <ChoiceChip
              key={filter.id}
              label={filter.label}
              isActive={searchParams.get(filter.key) === filter.value}
              variant="outline"
              showSparkle
              onClick={() => toggleQuickFilter(filter.key, filter.value)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default FilterBar;
