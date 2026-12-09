export type AccountingMove = { move_type: string; state: string; amount_total: number };

export function accountingTotals(moves: readonly AccountingMove[]) {
  let revenue = 0;
  let costs = 0;
  let cashIn = 0;
  let cashOut = 0;
  for (const move of moves) {
    if (move.state !== "posted" && move.state !== "paid") continue;
    const amount = Number(move.amount_total);
    if (move.move_type === "out_invoice") {
      revenue += amount;
      if (move.state === "paid") cashIn += amount;
    } else if (move.move_type === "in_invoice") {
      costs += amount;
      if (move.state === "paid") cashOut += amount;
    }
  }
  return { revenue, costs, profit: revenue - costs, cashIn, cashOut };
}

export function canTransitionMove(from: string, to: string) {
  return (from === "draft" && to === "posted") || (from === "posted" && to === "paid");
}

export const LOW_STOCK_THRESHOLD = 5;
export function isLowStock(qty: number) {
  return Number(qty) <= LOW_STOCK_THRESHOLD;
}
