export const CITY_QUERY_KEYS = [["cities"], ["allCities"], ["northernCities"]];

export async function cancelCityQueries(queryClient) {
  await Promise.all(
    CITY_QUERY_KEYS.map((queryKey) => queryClient.cancelQueries({ queryKey })),
  );
}

export function snapshotCityQueries(queryClient) {
  return CITY_QUERY_KEYS.map((queryKey) => ({
    queryKey,
    data: queryClient.getQueryData(queryKey),
  }));
}

export function restoreCityQueries(queryClient, snapshots) {
  snapshots?.forEach(({ queryKey, data }) => {
    if (data !== undefined) {
      queryClient.setQueryData(queryKey, data);
    }
  });
}

export function updateCityCaches(queryClient, updater) {
  CITY_QUERY_KEYS.forEach((queryKey) => {
    queryClient.setQueryData(queryKey, (oldData) => {
      if (!Array.isArray(oldData)) return oldData;

      return updater(oldData, queryKey);
    });
  });
}

export async function invalidateCityQueries(queryClient) {
  await Promise.all(
    CITY_QUERY_KEYS.map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );
}
