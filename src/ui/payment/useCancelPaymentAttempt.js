import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelPaymentAttempt } from "@/services/paymentApi";
import useAuth from "@/hooks/auth/useAuth";

export function useCancelPaymentAttempt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const userId = user?.id;

  const {
    mutate: cancelAttempt,
    isPending,
    isError,
    error,
    data,
  } = useMutation({
    mutationFn: cancelPaymentAttempt,

    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ["bookings", userId],
      });

      queryClient.invalidateQueries({
        queryKey: ["booking-requests"],
      });

      queryClient.invalidateQueries({
        queryKey: ["bookings"],
      });

      if (result?.booking_id) {
        queryClient.invalidateQueries({
          queryKey: ["booking", result.booking_id],
        });
      }
    },
  });

  return {
    cancelAttempt,
    isPending,
    isError,
    error,
    data,
  };
}
