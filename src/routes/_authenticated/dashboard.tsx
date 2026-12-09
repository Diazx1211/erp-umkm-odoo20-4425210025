import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, ChartNoAxesCombined, PackageSearch, ShoppingBag, ShoppingCart } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/erp/page-header";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { accountMovesQuery, productsQuery, purchaseOrdersQuery, salesOrdersQuery } from "@/lib/erp-queries";
import { accountingTotals, isLowStock, LOW_STOCK_THRESHOLD } from "@/lib/accounting";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — ERP BAKTI JAYA" },
      { name: "description", content: "Pendapatan, biaya, laba bersih, pesanan dan grafik stok UMKM." },
      { property: "og:title", content: "Dashboard — ERP BAKTI JAYA" },
      { property: "og:description", content: "Pendapatan, biaya, laba bersih, pesanan dan grafik stok UMKM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(productsQuery),
    context.queryClient.ensureQueryData(accountMovesQuery),
    context.queryClient.ensureQueryData(salesOrdersQuery),
    context.queryClient.ensureQueryData(purchaseOrdersQuery),
  ]),
  component: Dashboard,
});

function Dashboard() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: moves } = useSuspenseQuery(accountMovesQuery);
  const { data: sales } = useSuspenseQuery(salesOrdersQuery);
  const { data: purchases } = useSuspenseQuery(purchaseOrdersQuery);
  const totals = accountingTotals(moves);
  const lowStock = products.filter((product) => isLowStock(product.qty_available));
  const stats = [
    { label: "Total Pendapatan", value: formatRupiah(totals.revenue), note: "Customer Invoice · Posted / Paid", icon: ArrowDownLeft, to: "/akuntansi" as const },
    { label: "Total Biaya", value: formatRupiah(totals.costs), note: "Vendor Bill · Posted / Paid", icon: ArrowUpRight, to: "/akuntansi" as const },
    { label: "Laba Bersih", value: formatRupiah(totals.profit), note: "Seluruh periode", icon: ChartNoAxesCombined, to: "/akuntansi" as const },
    { label: "Jumlah SO", value: String(sales.length), note: "Seluruh pesanan penjualan", icon: ShoppingBag, to: "/sales" as const },
    { label: "Jumlah PO", value: String(purchases.length), note: "Seluruh pesanan pembelian", icon: ShoppingCart, to: "/purchase" as const },
    { label: "Produk Stok Menipis", value: String(lowStock.length), note: `Stok ≤ ${LOW_STOCK_THRESHOLD} unit, termasuk kosong`, icon: PackageSearch, to: "/inventory" as const },
  ];
  const stockData = products.map((product) => ({ name: product.name, stock: Number(product.qty_available) }));
  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan keuangan, pesanan, dan persediaan bisnis Anda." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="min-w-0 rounded-lg border bg-card p-5 shadow-xs transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring">
            <div className="flex items-center justify-between gap-3 text-muted-foreground"><span className="text-sm">{stat.label}</span><stat.icon className="size-5 shrink-0 text-primary" /></div>
            <p className={`mt-3 break-words text-2xl font-bold tabular-nums ${stat.label === "Laba Bersih" && totals.profit < 0 ? "text-destructive" : "text-foreground"}`}>{stat.value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{stat.note}</p>
          </Link>
        ))}
      </div>
      <section aria-labelledby="stock-heading" className="mt-8 border-t pt-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2"><h2 id="stock-heading" className="text-lg font-semibold">Stok per Produk</h2><span className="text-sm text-muted-foreground">{products.length} produk · Unit</span></div>
        {products.length === 0 ? <p className="py-10 text-center text-muted-foreground">Belum ada produk.</p> : (
          <div className="overflow-x-auto">
            <ChartContainer config={{ stock: { label: "Stok", color: "var(--chart-2)" } }} className="h-80 min-w-[600px] w-full aspect-auto" aria-label="Grafik batang stok per produk">
              <BarChart accessibilityLayer data={stockData} margin={{ top: 16, right: 16, bottom: 32, left: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} height={70} angle={-20} textAnchor="end" tickFormatter={(value: string) => value.length > 24 ? `${value.slice(0, 23)}…` : value} />
                <YAxis tickLine={false} axisLine={false} allowDecimals={false} domain={[0, "auto"]} />
                <ChartTooltip content={<ChartTooltipContent labelKey="name" />} />
                <Bar dataKey="stock" fill="var(--color-stock)" radius={[4, 4, 0, 0]} maxBarSize={64} />
              </BarChart>
            </ChartContainer>
          </div>
        )}
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground" aria-label="Jumlah stok produk">{products.map((product) => <li key={product.id}>{product.name}: <span className={isLowStock(product.qty_available) ? "font-semibold text-destructive" : "font-semibold text-foreground"}>{product.qty_available} unit</span></li>)}</ul>
      </section>
    </>
  );
}
