import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ERP BAKTI JAYA" },
      { name: "description", content: "ERP terintegrasi untuk UMKM." },
      { property: "og:title", content: "ERP BAKTI JAYA" },
      { property: "og:description", content: "ERP terintegrasi untuk UMKM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
