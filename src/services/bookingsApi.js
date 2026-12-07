import { DateObject } from "react-multi-date-picker";
import { supabase } from "./supabase";

import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";

function toGregorianDate(date) {
  if (!date) {
    throw new Error("تاریخ معتبر نیست.");
  }

  return new DateObject({
    date,
    calendar: persian,
  })
    .convert(gregorian)
    .format("YYYY-MM-DD");
}
export async function createBooking({ stayId, checkIn, checkOut, guestCount }) {
  const params = {
    p_stay_id: stayId,
    p_check_in: toGregorianDate(checkIn),
    p_check_out: toGregorianDate(checkOut),
    p_guest_count: guestCount,
  };

  console.log("Booking RPC params:", params);

  const { data, error } = await supabase.rpc("create_booking", params);

  if (error) {
    console.error("Booking error:", error);
    throw error;
  }

  console.log("Booking RPC result:", data);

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
  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select(
      `
      *,
      stays (
        id,
        title,
        cover_image,
        city_id,
        neighborhood,
        cities (id, name)
      )
    `,
    )
    .eq("status", "pending_approval");

  if (bookingsError) throw new Error(bookingsError.message);

  if (!bookings.length) return [];

  // شناسه اقامتگاه‌های دارای درخواست
  const stayIds = [...new Set(bookings.map((booking) => booking.stay_id))];

  // دریافت رزروهایی که ممکن است مانع تأیید باشند
  const { data: existingBookings, error: existingError } = await supabase
    .from("bookings")
    .select("id, stay_id, check_in, check_out, status, expires_at")
    .in("stay_id", stayIds)
    .in("status", ["paid", "checked_in", "pending_payment"]);

  if (existingError) throw new Error(existingError.message);

  const now = new Date();

  const blockingBookings = existingBookings.filter((booking) => {
    if (booking.status === "pending_payment") {
      return booking.expires_at && new Date(booking.expires_at) > now;
    }

    return true;
  });

  // دریافت اطلاعات مشتریان
  const userIds = [
    ...new Set(bookings.map((booking) => booking.user_id).filter(Boolean)),
  ];

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url")
    .in("id", userIds);

  if (profilesError) throw new Error(profilesError.message);

  // تشخیص تداخل برای هر درخواست
  return bookings.map((booking) => {
    const conflictingBooking = blockingBookings.find((existing) => {
      if (existing.stay_id !== booking.stay_id) return false;

      if (existing.id === booking.id) return false;

      return (
        booking.check_in < existing.check_out &&
        booking.check_out > existing.check_in
      );
    });

    const customer =
      profiles.find((profile) => profile.id === booking.user_id) || null;

    return {
      ...booking,
      customer,
      guestName: customer?.full_name || "مهمان",
      phone: customer?.phone || "",
      hasConflict: Boolean(conflictingBooking),
      note: booking.note || null,

      conflictReason: conflictingBooking
        ? conflictingBooking.status === "pending_payment"
          ? "این تاریخ‌ها با درخواست دیگری که در انتظار پرداخت است تداخل دارند."
          : "این تاریخ‌ها قبلاً توسط مهمان دیگری رزرو شده‌اند."
        : null,
    };
  });
}
export async function getBookings() {
  // Get pending booking requests
  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select(
      `*, stays ( id, title, cover_image, city_id, neighborhood, cities(id, name))`,
    )
    .neq("status", "pending_approval");

  if (bookingsError) throw new Error(bookingsError.message);

  if (!bookings.length) return [];

  // Get unique user IDs
  const userIds = [
    ...new Set(bookings.map((booking) => booking.user_id).filter(Boolean)),
  ];

  // Get customer profiles
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url")
    .in("id", userIds);

  if (profilesError) throw new Error(profilesError.message);

  // Attach customer information to bookings
  const bookingsWithProfiles = bookings.map((booking) => ({
    ...booking,
    customer:
      profiles.find((profile) => profile.id === booking.user_id) || null,
  }));

  return bookingsWithProfiles;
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
