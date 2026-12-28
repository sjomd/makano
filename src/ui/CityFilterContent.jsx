import { useNavigate, useSearchParams } from "react-router";
import { usePropertyStore } from "@/hooks/usePropertyStore";
import CityField from "./CityField";
import FilterButton from "./FilterButton";

export default function CityFilterContent({ onClose }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { getUrlParams, setCity, city } = usePropertyStore();

  function handleApply() {
    const params = new URLSearchParams(getUrlParams());
    navigate(params.toString() ? `/stays?${params.toString()}` : "/stays");
    onClose?.();
  }

  function handleClear() {
    setCity("");
    const params = new URLSearchParams(searchParams);
    for (const key of [...params.keys()]) {
      if (key === "city" || key.startsWith("city-")) params.delete(key);
    }
    navigate(params.toString() ? `/stays?${params.toString()}` : "/stays");
    onClose?.();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain hide-scrollbar pb-4">
        <CityField />
      </div>
      <div className="flex shrink-0 items-center gap-3 border-t border-border pt-4">
        <FilterButton variant="clear" onClick={handleClear} disabled={!city}>
          پاک کردن
        </FilterButton>
        <FilterButton onClick={handleApply}>نمایش اقامتگاه‌ها</FilterButton>
      </div>
    </div>
  );
}
