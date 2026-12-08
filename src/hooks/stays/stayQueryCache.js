export const STAY_QUERY_KEYS = [
  ["adminStays"],
  ["stays"],
  ["specialStay"],
];

export async function invalidateStayQueries(queryClient, stayId) {
  await Promise.all([
    ...STAY_QUERY_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    queryClient.invalidateQueries({ queryKey: ["adminStay", stayId] }),
    queryClient.invalidateQueries({ queryKey: ["stay", String(stayId)] }),
  ]);
}
