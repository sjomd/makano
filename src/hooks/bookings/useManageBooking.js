import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { manageBooking } from "@/services/bookingsApi";

const SUCCESS_MESSAGES = {
  cancel: "رزرو با موفقیت لغو شد.",
  check_in: "ورود مهمان ثبت شد.",
  complete: "رزرو به‌عنوان تمام‌شده ثبت شد.",
};

export function useManageBooking() {
  const queryClient = useQueryClient();

  const { mutate: manage, isPending } = useMutation({
    mutationFn: manageBooking,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["booking-requests"] });
      toast.success(SUCCESS_MESSAGES[variables.action] || "عملیات انجام شد.");
    },
    onError: (error) => toast.error(error.message || "عملیات انجام نشد."),
  });

  return { manage, isPending };
}
