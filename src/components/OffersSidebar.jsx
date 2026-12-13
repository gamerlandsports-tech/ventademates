import { ShoppingCart, Eye, Tag, Sparkles } from 'lucide-react';
import { formatPrice } from '../utils/format';

export default function OffersSidebar({ products, combos, onViewTarget, onAddToCart, onGoToCombos }) {
  // Ofertas de Mates (con promo o destacados) y Combos disponibles
  const mateOffers = products
    .filter((p) => p.stock > 0 && p.is_active && (p.category_slug === 'mates' || p.promo_price != null))
    .slice(0, 3);

  const comboOffers = combos.filter((c) => c.stock > 0 && c.is_active).slice(0, 3);

  return (
    <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-5 sticky top-24 self-start">
      <div className="rounded-xl bg-[#F2EDE2] border border-[#1E4620]/15 p-4 space-y-4">
        <div className="border-b border-[#1E4620]/10 pb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B5E3C] flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Ofertas Exclusivas
          </span>
          <h3 className="font-serif-display text-2xl font-medium text-[#1E4620] leading-tight">
            Mates y Combos
          </h3>
          <p className="text-xs text-[#424940] mt-0.5">Stock real listo para sumar a tu carrito.</p>
        </div>

        {/* Combos en Oferta */}
        <div className="space-y-3">
          {comboOffers.map((combo) => (
            <div
              key={`side-cmb-${combo.id}`}
              className="rounded-lg bg-[#ECE7DA] border border-[#1E4620]/14 p-3 space-y-2.5 hover:border-[#8B5E3C] transition-colors"
            >
              <div className="relative h-32 rounded-md overflow-hidden bg-[#F3EFE6] border border-[#1E4620]/10">
                <img src={combo.image} alt={combo.name} className="w-full h-full object-cover" />
                {combo.discount_percent > 0 && (
                  <span className="absolute top-2 left-2 bg-[#8B5E3C] text-[#FAF7F0] text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                    <Tag className="w-2.5 h-2.5" /> {combo.discount_percent}% OFF
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-serif-display text-base font-medium text-[#1C1C18] leading-snug">
                  {combo.name}
                </h4>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-base font-bold text-[#1E4620]">{formatPrice(combo.combo_price)}</span>
                  {combo.individual_total > combo.combo_price && (
                    <span className="text-xs text-stone-400 line-through">{formatPrice(combo.individual_total)}</span>
                  )}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => onViewTarget('combo', combo)}
                  className="px-2.5 py-1.5 rounded border border-[#1E4620]/30 text-[11px] font-medium text-[#1E4620] hover:bg-[#1E4620]/5 cursor-pointer flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" /> Ver
                </button>
                <button
                  onClick={() => onAddToCart('combo', combo)}
                  className="flex-1 py-1.5 px-2.5 rounded bg-[#8B5E3C] hover:bg-[#734C2F] text-[#FAF7F0] text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShoppingCart className="w-3 h-3" /> Agregar
                </button>
              </div>
            </div>
          ))}

          {/* Mates en Oferta */}
          {mateOffers.map((p) => (
            <div
              key={`side-prod-${p.id}`}
              className="rounded-lg bg-[#ECE7DA] border border-[#1E4620]/14 p-3 space-y-2.5 hover:border-[#8B5E3C] transition-colors"
            >
              <div className="relative h-32 rounded-md overflow-hidden bg-[#F3EFE6] border border-[#1E4620]/10">
                <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                {p.promo_price != null && (
                  <span className="absolute top-2 left-2 bg-[#8B5E3C] text-[#FAF7F0] text-[10px] font-bold px-2 py-0.5 rounded">
                    OFERTA
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-serif-display text-base font-medium text-[#1C1C18] leading-snug">{p.name}</h4>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-base font-bold text-[#1E4620]">{formatPrice(p.effective_price)}</span>
                  {p.promo_price != null && (
                    <span className="text-xs text-stone-400 line-through">{formatPrice(p.price)}</span>
                  )}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => onViewTarget('product', p)}
                  className="px-2.5 py-1.5 rounded border border-[#1E4620]/30 text-[11px] font-medium text-[#1E4620] hover:bg-[#1E4620]/5 cursor-pointer flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" /> Ver
                </button>
                <button
                  onClick={() => onAddToCart('product', p)}
                  className="flex-1 py-1.5 px-2.5 rounded bg-[#8B5E3C] hover:bg-[#734C2F] text-[#FAF7F0] text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShoppingCart className="w-3 h-3" /> Agregar
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onGoToCombos}
          className="w-full py-2 rounded border border-[#1E4620] text-[#1E4620] hover:bg-[#1E4620]/5 text-xs font-semibold cursor-pointer transition-colors"
        >
          Ver todos los Combos y Ofertas →
        </button>
      </div>
    </aside>
  );
}
