import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setStayActive } from "@/services/staysAPI";
import notify from "@/utils/toast";
import { invalidateStayQueries } from "./stayQueryCache";

export function useToggleStayStatus() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: setStayActive,
    onSuccess: async (stay) => {
      await invalidateStayQueries(queryClient, stay.id);
      notify.success(stay.is_active ? "اقامتگاه فعال شد." : "اقامتگاه غیرفعال شد.");
    },
    onError: (error) => {
      notify.error(error.message || "تغییر وضعیت اقامتگاه ناموفق بود.");
    },
  });

  return {
    setStayActive: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
