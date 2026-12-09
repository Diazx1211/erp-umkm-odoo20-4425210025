import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/erp/page-header";
import { partnersQuery, productsQuery } from "@/lib/erp-queries";
import { erpErrorMessage } from "@/lib/erp-errors";
import { formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/website")({
  head: () => ({
    meta: [
      { title: "Website Toko — ERP BAKTI JAYA" },
      { name: "description", content: "Etalase online produk yang dipublikasikan." },
      { property: "og:title", content: "Website Toko — ERP BAKTI JAYA" },
      { property: "og:description", content: "Etalase online produk yang dipublikasikan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(partnersQuery)]),
  component: WebsitePage,
});

const NEW = "__new__";

function WebsitePage() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: partners } = useSuspenseQuery(partnersQuery);
  const published = products.filter((p) => p.website_published);
  const customers = partners.filter((p) => p.customer_rank > 0);
  const qc = useQueryClient();
  const [cart, setCart] = useState<Record<number, number>>({});
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");

  const items = published.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({ product: p, qty: cart[p.id] ?? 0 }));
  const total = items.reduce((s, i) => s + i.qty * Number(i.product.list_price), 0);
  const setQty = (id: number, qty: number) => setCart((c) => ({ ...c, [id]: Math.max(0, qty) }));

  const checkout = useMutation({
    mutationFn: async () => {
      let partnerId = Number(customerId);
      if (customerId === NEW) {
        if (!newName.trim()) throw new Error("Isi nama customer");
        const { data, error } = await supabase.from("res_partner").insert({ name: newName.trim(), email: newEmail.trim() || null, customer_rank: 1 }).select("id").single();
        if (error) throw error;
        partnerId = data.id;
      }
      if (!partnerId) throw new Error("Pilih customer");
      const { data, error } = await supabase.rpc("create_website_order", {
        p_partner_id: partnerId,
        p_lines: items.map((i) => ({ product_id: i.product.id, qty: i.qty })),
      });
      if (error) throw error;
      return data;
    },
    onSuccess: async () => {
      toast.success("Pesanan berhasil! Sales Order dibuat & dikonfirmasi.");
      setCart({});
      setOpen(false);
      await Promise.all(["sale_order", "stock_picking", "product_product", "account_move", "res_partner"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
    },
    onError: (e) => toast.error(e.message.startsWith("Isi") || e.message.startsWith("Pilih") ? e.message : erpErrorMessage(e, "Checkout gagal")),
  });

  return (
    <>
      <PageHeader title="Website Toko" description="Etalase online. Hanya produk yang dipublikasikan yang tampil di sini." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {published.length === 0 && <p className="text-muted-foreground">Belum ada produk yang dipublikasikan.</p>}
          {published.map((p) => (
            <article key={p.id} className="flex flex-col rounded-xl border bg-card p-5 shadow-xs">
              <div className="mb-4 flex aspect-[4/3] items-center justify-center rounded-lg bg-secondary text-3xl font-bold text-primary/60">{p.name.slice(0, 1)}</div>
              <h3 className="font-semibold">{p.name}</h3>
              <p className="mt-1 text-lg font-bold text-primary">{formatRupiah(p.list_price)}</p>
              <p className="text-sm text-muted-foreground">Sisa stok: {Number(p.qty_available)}</p>
              <Button className="mt-4" onClick={() => setQty(p.id, (cart[p.id] ?? 0) + 1)}><Plus /> Tambah ke Keranjang</Button>
            </article>
          ))}
        </div>

        <aside className="h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="flex items-center gap-2 font-semibold"><ShoppingBag className="size-4" /> Keranjang</h2>
          {items.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Keranjang masih kosong.</p>
          ) : (
            <ul className="mt-3 divide-y">
              {items.map(({ product, qty }) => (
                <li key={product.id} className="py-3">
                  <div className="flex justify-between gap-2 text-sm"><span className="min-w-0 truncate font-medium">{product.name}</span><span className="shrink-0 tabular-nums">{formatRupiah(qty * Number(product.list_price))}</span></div>
                  <div className="mt-2 flex items-center gap-1">
                    <Button size="icon" variant="outline" className="size-7" aria-label={`Kurangi ${product.name}`} onClick={() => setQty(product.id, qty - 1)}><Minus /></Button>
                    <span className="w-8 text-center text-sm tabular-nums">{qty}</span>
                    <Button size="icon" variant="outline" className="size-7" aria-label={`Tambah ${product.name}`} onClick={() => setQty(product.id, qty + 1)}><Plus /></Button>
                    <Button size="icon" variant="ghost" className="ml-auto size-7" aria-label={`Hapus ${product.name}`} onClick={() => setQty(product.id, 0)}><Trash2 /></Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex justify-between border-t pt-4 font-semibold"><span>Total</span><span className="tabular-nums">{formatRupiah(total)}</span></div>
          <Button className="mt-4 w-full" disabled={items.length === 0} onClick={() => { setCustomerId(customers[0] ? String(customers[0].id) : NEW); setOpen(true); }}>Checkout</Button>
        </aside>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Checkout</DialogTitle></DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); checkout.mutate(); }}>
            <div className="grid gap-2">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger aria-label="Customer"><SelectValue placeholder="Pilih customer" /></SelectTrigger>
                <SelectContent>
                  {customers.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  <SelectItem value={NEW}>+ Customer baru</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {customerId === NEW && (
              <>
                <div className="grid gap-2"><Label htmlFor="co-name">Nama</Label><Input id="co-name" required value={newName} onChange={(e) => setNewName(e.target.value)} /></div>
                <div className="grid gap-2"><Label htmlFor="co-email">Email</Label><Input id="co-email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} /></div>
              </>
            )}
            <p className="text-right font-semibold">Total: {formatRupiah(total)}</p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={checkout.isPending}>Bayar & Pesan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
