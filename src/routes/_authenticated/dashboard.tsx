import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Package, Users, Store, Wallet } from "lucide-react";
import { PageHeader } from "@/components/erp/page-header";
import { partnersQuery, productsQuery } from "@/lib/erp-queries";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — UMKM ERP" },
      { name: "description", content: "Ringkasan bisnis UMKM: produk, kontak, penjualan dan pembelian." },
      { property: "og:title", content: "Dashboard — UMKM ERP" },
      { property: "og:description", content: "Ringkasan bisnis UMKM: produk, kontak, penjualan dan pembelian." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(partnersQuery)]),
  component: Dashboard,
});

function Dashboard() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: partners } = useSuspenseQuery(partnersQuery);
  const stockValue = products.reduce((s, p) => s + Number(p.qty_available) * Number(p.standard_price), 0);
  const stats = [
    { label: "Produk", value: String(products.length), icon: Package, to: "/produk" as const },
    { label: "Dipublikasikan di Website", value: String(products.filter((p) => p.website_published).length), icon: Store, to: "/produk" as const },
    { label: "Pelanggan / Vendor", value: `${partners.filter((p) => p.customer_rank > 0).length} / ${partners.filter((p) => p.supplier_rank > 0).length}`, icon: Users, to: "/partner" as const },
    { label: "Nilai Stok (harga beli)", value: formatRupiah(stockValue), icon: Wallet, to: "/produk" as const },
  ];
  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan bisnis Anda hari ini." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="rounded-xl border bg-card p-5 shadow-xs transition-colors hover:border-primary/40">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">{s.label}</span>
              <s.icon className="size-4 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">{s.value}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
