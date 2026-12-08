import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCity } from "@/services/citiesAPI";
import notify from "@/utils/toast";

import {
  cancelCityQueries,
  snapshotCityQueries,
  restoreCityQueries,
  updateCityCaches,
  invalidateCityQueries,
} from "./cityQueryCache";

export function useCreateCity() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createCity,

    onMutate: async (variables) => {
      await cancelCityQueries(queryClient);

      const snapshots = snapshotCityQueries(queryClient);

      const previewUrl = variables.imageFile
        ? URL.createObjectURL(variables.imageFile)
        : null;

      const optimisticCity = {
        id: `temp-${crypto.randomUUID()}`,
        name: variables.name,
        slug: variables.slug,
        image_url: previewUrl,
        is_northern: variables.isNorthern ?? false,
        created_at: new Date().toISOString(),
      };

      updateCityCaches(queryClient, (cities, queryKey) => {
        if (queryKey[0] === "cities" && optimisticCity.is_northern) {
          return cities;
        }

        if (queryKey[0] === "northernCities" && !optimisticCity.is_northern) {
          return cities;
        }

        return [optimisticCity, ...cities];
      });

      const toastId = notify.loading("در حال ثبت شهر...");

      return {
        snapshots,
        previewUrl,
        optimisticCity,
        toastId,
      };
    },

    onSuccess: (savedCity, _variables, context) => {
      updateCityCaches(queryClient, (cities) =>
        cities.map((city) =>
          city.id === context.optimisticCity.id ? savedCity : city,
        ),
      );

      notify.dismiss(context.toastId);
      notify.success("شهر با موفقیت ثبت شد.");
    },

    onError: (error, _variables, context) => {
      restoreCityQueries(queryClient, context?.snapshots);

      notify.dismiss(context?.toastId);

      notify.error(error.message || "ثبت شهر ناموفق بود.");
    },

    onSettled: async (_data, _error, _variables, context) => {
      if (context?.previewUrl) {
        URL.revokeObjectURL(context.previewUrl);
      }

      await invalidateCityQueries(queryClient);
    },
  });

  return {
    createCity: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
