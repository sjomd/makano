import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateAutoBookingStatus } from "@/services/settingsApi";

export function useUpdateAutoBookingStatus() {
  const queryClient = useQueryClient();

  const {
    mutate: updateStatus,
    isPending,
    error,
  } = useMutation({
    mutationFn: updateAutoBookingStatus,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["settings"],
      });
    },
  });

  return { updateStatus, isPending, error };
}
