create or replace function public.add_support_ticket_message(p_ticket_id uuid,p_message text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.support_tickets%rowtype;
  v_message public.support_ticket_messages%rowtype;
  v_is_staff boolean := public.is_active_support_staff();
  v_sender_type text;
begin
  if (select auth.uid()) is null then
    raise exception 'برای پاسخ‌دادن باید وارد حساب کاربری شوید.';
  end if;

  if char_length(btrim(coalesce(p_message,''))) not between 1 and 5000 then
    raise exception 'متن پاسخ باید بین ۱ تا ۵۰۰۰ کاراکتر باشد.';
  end if;

  select * into v_ticket
  from public.support_tickets
  where id = p_ticket_id
  for update;

  if not found then
    raise exception 'درخواست پشتیبانی پیدا نشد.';
  end if;

  if not v_is_staff and v_ticket.user_id is distinct from (select auth.uid()) then
    raise exception 'شما اجازه پاسخ‌دادن به این درخواست را ندارید.';
  end if;

  if not v_is_staff and v_ticket.status in ('resolved','closed') then
    raise exception 'این درخواست بسته شده است. برای ادامه گفتگو با پشتیبانی تماس بگیرید.';
  end if;

  v_sender_type := case when v_is_staff then 'staff' else 'customer' end;

  insert into public.support_ticket_messages(ticket_id,sender_id,sender_type,message)
  values(p_ticket_id,(select auth.uid()),v_sender_type,btrim(p_message))
  returning * into v_message;

  update public.support_tickets
  set
    status = case when v_is_staff then 'waiting_for_customer' else 'waiting_for_support' end,
    resolved_at = null,
    closed_at = null,
    updated_at = now()
  where id = p_ticket_id;

  return jsonb_build_object(
    'success', true,
    'message_id', v_message.id
  );
end;
$$;