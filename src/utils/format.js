export function formatPrice(amount) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function getStockBadge(status, stock) {
  if (status === 'agotado' || stock <= 0) {
    return { label: 'Agotado', cls: 'bg-stone-200 text-stone-600 border-stone-300' };
  }
  if (status === 'ultimas_unidades') {
    return { label: `Últimas ${stock} u.`, cls: 'bg-amber-50 text-amber-800 border-amber-200' };
  }
  return { label: `Disponible (${stock} u.)`, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
}
