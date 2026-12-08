import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/erp/page-header";

export const Route = createFileRoute("/_authenticated/purchase")({
  head: () => ({
    meta: [
      { title: "Purchase — UMKM ERP" },
      { name: "description", content: "Permintaan penawaran dan pesanan pembelian ke vendor." },
      { property: "og:title", content: "Purchase — UMKM ERP" },
      { property: "og:description", content: "Permintaan penawaran dan pesanan pembelian ke vendor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Purchase" description="Permintaan penawaran dan pesanan pembelian ke vendor." />
      <ComingSoon items={["RFQ (draft) & Purchase Order", "Penerimaan barang (stock picking incoming)", "Tagihan vendor (in_invoice)"]} />
    </>
  );
}
