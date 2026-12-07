import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveBooking } from "@/services/bookingsApi";

export function useApproveBooking() {
  const queryClient = useQueryClient();

  const {
    mutate: approve,
    isPending,
    error,
  } = useMutation({
    mutationFn: approveBooking,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["booking-requests"],
      });

      queryClient.invalidateQueries({
        queryKey: ["bookings"],
      });
    },
  });

  return { approve, isPending, error };
}
