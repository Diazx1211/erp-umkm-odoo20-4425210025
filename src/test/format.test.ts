import { describe, expect, it } from "vitest";
import { formatRupiah } from "@/lib/format";

describe("formatRupiah", () => {
  it("memakai titik sebagai pemisah ribuan tanpa spasi", () => {
    expect(formatRupiah(1000000)).toBe("Rp1.000.000");
    expect(formatRupiah(75000)).toBe("Rp75.000");
    expect(formatRupiah(0)).toBe("Rp0");
  });
});
