import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Database, GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/erp/page-header";
import { Brand } from "@/components/erp/brand";
export const Route = createFileRoute("/_authenticated/tentang")({
 head: () => ({ meta: [{ title: "Tentang — ERP BAKTI JAYA" }, { name: "description", content: "Identitas pengembang dan relasi data ERP BAKTI JAYA." }, { property: "og:title", content: "Tentang — ERP BAKTI JAYA" }, { property: "og:description", content: "Identitas pengembang dan relasi data ERP BAKTI JAYA." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: AboutPage,
});
function AboutPage() {
 const relations = [
 ["Website Toko", "product_product.id → sale_order_line.product_id. Checkout membuat sale_order dengan origin Website; res_partner.id → sale_order.partner_id."],
 ["Sales", "sale_order.id → sale_order_line.order_id. product_product.id → sale_order_line.product_id. Satu pesanan memiliki banyak baris produk."],
 ["Purchase", "res_partner.id → purchase_order.partner_id. purchase_order.id → purchase_order_line.order_id; product_product.id → purchase_order_line.product_id."],
 ["Inventory", "stock_picking.id → stock_move.picking_id; product_product.id → stock_move.product_id; res_partner.id → stock_picking.partner_id. Kolom origin mencatat nomor SO/PO, bukan FK."],
 ["Akuntansi", "sale_order.id → account_move.sale_order_id; purchase_order.id → account_move.purchase_order_id; res_partner.id → account_move.partner_id."],
 ];
 return <><PageHeader title="Tentang" description="Lima modul, satu sistem bisnis yang terintegrasi." /><section className="border-b pb-8"><Brand /><h2 className="mt-5 text-3xl font-bold">ERP BAKTI JAYA</h2><p className="mt-2 text-muted-foreground">Sistem ERP Terpadu untuk UMKM</p><div className="mt-6 flex items-center gap-3"><GraduationCap className="size-6 text-primary" /><dl className="grid gap-2 text-sm"><div><dt className="inline text-muted-foreground">Nama: </dt><dd className="inline font-semibold">Ludy Shen</dd></div><div><dt className="inline text-muted-foreground">NIM: </dt><dd className="inline">Menunggu informasi</dd></div></dl></div></section><section className="pt-8"><h2 className="flex items-center gap-2 text-lg font-semibold"><Database className="size-5 text-primary" />Relasi Tabel PK–FK</h2><p className="mt-2 text-sm text-muted-foreground">Primary Key (PK) id adalah identitas unik setiap baris. Foreign Key (FK) menghubungkan dokumen dengan partner, produk, dan rincian transaksi.</p><div className="mt-6 divide-y">{relations.map(([name, text]) => <div key={name} className="grid gap-3 py-5 sm:grid-cols-[160px_1fr]"><h3 className="flex items-center gap-2 font-semibold"><ArrowRight className="size-4 text-primary" />{name}</h3><p className="break-words text-sm leading-7 text-muted-foreground">{text}</p></div>)}</div></section></>;
}
