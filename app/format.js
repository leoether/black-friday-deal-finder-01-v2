// Small formatting helpers shared by the board views: money, discount
// percentages, check-time labels and HTML escaping. Pure functions only.

export function money(n) {
  return "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2));
}

export function priceLabel(deal) {
  return money(deal.price) + (deal.per || "");
}

export function wasLabel(deal) {
  return money(deal.was) + (deal.per || "");
}

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return deal.was - deal.price;
}

// A single 0 to 100 score a shopper can sort by: mostly the size of the cut,
// lifted for verdicts with strong evidence and held back for padded anchors.
export function dealScore(deal) {
  const pct = discountPct(deal);
  const lift = { "true-low": 14, strong: 8, routine: 0, inflated: -16 }[deal.verdict] ?? 0;
  return Math.max(1, Math.min(100, Math.round(pct * 0.86 + lift)));
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `Checked ${day}, ${time} UTC`;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
