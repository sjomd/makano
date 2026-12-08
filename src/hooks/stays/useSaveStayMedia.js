import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveStayMedia } from "@/services/staysAPI";
import notify from "@/utils/toast";
import { invalidateStayQueries } from "./stayQueryCache";

export function useSaveStayMedia() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: saveStayMedia,
    onSuccess: async (stay) => {
      queryClient.setQueryData(["adminStay", String(stay.id)], stay);
      await invalidateStayQueries(queryClient, stay.id);
      notify.success("تصاویر اقامتگاه ذخیره شدند.");
    },
    onError: (error) => {
      notify.error(error.message || "ذخیره تصاویر اقامتگاه ناموفق بود.");
    },
  });

  return {
    saveMedia: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
