import { useQuery } from "@tanstack/react-query";
import { getNorthernCities } from "@/services/citiesAPI";

export function useNortherncities() {
  const query = useQuery({
    queryKey: ["northernCities"],
    queryFn: getNorthernCities,
  });

  return {
    northernCities: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
