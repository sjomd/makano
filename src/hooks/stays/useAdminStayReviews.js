import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteStayReview,
  getAdminStayReviews,
  setStayReviewVisibility,
} from "@/services/adminReviewsApi";

export function useAdminStayReviews(enabled = true) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["adminStayReviews"],
    queryFn: getAdminStayReviews,
    enabled,
  });

  const refreshReviews = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["adminStayReviews"] }),
      queryClient.invalidateQueries({ queryKey: ["stayReviews"] }),
      queryClient.invalidateQueries({ queryKey: ["stay"] }),
      queryClient.invalidateQueries({ queryKey: ["stays"] }),
      queryClient.invalidateQueries({ queryKey: ["adminStays"] }),
      queryClient.invalidateQueries({ queryKey: ["specialStay"] }),
    ]);
  };

  const visibilityMutation = useMutation({
    mutationFn: setStayReviewVisibility,
    onSuccess: refreshReviews,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStayReview,
    onSuccess: refreshReviews,
  });

  return {
    reviews: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    setVisibility: visibilityMutation.mutateAsync,
    deleteReview: deleteMutation.mutateAsync,
    isMutating: visibilityMutation.isPending || deleteMutation.isPending,
  };
}
