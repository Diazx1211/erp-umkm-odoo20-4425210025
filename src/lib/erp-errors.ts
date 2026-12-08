/** Pesan ramah dari error database; stok kurang selalu diawali "Stok tidak cukup". */
export function erpErrorMessage(e: unknown, fallback: string): string {
  const msg = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : "";
  if (msg.startsWith("Stok tidak cukup")) return msg;
  return msg && /^(Keranjang|Quotation|Hanya|Sales order|RFQ|Purchase order)/.test(msg) ? msg : fallback;
}
