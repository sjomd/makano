import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Slider } from "@/ui/slider";
import { formatToman } from "@/utils/helpers";
import { getStayPriceBounds } from "@/services/staysAPI";
import FilterButton from "./FilterButton";

const STEP = 100000;

export function PriceRangeContent({ onClose }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { data: bounds, isLoading, isError } = useQuery({
    queryKey: ["stay-price-bounds"],
    queryFn: getStayPriceBounds,
    staleTime: 60 * 1000,
  });

  const minBound = bounds?.min ?? 0;
  const maxBound = bounds?.max ?? 0;
  const urlMin = Number(searchParams.get("price_per_night-gte"));
  const urlMax = Number(searchParams.get("price_per_night-lte"));

  const initialRange = [
    Number.isFinite(urlMin) && urlMin > 0
      ? Math.min(maxBound, Math.max(minBound, urlMin))
      : minBound,
    Number.isFinite(urlMax) && urlMax > 0
      ? Math.max(minBound, Math.min(maxBound, urlMax))
      : maxBound,
  ];

  const rangeKey = `${minBound}-${maxBound}-${urlMin}-${urlMax}`;
  const [rangeState, setRangeState] = useState(null);
  const range = rangeState?.key === rangeKey ? rangeState.value : initialRange;

  function updateRange(value) {
    setRangeState({ key: rangeKey, value });
  }

  function handleApply() {
    const params = new URLSearchParams(searchParams);
    params.delete("price_per_night-gte");
    params.delete("price_per_night-lte");

    if (range[0] > minBound) {
      params.set("price_per_night-gte", String(range[0]));
    }
    if (range[1] < maxBound) {
      params.set("price_per_night-lte", String(range[1]));
    }

    navigate(params.toString() ? `/stays?${params.toString()}` : "/stays");
    onClose?.();
  }

  function handleClear() {
    const params = new URLSearchParams(searchParams);
    params.delete("price_per_night-gte");
    params.delete("price_per_night-lte");
    navigate(params.toString() ? `/stays?${params.toString()}` : "/stays");
    onClose?.();
  }

  if (isLoading) {
    return (
      <div className="min-w-75 p-6 text-center text-sm text-muted">
        در حال دریافت بازه قیمت اقامتگاه‌ها...
      </div>
    );
  }

  if (isError || !bounds || minBound >= maxBound) {
    return (
      <div className="min-w-75 p-6 text-center text-sm text-muted">
        دریافت محدوده قیمت با خطا مواجه شد.
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full min-w-75 p-2">
      <div>
        <h4 className="font-SansMedium text-main mb-6 text-[16px] px-2">
          محدوده قیمت هر شب
        </h4>
        <div className="px-2 py-4">
          <Slider
            dir="ltr"
            min={-maxBound}
            max={-minBound}
            step={STEP}
            value={[-range[1], -range[0]]}
            onValueChange={(value) => updateRange([-value[1], -value[0]])}
            className="w-full"
          />
        </div>

        <div className="flex items-center justify-between gap-3 mt-6">
          <div className="flex-1 flex flex-col items-center bg-card border border-border rounded-xl py-2 px-3">
            <span className="font-PeydaMedium text-xs text-muted mb-1">از</span>
            <span className="text-sm font-PeydaMedium text-main/80">
              {formatToman(range[0])}
            </span>
          </div>
          <span className="text-main/70 font-bold">-</span>
          <div className="flex-1 flex flex-col items-center bg-card border border-border rounded-xl py-2 px-3">
            <span className="font-PeydaMedium text-xs text-muted mb-1">تا</span>
            <span className="text-sm font-PeydaMedium text-main/80">
              {formatToman(range[1])}
            </span>
          </div>
        </div>
        <p className="mt-3 px-2 text-xs text-muted">
          از {formatToman(minBound)} تا {formatToman(maxBound)} تومان در هر شب
        </p>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border font-PeydaBold">
        <FilterButton
          variant="clear"
          onClick={handleClear}
          className="px-4 py-2.5 text-sm text-main transition-colors cursor-pointer"
          disabled={
            !searchParams.has("price_per_night-gte") &&
            !searchParams.has("price_per_night-lte")
          }
        >
          پاک کردن
        </FilterButton>
        <FilterButton
          onClick={handleApply}
          className="flex-1 py-2.5 bg-card text-main rounded-xl text-sm font-medium transition-all shadow-sm cursor-pointer"
        >
          مشاهده اقامتگاه‌ها
        </FilterButton>
      </div>
    </div>
  );
}
