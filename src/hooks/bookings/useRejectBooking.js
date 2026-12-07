import { rejectBooking } from "@/services/bookingsApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useRejectBooking() {
  const queryClient = useQueryClient();
  const { mutate: reject, isPending } = useMutation({
    mutationFn: rejectBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["booking-requests"],
      });
      queryClient.invalidateQueries({
        queryKey: ["bookings"],
      });
    },
  });
  return { reject, isPending };
}
