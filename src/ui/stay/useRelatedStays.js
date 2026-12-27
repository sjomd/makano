import { getRelatedStays } from "@/services/staysAPI";
import { useQuery } from "@tanstack/react-query";

export function useRelatedStays(currentStay) {
  const stayId = currentStay?.id;

  const {
    data: relatedStays,
    isError,
    error,
  } = useQuery({
    queryKey: ["relatedStays", stayId],
    queryFn: () => getRelatedStays(currentStay),
    enabled: Boolean(stayId),
  });

  // Data remains undefined until the first request has successfully settled.
  // Do not depend on isPending/isFetching: cached empty results and disabled
  // query states can make those flags misleading for this section.
  const isLoading = Boolean(stayId) && relatedStays === undefined && !isError;

  return { relatedStays: relatedStays ?? [], isLoading, isError, error };
}
