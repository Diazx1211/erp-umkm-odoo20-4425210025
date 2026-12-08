import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/erp/page-header";

export const Route = createFileRoute("/_authenticated/sales")({
  head: () => ({
    meta: [
      { title: "Sales — UMKM ERP" },
      { name: "description", content: "Penawaran dan pesanan penjualan ke pelanggan." },
      { property: "og:title", content: "Sales — UMKM ERP" },
      { property: "og:description", content: "Penawaran dan pesanan penjualan ke pelanggan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Sales" description="Penawaran dan pesanan penjualan ke pelanggan." />
      <ComingSoon items={["Quotation (draft) & Sales Order (sale)", "Pengiriman otomatis (stock picking outgoing)", "Faktur pelanggan (out_invoice)"]} />
    </>
  );
}
