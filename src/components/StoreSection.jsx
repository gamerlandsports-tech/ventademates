import { useMemo, useState } from 'react';
import { ShoppingCart, Eye, Search, Tag, PackageCheck, Sparkles } from 'lucide-react';
import { formatPrice, getStockBadge } from '../utils/format';

export default function StoreSection({
  categories,
  products,
  combos,
  activeCategory,
  onSelectCategory,
  onViewTarget,
  onAddToCart,
}) {
  const [search, setSearch] = useState('');

  const availableProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.stock <= 0 || !p.is_active) return false;
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (activeCategory === 'all') return true;
      if (activeCategory === 'productos-destacados') return p.is_featured;
      return p.category_slug === activeCategory;
    });
  }, [products, activeCategory, search]);

  const availableCombos = useMemo(() => {
    const showCombos =
      activeCategory === 'all' ||
      activeCategory === 'combos-y-ofertas' ||
      activeCategory === 'equipos-materos-completos' ||
      activeCategory === 'productos-destacados';
    if (!showCombos) return [];

    return combos.filter((c) => {
      if (c.stock <= 0 || !c.is_active) return false;
      if (activeCategory === 'productos-destacados' && !c.is_featured) return false;
      if (activeCategory === 'equipos-materos-completos') {
        // Show combos that include at least 2 items or full kits
        if (c.items.length < 2) return false;
      }
      if (!search) return true;
      return (
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase()) ||
        c.sku.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [combos, activeCategory, search]);

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="space-y-6">
      {/* Store Category Navigation Menu */}
      <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C5A3C]">
              Tienda Online Universo del Mate
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#242B22]">
              {activeCategory === 'all' ? 'Catálogo Completo' : activeCategoryObj?.name || 'Productos'}
            </h2>
            {activeCategoryObj?.description && (
              <p className="text-xs sm:text-sm text-[#5E574B]">{activeCategoryObj.description}</p>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto, SKU o marca..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#ECE7DA] border border-[#DED5C3] text-sm focus:outline-none focus:ring-2 focus:ring-[#3A5A40]"
            />
          </div>
        </div>

        <nav className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
              activeCategory === 'all'
                ? 'bg-[#3A5A40] text-white border-[#3A5A40] shadow-sm'
                : 'bg-[#ECE7DA] text-[#3B342B] border-[#DED5C3] hover:bg-[#EFE8DA]'
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => onSelectCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
                activeCategory === cat.slug
                  ? 'bg-[#3A5A40] text-white border-[#3A5A40] shadow-sm'
                  : 'bg-[#ECE7DA] text-[#3B342B] border-[#DED5C3] hover:bg-[#EFE8DA]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Combos & Equipos Materos Completos */}
      {availableCombos.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#8C5A3C]" />
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">
              Equipos Materos Completos y Combos
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableCombos.map((combo) => {
              const badge = getStockBadge(combo.status, combo.stock);
              return (
                <article
                  key={`combo-${combo.id}`}
                  className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-56 bg-[#F3ECE1] overflow-hidden">
                      <img src={combo.image} alt={combo.name} className="w-full h-full object-cover" />
                      {combo.discount_percent > 0 && (
                        <span className="absolute top-3 left-3 bg-[#8C5A3C] text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                          <Tag className="w-3 h-3" /> {combo.discount_percent}% OFF
                        </span>
                      )}
                      <span className={`absolute top-3 right-3 text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="text-[11px] uppercase tracking-wider text-[#8C5A3C] font-semibold">
                        SKU {combo.sku} · Combo Armado
                      </div>
                      <h4 className="font-serif-display text-2xl font-bold text-[#242B22] leading-tight">
                        {combo.name}
                      </h4>
                      <p className="text-xs text-[#5E574B] line-clamp-2">{combo.description}</p>

                      <div className="rounded-xl bg-[#ECE7DA] border border-[#EAE2D3] p-3 space-y-1">
                        <div className="text-[11px] font-bold uppercase text-[#5E574B]">Incluye:</div>
                        {combo.items.map((it) => (
                          <div key={it.id} className="text-xs text-[#242B22] flex justify-between">
                            <span>
                              {it.quantity}× {it.name}
                            </span>
                            <span className="text-stone-400">{formatPrice(it.price)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-[#F0EAE0]">
                    <div>
                      {combo.individual_total > combo.combo_price && (
                        <div className="text-xs text-stone-400 line-through">{formatPrice(combo.individual_total)}</div>
                      )}
                      <div className="text-xl font-bold text-[#3A5A40]">{formatPrice(combo.combo_price)}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onViewTarget('combo', combo)}
                        className="p-2.5 rounded-xl border border-[#D4C9B4] text-[#3B342B] hover:bg-[#F2ECE1] cursor-pointer"
                        title="Ver detalle del combo"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onAddToCart('combo', combo)}
                        className="px-4 py-2.5 rounded-xl bg-[#3A5A40] hover:bg-[#2F4A34] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <ShoppingCart className="w-4 h-4" /> Agregar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Individual Products Grid */}
      {availableProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">
              Productos Disponibles ({availableProducts.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableProducts.map((product) => {
              const badge = getStockBadge(product.status, product.stock);
              const img = product.images?.[0] || '/images/products/mate-calabaza.svg';
              const hasPromo = product.promo_price != null && product.promo_price < product.price;
              const discountPct = hasPromo
                ? Math.round((1 - product.promo_price / product.price) * 100)
                : 0;

              return (
                <article
                  key={product.id}
                  className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      onClick={() => onViewTarget('product', product)}
                      className="relative h-56 bg-[#F3ECE1] overflow-hidden cursor-pointer"
                    >
                      <img
                        src={img}
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                      {hasPromo && (
                        <span className="absolute top-3 left-3 bg-[#8C5A3C] text-white text-xs font-bold px-2.5 py-1 rounded-full">
                          -{discountPct}% OFERTA
                        </span>
                      )}
                      {product.is_featured && !hasPromo && (
                        <span className="absolute top-3 left-3 bg-[#3A5A40] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Destacado
                        </span>
                      )}
                      <span className={`absolute top-3 right-3 text-[11px] px-2.5 py-0.5 rounded-full border font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[#8C5A3C] font-semibold uppercase tracking-wider">
                        <span>{product.brand}</span>
                        <span>SKU {product.sku}</span>
                      </div>
                      <h4
                        onClick={() => onViewTarget('product', product)}
                        className="font-serif-display text-2xl font-bold text-[#242B22] leading-tight cursor-pointer hover:text-[#3A5A40]"
                      >
                        {product.name}
                      </h4>
                      <p className="text-xs text-[#5E574B] line-clamp-2">{product.description}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-[#F0EAE0]">
                    <div>
                      {hasPromo && <div className="text-xs text-stone-400 line-through">{formatPrice(product.price)}</div>}
                      <div className="text-xl font-bold text-[#3A5A40]">{formatPrice(product.effective_price)}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onViewTarget('product', product)}
                        className="px-3 py-2 rounded-xl border border-[#D4C9B4] text-xs font-medium text-[#3B342B] hover:bg-[#F2ECE1] cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Ver
                      </button>
                      <button
                        onClick={() => onAddToCart('product', product)}
                        className="px-4 py-2 rounded-xl bg-[#3A5A40] hover:bg-[#2F4A34] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> Agregar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {availableProducts.length === 0 && availableCombos.length === 0 && (
        <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-12 text-center space-y-2">
          <p className="font-serif-display text-2xl font-bold text-[#242B22]">
            No encontramos productos disponibles en esta selección
          </p>
          <p className="text-sm text-[#5E574B]">
            Probá con otra categoría o limpiá el filtro de búsqueda.
          </p>
        </div>
      )}
    </div>
  );
}
