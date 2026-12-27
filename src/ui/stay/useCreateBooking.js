import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createBooking as createBookingRequest } from "@/services/bookingsApi";
import useAuth from "@/hooks/auth/useAuth";
import notify from "@/utils/toast";
import { useNavigate } from "react-router";

export default function useCreateBooking() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: createBookingRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["bookings", user?.id],
      });
      notify.success("درخواست رزرو با موفقیت ثبت شد. وضعیت آن را می‌توانید در بخش سفرهای من پیگیری کنید.");
      navigate("/profile/trips");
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
