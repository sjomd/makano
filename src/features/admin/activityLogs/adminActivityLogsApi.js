import { supabase } from "@/services/supabase";

export async function getAdminActivityLogs() {
  const { data, error } = await supabase
    .from("admin_activity_logs")
    .select(
      "id,actor_id,actor_name,actor_role,action,entity,entity_id,summary,changed_fields,old_values,new_values,created_at"
    )
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) throw error;
  return data ?? [];
}
