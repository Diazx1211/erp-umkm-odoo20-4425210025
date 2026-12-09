import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/erp/page-header";
import { pickingsQuery, productsQuery } from "@/lib/erp-queries";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — ERP BAKTI JAYA" },
      { name: "description", content: "Stok produk dan riwayat transfer gudang." },
      { property: "og:title", content: "Inventory — ERP BAKTI JAYA" },
      { property: "og:description", content: "Stok produk dan riwayat transfer gudang." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(pickingsQuery)]),
  component: InventoryPage,
});

function InventoryPage() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: pickings } = useSuspenseQuery(pickingsQuery);
  return (
    <>
      <PageHeader title="Inventory" description="Stok produk saat ini dan riwayat penerimaan / pengiriman barang." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section>
          <h2 className="mb-3 font-semibold">Stok Produk</h2>
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader><TableRow><TableHead>Produk</TableHead><TableHead className="text-right">Stok</TableHead></TableRow></TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{Number(p.qty_available)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
        <section>
          <h2 className="mb-3 font-semibold">Riwayat Transfer</h2>
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow><TableHead>Nomor</TableHead><TableHead>Asal</TableHead><TableHead>Partner</TableHead><TableHead>Produk</TableHead><TableHead>Status</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {pickings.length === 0 && <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">Belum ada transfer.</TableCell></TableRow>}
                {pickings.map((pk) => (
                  <TableRow key={pk.id} className="align-top">
                    <TableCell className="font-medium">
                      {pk.name}
                      <div className="text-xs text-muted-foreground">{pk.picking_type === "incoming" ? "Penerimaan" : "Pengiriman"}</div>
                    </TableCell>
                    <TableCell>{pk.origin ?? "—"}</TableCell>
                    <TableCell>{pk.res_partner?.name ?? "—"}</TableCell>
                    <TableCell>
                      <ul className="space-y-0.5 text-sm">
                        {pk.stock_move.map((m) => (
                          <li key={m.id}>{m.product_product?.name ?? "—"} <span className="text-muted-foreground">× {Number(m.product_uom_qty)}</span></li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell>{pk.state === "done" ? <Badge>Selesai</Badge> : <Badge variant="secondary">Draft</Badge>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </>
  );
}
