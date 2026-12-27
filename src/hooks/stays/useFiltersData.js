import {
  getAmenities,
  getPropertyTypes,
  getRegionTypes,
  getRules,
} from "@/services/staysAPI";
import { useQuery } from "@tanstack/react-query";

const REFERENCE_DATA_STALE_TIME = 5 * 60 * 1000;

export function useAmenities() {
  const { data: amenities, isLoading } = useQuery({
    queryKey: ["amenities"],
    queryFn: getAmenities,
    staleTime: REFERENCE_DATA_STALE_TIME,
  });

  return { amenities, isLoading };
}

export function usePropertyTypes() {
  const { data: propertyTypes, isLoading } = useQuery({
    queryKey: ["PropertyTypes"],
    queryFn: getPropertyTypes,
    staleTime: REFERENCE_DATA_STALE_TIME,
  });

  return { propertyTypes, isLoading };
}

export function useRegionTypes() {
  const { data: regionTypes, isLoading } = useQuery({
    queryKey: ["RegionTypes"],
    queryFn: getRegionTypes,
    staleTime: REFERENCE_DATA_STALE_TIME,
  });

  return { regionTypes, isLoading };
}

export function useRules() {
  const { data: rules, isLoading } = useQuery({
    queryKey: ["Rules"],
    queryFn: getRules,
    staleTime: REFERENCE_DATA_STALE_TIME,
  });

  return { rules, isLoading };
}
