import { useQuery } from "@tanstack/react-query";
import { getStayFormOptions } from "@/services/staysAPI";

export function useStayFormOptions() {
  const query = useQuery({
    queryKey: ["stayFormOptions"],
    queryFn: getStayFormOptions,
    staleTime: 5 * 60 * 1000,
  });

  return {
    options: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
