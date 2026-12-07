import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPaymentAttempt } from "@/services/paymentApi";
import useAuth from "@/hooks/auth/useAuth";

export function useCreatePaymentAttempt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    mutateAsync: createAttemptAsync,
    isPending,
    isError,
    error,
    data,
  } = useMutation({
    mutationFn: createPaymentAttempt,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["bookings", user?.id],
      });
    },
  });

  return { createAttemptAsync, isPending, isError, error, data };
}
