create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number bigint generated always as identity unique,
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  email text not null,
  subject text not null,
  source text not null default 'contact_form' check (source in ('contact_form','support')),
  status text not null default 'new' check (status in ('new','in_progress','waiting_for_customer','waiting_for_support','resolved','closed')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz,
  closed_at timestamptz
);

create table if not exists public.support_ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_type text not null check (sender_type in ('customer','staff')),
  message text not null check (char_length(btrim(message)) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists support_tickets_user_created_idx on public.support_tickets(user_id, created_at desc);
create index if not exists support_tickets_status_updated_idx on public.support_tickets(status, updated_at desc);
create index if not exists support_ticket_messages_ticket_created_idx on public.support_ticket_messages(ticket_id, created_at);

create or replace function public.is_active_support_staff()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active is true
      and p.role in ('owner','admin','support')
  );
$$;

alter table public.support_tickets enable row level security;
alter table public.support_ticket_messages enable row level security;
revoke all on public.support_tickets from anon, authenticated;
revoke all on public.support_ticket_messages from anon, authenticated;
grant select on public.support_tickets, public.support_ticket_messages to authenticated;

drop policy if exists "Support staff or ticket owner can read tickets" on public.support_tickets;
create policy "Support staff or ticket owner can read tickets" on public.support_tickets
for select to authenticated using (
  public.is_active_support_staff() or (user_id is not null and user_id = (select auth.uid()))
);

drop policy if exists "Support staff or ticket owner can read messages" on public.support_ticket_messages;
create policy "Support staff or ticket owner can read messages" on public.support_ticket_messages
for select to authenticated using (
  public.is_active_support_staff()
  or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = (select auth.uid()))
);

create or replace function public.submit_support_ticket(p_full_name text,p_email text,p_subject text,p_message text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_ticket public.support_tickets%rowtype; v_user_id uuid := (select auth.uid());
begin
  if char_length(btrim(coalesce(p_full_name,''))) not between 2 and 120 then raise exception 'نام و نام خانوادگی باید بین ۲ تا ۱۲۰ کاراکتر باشد.'; end if;
  if char_length(btrim(coalesce(p_email,''))) not between 5 and 254 or btrim(p_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'آدرس ایمیل معتبر نیست.'; end if;
  if char_length(btrim(coalesce(p_subject,''))) not between 3 and 180 then raise exception 'موضوع باید بین ۳ تا ۱۸۰ کاراکتر باشد.'; end if;
  if char_length(btrim(coalesce(p_message,''))) not between 10 and 5000 then raise exception 'متن پیام باید بین ۱۰ تا ۵۰۰۰ کاراکتر باشد.'; end if;

  insert into public.support_tickets(user_id,full_name,email,subject,source)
  values(v_user_id,btrim(p_full_name),lower(btrim(p_email)),btrim(p_subject),'contact_form') returning * into v_ticket;
  insert into public.support_ticket_messages(ticket_id,sender_id,sender_type,message)
  values(v_ticket.id,v_user_id,'customer',btrim(p_message));
  return jsonb_build_object('id',v_ticket.id,'ticket_number',v_ticket.ticket_number);
end;
$$;

create or replace function public.get_my_support_tickets()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare v_result jsonb;
begin
  if (select auth.uid()) is null then raise exception 'برای مشاهده درخواست‌ها ابتدا وارد حساب کاربری شوید.'; end if;
  select coalesce(jsonb_agg(x.item order by x.updated_at desc),'[]'::jsonb) into v_result
  from (
    select t.updated_at,jsonb_build_object(
      'id',t.id,'ticket_number',t.ticket_number,'subject',t.subject,'source',t.source,
      'status',t.status,'priority',t.priority,'created_at',t.created_at,'updated_at',t.updated_at,
      'last_message',(select m.message from public.support_ticket_messages m where m.ticket_id=t.id order by m.created_at desc limit 1),
      'message_count',(select count(*) from public.support_ticket_messages m where m.ticket_id=t.id)
    ) as item from public.support_tickets t where t.user_id=(select auth.uid())
  ) x;
  return v_result;
end;
$$;

create or replace function public.get_admin_support_tickets()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare v_result jsonb;
begin
  if not public.is_active_support_staff() then raise exception 'شما دسترسی مشاهده پیام‌های پشتیبانی را ندارید.'; end if;
  select coalesce(jsonb_agg(x.item order by x.updated_at desc),'[]'::jsonb) into v_result
  from (
    select t.updated_at,jsonb_build_object(
      'id',t.id,'ticket_number',t.ticket_number,'user_id',t.user_id,'full_name',t.full_name,
      'email',t.email,'subject',t.subject,'source',t.source,'status',t.status,'priority',t.priority,
      'created_at',t.created_at,'updated_at',t.updated_at,
      'last_message',(select m.message from public.support_ticket_messages m where m.ticket_id=t.id order by m.created_at desc limit 1),
      'last_sender_type',(select m.sender_type from public.support_ticket_messages m where m.ticket_id=t.id order by m.created_at desc limit 1),
      'message_count',(select count(*) from public.support_ticket_messages m where m.ticket_id=t.id)
    ) as item from public.support_tickets t
  ) x;
  return v_result;
end;
$$;

create or replace function public.get_support_ticket_detail(p_ticket_id uuid)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare v_ticket public.support_tickets%rowtype; v_messages jsonb; v_is_staff boolean := public.is_active_support_staff();
begin
  select * into v_ticket from public.support_tickets where id=p_ticket_id;
  if not found then raise exception 'درخواست پشتیبانی پیدا نشد.'; end if;
  if not v_is_staff and (select auth.uid()) is distinct from v_ticket.user_id then raise exception 'شما اجازه مشاهده این درخواست را ندارید.'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',m.id,'sender_id',m.sender_id,'sender_type',m.sender_type,'message',m.message,
    'created_at',m.created_at,'sender_name',case when m.sender_type='staff' then 'پشتیبانی مکانو' else v_ticket.full_name end
  ) order by m.created_at),'[]'::jsonb) into v_messages
  from public.support_ticket_messages m where m.ticket_id=p_ticket_id;
  return jsonb_build_object('ticket',jsonb_build_object(
    'id',v_ticket.id,'ticket_number',v_ticket.ticket_number,'user_id',v_ticket.user_id,
    'full_name',v_ticket.full_name,'email',v_ticket.email,'subject',v_ticket.subject,
    'source',v_ticket.source,'status',v_ticket.status,'priority',v_ticket.priority,
    'created_at',v_ticket.created_at,'updated_at',v_ticket.updated_at
  ),'messages',v_messages);
end;
$$;

create or replace function public.add_support_ticket_message(p_ticket_id uuid,p_message text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_ticket public.support_tickets%rowtype; v_is_staff boolean := public.is_active_support_staff(); v_sender_type text;
begin
  if (select auth.uid()) is null then raise exception 'برای پاسخ‌دادن باید وارد حساب کاربری شوید.'; end if;
  if char_length(btrim(coalesce(p_message,''))) not between 1 and 5000 then raise exception 'متن پاسخ باید بین ۱ تا ۵۰۰۰ کاراکتر باشد.'; end if;
  select * into v_ticket from public.support_tickets where id=p_ticket_id for update;
  if not found then raise exception 'درخواست پشتیبانی پیدا نشد.'; end if;
  if not v_is_staff and v_ticket.user_id is distinct from (select auth.uid()) then raise exception 'شما اجازه پاسخ‌دادن به این درخواست را ندارید.'; end if;
  if not v_is_staff and v_ticket.status in ('resolved','closed') then raise exception 'این درخواست بسته شده است. برای ادامه گفتگو با پشتیبانی تماس بگیرید.'; end if;
  v_sender_type := case when v_is_staff then 'staff' else 'customer' end;
  insert into public.support_ticket_messages(ticket_id,sender_id,sender_type,message)
  values(p_ticket_id,(select auth.uid()),v_sender_type,btrim(p_message));
  update public.support_tickets set
    status=case when v_is_staff then 'waiting_for_customer' else 'waiting_for_support' end,
    resolved_at=null,closed_at=null,updated_at=now()
  where id=p_ticket_id;
  return jsonb_build_object('success',true);
end;
$$;

create or replace function public.admin_update_support_ticket(p_ticket_id uuid,p_status text,p_priority text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_active_support_staff() then raise exception 'شما اجازه مدیریت درخواست‌های پشتیبانی را ندارید.'; end if;
  if p_status not in ('new','in_progress','waiting_for_customer','waiting_for_support','resolved','closed') then raise exception 'وضعیت انتخاب‌شده معتبر نیست.'; end if;
  if p_priority not in ('low','normal','high','urgent') then raise exception 'اولویت انتخاب‌شده معتبر نیست.'; end if;
  update public.support_tickets set status=p_status,priority=p_priority,
    resolved_at=case when p_status='resolved' then coalesce(resolved_at,now()) else null end,
    closed_at=case when p_status='closed' then coalesce(closed_at,now()) else null end,
    updated_at=now() where id=p_ticket_id;
  if not found then raise exception 'درخواست پشتیبانی پیدا نشد.'; end if;
  return jsonb_build_object('success',true);
end;
$$;

revoke all on function public.is_active_support_staff() from public,anon;
revoke all on function public.submit_support_ticket(text,text,text,text) from public;
revoke all on function public.get_my_support_tickets() from public,anon;
revoke all on function public.get_admin_support_tickets() from public,anon;
revoke all on function public.get_support_ticket_detail(uuid) from public,anon;
revoke all on function public.add_support_ticket_message(uuid,text) from public,anon;
revoke all on function public.admin_update_support_ticket(uuid,text,text) from public,anon;
grant execute on function public.is_active_support_staff() to authenticated;
grant execute on function public.submit_support_ticket(text,text,text,text) to anon,authenticated;
grant execute on function public.get_my_support_tickets() to authenticated;
grant execute on function public.get_admin_support_tickets() to authenticated;
grant execute on function public.get_support_ticket_detail(uuid) to authenticated;
grant execute on function public.add_support_ticket_message(uuid,text) to authenticated;
grant execute on function public.admin_update_support_ticket(uuid,text,text) to authenticated;
