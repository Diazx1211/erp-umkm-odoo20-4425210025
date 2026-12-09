import { describe, expect, it } from "vitest";
import { accountingTotals, canTransitionMove, isLowStock } from "@/lib/accounting";

const moves = [
  { move_type: "out_invoice", state: "draft", amount_total: 900000 },
  { move_type: "out_invoice", state: "posted", amount_total: 150000 },
  { move_type: "out_invoice", state: "paid", amount_total: 75000 },
  { move_type: "in_invoice", state: "draft", amount_total: 800000 },
  { move_type: "in_invoice", state: "posted", amount_total: 50000 },
  { move_type: "in_invoice", state: "paid", amount_total: 25000 },
];

describe("Laporan akuntansi", () => {
  it("pendapatan hanya dari customer invoice posted/paid", () => {
    expect(accountingTotals(moves).revenue).toBe(225000);
  });
  it("biaya pembelian hanya dari vendor bill posted/paid", () => {
    expect(accountingTotals(moves).costs).toBe(75000);
  });
  it("laba bersih adalah pendapatan dikurangi biaya", () => {
    expect(accountingTotals(moves).profit).toBe(150000);
    expect(accountingTotals([{ move_type: "in_invoice", state: "posted", amount_total: 50000 }]).profit).toBe(-50000);
  });
  it("kas masuk hanya dari customer invoice paid", () => {
    expect(accountingTotals(moves).cashIn).toBe(75000);
  });
  it("kas keluar hanya dari vendor bill paid", () => {
    expect(accountingTotals(moves).cashOut).toBe(25000);
  });
  it("Post hanya mengubah draft menjadi posted", () => {
    expect(canTransitionMove("draft", "posted")).toBe(true);
    expect(canTransitionMove("paid", "posted")).toBe(false);
  });
  it("Bayar hanya mengubah posted menjadi paid", () => {
    expect(canTransitionMove("posted", "paid")).toBe(true);
    expect(canTransitionMove("draft", "paid")).toBe(false);
    expect(canTransitionMove("paid", "paid")).toBe(false);
  });
  it("stok menipis mencakup stok kosong sampai 5 unit", () => {
    expect(isLowStock(0)).toBe(true);
    expect(isLowStock(5)).toBe(true);
    expect(isLowStock(6)).toBe(false);
  });
});