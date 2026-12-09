import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { PageHeader } from "@/components/erp/page-header";
import { partnersQuery } from "@/lib/erp-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Partner = Tables<"res_partner">;
type Form = { name: string; email: string; customer: boolean; supplier: boolean };
const empty: Form = { name: "", email: "", customer: true, supplier: false };

export const Route = createFileRoute("/_authenticated/partner")({
  head: () => ({
    meta: [
      { title: "Kontak / Partner — ERP BAKTI JAYA" },
      { name: "description", content: "Kelola pelanggan dan vendor." },
      { property: "og:title", content: "Kontak / Partner — ERP BAKTI JAYA" },
      { property: "og:description", content: "Kelola pelanggan dan vendor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(partnersQuery),
  component: PartnerPage,
});

function PartnerPage() {
  const { data } = useSuspenseQuery(partnersQuery);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Partner | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(empty);

  const save = useMutation({
    mutationFn: async () => {
      const row = {
        name: form.name.trim(),
        email: form.email.trim() || null,
        customer_rank: form.customer ? Math.max(editing?.customer_rank ?? 0, 1) : 0,
        supplier_rank: form.supplier ? Math.max(editing?.supplier_rank ?? 0, 1) : 0,
      };
      const { error } = editing
        ? await supabase.from("res_partner").update(row).eq("id", editing.id)
        : await supabase.from("res_partner").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(editing ? "Kontak diperbarui" : "Kontak ditambahkan");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: partnersQuery.queryKey });
    },
    onError: () => toast.error("Gagal menyimpan kontak"),
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("res_partner").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Kontak dihapus");
      void qc.invalidateQueries({ queryKey: partnersQuery.queryKey });
    },
    onError: () => toast.error("Kontak tidak bisa dihapus karena sudah dipakai di transaksi"),
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p: Partner) => {
    setEditing(p);
    setForm({ name: p.name, email: p.email ?? "", customer: p.customer_rank > 0, supplier: p.supplier_rank > 0 });
    setOpen(true);
  };

  return (
    <>
      <PageHeader title="Kontak / Partner" description="Pelanggan dan vendor dalam satu daftar, seperti di Odoo." actions={<Button onClick={openNew}><Plus /> Kontak Baru</Button>} />
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Nama</TableHead><TableHead>Email</TableHead><TableHead>Peran</TableHead><TableHead className="w-24" /></TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">Belum ada kontak.</TableCell></TableRow>}
            {data.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="text-muted-foreground">{p.email ?? "—"}</TableCell>
                <TableCell className="space-x-1">
                  {p.customer_rank > 0 && <Badge>Pelanggan</Badge>}
                  {p.supplier_rank > 0 && <Badge variant="secondary">Vendor</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  <Button size="icon" variant="ghost" aria-label={`Ubah ${p.name}`} onClick={() => openEdit(p)}><Pencil /></Button>
                  <Button size="icon" variant="ghost" aria-label={`Hapus ${p.name}`} onClick={() => { if (confirm(`Hapus kontak "${p.name}"?`)) remove.mutate(p.id); }}><Trash2 className="text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Ubah Kontak" : "Kontak Baru"}</DialogTitle></DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (form.name.trim()) save.mutate(); }}>
            <div className="grid gap-2"><Label htmlFor="c-name">Nama</Label><Input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid gap-2"><Label htmlFor="c-email">Email</Label><Input id="c-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="flex gap-6">
              <div className="flex items-center gap-2"><Checkbox id="c-cust" checked={form.customer} onCheckedChange={(v) => setForm({ ...form, customer: v === true })} /><Label htmlFor="c-cust">Pelanggan</Label></div>
              <div className="flex items-center gap-2"><Checkbox id="c-sup" checked={form.supplier} onCheckedChange={(v) => setForm({ ...form, supplier: v === true })} /><Label htmlFor="c-sup">Vendor</Label></div>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit" disabled={save.isPending}>Simpan</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
