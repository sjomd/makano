import { useQueries } from "@tanstack/react-query";
import {
  getAmenities,
  getPropertyTypes,
  getRegionTypes,
  getRules,
} from "@/services/staysAPI";

const REFERENCE_DATA_STALE_TIME = 5 * 60 * 1000;

export function useStayFormOptions() {
  const [cities, propertyTypes, regionTypes, amenities, rules] = useQueries({
    queries: [
      {
        queryKey: ["allCities"],
        queryFn: async () => {
          const { getAllCities } = await import("@/services/citiesAPI");
          return getAllCities();
        },
        staleTime: REFERENCE_DATA_STALE_TIME,
      },
      {
        queryKey: ["PropertyTypes"],
        queryFn: getPropertyTypes,
        staleTime: REFERENCE_DATA_STALE_TIME,
      },
      {
        queryKey: ["RegionTypes"],
        queryFn: getRegionTypes,
        staleTime: REFERENCE_DATA_STALE_TIME,
      },
      {
        queryKey: ["amenities"],
        queryFn: getAmenities,
        staleTime: REFERENCE_DATA_STALE_TIME,
      },
      {
        queryKey: ["Rules"],
        queryFn: getRules,
        staleTime: REFERENCE_DATA_STALE_TIME,
      },
    ],
  });

  const queries = [cities, propertyTypes, regionTypes, amenities, rules];

  return {
    options: {
      cities: cities.data ?? [],
      propertyTypes: propertyTypes.data ?? [],
      regionTypes: regionTypes.data ?? [],
      amenities: amenities.data ?? [],
      rules: rules.data ?? [],
    },
    isLoading: queries.some((query) => query.isLoading),
    isError: queries.some((query) => query.isError),
    error: queries.find((query) => query.error)?.error ?? null,
  };
}
