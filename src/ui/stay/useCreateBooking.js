import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createBooking as createBookingRequest } from "@/services/bookingsApi";
import useAuth from "@/hooks/auth/useAuth";
import notify from "@/utils/toast";

export default function useCreateBooking() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const mutation = useMutation({
    mutationFn: createBookingRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["bookings", user?.id],
      });
      notify.success("درخواست رزرو با موفقیت ثبت شد.");
    },
    onError: (error) => {
      notify.error(error?.message || "ثبت درخواست رزرو ناموفق بود.");
    },
  });

  return {
    createBooking: mutation.mutate,
    createBookingAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
