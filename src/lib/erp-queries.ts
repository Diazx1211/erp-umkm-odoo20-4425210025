import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const accountMovesQuery = queryOptions({
  queryKey: ["account_move"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("account_move")
      .select("id, name, move_type, amount_total, state, created_at, res_partner(name), sale_order(name), purchase_order(name)")
      .in("move_type", ["out_invoice", "in_invoice"])
      .order("id", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const productsQuery = queryOptions({
  queryKey: ["product_product"],
  queryFn: async () => {
    const { data, error } = await supabase.from("product_product").select("*").order("id");
    if (error) throw error;
    return data;
  },
});

export const partnersQuery = queryOptions({
  queryKey: ["res_partner"],
  queryFn: async () => {
    const { data, error } = await supabase.from("res_partner").select("*").order("id");
    if (error) throw error;
    return data;
  },
});

export const purchaseOrdersQuery = queryOptions({
  queryKey: ["purchase_order"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("purchase_order")
      .select("id, name, state, date_order, res_partner(name), purchase_order_line(product_qty, price_unit)")
      .order("id", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const pickingsQuery = queryOptions({
  queryKey: ["stock_picking"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("stock_picking")
      .select("id, name, picking_type, origin, state, created_at, res_partner(name), stock_move(id, product_uom_qty, state, product_product(name))")
      .order("id", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const salesOrdersQuery = queryOptions({
  queryKey: ["sale_order"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("sale_order")
      .select("id, name, origin, state, date_order, res_partner(name), sale_order_line(product_uom_qty, price_unit)")
      .order("id", { ascending: false });
    if (error) throw error;
    return data;
  },
});
