export function groupBookingRequests(bookings) {
  return Object.values(
    bookings.reduce((groups, booking) => {
      const stayId = booking.stay_id;

      if (!groups[stayId]) {
        groups[stayId] = {
          stay: booking.stays,
          requests: [],
        };
      }

      groups[stayId].requests.push(booking);

      return groups;
    }, {}),
  );
}
