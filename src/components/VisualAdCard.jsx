import { ShoppingCart, Eye, Sparkles } from 'lucide-react';
import { formatPrice, getStockBadge } from '../utils/format';

export default function VisualAdCard({ ad, onViewTarget, onAddToCart, compact = false }) {
  if (!ad || !ad.target || ad.target.stock <= 0) return null;
  const target = ad.target;
  const isCombo = ad.target_type === 'combo';
  const image = isCombo ? target.image : target.images?.[0] || '/images/products/mate-calabaza.svg';
  const price = isCombo ? target.combo_price : target.effective_price;
  const originalPrice = isCombo ? target.individual_total : target.promo_price ? target.price : null;
  const badge = getStockBadge(target.status, target.stock);

  return (
    <div
      className={`group rounded-2xl border border-[#E5DEC9] bg-gradient-to-br from-[#FFFFFF] to-[#F6F1E7] shadow-sm hover:shadow-md transition-all overflow-hidden ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative w-full sm:w-32 h-32 shrink-0 rounded-xl overflow-hidden bg-[#EFE8DA] border border-[#E6DEC8]">
          <img src={image} alt={target.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <span className="absolute top-2 left-2 bg-[#3A5A40]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" /> {ad.badge_text || 'Sugerido'}
          </span>
        </div>

        <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="text-[11px] uppercase tracking-wider text-[#8C5A3C] font-semibold">{ad.title}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${badge.cls}`}>{badge.label}</span>
          </div>
          <h4 className="font-serif-display text-xl font-bold text-[#242B22] leading-tight">{target.name}</h4>
          <p className="text-xs text-[#5E574B] line-clamp-2">{ad.subtitle || target.description}</p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EFE8DA]">
          <div className="text-left sm:text-right">
            {originalPrice && (
              <div className="text-xs text-stone-400 line-through">{formatPrice(originalPrice)}</div>
            )}
            <div className="text-lg font-bold text-[#3A5A40]">{formatPrice(price)}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onViewTarget(ad.target_type, target)}
              className="px-3 py-1.5 rounded-xl border border-[#D4C9B4] text-xs font-medium text-[#3B342B] hover:bg-[#EFE8DA] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5" /> Ver producto
            </button>
            <button
              onClick={() => onAddToCart(ad.target_type, target)}
              className="px-3 py-1.5 rounded-xl bg-[#3A5A40] hover:bg-[#2F4A34] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Agregar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
