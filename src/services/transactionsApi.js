import { supabase } from "./supabase";

export async function getMyTransactions() {
  const { data, error } = await supabase.rpc("get_my_transactions");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getAdminTransactions() {
  const { data, error } = await supabase.rpc("get_admin_transactions");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getAdminCustomers() {
  const { data, error } = await supabase.rpc("get_admin_customers");
  if (error) throw new Error(error.message);
  return data ?? [];
}
