import { supabase } from "./supabase";
export async function getSettings() {
  const { data, error } = await supabase
    .from("public_booking_settings")
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
}
export async function updateSettings(settings) {
  const { data, error } = await supabase.rpc("update_settings", {
    p_settings: settings,
  });

  if (error) throw new Error(error.message);

  return data;
}
export async function updateAutoBookingStatus(enabled) {
  const { data, error } = await supabase.rpc("set_auto_booking_enabled", {
    p_enabled: enabled,
  });

  if (error) throw new Error(error.message);

  return data;
}
