/** Format angka ke Rupiah tanpa desimal, mis. 1000000 -> "Rp1.000.000". */
export function formatRupiah(value: number | string | null | undefined): string {
  const n = Math.round(Number(value ?? 0));
  const sign = n < 0 ? "-" : "";
  const digits = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp${digits}`;
}
