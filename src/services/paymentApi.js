import { supabase } from "./supabase";

export async function createPaymentAttempt(bookingId) {
  const { data, error } = await supabase.rpc("create_payment_attempt", {
    p_booking_id: bookingId,
  });

  if (error) throw error;

  return data;
}

export async function cancelPaymentAttempt(attemptId) {
  const { data, error } = await supabase.rpc("cancel_payment_attempt", {
    p_attempt_id: attemptId,
  });

  if (error) throw error;

  return data;
}

export async function completeTestPayment(attemptId) {
  const { data, error } = await supabase.rpc("complete_test_payment", {
    p_attempt_id: attemptId,
  });

  if (error) throw error;

  return data;
}
