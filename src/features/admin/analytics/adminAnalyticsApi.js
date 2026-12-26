import { supabase } from "@/services/supabase";

export async function getAdminAnalyticsData() {
  const [bookingsResult, staysResult, transactionsResult] = await Promise.all([
    supabase.from("bookings").select("*, stays(id, title, is_active, price_per_night)").order("created_at", { ascending: false }),
    supabase.from("stays").select("id, title, is_active, price_per_night"),
    supabase.rpc("get_admin_transactions"),
  ]);

  const failed = [bookingsResult, staysResult, transactionsResult].find((result) => result.error);
  if (failed) throw new Error(failed.error.message);

  return {
    bookings: bookingsResult.data ?? [],
    stays: staysResult.data ?? [],
    transactions: transactionsResult.data ?? [],
  };
}
