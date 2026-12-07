import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateSettings } from "@/services/settingsApi";

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  const {
    mutate: updateSettingsMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  return {
    updateSettings: updateSettingsMutation,
    isPending,
    error,
  };
}
