create table if not exists public.booking_email_events (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.bookings(id) on delete cascade,
  event_type text not null,
  event_key text not null unique,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','processing','sent','failed')),
  attempt_count integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  claimed_at timestamptz,
  sent_at timestamptz,
  provider_message_id text,
  last_error text,
  created_at timestamptz not null default now()
);
create index if not exists booking_email_events_pending_idx on public.booking_email_events(next_attempt_at,id) where status in ('pending','processing');
alter table public.booking_email_events enable row level security;
revoke all on public.booking_email_events from anon, authenticated;
grant all on public.booking_email_events to service_role;

create or replace function public.enqueue_booking_email_event(p_booking_id bigint,p_event_type text,p_event_key text)
returns void language sql security definer set search_path = ''
as $$ insert into public.booking_email_events(booking_id,event_type,event_key) values(p_booking_id,p_event_type,p_event_key) on conflict(event_key) do nothing; $$;

create or replace function public.handle_booking_email_event()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_event_type text;
begin
  if tg_op='INSERT' then
    if new.status='pending_approval' then perform public.enqueue_booking_email_event(new.id,'booking_requested',new.id::text||':booking_requested'); end if;
    return new;
  end if;
  if old.status is not distinct from new.status then return new; end if;
  case new.status
    when 'pending_payment' then if old.status='pending_approval' then v_event_type:='booking_approved'; end if;
    when 'paid' then v_event_type:='booking_paid';
    when 'checked_in' then v_event_type:='booking_checked_in';
    when 'completed' then v_event_type:='booking_completed';
    when 'expired' then v_event_type:='booking_expired';
    when 'cancelled_by_guest' then v_event_type:='booking_cancelled_by_guest';
    when 'cancelled_by_host' then if old.status='pending_approval' then v_event_type:='booking_rejected'; else v_event_type:='booking_cancelled_by_host'; end if;
    when 'cancelled' then v_event_type:='booking_cancelled_by_host';
    else v_event_type:=null;
  end case;
  if v_event_type is not null then perform public.enqueue_booking_email_event(new.id,v_event_type,new.id::text||':'||v_event_type); end if;
  return new;
end;
$$;
drop trigger if exists bookings_email_event_insert on public.bookings;
create trigger bookings_email_event_insert after insert on public.bookings for each row execute function public.handle_booking_email_event();
drop trigger if exists bookings_email_event_status_update on public.bookings;
create trigger bookings_email_event_status_update after update of status on public.bookings for each row execute function public.handle_booking_email_event();

create or replace function public.handle_payment_email_event()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.status='failed' and old.status is distinct from new.status then
    perform public.enqueue_booking_email_event(new.booking_id,'payment_failed',new.booking_id::text||':payment_failed:'||new.id::text);
  end if;
  return new;
end;
$$;
drop trigger if exists payment_attempts_email_event_update on public.payment_attempts;
create trigger payment_attempts_email_event_update after update of status on public.payment_attempts for each row execute function public.handle_payment_email_event();

create or replace function public.claim_booking_email_events(p_limit integer default 15)
returns table(id bigint,booking_id bigint,event_type text,payload jsonb,attempt_count integer)
language sql security definer set search_path = ''
as $$
  with picked as (
    select e.id from public.booking_email_events e
    where ((e.status='pending' and e.next_attempt_at<=now()) or (e.status='processing' and e.claimed_at<now()-interval '15 minutes'))
    order by e.created_at,e.id for update skip locked limit greatest(1,least(coalesce(p_limit,15),50))
  )
  update public.booking_email_events e set status='processing',claimed_at=now(),attempt_count=e.attempt_count+1
  from picked where e.id=picked.id
  returning e.id,e.booking_id,e.event_type,e.payload,e.attempt_count;
$$;
revoke all on function public.claim_booking_email_events(integer) from public,anon,authenticated;
grant execute on function public.claim_booking_email_events(integer) to service_role;
revoke all on function public.enqueue_booking_email_event(bigint,text,text) from public,anon,authenticated;
