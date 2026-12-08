DO $$ DECLARE t text; BEGIN
FOREACH t IN ARRAY ARRAY['res_partner','product_product','sale_order','sale_order_line','purchase_order','purchase_order_line','stock_picking','stock_move','account_move'] LOOP
 EXECUTE format('DROP POLICY IF EXISTS "Open access (no login yet)" ON public.%I', t);
 EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
 EXECUTE format('CREATE POLICY "Signed-in users can read" ON public.%I FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL)', t);
 EXECUTE format('CREATE POLICY "Signed-in users can insert" ON public.%I FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL)', t);
 EXECUTE format('CREATE POLICY "Signed-in users can update" ON public.%I FOR UPDATE TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL)', t);
 EXECUTE format('CREATE POLICY "Signed-in users can delete" ON public.%I FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL)', t);
END LOOP; END $$;