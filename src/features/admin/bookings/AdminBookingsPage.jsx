import { useMemo, useState } from "react";
import AdminModal from "../ui/AdminModal";
import { BOOKING_STATUSES } from "./bookingsData";
import BookingsToolbar from "./BookingsToolbar";
import BookingItem from "./BookingItem";
import BookingDetailsModal from "./BookingDetailsModal";
import { useGetBookings } from "@/hooks/bookings/useGetBookings";
import NeonSpinner from "@/ui/NeonSpinner";

const isCancelled = (s) =>
  ["cancelled_by_host", "cancelled_by_user", "expired"].includes(s);
const matchStatus = (bookingStatus, tab) =>
  tab === "all"
    ? true
    : tab === "cancelled"
      ? isCancelled(bookingStatus)
      : bookingStatus === tab;

export default function AdminBookingsPage() {
  const { bookings, isLoading } = useGetBookings();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const counts = useMemo(() => {
    const map = { all: bookings?.length };
    BOOKING_STATUSES.forEach(({ key }) => {
      if (key !== "all")
        map[key] = bookings?.filter((b) => matchStatus(b.status, key)).length;
    });
    return map;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings?.filter((b) => {
      if (!matchStatus(b.status, status)) return false;
      if (!q) return true;
      return [b.booking_code, b.guestName, b.stayTitle, b.phone].some((v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [bookings, search, status]);
  if (isLoading) return <NeonSpinner />;
  return (
    <AdminModal>
      <div className="space-y-4">
        <BookingsToolbar
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          counts={counts}
        />

        {!filteredBookings.length ? (
          <div className="bg-card border border-border rounded-[24px] p-10 text-center text-xs font-PeydaBold text-main shadow-xl">
            رزروی با این فیلتر یافت نشد
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredBookings.map((booking) => (
              <BookingItem key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>

      <AdminModal.Window name="booking-details">
        <BookingDetailsModal />
      </AdminModal.Window>
    </AdminModal>
  );
}
