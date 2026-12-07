import { DateObject } from "react-multi-date-picker";
import { supabase } from "./supabase";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";

function toGregorianDate(date) {
  if (!date) throw new Error("تاریخ معتبر نیست.");

  return new DateObject({ date, calendar: persian })
    .convert(gregorian)
    .format("YYYY-MM-DD");
}

export async function createBooking({ stayId, checkIn, checkOut, guestCount }) {
  const { data, error } = await supabase.rpc("create_booking", {
    p_stay_id: stayId,
    p_check_in: toGregorianDate(checkIn),
    p_check_out: toGregorianDate(checkOut),
    p_guest_count: guestCount,
  });

  if (error) throw error;
  return data;
}

export async function getUserBookings(userId) {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      `*, stays ( id, title, cover_image, city_id, neighborhood, cities(id, name))`,
    )
    .eq("user_id", userId);

  if (error) {
    throw new Error("اطلاعات سفرهای شما بارگذاری نشد: " + error.message);
  }

  return data;
}

export async function getBookingRequests() {
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(`*, stays (id, title, cover_image, city_id, neighborhood, cities(id, name))`)
    .eq("status", "pending_approval");

  if (error) throw new Error(error.message);
  if (!bookings.length) return [];

  const stayIds = [...new Set(bookings.map(({ stay_id }) => stay_id))];
  const { data: blockingBookings, error: blockingError } = await supabase
    .from("bookings")
    .select("id, stay_id, check_in, check_out, status")
    .in("stay_id", stayIds)
    .in("status", ["paid", "checked_in"]);

  if (blockingError) throw new Error(blockingError.message);

  return bookings.map((booking) => {
    const conflict = blockingBookings.find(
      (existing) =>
        existing.stay_id === booking.stay_id &&
        existing.id !== booking.id &&
        booking.check_in < existing.check_out &&
        booking.check_out > existing.check_in,
    );

    return {
      ...booking,
      customer: null,
      guestName: "مهمان",
      phone: "",
      hasConflict: Boolean(conflict),
      note: booking.note || null,
      conflictReason: conflict
        ? "این تاریخ‌ها قبلاً توسط مهمان دیگری رزرو شده‌اند."
        : null,
    };
  });
}

export async function getBookings() {
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(`*, stays (id, title, cover_image, city_id, neighborhood, cities(id, name))`)
    .neq("status", "pending_approval");

  if (error) throw new Error(error.message);

  return bookings.map((booking) => ({
    ...booking,
    customer: null,
    guestName: "مهمان",
    phone: "",
    stayTitle: booking.stays?.title ?? "اقامتگاه",
  }));
}

export async function approveBooking(bookingId) {
  const { data, error } = await supabase.rpc("approve_booking", {
    p_booking_id: bookingId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function rejectBooking({ bookingId, reason }) {
  const { data, error } = await supabase.rpc("reject_booking", {
    p_booking_id: bookingId,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
  return data;
}
