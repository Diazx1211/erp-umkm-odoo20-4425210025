CREATE OR REPLACE FUNCTION public.guard_account_move_transition() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.state <> 'draft' THEN RAISE EXCEPTION 'Dokumen baru harus berstatus draft'; END IF;
  ELSIF NEW.state IS DISTINCT FROM OLD.state THEN
    IF NOT ((OLD.state = 'draft' AND NEW.state = 'posted') OR (OLD.state = 'posted' AND NEW.state = 'paid')) THEN
      RAISE EXCEPTION 'Status hanya dapat berubah dari draft ke posted, lalu paid';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER account_move_guard_transition BEFORE INSERT OR UPDATE ON public.account_move FOR EACH ROW EXECUTE FUNCTION public.guard_account_move_transition();