import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useAuth from "@/hooks/auth/useAuth";
import { cancelBookingByGuest } from "@/services/bookingsApi";

export function useCancelBooking() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { mutate: cancelBooking, isPending } = useMutation({
    mutationFn: cancelBookingByGuest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast.success("درخواست رزرو با موفقیت لغو شد.");
    },
    onError: (error) => toast.error(error.message || "لغو رزرو انجام نشد."),
  });

  return { cancelBooking, isPending };
}
