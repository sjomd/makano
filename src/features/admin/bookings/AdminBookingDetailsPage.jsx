import { useQuery } from "@tanstack/react-query";
import { DetailPageSkeleton } from "@/ui/Skeletons";
import { useNavigate, useParams } from "react-router";
import { HiArrowRight } from "react-icons/hi";
import { getBookingById } from "@/services/bookingsApi";
import BookingDetailsModal from "./BookingDetailsModal";

export default function AdminBookingDetailsPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const {
    data: booking,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => getBookingById(bookingId),
    enabled: Boolean(bookingId),
  });

  if (isLoading) return <DetailPageSkeleton />;

  if (error || !booking) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 space-y-3">
        <p className="text-sm text-rose-400">
          {error?.message || "رزرو موردنظر پیدا نشد."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/admin/bookings")}
          className="text-xs text-primary inline-flex items-center gap-2"
        >
          <HiArrowRight /> بازگشت به فهرست رزروها
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <button
        type="button"
        onClick={() => navigate("/admin/bookings")}
        className="inline-flex items-center gap-2 text-xs text-muted hover:text-primary transition-colors"
      >
        <HiArrowRight /> بازگشت به فهرست رزروها
      </button>

      <div className="bg-card border border-border rounded-[26px] p-4 sm:p-6 shadow-xl">
        {booking.stays?.cover_image && (
          <div className="mb-4 flex items-center gap-3">
            <img
              src={booking.stays.cover_image}
              alt={booking.stays.title}
              className="w-20 h-16 rounded-xl object-cover border border-border"
            />
            <div>
              <p className="text-[11px] text-muted">اقامتگاه رزروشده</p>
              <h1 className="text-sm font-PeydaBold text-main">{booking.stays.title}</h1>
            </div>
          </div>
        )}
        <BookingDetailsModal
          payload={booking}
          onClose={() => navigate("/admin/bookings")}
        />
      </div>
    </div>
  );
}
