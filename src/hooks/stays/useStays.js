import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { getStays } from "../../services/staysAPI";

function parseFilterValue(value) {
  if (Array.isArray(value)) return value;

  const stringValue = String(value);
  if (stringValue.includes(",")) {
    return stringValue
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (stringValue.trim() !== "" && !Number.isNaN(Number(stringValue))) {
    return Number(stringValue);
  }

  return value;
}

function normalizeFilters(params) {
  return Object.entries(params)
    .filter(
      ([key, value]) =>
        key &&
        key !== "sortBy" &&
        value !== "" &&
        value !== null &&
        value !== undefined,
    )
    .map(([key, rawValue]) => {
      const separatorIndex = key.lastIndexOf("-");
      const hasOperator = separatorIndex > 0;

      const field = hasOperator ? key.slice(0, separatorIndex) : key;
      const operator = hasOperator ? key.slice(separatorIndex + 1) : "eq";
      const value = parseFilterValue(rawValue);

      return { field, operator, value };
    })
    .filter(({ value }) =>
      Array.isArray(value) ? value.length > 0 : value !== "",
    )
    .sort((a, b) =>
      `${a.field}-${a.operator}`.localeCompare(`${b.field}-${b.operator}`),
    );
}

export function useStays(overrides = {}) {
  const [searchParams] = useSearchParams();

  const urlParams = Object.fromEntries(searchParams.entries());
  const urlSort = urlParams.sortBy || "price_per_night-asc";
  const { sortBy: overrideSort, ...overrideFilters } = overrides;

  // فیلترهای صریح صفحه بر فیلترهای URL اولویت دارند.
  const mergedParams = { ...urlParams, ...overrideFilters };
  delete mergedParams.sortBy;

  const sortByRaw = overrideSort || urlSort;
  const [field, direction] = String(sortByRaw).split("-");
  const sortBy = {
    field: field || "price_per_night",
    direction: direction === "desc" ? "desc" : "asc",
  };

  const filters = normalizeFilters(mergedParams);

  const {
    data: stays,
    isLoading,
    isFetching,
    error,
  } = useQuery({
    queryKey: ["stays", filters, sortBy],
    queryFn: () => getStays({ filters, sortBy }),
    staleTime: 60 * 1000,
  });

  return { stays: stays ?? [], isLoading, isFetching, error };
}
