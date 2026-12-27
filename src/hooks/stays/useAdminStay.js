import { useQuery } from "@tanstack/react-query";
import { getAdminStay } from "@/services/staysAPI";

export function useAdminStay(stayId) {
  const query = useQuery({
    queryKey: ["adminStay", stayId],
    queryFn: () => getAdminStay(stayId),
    enabled: Boolean(stayId) && stayId !== "new",
    staleTime: 30 * 1000,
  });

  return {
    stay: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
