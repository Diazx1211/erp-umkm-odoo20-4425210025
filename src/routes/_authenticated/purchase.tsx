import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/erp/page-header";
import { partnersQuery, productsQuery, purchaseOrdersQuery } from "@/lib/erp-queries";
import { formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/purchase")({
  head: () => ({
    meta: [
      { title: "Purchase — ERP BAKTI JAYA" },
      { name: "description", content: "Permintaan penawaran dan pesanan pembelian ke vendor." },
      { property: "og:title", content: "Purchase — ERP BAKTI JAYA" },
      { property: "og:description", content: "Permintaan penawaran dan pesanan pembelian ke vendor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(purchaseOrdersQuery),
      context.queryClient.ensureQueryData(partnersQuery),
      context.queryClient.ensureQueryData(productsQuery),
    ]),
  component: PurchasePage,
});

type Line = { key: number; productId: string; qty: string };

function PurchasePage() {
  const { data: orders } = useSuspenseQuery(purchaseOrdersQuery);
  const { data: partners } = useSuspenseQuery(partnersQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const vendors = partners.filter((p) => p.supplier_rank > 0);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [vendorId, setVendorId] = useState("");
  const [lines, setLines] = useState<Line[]>([{ key: 1, productId: "", qty: "1" }]);

  const priceOf = (id: string) => Number(products.find((p) => String(p.id) === id)?.standard_price ?? 0);
  const draftTotal = lines.reduce((s, l) => s + priceOf(l.productId) * (Number(l.qty) || 0), 0);

  const refresh = () =>
    Promise.all(["purchase_order", "stock_picking", "product_product", "account_move"].map((k) => qc.invalidateQueries({ queryKey: [k] })));

  const createRfq = useMutation({
    mutationFn: async () => {
      const valid = lines.filter((l) => l.productId && Number(l.qty) > 0);
      if (!vendorId || valid.length === 0) throw new Error("incomplete");
      const { data: po, error } = await supabase.from("purchase_order").insert({ partner_id: Number(vendorId), state: "draft" }).select("id").single();
      if (error) throw error;
      const { error: e2 } = await supabase.from("purchase_order_line").insert(
        valid.map((l) => ({ order_id: po.id, product_id: Number(l.productId), product_qty: Number(l.qty), price_unit: priceOf(l.productId) })),
      );
      if (e2) {
        await supabase.from("purchase_order").delete().eq("id", po.id);
        throw e2;
      }
    },
    onSuccess: async () => {
      toast.success("RFQ dibuat");
      setOpen(false);
      await refresh();
    },
    onError: (e) => toast.error(e.message === "incomplete" ? "Pilih vendor dan minimal satu produk" : "Gagal membuat RFQ"),
  });

  const confirm = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.rpc("confirm_purchase_order", { p_order_id: id });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("PO dikonfirmasi: barang diterima & tagihan vendor dibuat");
      await refresh();
    },
    onError: (e) => toast.error(e.message || "Gagal mengonfirmasi"),
  });

  const openNew = () => {
    setVendorId(vendors[0] ? String(vendors[0].id) : "");
    setLines([{ key: Date.now(), productId: "", qty: "1" }]);
    setOpen(true);
  };

  return (
    <>
      <PageHeader title="Purchase" description="Request for Quotation (RFQ) dan Purchase Order ke vendor." actions={<Button onClick={openNew}><Plus /> Buat RFQ</Button>} />
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nomor</TableHead><TableHead>Vendor</TableHead><TableHead>Tanggal</TableHead>
              <TableHead className="text-right">Total</TableHead><TableHead>Status</TableHead><TableHead className="w-36" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Belum ada RFQ / PO.</TableCell></TableRow>}
            {orders.map((o) => {
              const total = o.purchase_order_line.reduce((s, l) => s + Number(l.product_qty) * Number(l.price_unit), 0);
              return (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">{o.name}</TableCell>
                  <TableCell>{o.res_partner?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(o.date_order).toLocaleDateString("id-ID")}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatRupiah(total)}</TableCell>
                  <TableCell>{o.state === "purchase" ? <Badge>Purchase Order</Badge> : <Badge variant="secondary">RFQ (Draft)</Badge>}</TableCell>
                  <TableCell className="text-right">
                    {o.state === "draft" && (
                      <Button size="sm" disabled={confirm.isPending} onClick={() => confirm.mutate(o.id)}><CheckCircle2 /> Konfirmasi</Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader><DialogTitle>Buat RFQ</DialogTitle></DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); createRfq.mutate(); }}>
            <div className="grid gap-2">
              <Label>Vendor</Label>
              <Select value={vendorId} onValueChange={setVendorId}>
                <SelectTrigger aria-label="Vendor"><SelectValue placeholder="Pilih vendor" /></SelectTrigger>
                <SelectContent>{vendors.map((v) => <SelectItem key={v.id} value={String(v.id)}>{v.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Baris Produk</Label>
              {lines.map((l, i) => (
                <div key={l.key} className="grid grid-cols-[minmax(0,1fr)_5rem_7rem_auto] items-center gap-2">
                  <Select value={l.productId} onValueChange={(v) => setLines(lines.map((x) => (x.key === l.key ? { ...x, productId: v } : x)))}>
                    <SelectTrigger aria-label={`Produk baris ${i + 1}`}><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                    <SelectContent>{products.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input aria-label={`Qty baris ${i + 1}`} type="number" min="1" value={l.qty} onChange={(e) => setLines(lines.map((x) => (x.key === l.key ? { ...x, qty: e.target.value } : x)))} />
                  <span className="text-right text-sm tabular-nums text-muted-foreground">{formatRupiah(priceOf(l.productId))}</span>
                  <Button type="button" size="icon" variant="ghost" aria-label={`Hapus baris ${i + 1}`} disabled={lines.length === 1} onClick={() => setLines(lines.filter((x) => x.key !== l.key))}><Trash2 /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => setLines([...lines, { key: Date.now(), productId: "", qty: "1" }])}><Plus /> Tambah baris</Button>
            </div>
            <p className="text-right font-semibold">Total: {formatRupiah(draftTotal)}</p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={createRfq.isPending}>Simpan RFQ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
