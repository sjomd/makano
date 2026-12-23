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
  const params = {
    p_stay_id: stayId,
    p_check_in: toGregorianDate(checkIn),
    p_check_out: toGregorianDate(checkOut),
    p_guest_count: guestCount,
  };

  const { data, error } = await supabase.rpc("create_booking", params);
  if (error) throw error;
  return data;
}

export async function getStayUnavailableDates(stayId) {
  if (!stayId) return [];

  const { data, error } = await supabase.rpc("get_stay_unavailable_dates", {
    p_stay_id: Number(stayId),
  });

  if (error) throw new Error("تاریخ‌های رزروشده بارگذاری نشدند: " + error.message);
  return data ?? [];
}

export async function getUserBookings(userId) {
  const { data, error } = await supabase
    .from("bookings")
    .select(`*, stays ( id, title, cover_image, city_id, neighborhood, cities(id, name))`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("اطلاعات سفرهای شما بارگذاری نشد: " + error.message);
  return data ?? [];
}

export async function cancelBookingByGuest(bookingId) {
  const { data, error } = await supabase.rpc("cancel_booking_by_guest", {
    p_booking_id: bookingId,
  });
  if (error) throw error;
  return data;
}

export async function manageBooking({ bookingId, action, reason = null }) {
  const { data, error } = await supabase.rpc("admin_manage_booking", {
    p_booking_id: bookingId,
    p_action: action,
    p_reason: reason,
  });
  if (error) throw error;
  return data;
}

export async function getBookingRequests() {
  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select(`
      *,
      stays ( id, title, cover_image, city_id, neighborhood, cities (id, name))
    `)
    .eq("status", "pending_approval");

  if (bookingsError) throw new Error(bookingsError.message);
  if (!bookings?.length) return [];

  const stayIds = [...new Set(bookings.map((booking) => booking.stay_id))];
  const { data: existingBookings, error: existingError } = await supabase
    .from("bookings")
    .select("id, stay_id, check_in, check_out, status, expires_at")
    .in("stay_id", stayIds)
    .in("status", ["paid", "checked_in", "pending_payment"]);

  if (existingError) throw new Error(existingError.message);

  const now = new Date();
  const blockingBookings = (existingBookings ?? []).filter((booking) => {
    if (booking.status === "pending_payment") {
      return booking.expires_at && new Date(booking.expires_at) > now;
    }
    return true;
  });

  const userIds = [...new Set(bookings.map((booking) => booking.user_id).filter(Boolean))];
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url")
    .in("id", userIds);

  if (profilesError) throw new Error(profilesError.message);

  return bookings.map((booking) => {
    const conflictingBooking = blockingBookings.find((existing) =>
      existing.stay_id === booking.stay_id &&
      existing.id !== booking.id &&
      booking.check_in < existing.check_out &&
      booking.check_out > existing.check_in
    );
    const customer = profiles.find((profile) => profile.id === booking.user_id) || null;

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
  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select(`*, stays ( id, title, cover_image, city_id, neighborhood, cities(id, name))`)
    .neq("status", "pending_approval")
    .order("created_at", { ascending: false });

  if (bookingsError) throw new Error(bookingsError.message);
  if (!bookings?.length) return [];

  const userIds = [...new Set(bookings.map((booking) => booking.user_id).filter(Boolean))];
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url")
    .in("id", userIds);

  if (profilesError) throw new Error(profilesError.message);

  return bookings.map((booking) => {
    const customer = profiles.find((profile) => profile.id === booking.user_id) || null;
    return {
      ...booking,
      customer,
      guestName: customer?.full_name || "مهمان",
      phone: customer?.phone || "",
      stayTitle: booking.stays?.title || "اقامتگاه",
    };
  });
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

export async function getBookingById(bookingId, userId = null) {
  let bookingQuery = supabase
    .from("bookings")
    .select(`*, stays ( id, title, cover_image, city_id, neighborhood, cities(id, name))`)
    .eq("id", bookingId);

  if (userId) bookingQuery = bookingQuery.eq("user_id", userId);

  const { data: booking, error: bookingError } = await bookingQuery.single();

  if (bookingError) throw new Error("اطلاعات رزرو بارگذاری نشد: " + bookingError.message);

  let customer = null;
  if (booking.user_id) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, phone, avatar_url")
      .eq("id", booking.user_id)
      .maybeSingle();

    if (error) throw new Error("اطلاعات رزروکننده بارگذاری نشد: " + error.message);
    customer = data;
  }

  return {
    ...booking,
    customer,
    guestName: customer?.full_name || "مهمان",
    phone: customer?.phone || "",
    stayTitle: booking.stays?.title || "اقامتگاه",
  };
}
