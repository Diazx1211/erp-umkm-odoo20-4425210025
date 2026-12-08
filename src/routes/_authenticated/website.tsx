import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/erp/page-header";

export const Route = createFileRoute("/_authenticated/website")({
  head: () => ({
    meta: [
      { title: "Website Toko — UMKM ERP" },
      { name: "description", content: "Etalase online untuk produk yang dipublikasikan." },
      { property: "og:title", content: "Website Toko — UMKM ERP" },
      { property: "og:description", content: "Etalase online untuk produk yang dipublikasikan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Website Toko" description="Etalase online untuk produk yang dipublikasikan." />
      <ComingSoon items={["Katalog produk dengan status published", "Keranjang & checkout menjadi Sales Order (origin: Website)"]} />
    </>
  );
}
