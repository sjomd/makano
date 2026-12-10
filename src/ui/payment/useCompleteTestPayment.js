import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeTestPayment } from "@/services/paymentApi";
import useAuth from "@/hooks/auth/useAuth";

export function useCompleteTestPayment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const userId = user?.id;

  const {
    mutate: completePayment,
    isPending,
    isError,
    error,
    data,
  } = useMutation({
    mutationFn: completeTestPayment,

    onSuccess: () => {
      // به‌روزرسانی سفرهای کاربر
      queryClient.invalidateQueries({
        queryKey: ["bookings", userId],
      });

      // به‌روزرسانی درخواست‌های رزرو ادمین
      queryClient.invalidateQueries({
        queryKey: ["booking-requests"],
      });

      // به‌روزرسانی فهرست رزروهای داشبورد
      queryClient.invalidateQueries({
        queryKey: ["bookings"],
      });

      queryClient.invalidateQueries({ queryKey: ["myTransactions", userId] });
      queryClient.invalidateQueries({ queryKey: ["adminTransactions"] });
      queryClient.invalidateQueries({ queryKey: ["adminCustomers"] });
    },
  });

  return {
    completePayment,
    isPending,
    isError,
    error,
    data,
  };
}
