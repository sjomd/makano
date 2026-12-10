import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createStayReview as createStayReviewApi,
  getStayReviews,
} from "@/services/reviewsApi";

export function useStayReviews(stayId) {
  const queryClient = useQueryClient();

  const {
    data: reviews = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["stayReviews", stayId],
    queryFn: () => getStayReviews(stayId),
    enabled: Boolean(stayId),
  });

  const {
    mutate: createReview,
    isPending: isCreating,
    error: createError,
    reset: resetCreateError,
  } = useMutation({
    mutationFn: createStayReviewApi,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["stayReviews", stayId] }),
        queryClient.invalidateQueries({ queryKey: ["stay", String(stayId)] }),
      ]);
    },
  });

  return {
    reviews,
    isLoading,
    isError,
    error,
    createReview,
    isCreating,
    createError,
    resetCreateError,
  };
}
