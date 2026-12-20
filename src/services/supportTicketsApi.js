import { supabase } from "@/services/supabase";

async function callRpc(name, params) {
  const { data, error } = await supabase.rpc(name, params);
  if (error) throw error;
  return data;
}

export function submitSupportTicket(payload) {
  return callRpc("submit_support_ticket", {
    p_full_name: payload.fullName,
    p_email: payload.email,
    p_subject: payload.subject,
    p_message: payload.message,
  });
}

export function getMySupportTickets() {
  return callRpc("get_my_support_tickets");
}

export function getAdminSupportTickets() {
  return callRpc("get_admin_support_tickets");
}

export function getSupportTicketDetail(ticketId) {
  return callRpc("get_support_ticket_detail", { p_ticket_id: ticketId });
}

export function addSupportTicketMessage({ ticketId, message }) {
  return callRpc("add_support_ticket_message", {
    p_ticket_id: ticketId,
    p_message: message,
  });
}

export async function sendSupportTicketReplyNotification({ ticketId, messageId }) {
  const { data, error } = await supabase.functions.invoke("send-support-ticket-reply", {
    body: { ticketId, messageId },
  });

  if (error) throw error;
  return data;
}

export function updateSupportTicket({ ticketId, status, priority }) {
  return callRpc("admin_update_support_ticket", {
    p_ticket_id: ticketId,
    p_status: status,
    p_priority: priority,
  });
}
