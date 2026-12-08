import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCity } from "@/services/citiesAPI";
import notify from "@/utils/toast";

import {
  cancelCityQueries,
  snapshotCityQueries,
  restoreCityQueries,
  updateCityCaches,
  invalidateCityQueries,
} from "./cityQueryCache";

export function useDeleteCity() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: deleteCity,

    onMutate: async (city) => {
      await cancelCityQueries(queryClient);

      const snapshots = snapshotCityQueries(queryClient);

      updateCityCaches(queryClient, (cities) =>
        cities.filter((item) => item.id !== city.id),
      );

      const toastId = notify.loading("در حال حذف شهر...");

      return {
        snapshots,
        toastId,
      };
    },

    onSuccess: (_data, _variables, context) => {
      notify.dismiss(context?.toastId);
      notify.success("شهر با موفقیت حذف شد.");
    },

    onError: (error, _variables, context) => {
      restoreCityQueries(queryClient, context?.snapshots);

      notify.dismiss(context?.toastId);

      notify.error(error.message || "حذف شهر ناموفق بود.");
    },

    onSettled: async () => {
      await invalidateCityQueries(queryClient);
    },
  });

  return {
    deleteCity: (city) =>
      mutation.mutateAsync({
        id: city.id,
        imageUrl: city.image_url,
      }),
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
