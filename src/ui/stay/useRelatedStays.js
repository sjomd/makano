import { getRelatedStays } from "@/services/staysAPI";
import { useQuery } from "@tanstack/react-query";

export function useRelatedStays(currentStay) {
  const { data: relatedStays, isPending } = useQuery({
    queryKey: ["relatedStays", currentStay?.id],
    queryFn: () => getRelatedStays(currentStay),
    enabled: Boolean(currentStay?.id),
  });

  // Keep the skeleton visible until the first related-stays result arrives.
  // Background refetches with existing cards should not replace real content.
  const isLoading = Boolean(currentStay?.id) && isPending;

  return { relatedStays, isLoading };
}
