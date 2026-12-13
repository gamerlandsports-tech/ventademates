import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import { YUYOS, YERBAS, BLENDS, PATHOLOGIES } from '../server/data/encyclopedia.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Estado en memoria para entorno serverless Vercel
const store = {
  users: [],
  orders: [],
  categories: [
    { id: 1, slug: 'mates', name: 'Mates', description: 'Calabaza seleccionada, acero inoxidable térmico y madera curada.', display_order: 1 },
    { id: 2, slug: 'termos', name: 'Termos', description: 'Termos de acero inoxidable doble capa y pico cebador de precisión.', display_order: 2 },
    { id: 3, slug: 'bombillas', name: 'Bombillas', description: 'Bombillas de alpaca cincelada y acero inoxidable con filtro anti-tapado.', display_order: 3 },
    { id: 4, slug: 'porta-termos', name: 'Porta termos', description: 'Materas y porta termos en cuero vacuno y lona reforzada.', display_order: 4 },
    { id: 5, slug: 'equipos-materos-completos', name: 'Equipos materos completos', description: 'Sets completos listos para salir a matear.', display_order: 5 },
    { id: 6, slug: 'accesorios-materos', name: 'Accesorios materos', description: 'Yerberos, azucareros, limpiabombillas y termómetros.', display_order: 6 },
    { id: 7, slug: 'combos-y-ofertas', name: 'Combos y ofertas', description: 'Combinaciones armadas con descuento especial.', display_order: 7 },
    { id: 8, slug: 'productos-destacados', name: 'Productos destacados', description: 'Nuestra selección curada de favoritos materos.', display_order: 8 },
  ],
  products: [
    { id: 1, sku: 'MAT-CAL-01', name: 'Mate Imperial de Calabaza y Alpaca', category_slug: 'mates', brand: 'Artesanías del Litoral', description: 'Mate imperial artesanal de calabaza gruesa seleccionada, forrado en cuero vacuno con virola de alpaca.', materials: 'Calabaza gruesa, cuero vacuno, alpaca', colors: ['Negro', 'Suela'], sizes: ['Mediano', 'Grande'], images: ['/images/real/mate-calabaza.jpg'], price: 48500, promo_price: 42900, stock: 14, is_featured: true, is_active: true },
    { id: 2, sku: 'MAT-ACE-01', name: 'Mate Térmico de Acero Inoxidable', category_slug: 'mates', brand: 'Pampa Steel', description: 'Mate doble pared con aislamiento al vacío en acero inoxidable 304.', materials: 'Acero inoxidable 304', colors: ['Verde Musgo', 'Negro Mate'], sizes: ['230 ml'], images: ['/images/real/mate-acero.jpg'], price: 29900, promo_price: null, stock: 22, is_featured: true, is_active: true },
    { id: 3, sku: 'MAT-MAD-01', name: 'Mate de Algarrobo Torneado', category_slug: 'mates', brand: 'Monte Nativo', description: 'Mate tradicional torneado a mano en madera maciza de algarrobo chaqueño.', materials: 'Madera de algarrobo', colors: ['Natural'], sizes: ['Clásico'], images: ['/images/real/mate-calabaza.jpg'], price: 21500, promo_price: 18900, stock: 8, is_featured: false, is_active: true },
    { id: 4, sku: 'TER-ACE-01', name: 'Termo Media Manija 1 Litro Acero', category_slug: 'termos', brand: 'Pampa Steel', description: 'Termo térmico de 1 litro con pico cebador direccional de alta precisión.', materials: 'Acero inoxidable 18/8', colors: ['Verde Oliva', 'Negro Mate'], sizes: ['1 Litro'], images: ['/images/real/termo.jpg'], price: 74900, promo_price: 67900, stock: 11, is_featured: true, is_active: true },
    { id: 5, sku: 'BOM-ALP-01', name: 'Bombilla Pico de Loro en Alpaca', category_slug: 'bombillas', brand: 'Platería Serrana', description: 'Bombilla curva pico de loro fabricada en alpaca maciza con filtro anti-tapado.', materials: 'Alpaca maciza', colors: ['Plata Alpaca'], sizes: ['17 cm'], images: ['/images/real/bombilla-alpaca.jpg'], price: 24500, promo_price: null, stock: 18, is_featured: true, is_active: true },
    { id: 6, sku: 'BOM-ACE-01', name: 'Bombilla Cuchara de Acero Inoxidable', category_slug: 'bombillas', brand: 'Pampa Steel', description: 'Bombilla recta con filtro cuchara desmontable para limpieza profunda.', materials: 'Acero inoxidable', colors: ['Acero'], sizes: ['16.5 cm'], images: ['/images/real/bombilla-alpaca.jpg'], price: 14200, promo_price: 12500, stock: 25, is_featured: false, is_active: true },
    { id: 7, sku: 'POR-CUE-01', name: 'Porta Termo Matero en Cuero Vacuno', category_slug: 'porta-termos', brand: 'Talabartería Sur', description: 'Porta termo rígido con división interna para mate, yerbero y bombilla.', materials: 'Cuero vacuno curtido vegetal', colors: ['Suela', 'Negro'], sizes: ['Para termo 1 L'], images: ['/images/real/combo-equipo.jpg'], price: 62000, promo_price: 55900, stock: 7, is_featured: true, is_active: true },
    { id: 8, sku: 'ACC-YER-01', name: 'Set Yerbero y Azucarero Cuero + Lata', category_slug: 'accesorios-materos', brand: 'Talabartería Sur', description: 'Latas con pico vertedor forradas en cuero vacuno cocido a mano.', materials: 'Hojalata sanitaria y cuero', colors: ['Suela'], sizes: ['Yerbero 500 g + Azucarero 250 g'], images: ['/images/real/combo-equipo.jpg'], price: 26800, promo_price: 23900, stock: 9, is_featured: false, is_active: true },
  ],
  combos: [
    { id: 1, sku: 'CMB-MB-01', name: 'Combo Mate de Acero + Bombilla Cuchara', description: 'Dupla práctica para el día a día.', image: '/images/real/mate-acero.jpg', combo_price: 38900, is_featured: true, is_active: true, items: [{ product_id: 2, quantity: 1 }, { product_id: 6, quantity: 1 }] },
    { id: 2, sku: 'CMB-MTB-01', name: 'Combo Mate Imperial + Termo + Bombilla', description: 'Kit esencial para cebar sin pausas.', image: '/images/real/combo-equipo.jpg', combo_price: 129900, is_featured: true, is_active: true, items: [{ product_id: 1, quantity: 1 }, { product_id: 4, quantity: 1 }, { product_id: 5, quantity: 1 }] },
    { id: 3, sku: 'CMB-EQP-01', name: 'Equipo Matero Completo con Accesorios', description: 'Mate Imperial + Termo 1 L + Bombilla Alpaca + Porta Termo Cuero.', image: '/images/real/combo-equipo.jpg', combo_price: 189900, is_featured: true, is_active: true, items: [{ product_id: 1, quantity: 1 }, { product_id: 4, quantity: 1 }, { product_id: 5, quantity: 1 }, { product_id: 7, quantity: 1 }] },
  ],
  ads: [],
};

function hydrateProduct(p) {
  const status = p.stock <= 0 ? 'agotado' : p.stock <= 4 ? 'ultimas_unidades' : 'disponible';
  return { ...p, status, effective_price: p.promo_price ?? p.price };
}

function hydrateCombo(c) {
  const items = c.items.map((it) => {
    const prod = store.products.find((p) => p.id === it.product_id);
    return { ...it, name: prod?.name || 'Producto', price: prod?.price || 0, stock: prod?.stock || 0 };
  });
  const individual_total = items.reduce((a, it) => a + it.price * it.quantity, 0);
  const stock = items.length ? Math.min(...items.map((it) => Math.floor(it.stock / it.quantity))) : 0;
  const discount_percent = individual_total > 0 ? Math.max(0, Math.round((1 - c.combo_price / individual_total) * 100)) : 0;
  const status = stock <= 0 ? 'agotado' : stock <= 3 ? 'ultimas_unidades' : 'disponible';
  return { ...c, items, individual_total, discount_percent, stock, status };
}

app.get('/api/encyclopedia', (_req, res) => res.json({ yuyos: YUYOS, yerbas: YERBAS, blends: BLENDS, pathologies: PATHOLOGIES }));
app.get('/api/categories', (_req, res) => res.json(store.categories));
app.get('/api/products', (_req, res) => res.json(store.products.map(hydrateProduct)));
app.get('/api/combos', (_req, res) => res.json(store.combos.map(hydrateCombo)));
app.get('/api/ads', (_req, res) => res.json(store.ads));
app.get('/api/orders', (_req, res) => res.json(store.orders));
app.get('/api/admin/analytics', (_req, res) => {
  const revenue = store.orders.reduce((a, o) => a + o.total, 0);
  res.json({ orderCount: store.orders.length, revenue, topProducts: [], lowStock: store.products.filter((p) => p.stock <= 4), byStatus: [] });
});

app.post('/api/auth/register', (req, res) => {
  const { email, password, full_name, address, city, province, postal_code, phone, dni = '' } = req.body;
  if (!email || !password || !full_name || !address || !city || !province || !postal_code || !phone) {
    return res.status(400).json({ error: 'Completá todos los campos obligatorios (el DNI es opcional).' });
  }
  const cleanEmail = email.trim().toLowerCase();
  if (store.users.some((u) => u.email === cleanEmail)) {
    return res.status(409).json({ error: 'Ya existe una cuenta registrada con ese correo electrónico.' });
  }
  const user = { id: store.users.length + 1, email: cleanEmail, password, full_name, address, city, province, postal_code, phone, dni };
  store.users.push(user);
  const { password: _, ...safe } = user;
  res.status(201).json({ user: safe });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = store.users.find((u) => u.email === String(email || '').trim().toLowerCase() && u.password === password);
  if (!user) return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
  const { password: _, ...safe } = user;
  res.json({ user: safe });
});

app.post('/api/orders', (req, res) => {
  const { customer_name, customer_email, customer_phone, shipping_address, notes = '', items = [] } = req.body;
  if (!customer_name || !items.length) return res.status(400).json({ error: 'Faltan datos del pedido.' });
  let total = 0;
  const resolved = items.map((it) => {
    if (it.item_type === 'combo') {
      const c = store.combos.find((x) => x.id === it.item_id);
      const unit_price = c?.combo_price || 0;
      total += unit_price * it.quantity;
      return { ...it, name: c?.name || 'Combo', unit_price, line_total: unit_price * it.quantity };
    }
    const p = store.products.find((x) => x.id === it.item_id);
    const unit_price = p?.promo_price ?? p?.price ?? 0;
    if (p) p.stock = Math.max(0, p.stock - it.quantity);
    total += unit_price * it.quantity;
    return { ...it, name: p?.name || 'Producto', unit_price, line_total: unit_price * it.quantity };
  });
  const order = {
    id: store.orders.length + 1,
    order_code: `UM-2026-${1001 + store.orders.length}`,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    notes,
    total,
    status: 'pendiente',
    items: resolved,
  };
  store.orders.unshift(order);
  res.status(201).json(order);
});

export default app;
