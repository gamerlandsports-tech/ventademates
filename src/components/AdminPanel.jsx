import { useEffect, useState } from 'react';
import {
  Plus,
  Package,
  ShoppingBag,
  Megaphone,
  BarChart3,
  Upload,
  Check,
  Trash2,
  Star,
  AlertTriangle,
} from 'lucide-react';
import { formatPrice } from '../utils/format';

export default function AdminPanel({
  categories,
  products,
  combos,
  ads,
  onRefreshAll,
}) {
  const [tab, setTab] = useState('productos');
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [feedback, setFeedback] = useState('');

  // Product form state
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodForm, setProdForm] = useState({
    sku: '',
    name: '',
    category_slug: categories[0]?.slug || 'mates',
    brand: '',
    description: '',
    materials: '',
    colors: 'Negro, Suela',
    sizes: 'Único',
    images: ['/images/products/mate-calabaza.svg'],
    price: '',
    promo_price: '',
    stock: '10',
    is_featured: false,
  });

  // New Category
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Combo form
  const [comboForm, setComboForm] = useState({
    sku: '',
    name: '',
    description: '',
    image: '/images/products/combo-equipo.svg',
    combo_price: '',
    is_featured: true,
    items: [],
  });

  // Ad form
  const [adForm, setAdForm] = useState({
    title: '',
    subtitle: '',
    placement: 'encyclopedia_banner',
    target_type: 'product',
    target_id: products[0]?.id || '',
    badge_text: 'Destacado',
  });

  const loadAdminData = async () => {
    const [ordRes, anaRes] = await Promise.all([fetch('/api/orders'), fetch('/api/admin/analytics')]);
    if (ordRes.ok) setOrders(await ordRes.json());
    if (anaRes.ok) setAnalytics(await anaRes.json());
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    for (const f of files) fd.append('images', f);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (res.ok) {
      const { urls } = await res.json();
      setProdForm((prev) => ({
        ...prev,
        images: [...prev.images.filter((u) => !u.startsWith('/images/products/mate-calabaza')), ...urls],
      }));
      notify(`${urls.length} imagen(es) subida(s).`);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...prodForm,
      colors: prodForm.colors.split(',').map((s) => s.trim()).filter(Boolean),
      sizes: prodForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      price: Number(prodForm.price),
      promo_price: prodForm.promo_price ? Number(prodForm.promo_price) : null,
      stock: Number(prodForm.stock),
    };
    const url = editingProdId ? `/api/products/${editingProdId}` : '/api/products';
    const method = editingProdId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Error al guardar producto');
      return;
    }
    notify(editingProdId ? 'Producto actualizado.' : 'Producto creado.');
    setEditingProdId(null);
    setProdForm({
      sku: '',
      name: '',
      category_slug: categories[0]?.slug || 'mates',
      brand: '',
      description: '',
      materials: '',
      colors: 'Negro, Suela',
      sizes: 'Único',
      images: ['/images/products/mate-calabaza.svg'],
      price: '',
      promo_price: '',
      stock: '10',
      is_featured: false,
    });
    onRefreshAll();
    loadAdminData();
  };

  const startEditProduct = (p) => {
    setEditingProdId(p.id);
    setProdForm({
      sku: p.sku,
      name: p.name,
      category_slug: p.category_slug,
      brand: p.brand,
      description: p.description,
      materials: p.materials,
      colors: (p.colors || []).join(', '),
      sizes: (p.sizes || []).join(', '),
      images: p.images || [],
      price: String(p.price),
      promo_price: p.promo_price != null ? String(p.promo_price) : '',
      stock: String(p.stock),
      is_featured: p.is_featured,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickUpdateStock = async (id, stock) => {
    await fetch(`/api/products/${id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: Math.max(0, Number(stock)) }),
    });
    onRefreshAll();
    loadAdminData();
    notify('Stock actualizado.');
  };

  const toggleFeatured = async (p) => {
    await fetch(`/api/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_featured: !p.is_featured }),
    });
    onRefreshAll();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName, description: newCatDesc }),
    });
    if (res.ok) {
      setNewCatName('');
      setNewCatDesc('');
      onRefreshAll();
      notify('Categoría creada.');
    }
  };

  const handleCreateCombo = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/combos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...comboForm,
        combo_price: Number(comboForm.combo_price),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Error al crear combo');
      return;
    }
    notify('Combo creado con control automático de stock.');
    setComboForm({
      sku: '',
      name: '',
      description: '',
      image: '/images/products/combo-equipo.svg',
      combo_price: '',
      is_featured: true,
      items: [],
    });
    onRefreshAll();
  };

  const handleCreateAd = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/ads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adForm),
    });
    if (res.ok) {
      notify('Publicidad creada.');
      setAdForm({ ...adForm, title: '', subtitle: '' });
      onRefreshAll();
    }
  };

  const toggleAd = async (ad) => {
    await fetch(`/api/ads/${ad.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !ad.is_active }),
    });
    onRefreshAll();
  };

  const deleteAd = async (id) => {
    await fetch(`/api/ads/${id}`, { method: 'DELETE' });
    onRefreshAll();
  };

  const updateOrderStatus = async (orderId, status) => {
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    loadAdminData();
    notify(`Pedido marcado como ${status}.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C5A3C]">
            Panel Administrativo
          </span>
          <h2 className="font-serif-display text-3xl font-bold text-[#242B22]">Gestión de Tienda e Inventario</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'productos', label: 'Productos y Stock', icon: Package },
            { id: 'combos', label: 'Combos', icon: Plus },
            { id: 'publicidades', label: 'Publicidades', icon: Megaphone },
            { id: 'pedidos', label: 'Pedidos', icon: ShoppingBag },
            { id: 'ventas', label: 'Ventas', icon: BarChart3 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                  tab === t.id
                    ? 'bg-[#3A5A40] text-white shadow-sm'
                    : 'bg-[#ECE7DA] text-[#3B342B] border border-[#DED5C3] hover:bg-[#EFE8DA]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4" /> {feedback}
        </div>
      )}

      {/* TAB: PRODUCTOS Y STOCK */}
      {tab === 'productos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <form onSubmit={handleSaveProduct} className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 space-y-3 shadow-sm">
              <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">
                {editingProdId ? 'Editar Producto' : 'Cargar Nuevo Producto'}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="SKU (ej. MAT-02)"
                  value={prodForm.sku}
                  onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
                <input
                  required
                  placeholder="Marca"
                  value={prodForm.brand}
                  onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
              </div>
              <input
                required
                placeholder="Nombre del producto"
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
              <select
                value={prodForm.category_slug}
                onChange={(e) => setProdForm({ ...prodForm, category_slug: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <textarea
                rows="2"
                placeholder="Descripción"
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
              <input
                placeholder="Materiales"
                value={prodForm.materials}
                onChange={(e) => setProdForm({ ...prodForm, materials: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Colores (coma)"
                  value={prodForm.colors}
                  onChange={(e) => setProdForm({ ...prodForm, colors: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
                <input
                  placeholder="Tamaños (coma)"
                  value={prodForm.sizes}
                  onChange={(e) => setProdForm({ ...prodForm, sizes: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Precio $"
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
                <input
                  type="number"
                  placeholder="Promo $"
                  value={prodForm.promo_price}
                  onChange={(e) => setProdForm({ ...prodForm, promo_price: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
                <input
                  required
                  type="number"
                  placeholder="Stock"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#3B342B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.is_featured}
                  onChange={(e) => setProdForm({ ...prodForm, is_featured: e.target.checked })}
                  className="accent-[#3A5A40]"
                />
                Producto Destacado
              </label>

              <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#B8AD9B] text-xs text-[#5E574B] hover:bg-[#ECE7DA] cursor-pointer">
                <Upload className="w-4 h-4" /> Subir múltiples fotografías
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#3A5A40] text-white text-xs font-semibold cursor-pointer">
                  {editingProdId ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
                {editingProdId && (
                  <button
                    type="button"
                    onClick={() => setEditingProdId(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#DED5C3] text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            {/* Nueva Categoría */}
            <form onSubmit={handleCreateCategory} className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 space-y-3 shadow-sm">
              <h3 className="font-serif-display text-xl font-bold text-[#242B22]">Nueva Categoría</h3>
              <input
                required
                placeholder="Nombre de categoría"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
              <input
                placeholder="Descripción breve"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
              <button type="submit" className="w-full py-2 rounded-xl bg-[#8C5A3C] text-white text-xs font-semibold cursor-pointer">
                Crear Categoría
              </button>
            </form>
          </div>

          {/* Inventory Table */}
          <div className="lg:col-span-2 bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 shadow-sm space-y-4">
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">
              Inventario Real ({products.length} productos)
            </h3>
            <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-[#EAE2D3] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#ECE7DA]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.images?.[0] || '/images/products/mate-calabaza.svg'}
                      alt={p.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#F3EFE6] border border-[#E6DEC8] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#8C5A3C] font-semibold">
                        {p.sku} · {p.category_slug}
                      </div>
                      <div className="text-sm font-bold text-[#242B22] truncate">{p.name}</div>
                      <div className="text-xs text-[#3A5A40] font-semibold">
                        {formatPrice(p.effective_price)}
                        {p.promo_price != null && (
                          <span className="ml-2 text-stone-400 line-through font-normal">{formatPrice(p.price)}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="text-[11px] text-stone-600 flex items-center gap-1">
                      Stock:
                      <input
                        type="number"
                        min="0"
                        defaultValue={p.stock}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== p.stock) quickUpdateStock(p.id, e.target.value);
                        }}
                        className="w-16 px-2 py-1 rounded-lg border border-[#D8CEBE] bg-[#F3EFE6] text-xs font-bold text-center"
                      />
                    </label>
                    <button
                      onClick={() => toggleFeatured(p)}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        p.is_featured ? 'bg-amber-50 border-amber-300 text-amber-600' : 'bg-[#F3EFE6] border-[#DED5C3] text-stone-400'
                      }`}
                      title="Destacado"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                    <button
                      onClick={() => startEditProduct(p)}
                      className="px-3 py-1.5 rounded-lg bg-[#F3EFE6] border border-[#D4C9B4] text-xs font-semibold hover:bg-[#EFE8DA] cursor-pointer"
                    >
                      Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: COMBOS */}
      {tab === 'combos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreateCombo} className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 space-y-3 shadow-sm">
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">Crear Combo / Equipo Matero</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="SKU (ej. CMB-NEW-01)"
                value={comboForm.sku}
                onChange={(e) => setComboForm({ ...comboForm, sku: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
              <input
                required
                type="number"
                placeholder="Precio Combo $"
                value={comboForm.combo_price}
                onChange={(e) => setComboForm({ ...comboForm, combo_price: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
            </div>
            <input
              required
              placeholder="Nombre del combo"
              value={comboForm.name}
              onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
            />
            <textarea
              rows="2"
              placeholder="Descripción"
              value={comboForm.description}
              onChange={(e) => setComboForm({ ...comboForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
            />
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#5E574B]">Seleccionar productos incluidos:</div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 border border-[#EAE2D3] rounded-xl p-2 bg-[#ECE7DA]">
                {products.map((p) => {
                  const chosen = comboForm.items.find((i) => i.product_id === p.id);
                  return (
                    <label key={p.id} className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-[#F3EFE6] cursor-pointer">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(chosen)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setComboForm({ ...comboForm, items: [...comboForm.items, { product_id: p.id, quantity: 1 }] });
                            } else {
                              setComboForm({ ...comboForm, items: comboForm.items.filter((i) => i.product_id !== p.id) });
                            }
                          }}
                          className="accent-[#3A5A40]"
                        />
                        {p.name}
                      </span>
                      <span className="text-stone-400">Stock: {p.stock}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#3A5A40] text-white text-xs font-semibold cursor-pointer">
              Guardar Combo
            </button>
          </form>

          <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 space-y-3 shadow-sm">
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">Combos Activos ({combos.length})</h3>
            <div className="space-y-3 max-h-[540px] overflow-y-auto">
              {combos.map((c) => (
                <div key={c.id} className="rounded-2xl border border-[#EAE2D3] p-3.5 bg-[#ECE7DA] space-y-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[11px] font-semibold text-[#8C5A3C]">{c.sku}</span>
                      <h4 className="font-bold text-sm text-[#242B22]">{c.name}</h4>
                    </div>
                    <span className="text-sm font-bold text-[#3A5A40]">{formatPrice(c.combo_price)}</span>
                  </div>
                  <p className="text-xs text-stone-500">
                    Stock calculado según componentes: <strong>{c.stock} combos</strong> · Ahorro {c.discount_percent}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PUBLICIDADES */}
      {tab === 'publicidades' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreateAd} className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 space-y-3 shadow-sm">
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">Crear Publicidad Visual</h3>
            <input
              required
              placeholder="Título de la publicidad"
              value={adForm.title}
              onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
            />
            <input
              placeholder="Subtítulo breve"
              value={adForm.subtitle}
              onChange={(e) => setAdForm({ ...adForm, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={adForm.placement}
                onChange={(e) => setAdForm({ ...adForm, placement: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              >
                <option value="encyclopedia_banner">Banner Enciclopedia</option>
                <option value="yuyo_inline">Tarjeta en Yuyos</option>
                <option value="yerba_inline">Tarjeta en Yerbas</option>
                <option value="home_promo">Promo Principal</option>
              </select>
              <input
                placeholder="Etiqueta (ej. Oferta)"
                value={adForm.badge_text}
                onChange={(e) => setAdForm({ ...adForm, badge_text: e.target.value })}
                className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={adForm.target_type}
                onChange={(e) =>
                  setAdForm({
                    ...adForm,
                    target_type: e.target.value,
                    target_id: e.target.value === 'product' ? products[0]?.id || '' : combos[0]?.id || '',
                  })
                }
                className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              >
                <option value="product">Producto</option>
                <option value="combo">Combo</option>
              </select>
              <select
                value={adForm.target_id}
                onChange={(e) => setAdForm({ ...adForm, target_id: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#ECE7DA]"
              >
                {(adForm.target_type === 'product' ? products : combos).map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#3A5A40] text-white text-xs font-semibold cursor-pointer">
              Publicar Banner
            </button>
          </form>

          <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 space-y-3 shadow-sm">
            <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">Publicidades ({ads.length})</h3>
            <div className="space-y-2.5">
              {ads.map((ad) => (
                <div key={ad.id} className="rounded-2xl border border-[#EAE2D3] p-3.5 bg-[#ECE7DA] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#8C5A3C]">{ad.placement}</div>
                    <div className="text-sm font-bold text-[#242B22]">{ad.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleAd(ad)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        ad.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {ad.is_active ? 'Activa' : 'Pausada'}
                    </button>
                    <button onClick={() => deleteAd(ad.id)} className="text-stone-400 hover:text-rose-600 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PEDIDOS */}
      {tab === 'pedidos' && (
        <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 shadow-sm space-y-4">
          <h3 className="font-serif-display text-2xl font-bold text-[#242B22]">Administración de Pedidos ({orders.length})</h3>
          {orders.length === 0 ? (
            <p className="text-sm text-stone-500">Todavía no hay pedidos registrados.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="rounded-2xl border border-[#EAE2D3] p-4 bg-[#ECE7DA] space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#3A5A40]">{o.order_code}</span> ·{' '}
                      <span className="text-sm font-bold text-[#242B22]">{o.customer_name}</span>
                      <div className="text-xs text-stone-500">
                        {o.customer_phone} · {o.shipping_address}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-[#3A5A40]">{formatPrice(o.total)}</span>
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-[#D4C9B4] bg-[#F3EFE6] text-xs font-semibold"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="preparado">Preparado</option>
                        <option value="enviado">Enviado</option>
                        <option value="entregado">Entregado</option>
                      </select>
                    </div>
                  </div>
                  <div className="text-xs text-[#4D463B] flex flex-wrap gap-2">
                    {o.items?.map((it) => (
                      <span key={it.id} className="bg-[#F3EFE6] px-2.5 py-1 rounded-lg border border-[#E6DEC8]">
                        {it.quantity}× {it.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: VENTAS */}
      {tab === 'ventas' && analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 shadow-sm">
            <div className="text-xs font-semibold uppercase text-[#8C5A3C]">Facturación Total</div>
            <div className="font-serif-display text-4xl font-bold text-[#3A5A40] mt-2">
              {formatPrice(analytics.revenue)}
            </div>
            <div className="text-xs text-stone-500 mt-1">{analytics.orderCount} pedidos confirmados</div>
          </div>

          <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 shadow-sm space-y-2">
            <div className="text-xs font-semibold uppercase text-[#8C5A3C]">Más Vendidos</div>
            {analytics.topProducts.length === 0 ? (
              <p className="text-xs text-stone-500">Sin ventas aún.</p>
            ) : (
              analytics.topProducts.map((tp) => (
                <div key={tp.sku} className="flex justify-between text-xs">
                  <span className="truncate font-medium">{tp.name}</span>
                  <span className="font-bold text-[#3A5A40]">{tp.units_sold} u.</span>
                </div>
              ))
            )}
          </div>

          <div className="bg-[#F3EFE6] rounded-3xl border border-[#E6DEC8] p-5 shadow-sm space-y-2">
            <div className="text-xs font-semibold uppercase text-amber-700 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Alertas de Stock Bajo
            </div>
            {analytics.lowStock.length === 0 ? (
              <p className="text-xs text-stone-500">Todo el inventario con buen stock.</p>
            ) : (
              analytics.lowStock.map((ls) => (
                <div key={ls.id} className="flex justify-between text-xs">
                  <span className="truncate">{ls.name}</span>
                  <span className="font-bold text-rose-700">{ls.stock} u.</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
