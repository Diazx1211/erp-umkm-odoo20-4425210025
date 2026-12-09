import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/erp/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { accountMovesQuery } from "@/lib/erp-queries";
import { accountingTotals, canTransitionMove } from "@/lib/accounting";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/akuntansi")({
  head: () => ({
    meta: [
      { title: "Akuntansi — ERP BAKTI JAYA" },
      { name: "description", content: "Faktur pelanggan, tagihan vendor, laporan laba rugi dan kas bisnis." },
      { property: "og:title", content: "Akuntansi — ERP BAKTI JAYA" },
      { property: "og:description", content: "Faktur pelanggan, tagihan vendor, laporan laba rugi dan kas bisnis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountMovesQuery),
  component: AccountingPage,
});

function AccountingPage() {
  const { data: moves } = useSuspenseQuery(accountMovesQuery);
  const qc = useQueryClient();
  const totals = accountingTotals(moves);
  const changeState = useMutation({
    mutationFn: async ({ id, from, to }: { id: number; from: string; to: string }) => {
      if (!canTransitionMove(from, to)) throw new Error("Dokumen harus di-Post sebelum dibayar");
      const { data, error } = await supabase.from("account_move").update({ state: to }).eq("id", id).eq("state", from).select("id").single();
      if (error || !data) throw new Error("Gagal memperbarui dokumen. Muat ulang dan coba lagi.");
    },
    onSuccess: async (_, variables) => {
      toast.success(variables.to === "paid" ? "Pembayaran dicatat" : "Dokumen berhasil di-Post");
      await qc.invalidateQueries({ queryKey: ["account_move"] });
    },
    onError: (error) => toast.error(error.message),
  });
  const report = [
    { label: "Pendapatan", value: totals.revenue, note: "Customer Invoice · Posted / Paid" },
    { label: "Biaya Pembelian", value: totals.costs, note: "Vendor Bill · Posted / Paid" },
    { label: "Laba Bersih", value: totals.profit, note: "Pendapatan − Biaya Pembelian" },
    { label: "Kas Masuk", value: totals.cashIn, note: "Customer Invoice · Paid" },
    { label: "Kas Keluar", value: totals.cashOut, note: "Vendor Bill · Paid" },
  ];
  return (
    <>
      <PageHeader title="Akuntansi" description="Faktur pelanggan dan tagihan vendor." />
      <section aria-labelledby="profit-heading" className="mb-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="profit-heading" className="text-lg font-semibold">Laba Rugi & Kas</h2>
          <span className="text-sm text-muted-foreground">Seluruh periode</span>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {report.map((item) => (
            <div key={item.label} className="min-w-0 rounded-lg border bg-card p-5">
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className={`mt-2 break-words text-2xl font-bold tabular-nums ${item.label === "Laba Bersih" && item.value < 0 ? "text-destructive" : "text-foreground"}`}>{formatRupiah(item.value)}</dd>
              <p className="mt-2 text-xs text-muted-foreground">{item.note}</p>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="documents-heading">
        <h2 id="documents-heading" className="mb-4 text-lg font-semibold">Faktur & Tagihan <span className="text-sm font-normal text-muted-foreground">({moves.length})</span></h2>
        <div className="overflow-x-auto border bg-card">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Nomor</TableHead><TableHead>Jenis</TableHead><TableHead>Partner</TableHead><TableHead>Asal Dokumen</TableHead><TableHead className="text-right">Total</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Tindakan</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {moves.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">Belum ada faktur atau tagihan.</TableCell></TableRow>}
              {moves.map((move) => (
                <TableRow key={move.id}>
                  <TableCell className="font-medium">{move.name}</TableCell>
                  <TableCell>{move.move_type === "out_invoice" ? "Customer Invoice" : "Vendor Bill"}</TableCell>
                  <TableCell>{move.res_partner?.name ?? "—"}</TableCell>
                  <TableCell>{move.sale_order?.name ?? move.purchase_order?.name ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatRupiah(move.amount_total)}</TableCell>
                  <TableCell><Badge variant={move.state === "paid" ? "default" : "secondary"}>{move.state === "draft" ? "Draft" : move.state === "posted" ? "Posted" : move.state === "paid" ? "Paid" : move.state}</Badge></TableCell>
                  <TableCell className="text-right">
                    {move.state === "draft" && <Button size="sm" variant="outline" disabled={changeState.isPending} onClick={() => changeState.mutate({ id: move.id, from: "draft", to: "posted" })}><CheckCircle2 /> Post</Button>}
                    {move.state === "posted" && <Button size="sm" disabled={changeState.isPending} onClick={() => changeState.mutate({ id: move.id, from: "posted", to: "paid" })}><Wallet /> Bayar</Button>}
                    {move.state === "paid" && <span className="text-sm text-muted-foreground">Lunas</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  );
}
