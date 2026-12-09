import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { PageHeader } from "@/components/erp/page-header";
import { productsQuery } from "@/lib/erp-queries";
import { formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Product = Tables<"product_product">;
type Form = { name: string; list_price: string; standard_price: string; qty_available: string; website_published: boolean };
const empty: Form = { name: "", list_price: "0", standard_price: "0", qty_available: "0", website_published: false };

export const Route = createFileRoute("/_authenticated/produk")({
  head: () => ({
    meta: [
      { title: "Produk — ERP BAKTI JAYA" },
      { name: "description", content: "Kelola master data produk: harga jual, harga beli, stok dan publikasi website." },
      { property: "og:title", content: "Produk — ERP BAKTI JAYA" },
      { property: "og:description", content: "Kelola master data produk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: ProdukPage,
});

function ProdukPage() {
  const { data } = useSuspenseQuery(productsQuery);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(empty);

  const save = useMutation({
    mutationFn: async () => {
      const row = {
        name: form.name.trim(),
        list_price: Number(form.list_price) || 0,
        standard_price: Number(form.standard_price) || 0,
        qty_available: Number(form.qty_available) || 0,
        website_published: form.website_published,
      };
      const { error } = editing
        ? await supabase.from("product_product").update(row).eq("id", editing.id)
        : await supabase.from("product_product").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(editing ? "Produk diperbarui" : "Produk ditambahkan");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: productsQuery.queryKey });
    },
    onError: () => toast.error("Gagal menyimpan produk"),
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("product_product").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Produk dihapus");
      void qc.invalidateQueries({ queryKey: productsQuery.queryKey });
    },
    onError: () => toast.error("Produk tidak bisa dihapus karena sudah dipakai di transaksi"),
  });

  const togglePublish = useMutation({
    mutationFn: async ({ id, value }: { id: number; value: boolean }) => {
      const { error } = await supabase.from("product_product").update({ website_published: value }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: productsQuery.queryKey }),
    onError: () => toast.error("Gagal mengubah status publikasi"),
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, list_price: String(p.list_price), standard_price: String(p.standard_price), qty_available: String(p.qty_available), website_published: p.website_published });
    setOpen(true);
  };

  return (
    <>
      <PageHeader title="Produk" description="Master data produk yang dipakai di Sales, Purchase, Inventory dan Website." actions={<Button onClick={openNew}><Plus /> Produk Baru</Button>} />
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Produk</TableHead>
              <TableHead className="text-right">Harga Jual</TableHead>
              <TableHead className="text-right">Harga Beli</TableHead>
              <TableHead className="text-right">Stok</TableHead>
              <TableHead>Published di Website</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Belum ada produk.</TableCell></TableRow>}
            {data.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="text-right tabular-nums">{formatRupiah(p.list_price)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatRupiah(p.standard_price)}</TableCell>
                <TableCell className="text-right tabular-nums">{Number(p.qty_available)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch aria-label={`Published di Website: ${p.name}`} checked={p.website_published} disabled={togglePublish.isPending} onCheckedChange={(v) => togglePublish.mutate({ id: p.id, value: v })} />
                    <span className="text-xs text-muted-foreground">{p.website_published ? "Published" : "Tidak"}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" aria-label={`Ubah ${p.name}`} onClick={() => openEdit(p)}><Pencil /></Button>
                  <Button size="icon" variant="ghost" aria-label={`Hapus ${p.name}`} onClick={() => { if (confirm(`Hapus produk "${p.name}"?`)) remove.mutate(p.id); }}><Trash2 className="text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Ubah Produk" : "Produk Baru"}</DialogTitle></DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (form.name.trim()) save.mutate(); }}>
            <div className="grid gap-2"><Label htmlFor="p-name">Nama Produk</Label><Input id="p-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label htmlFor="p-list">Harga Jual (Rp)</Label><Input id="p-list" type="number" min="0" value={form.list_price} onChange={(e) => setForm({ ...form, list_price: e.target.value })} /></div>
              <div className="grid gap-2"><Label htmlFor="p-std">Harga Beli (Rp)</Label><Input id="p-std" type="number" min="0" value={form.standard_price} onChange={(e) => setForm({ ...form, standard_price: e.target.value })} /></div>
            </div>
            <div className="grid gap-2"><Label htmlFor="p-qty">Stok</Label><Input id="p-qty" type="number" value={form.qty_available} onChange={(e) => setForm({ ...form, qty_available: e.target.value })} /></div>
            <div className="flex items-center gap-3"><Switch id="p-pub" checked={form.website_published} onCheckedChange={(v) => setForm({ ...form, website_published: v })} /><Label htmlFor="p-pub">Tampilkan di Website Toko</Label></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit" disabled={save.isPending}>Simpan</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
