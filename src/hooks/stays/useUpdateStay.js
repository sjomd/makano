import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateAdminStay } from "@/services/staysAPI";
import notify from "@/utils/toast";
import { invalidateStayQueries } from "./stayQueryCache";

export function useUpdateStay() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: updateAdminStay,
    onSuccess: async (stay) => {
      queryClient.setQueryData(["adminStay", String(stay.id)], stay);
      await invalidateStayQueries(queryClient, stay.id);
      notify.success("اطلاعات اقامتگاه ذخیره شد.");
    },
    onError: (error) => {
      notify.error(error.message || "ذخیره اطلاعات اقامتگاه ناموفق بود.");
    },
  });

  return {
    updateStay: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}
