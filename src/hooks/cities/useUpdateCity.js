import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCity } from "@/services/citiesAPI";
import notify from "@/utils/toast";

import {
  cancelCityQueries,
  snapshotCityQueries,
  restoreCityQueries,
  updateCityCaches,
  invalidateCityQueries,
} from "./cityQueryCache";

export function useUpdateCity() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateCity,

    onMutate: async (variables) => {
      await cancelCityQueries(queryClient);

      const snapshots = snapshotCityQueries(queryClient);

      const previewUrl = variables.imageFile
        ? URL.createObjectURL(variables.imageFile)
        : null;

      updateCityCaches(queryClient, (cities) =>
        cities.map((city) => {
          if (city.id !== variables.id) return city;

          return {
            ...city,
            name: variables.name,
            slug: variables.slug,
            is_northern: variables.isNorthern ?? city.is_northern,
            image_url: variables.removeImage
              ? null
              : previewUrl || city.image_url,
          };
        }),
      );

      const toastId = notify.loading("در حال بروزرسانی شهر...");

      return {
        snapshots,
        previewUrl,
        toastId,
      };
    },

    onSuccess: (updatedCity, _variables, context) => {
      updateCityCaches(queryClient, (cities) =>
        cities.map((city) => (city.id === updatedCity.id ? updatedCity : city)),
      );

      notify.dismiss(context?.toastId);
      notify.success("شهر با موفقیت بروزرسانی شد.");
    },

    onError: (error, _variables, context) => {
      restoreCityQueries(queryClient, context?.snapshots);

      notify.dismiss(context?.toastId);

      notify.error(error.message || "بروزرسانی شهر ناموفق بود.");
    },

    onSettled: async (_data, _error, _variables, context) => {
      if (context?.previewUrl) {
        URL.revokeObjectURL(context.previewUrl);
      }

      await invalidateCityQueries(queryClient);
    },
  });

  return {
    updateCity: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
