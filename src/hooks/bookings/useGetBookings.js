import { getBookings } from "@/services/bookingsApi";
import { useQuery } from "@tanstack/react-query";

export function useGetBookings() {
  const {
    data: bookings,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["bookings"],
    queryFn: getBookings,
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });
  return { bookings, isLoading, error };
}
