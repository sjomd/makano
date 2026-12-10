import { supabase } from "@/services/supabase";

export async function getAdminUserDirectory() {
  const { data, error } = await supabase.rpc("get_admin_user_directory");
  if (error) throw error;
  return data ?? [];
}

export async function updateAdminUserRole({ userId, role }) {
  const { data, error } = await supabase.rpc("admin_update_user_role", {
    p_user_id: userId,
    p_role: role,
  });
  if (error) throw error;
  return data;
}

export async function setAdminUserActive({ userId, isActive }) {
  const { data, error } = await supabase.rpc("admin_set_user_active", {
    p_user_id: userId,
    p_is_active: isActive,
  });
  if (error) throw error;
  return data;
}

export async function updateAdminUserPermissions({ userId, canManageUsers, canManageRoles }) {
  const { data, error } = await supabase.rpc("admin_update_user_permissions", {
    p_user_id: userId,
    p_can_manage_users: canManageUsers,
    p_can_manage_roles: canManageRoles,
  });
  if (error) throw error;
  return data;
}
