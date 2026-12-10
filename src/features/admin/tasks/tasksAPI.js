import { supabase } from "@/services/supabase";

function throwIfError(error) {
  if (error) throw new Error(error.message || "عملیات ناموفق بود.");
}

export async function getAdminTasks() {
  const { data, error } = await supabase.rpc("get_admin_tasks");
  throwIfError(error);
  return Array.isArray(data) ? data : [];
}

export async function getTaskTeamMembers() {
  const { data, error } = await supabase.rpc("get_task_team_members");
  throwIfError(error);
  return Array.isArray(data) ? data : [];
}

export async function createAdminTask({ title, description, assignedTo, priority, dueAt }) {
  const { data, error } = await supabase.rpc("create_admin_task", {
    p_title: title,
    p_description: description || null,
    p_assigned_to: assignedTo,
    p_priority: priority,
    p_due_at: dueAt || null,
  });
  throwIfError(error);
  return data;
}

export async function updateAdminTask({ id, title, description, assignedTo, priority, dueAt, status }) {
  const { data, error } = await supabase.rpc("update_admin_task", {
    p_task_id: Number(id),
    p_title: title,
    p_description: description || null,
    p_assigned_to: assignedTo,
    p_priority: priority,
    p_due_at: dueAt || null,
    p_status: status,
  });
  throwIfError(error);
  return data;
}

export async function updateAdminTaskStatus({ id, status }) {
  const { data, error } = await supabase.rpc("update_admin_task_status", {
    p_task_id: Number(id),
    p_status: status,
  });
  throwIfError(error);
  return data;
}

export async function deleteAdminTask(id) {
  const { data, error } = await supabase.rpc("delete_admin_task", { p_task_id: Number(id) });
  throwIfError(error);
  return data;
}
