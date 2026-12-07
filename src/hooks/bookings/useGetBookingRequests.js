import { getBookingRequests } from "@/services/bookingsApi";
import { useQuery } from "@tanstack/react-query";
import { groupBookingRequests } from "./bookingUtils";

export function useGetBookingRequests() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["booking-requests"],
    queryFn: getBookingRequests,
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  return {
    bookingRequests: data ? groupBookingRequests(data) : [],
    isLoading,
    error,
  };
}
