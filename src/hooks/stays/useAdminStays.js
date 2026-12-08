import { useQuery } from "@tanstack/react-query";
import { getAdminStays } from "@/services/staysAPI";

export function useAdminStays() {
  const query = useQuery({
    queryKey: ["adminStays"],
    queryFn: getAdminStays,
    staleTime: 30 * 1000,
  });

  return {
    stays: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
