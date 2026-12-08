import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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
