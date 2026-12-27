import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAdminStay } from "@/services/staysAPI";
import notify from "@/utils/toast";
import { invalidateStayQueries } from "./stayQueryCache";

export function useCreateStay() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createAdminStay,
    onSuccess: async (stay) => {
      queryClient.setQueryData(["adminStay", String(stay.id)], stay);
      await invalidateStayQueries(queryClient, stay.id);
      notify.success("اقامتگاه با موفقیت ایجاد شد.");
    },
    onError: (error) => {
      notify.error(error.message || "ایجاد اقامتگاه ناموفق بود.");
    },
  });

  return {
    createStay: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}
