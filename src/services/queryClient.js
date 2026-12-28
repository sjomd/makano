import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      // Retry transient network/server failures once instead of leaving users
      // with a failed page after a brief connection interruption.
      retry: 1,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 3000),
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
});
