export const STAY_QUERY_KEYS = [
  ["adminStays"],
  ["stays"],
  ["specialStay"],
];

export async function invalidateStayQueries(queryClient, stayId) {
  const normalizedId = String(stayId);

  await Promise.all([
    ...STAY_QUERY_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    queryClient.invalidateQueries({ queryKey: ["adminStay", normalizedId] }),
    queryClient.invalidateQueries({ queryKey: ["stay", normalizedId] }),
  ]);
}
