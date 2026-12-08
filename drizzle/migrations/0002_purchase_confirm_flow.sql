CREATE SEQUENCE IF NOT EXISTS public.purchase_order_seq;
CREATE SEQUENCE IF NOT EXISTS public.picking_in_seq;
CREATE SEQUENCE IF NOT EXISTS public.picking_out_seq;
CREATE SEQUENCE IF NOT EXISTS public.vendor_bill_seq;
GRANT USAGE ON SEQUENCE public.purchase_order_seq, public.picking_in_seq, public.picking_out_seq, public.vendor_bill_seq TO authenticated, service_role;
ALTER TABLE public.purchase_order ALTER COLUMN name SET DEFAULT ('P' || lpad(nextval('public.purchase_order_seq')::text, 5, '0'));
ALTER TABLE public.stock_picking ALTER COLUMN name SET DEFAULT '';

CREATE OR REPLACE FUNCTION public.set_picking_name() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.name IS NULL OR NEW.name = '' THEN
    NEW.name := CASE WHEN NEW.picking_type = 'incoming'
      THEN 'WH/IN/' || lpad(nextval('public.picking_in_seq')::text, 5, '0')
      ELSE 'WH/OUT/' || lpad(nextval('public.picking_out_seq')::text, 5, '0') END;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER stock_picking_set_name BEFORE INSERT ON public.stock_picking FOR EACH ROW EXECUTE FUNCTION public.set_picking_name();

CREATE OR REPLACE FUNCTION public.confirm_purchase_order(p_order_id bigint) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE po public.purchase_order%ROWTYPE; v_picking bigint; v_total numeric;
BEGIN
  SELECT * INTO po FROM public.purchase_order WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Purchase order tidak ditemukan'; END IF;
  IF po.state <> 'draft' THEN RAISE EXCEPTION 'Hanya RFQ berstatus draft yang bisa dikonfirmasi'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.purchase_order_line WHERE order_id = po.id) THEN RAISE EXCEPTION 'RFQ belum punya baris produk'; END IF;

  UPDATE public.purchase_order SET state = 'purchase' WHERE id = po.id;

  INSERT INTO public.stock_picking (picking_type, partner_id, origin, state)
  VALUES ('incoming', po.partner_id, po.name, 'done') RETURNING id INTO v_picking;
  INSERT INTO public.stock_move (picking_id, product_id, product_uom_qty, state)
  SELECT v_picking, product_id, product_qty, 'done' FROM public.purchase_order_line WHERE order_id = po.id;
  UPDATE public.product_product p SET qty_available = p.qty_available + l.qty
  FROM (SELECT product_id, sum(product_qty) qty FROM public.purchase_order_line WHERE order_id = po.id GROUP BY product_id) l
  WHERE p.id = l.product_id;

  SELECT coalesce(sum(product_qty * price_unit), 0) INTO v_total FROM public.purchase_order_line WHERE order_id = po.id;
  INSERT INTO public.account_move (name, move_type, partner_id, purchase_order_id, amount_total, state)
  VALUES ('BILL/' || to_char(now(), 'YYYY') || '/' || lpad(nextval('public.vendor_bill_seq')::text, 5, '0'), 'in_invoice', po.partner_id, po.id, v_total, 'draft');
END $$;
REVOKE EXECUTE ON FUNCTION public.confirm_purchase_order(bigint) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.confirm_purchase_order(bigint) TO authenticated, service_role;