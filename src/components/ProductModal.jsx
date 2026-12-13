import { useState } from 'react';
import { X, ShoppingCart, Package, CheckCircle2 } from 'lucide-react';
import { formatPrice, getStockBadge } from '../utils/format';

export default function ProductModal({ targetInfo, onClose, onAddToCart }) {
  if (!targetInfo) return null;
  const { type, item } = targetInfo;
  const isCombo = type === 'combo';

  const images = isCombo ? [item.image] : item.images?.length ? item.images : ['/images/products/mate-calabaza.svg'];
  const [activeImg, setActiveImg] = useState(0);
  const [selectedColor, setSelectedColor] = useState(item.colors?.[0] || '');
  const [selectedSize, setSelectedSize] = useState(item.sizes?.[0] || '');

  const badge = getStockBadge(item.status, item.stock);
  const price = isCombo ? item.combo_price : item.effective_price;
  const originalPrice = isCombo
    ? item.individual_total > item.combo_price
      ? item.individual_total
      : null
    : item.promo_price != null && item.promo_price < item.price
    ? item.price
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-[#E6DEC8] my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFE8DA] bg-[#FAF7F2]">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C5A3C]">
            {isCombo ? 'Ficha de Combo Matero' : 'Ficha Individual de Producto'} · SKU {item.sku}
          </span>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#EAE2D3] text-stone-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden bg-[#F3ECE1] border border-[#E6DEC8] h-72">
              <img src={images[activeImg]} alt={item.name} className="w-full h-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((src, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 cursor-pointer ${
                      activeImg === idx ? 'border-[#3A5A40]' : 'border-transparent'
                    }`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {!isCombo && <span className="text-xs font-semibold text-[#8C5A3C]">{item.brand}</span>}
                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>

              <h3 className="font-serif-display text-3xl font-bold text-[#242B22] leading-tight">{item.name}</h3>
              <p className="text-sm text-[#4D463B] leading-relaxed">{item.description}</p>

              {!isCombo && (
                <div className="space-y-2 text-xs text-[#5E574B] pt-1">
                  <div>
                    <strong>Materiales:</strong> {item.materials}
                  </div>

                  {item.colors?.length > 0 && (
                    <div>
                      <strong className="block mb-1">Colores disponibles:</strong>
                      <div className="flex flex-wrap gap-1.5">
                        {item.colors.map((c) => (
                          <button
                            key={c}
                            onClick={() => setSelectedColor(c)}
                            className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                              selectedColor === c
                                ? 'bg-[#3A5A40] text-white border-[#3A5A40]'
                                : 'bg-[#FAF7F2] text-[#3B342B] border-[#DED5C3]'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.sizes?.length > 0 && (
                    <div>
                      <strong className="block mb-1">Tamaños / Modelos:</strong>
                      <div className="flex flex-wrap gap-1.5">
                        {item.sizes.map((s) => (
                          <button
                            key={s}
                            onClick={() => setSelectedSize(s)}
                            className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                              selectedSize === s
                                ? 'bg-[#3A5A40] text-white border-[#3A5A40]'
                                : 'bg-[#FAF7F2] text-[#3B342B] border-[#DED5C3]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isCombo && (
                <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE2D3] p-3.5 space-y-2">
                  <div className="text-xs font-bold uppercase text-[#8C5A3C] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5" /> Productos incluidos en el combo
                  </div>
                  <ul className="space-y-1 text-xs text-[#242B22]">
                    {item.items.map((it) => (
                      <li key={it.id} className="flex justify-between">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#3A5A40]" /> {it.quantity}× {it.name}
                        </span>
                        <span className="text-stone-500">{formatPrice(it.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#EFE8DA] flex items-center justify-between gap-4">
              <div>
                {originalPrice && (
                  <div className="text-xs text-stone-400 line-through">{formatPrice(originalPrice)}</div>
                )}
                <div className="text-2xl font-bold text-[#3A5A40]">{formatPrice(price)}</div>
              </div>

              <button
                disabled={item.stock <= 0}
                onClick={() => {
                  onAddToCart(type, item, { color: selectedColor, size: selectedSize });
                  onClose();
                }}
                className="px-6 py-3 rounded-xl bg-[#3A5A40] hover:bg-[#2F4A34] disabled:bg-stone-300 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <ShoppingCart className="w-4 h-4" />
                {item.stock > 0 ? 'Agregar al carrito' : 'Agotado'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
