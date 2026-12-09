<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## ERP app rules
- Data tables mirror Odoo names with bigint identity `id`; read via queryOptions in src/lib/erp-queries.ts. Why: one source of query keys for invalidation.
- Format money only with formatRupiah (src/lib/format.ts). Why: consistent Rp1.000.000 format.
- ERP tables: only signed-in users (any account) can read/write; pages live under src/routes/_authenticated/. Why: security fix; add roles if staff access must differ.
- Document numbering (P/WH/IN/WH/OUT/BILL) and PO confirmation live in Postgres (sequences, trigger, confirm_purchase_order RPC). Why: confirm must update PO, stock and bill atomically.
- Accounting totals and stock classification are shared pure functions in src/lib/accounting.ts. Why: accounting and dashboard must report identical totals and remain testable.
- Account move status transitions are guarded by a Postgres trigger and conditional client updates. Why: payment cannot skip posting or overwrite concurrent state changes.
