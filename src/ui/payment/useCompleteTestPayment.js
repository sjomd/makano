import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeTestPayment } from "@/services/paymentApi";
import useAuth from "@/hooks/auth/useAuth";

export function useCompleteTestPayment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    mutateAsync: completePaymentAsync,
    isPending,
    isError,
    error,
    data,
  } = useMutation({
    mutationFn: completeTestPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["booking-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  return { completePaymentAsync, isPending, isError, error, data };
}
