alter table public.support_tickets
  add column if not exists reply_token uuid not null default gen_random_uuid();

create unique index if not exists support_tickets_reply_token_uidx
  on public.support_tickets(reply_token);

alter table public.support_ticket_messages
  add column if not exists inbound_email_id text;

create unique index if not exists support_ticket_messages_inbound_email_id_uidx
  on public.support_ticket_messages(inbound_email_id)
  where inbound_email_id is not null;
