import useAuth from "@/hooks/auth/useAuth";
import { getUserBookings } from "@/services/bookingsApi";
import { useQuery } from "@tanstack/react-query";

export function useGetUserBookings() {
  const { user } = useAuth();
  const userId = user?.id;

  const {
    data: userBookings,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["bookings", userId],
    queryFn: () => getUserBookings(userId),
    enabled: Boolean(userId),
  });

  return {
    userBookings: userBookings ?? [],
    isLoading: Boolean(userId) && isLoading,
    isError,
    error,
  };
}
