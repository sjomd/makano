-- Trigger functions are invoked by PostgreSQL triggers, not through the public RPC API.
-- Remove direct execution privileges from API roles while preserving trigger execution.
REVOKE ALL ON FUNCTION public.handle_booking_email_event() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_payment_email_event() FROM PUBLIC, anon, authenticated;

-- The enqueue helper is internal as well and must remain service/owner-only.
REVOKE ALL ON FUNCTION public.enqueue_booking_email_event(bigint, text, text) FROM PUBLIC, anon, authenticated;
