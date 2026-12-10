# Nusantara Usaha Pintar

Buatkan aplikasi web ERP UMKM terintegrasi yang mengikuti struktur modul Odoo 20 Enterprise Edition.

Gunakan tampilan modern, rapi, responsif, dengan sidebar kiri berisi 6 menu:

1) Dashboard, 2) Website Toko, 3) Sales, 4) Purchase, 5) Inventory, 6) Akuntansi.

Bahasa antarmuka: Bahasa Indonesia. Mata uang: Rupiah (format Rp1.000.000).

Model data (tabel relasional dengan Primary Key "id" dan Foreign Key):

- res_partner: id, name, email, customer_rank, supplier_rank

- product_product: id, name, list_price (harga jual), standard_price (harga beli), qty_available (stok), website_published (boolean)

- sale_order: id, name, partner_id (FK res_partner), origin (Website/Manual), state (draft/sale), date_order

- sale_order_line: id, order_id (FK sale_order), product_id (FK product_product), product_uom_qty, price_unit

- purchase_order: id, name, partner_id (FK res_partner, Vendor), state (draft/purchase), date_order

- purchase_order_line: id, order_id (FK purchase_order), product_id (FK product_product), product_qty, price_unit

- stock_picking: id, name, picking_type (incoming/outgoing), partner_id (FK), origin, state (draft/done)

- stock_move: id, picking_id (FK stock_picking), product_id (FK product_product), product_uom_qty, state

- account_move: id, name, move_type (out_invoice/in_invoice), partner_id (FK), sale_order_id (FK), purchase_order_id (FK), amount_total, state (draft/posted/paid)

Isi data awal (seed): 1 vendor "PT Sumber Makmur", 2 customer "Budi Santoso" dan "Sari Dewi",

3 produk: Kopi Arabika 250g (jual 75000, beli 50000, stok 0, published), Teh Hijau 100g (jual 40000, beli 25000, stok 0, published),

Gula Aren 500g (jual 30000, beli 18000, stok 0, tidak published).

Simpan data dengan database bawaan Lovable (Supabase) bila tersedia. Untuk sekarang cukup buat layout, navigasi, dan halaman master data produk & partner (tambah/ubah/hapus).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://nusantara-usaha-pintar.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/adbc2b1f-6018-4206-b08b-c9b83a1f56e4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
