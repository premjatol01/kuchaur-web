/** ₹1,250 or ₹1,250.50. Paise show only when there are any. */
export function money(value) {
  const n = Math.round((Number(value) || 0) * 100) / 100;
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

/** "10% OFF" or "₹100 OFF" */
export function offerBadge(offer) {
  if (!offer?.benefit) return "";
  return offer.benefit.type === "flat" ? `${money(offer.benefit.value)} OFF` : `${offer.benefit.value || 0}% OFF`;
}
