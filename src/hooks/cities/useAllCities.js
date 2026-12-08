import { useQuery } from "@tanstack/react-query";
import { getAllCities } from "@/services/citiesAPI";

export function useAllCities() {
  const query = useQuery({
    queryKey: ["allCities"],
    queryFn: getAllCities,
  });

  return {
    allCities: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
