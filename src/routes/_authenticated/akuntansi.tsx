import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/erp/page-header";

export const Route = createFileRoute("/_authenticated/akuntansi")({
  head: () => ({
    meta: [
      { title: "Akuntansi — UMKM ERP" },
      { name: "description", content: "Faktur pelanggan, tagihan vendor, dan pembayaran." },
      { property: "og:title", content: "Akuntansi — UMKM ERP" },
      { property: "og:description", content: "Faktur pelanggan, tagihan vendor, dan pembayaran." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Akuntansi" description="Faktur pelanggan, tagihan vendor, dan pembayaran." />
      <ComingSoon items={["Faktur pelanggan & tagihan vendor", "Status draft → posted → paid"]} />
    </>
  );
}
