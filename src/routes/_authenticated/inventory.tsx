import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/erp/page-header";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — UMKM ERP" },
      { name: "description", content: "Transfer stok masuk dan keluar gudang." },
      { property: "og:title", content: "Inventory — UMKM ERP" },
      { property: "og:description", content: "Transfer stok masuk dan keluar gudang." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Inventory" description="Transfer stok masuk dan keluar gudang." />
      <ComingSoon items={["Penerimaan (incoming) & Pengiriman (outgoing)", "Validasi transfer memperbarui stok produk"]} />
    </>
  );
}
