CREATE SEQUENCE IF NOT EXISTS public.sale_order_seq;
CREATE SEQUENCE IF NOT EXISTS public.customer_invoice_seq;
GRANT USAGE ON SEQUENCE public.sale_order_seq, public.customer_invoice_seq TO authenticated, service_role;
ALTER TABLE public.sale_order ALTER COLUMN name SET DEFAULT ('S' || lpad(nextval('public.sale_order_seq')::text, 5, '0'));

CREATE OR REPLACE FUNCTION public.confirm_sale_order(p_order_id bigint) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE so public.sale_order%ROWTYPE; v_picking bigint; v_total numeric; v_short text;
BEGIN
  SELECT * INTO so FROM public.sale_order WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sales order tidak ditemukan'; END IF;
  IF so.state <> 'draft' THEN RAISE EXCEPTION 'Hanya quotation berstatus draft yang bisa dikonfirmasi'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.sale_order_line WHERE order_id = so.id) THEN RAISE EXCEPTION 'Quotation belum punya baris produk'; END IF;

  PERFORM 1 FROM public.product_product WHERE id IN (SELECT product_id FROM public.sale_order_line WHERE order_id = so.id) FOR UPDATE;
  SELECT string_agg(p.name || ' (stok ' || p.qty_available::numeric(14,0) || ', diminta ' || l.qty::numeric(14,0) || ')', ', ') INTO v_short
  FROM (SELECT product_id, sum(product_uom_qty) qty FROM public.sale_order_line WHERE order_id = so.id GROUP BY product_id) l
  JOIN public.product_product p ON p.id = l.product_id
  WHERE l.qty > p.qty_available;
  IF v_short IS NOT NULL THEN RAISE EXCEPTION 'Stok tidak cukup: %', v_short; END IF;

  UPDATE public.sale_order SET state = 'sale' WHERE id = so.id;
  INSERT INTO public.stock_picking (picking_type, partner_id, origin, state)
  VALUES ('outgoing', so.partner_id, so.name, 'done') RETURNING id INTO v_picking;
  INSERT INTO public.stock_move (picking_id, product_id, product_uom_qty, state)
  SELECT v_picking, product_id, product_uom_qty, 'done' FROM public.sale_order_line WHERE order_id = so.id;
  UPDATE public.product_product p SET qty_available = p.qty_available - l.qty
  FROM (SELECT product_id, sum(product_uom_qty) qty FROM public.sale_order_line WHERE order_id = so.id GROUP BY product_id) l
  WHERE p.id = l.product_id;

  SELECT coalesce(sum(product_uom_qty * price_unit), 0) INTO v_total FROM public.sale_order_line WHERE order_id = so.id;
  INSERT INTO public.account_move (name, move_type, partner_id, sale_order_id, amount_total, state)
  VALUES ('INV/' || to_char(now(), 'YYYY') || '/' || lpad(nextval('public.customer_invoice_seq')::text, 5, '0'), 'out_invoice', so.partner_id, so.id, v_total, 'draft');
END $$;

-- p_lines: [{"product_id": 1, "qty": 2}, ...]; price comes from list_price, never from the client.
CREATE OR REPLACE FUNCTION public.create_website_order(p_partner_id bigint, p_lines jsonb) RETURNS bigint
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_id bigint;
BEGIN
  IF p_lines IS NULL OR jsonb_array_length(p_lines) = 0 THEN RAISE EXCEPTION 'Keranjang kosong'; END IF;
  INSERT INTO public.sale_order (partner_id, origin, state) VALUES (p_partner_id, 'Website', 'draft') RETURNING id INTO v_id;
  INSERT INTO public.sale_order_line (order_id, product_id, product_uom_qty, price_unit)
  SELECT v_id, p.id, (x->>'qty')::numeric, p.list_price
  FROM jsonb_array_elements(p_lines) x JOIN public.product_product p ON p.id = (x->>'product_id')::bigint AND p.website_published
  WHERE (x->>'qty')::numeric > 0;
  PERFORM public.confirm_sale_order(v_id);
  RETURN v_id;
END $$;

REVOKE EXECUTE ON FUNCTION public.confirm_sale_order(bigint) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.confirm_sale_order(bigint) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.create_website_order(bigint, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_website_order(bigint, jsonb) TO authenticated, service_role;