import { useQuery } from "@tanstack/react-query";
import { getRegularCities } from "@/services/citiesAPI";

export function useRegularCities() {
  const query = useQuery({
    queryKey: ["cities"],
    queryFn: getRegularCities,
  });

  return {
    regularCities: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
