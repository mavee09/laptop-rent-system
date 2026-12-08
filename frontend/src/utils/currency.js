const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 2,
});

export function formatPHP(amount) {
  return pesoFormatter.format(Number(amount) || 0);
}
