import express from 'express';
import cors from 'cors';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, seedIfEmpty, computeStockStatus } from './db.js';
import { YUYOS, YERBAS, BLENDS, PATHOLOGIES } from './data/encyclopedia.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

seedIfEmpty();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images', express.static(path.join(ROOT_DIR, 'public', 'images')));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

function hydrateProduct(row) {
  if (!row) return null;
  const stock = Number(row.stock || 0);
  return {
    ...row,
    colors: JSON.parse(row.colors || '[]'),
    sizes: JSON.parse(row.sizes || '[]'),
    images: JSON.parse(row.images || '[]'),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    status: computeStockStatus(stock),
    effective_price: row.promo_price != null ? Number(row.promo_price) : Number(row.price),
  };
}

function hydrateCombo(comboRow) {
  if (!comboRow) return null;
  const items = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, p.sku, p.name, p.price, p.promo_price, p.stock, p.images
       FROM combo_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.combo_id = ?`
    )
    .all(comboRow.id)
    .map((item) => ({
      ...item,
      images: JSON.parse(item.images || '[]'),
      possible_combos: Math.floor(Number(item.stock) / Number(item.quantity)),
    }));

  const individualTotal = items.reduce((acc, it) => acc + Number(it.price) * Number(it.quantity), 0);
  const stock = items.length > 0 ? Math.min(...items.map((it) => it.possible_combos)) : 0;
  const discountPercent =
    individualTotal > 0 ? Math.max(0, Math.round((1 - Number(comboRow.combo_price) / individualTotal) * 100)) : 0;

  return {
    ...comboRow,
    is_featured: Boolean(comboRow.is_featured),
    is_active: Boolean(comboRow.is_active),
    items,
    individual_total: individualTotal,
    discount_percent: discountPercent,
    stock,
    status: computeStockStatus(stock, 3),
  };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), derived);
}

// 0. Auth / Registro de Clientes
app.post('/api/auth/register', (req, res) => {
  const { email, password, full_name, address, city, province, postal_code, phone, dni = '' } = req.body;
  if (!email || !password || !full_name || !address || !city || !province || !postal_code || !phone) {
    return res.status(400).json({ error: 'Completá todos los campos obligatorios (el DNI es opcional).' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO users (email, password_hash, full_name, address, city, province, postal_code, phone, dni)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        email.trim().toLowerCase(),
        hashPassword(password),
        full_name.trim(),
        address.trim(),
        city.trim(),
        province.trim(),
        postal_code.trim(),
        phone.trim(),
        String(dni || '').trim()
      );
    const user = db
      .prepare('SELECT id, email, full_name, address, city, province, postal_code, phone, dni FROM users WHERE id = ?')
      .get(info.lastInsertRowid);
    res.status(201).json({ user });
  } catch (err) {
    res.status(409).json({ error: 'Ya existe una cuenta registrada con ese correo electrónico.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Ingresá tu correo y contraseña.' });
  }
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
  }
  const { password_hash, ...user } = row;
  res.json({ user });
});

// 1. Encyclopedia
app.get('/api/encyclopedia', (_req, res) => {
  res.json({ yuyos: YUYOS, yerbas: YERBAS, blends: BLENDS, pathologies: PATHOLOGIES });
});

// 2. Categories
app.get('/api/categories', (_req, res) => {
  const rows = db.prepare('SELECT * FROM categories ORDER BY display_order ASC, id ASC').all();
  res.json(rows);
});

app.post('/api/categories', (req, res) => {
  const { name, slug, description = '' } = req.body;
  if (!name) return res.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
  const finalSlug =
    (slug || name)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  try {
    const maxOrder = db.prepare('SELECT COALESCE(MAX(display_order), 0) AS m FROM categories').get().m;
    const info = db
      .prepare('INSERT INTO categories (slug, name, description, display_order) VALUES (?, ?, ?, ?)')
      .run(finalSlug, name.trim(), description.trim(), maxOrder + 1);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(409).json({ error: 'Ya existe una categoría con ese identificador.' });
  }
});

// 3. Products
app.get('/api/products', (req, res) => {
  const { category, search, includeOutOfStock, featured } = req.query;
  const conditions = ['is_active = 1'];
  const params = [];

  if (includeOutOfStock !== 'true') {
    conditions.push('stock > 0');
  }
  if (category && category !== 'all' && category !== 'productos-destacados') {
    conditions.push('category_slug = ?');
    params.push(category);
  }
  if (category === 'productos-destacados' || featured === 'true') {
    conditions.push('is_featured = 1');
  }
  if (search) {
    conditions.push('(LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(sku) LIKE ? OR LOWER(brand) LIKE ?)');
    const q = `%${String(search).toLowerCase()}%`;
    params.push(q, q, q, q);
  }

  const sql = `SELECT * FROM products WHERE ${conditions.join(' AND ')} ORDER BY is_featured DESC, id DESC`;
  const rows = db.prepare(sql).all(...params).map(hydrateProduct);
  res.json(rows);
});

app.get('/api/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(hydrateProduct(row));
});

app.post('/api/upload', upload.array('images', 6), (req, res) => {
  const urls = (req.files || []).map((f) => `/uploads/${f.filename}`);
  res.json({ urls });
});

app.post('/api/products', (req, res) => {
  const {
    sku,
    name,
    category_slug,
    brand = 'Universo del Mate',
    description = '',
    materials = '',
    colors = [],
    sizes = [],
    images = ['/images/products/mate-calabaza.svg'],
    price,
    promo_price = null,
    stock = 0,
    is_featured = false,
  } = req.body;

  if (!sku || !name || !category_slug || price == null) {
    return res.status(400).json({ error: 'SKU, nombre, categoría y precio son obligatorios.' });
  }

  try {
    const info = db
      .prepare(
        `INSERT INTO products (sku, name, category_slug, brand, description, materials, colors, sizes, images, price, promo_price, stock, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        sku.trim().toUpperCase(),
        name.trim(),
        category_slug,
        brand.trim(),
        description.trim(),
        materials.trim(),
        JSON.stringify(colors),
        JSON.stringify(sizes),
        JSON.stringify(images.length ? images : ['/images/products/mate-calabaza.svg']),
        Number(price),
        promo_price !== '' && promo_price != null ? Number(promo_price) : null,
        Math.max(0, Number(stock)),
        is_featured ? 1 : 0
      );
    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(hydrateProduct(created));
  } catch (err) {
    res.status(409).json({ error: 'El SKU ya existe o los datos son inválidos.' });
  }
});

app.put('/api/products/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });

  const {
    sku = existing.sku,
    name = existing.name,
    category_slug = existing.category_slug,
    brand = existing.brand,
    description = existing.description,
    materials = existing.materials,
    colors = JSON.parse(existing.colors || '[]'),
    sizes = JSON.parse(existing.sizes || '[]'),
    images = JSON.parse(existing.images || '[]'),
    price = existing.price,
    promo_price,
    stock = existing.stock,
    is_featured = Boolean(existing.is_featured),
    is_active = Boolean(existing.is_active),
  } = req.body;

  const nextPromo =
    promo_price === undefined
      ? existing.promo_price
      : promo_price === '' || promo_price === null
      ? null
      : Number(promo_price);

  db.prepare(
    `UPDATE products
     SET sku = ?, name = ?, category_slug = ?, brand = ?, description = ?, materials = ?,
         colors = ?, sizes = ?, images = ?, price = ?, promo_price = ?, stock = ?, is_featured = ?, is_active = ?
     WHERE id = ?`
  ).run(
    sku.trim().toUpperCase(),
    name.trim(),
    category_slug,
    brand.trim(),
    description.trim(),
    materials.trim(),
    JSON.stringify(colors),
    JSON.stringify(sizes),
    JSON.stringify(images),
    Number(price),
    nextPromo,
    Math.max(0, Number(stock)),
    is_featured ? 1 : 0,
    is_active ? 1 : 0,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(hydrateProduct(updated));
});

app.patch('/api/products/:id/stock', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });
  const stock = Math.max(0, Number(req.body.stock ?? existing.stock));
  db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(stock, req.params.id);
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(hydrateProduct(updated));
});

// 4. Combos
app.get('/api/combos', (req, res) => {
  const { includeOutOfStock } = req.query;
  const rows = db.prepare('SELECT * FROM combos WHERE is_active = 1 ORDER BY is_featured DESC, id DESC').all();
  let hydrated = rows.map(hydrateCombo);
  if (includeOutOfStock !== 'true') {
    hydrated = hydrated.filter((c) => c.stock > 0);
  }
  res.json(hydrated);
});

app.post('/api/combos', (req, res) => {
  const {
    sku,
    name,
    description = '',
    image = '/images/products/combo-equipo.svg',
    combo_price,
    is_featured = false,
    items = [],
  } = req.body;

  if (!sku || !name || combo_price == null || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'SKU, nombre, precio del combo y al menos un producto son obligatorios.' });
  }

  try {
    db.exec('BEGIN IMMEDIATE');
    const info = db
      .prepare('INSERT INTO combos (sku, name, description, image, combo_price, is_featured) VALUES (?, ?, ?, ?, ?, ?)')
      .run(sku.trim().toUpperCase(), name.trim(), description.trim(), image, Number(combo_price), is_featured ? 1 : 0);
    const comboId = Number(info.lastInsertRowid);
    const insItem = db.prepare('INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)');
    for (const it of items) {
      insItem.run(comboId, Number(it.product_id), Math.max(1, Number(it.quantity || 1)));
    }
    db.exec('COMMIT');
    const created = db.prepare('SELECT * FROM combos WHERE id = ?').get(comboId);
    res.status(201).json(hydrateCombo(created));
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    res.status(409).json({ error: 'No se pudo crear el combo (verificá que el SKU no esté repetido).' });
  }
});

app.put('/api/combos/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM combos WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Combo no encontrado' });

  const {
    sku = existing.sku,
    name = existing.name,
    description = existing.description,
    image = existing.image,
    combo_price = existing.combo_price,
    is_featured = Boolean(existing.is_featured),
    items,
  } = req.body;

  try {
    db.exec('BEGIN IMMEDIATE');
    db.prepare('UPDATE combos SET sku = ?, name = ?, description = ?, image = ?, combo_price = ?, is_featured = ? WHERE id = ?')
      .run(sku.trim().toUpperCase(), name.trim(), description.trim(), image, Number(combo_price), is_featured ? 1 : 0, req.params.id);

    if (Array.isArray(items) && items.length > 0) {
      db.prepare('DELETE FROM combo_items WHERE combo_id = ?').run(req.params.id);
      const insItem = db.prepare('INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)');
      for (const it of items) {
        insItem.run(Number(req.params.id), Number(it.product_id), Math.max(1, Number(it.quantity || 1)));
      }
    }
    db.exec('COMMIT');
    const updated = db.prepare('SELECT * FROM combos WHERE id = ?').get(req.params.id);
    res.json(hydrateCombo(updated));
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    res.status(400).json({ error: 'Error al actualizar el combo.' });
  }
});

// 5. Visual Ads
app.get('/api/ads', (req, res) => {
  const { all, placement } = req.query;
  const conditions = [];
  const params = [];
  if (all !== 'true') conditions.push('is_active = 1');
  if (placement) {
    conditions.push('placement = ?');
    params.push(placement);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const ads = db.prepare(`SELECT * FROM ads ${where} ORDER BY id DESC`).all(...params);

  const enriched = ads
    .map((ad) => {
      let target = null;
      if (ad.target_type === 'product') {
        target = hydrateProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(ad.target_id));
      } else if (ad.target_type === 'combo') {
        target = hydrateCombo(db.prepare('SELECT * FROM combos WHERE id = ?').get(ad.target_id));
      }
      return { ...ad, is_active: Boolean(ad.is_active), target };
    })
    .filter((ad) => all === 'true' || (ad.target && ad.target.stock > 0));

  res.json(enriched);
});

app.post('/api/ads', (req, res) => {
  const { title, subtitle, placement, target_type, target_id, badge_text = 'Recomendado' } = req.body;
  if (!title || !placement || !target_type || !target_id) {
    return res.status(400).json({ error: 'Faltan datos para crear la publicidad.' });
  }
  const info = db
    .prepare('INSERT INTO ads (title, subtitle, placement, target_type, target_id, badge_text, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)')
    .run(title.trim(), (subtitle || '').trim(), placement, target_type, Number(target_id), badge_text.trim());
  const created = db.prepare('SELECT * FROM ads WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.put('/api/ads/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM ads WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Publicidad no encontrada' });
  const {
    title = existing.title,
    subtitle = existing.subtitle,
    placement = existing.placement,
    badge_text = existing.badge_text,
    is_active = Boolean(existing.is_active),
  } = req.body;
  db.prepare('UPDATE ads SET title = ?, subtitle = ?, placement = ?, badge_text = ?, is_active = ? WHERE id = ?').run(
    title,
    subtitle,
    placement,
    badge_text,
    is_active ? 1 : 0,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM ads WHERE id = ?').get(req.params.id));
});

app.delete('/api/ads/:id', (req, res) => {
  db.prepare('DELETE FROM ads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// 6. Orders & Transactional Checkout
app.post('/api/orders', (req, res) => {
  const { customer_name, customer_email, customer_phone, shipping_address, notes = '', items = [] } = req.body;
  if (!customer_name || !customer_email || !customer_phone || !shipping_address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Completá todos los datos de contacto y agregá al menos un producto al carrito.' });
  }

  try {
    db.exec('BEGIN IMMEDIATE');

    const resolvedLines = [];
    let subtotal = 0;

    for (const rawItem of items) {
      const qty = Math.max(1, Math.floor(Number(rawItem.quantity || 1)));
      if (rawItem.item_type === 'combo') {
        const comboRow = db.prepare('SELECT * FROM combos WHERE id = ? AND is_active = 1').get(rawItem.item_id);
        if (!comboRow) throw new Error(`El combo seleccionado ya no está disponible.`);
        const combo = hydrateCombo(comboRow);
        if (combo.stock < qty) {
          throw new Error(`Stock insuficiente para "${combo.name}". Disponible: ${combo.stock} u.`);
        }
        // Deduct each component product
        for (const comp of combo.items) {
          const needed = comp.quantity * qty;
          const upd = db
            .prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?')
            .run(needed, comp.product_id, needed);
          if (upd.changes === 0) {
            throw new Error(`Stock insuficiente en componente "${comp.name}" del combo "${combo.name}".`);
          }
        }
        const unitPrice = Number(combo.combo_price);
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        resolvedLines.push({
          item_type: 'combo',
          item_id: combo.id,
          sku: combo.sku,
          name: combo.name,
          unit_price: unitPrice,
          quantity: qty,
          line_total: lineTotal,
        });
      } else {
        const prodRow = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(rawItem.item_id);
        if (!prodRow) throw new Error(`Uno de los productos seleccionados ya no está disponible.`);
        if (Number(prodRow.stock) < qty) {
          throw new Error(`Stock insuficiente para "${prodRow.name}". Disponible: ${prodRow.stock} u.`);
        }
        const upd = db
          .prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?')
          .run(qty, prodRow.id, qty);
        if (upd.changes === 0) {
          throw new Error(`Stock insuficiente para "${prodRow.name}".`);
        }
        const unitPrice = prodRow.promo_price != null ? Number(prodRow.promo_price) : Number(prodRow.price);
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        resolvedLines.push({
          item_type: 'product',
          item_id: prodRow.id,
          sku: prodRow.sku,
          name: prodRow.name,
          unit_price: unitPrice,
          quantity: qty,
          line_total: lineTotal,
        });
      }
    }

    const countOrders = db.prepare('SELECT COUNT(*) AS c FROM orders').get().c;
    const orderCode = `UM-2026-${String(1001 + countOrders).padStart(4, '0')}`;

    const ordInfo = db
      .prepare(
        `INSERT INTO orders (order_code, customer_name, customer_email, customer_phone, shipping_address, notes, subtotal, discount_total, total, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'pendiente')`
      )
      .run(
        orderCode,
        customer_name.trim(),
        customer_email.trim(),
        customer_phone.trim(),
        shipping_address.trim(),
        notes.trim(),
        subtotal,
        subtotal
      );

    const orderId = Number(ordInfo.lastInsertRowid);
    const insLine = db.prepare(
      `INSERT INTO order_items (order_id, item_type, item_id, sku, name, unit_price, quantity, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const line of resolvedLines) {
      insLine.run(orderId, line.item_type, line.item_id, line.sku, line.name, line.unit_price, line.quantity, line.line_total);
    }

    db.exec('COMMIT');

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.status(201).json({ ...createdOrder, items: resolvedLines });
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    res.status(409).json({ error: err.message || 'No se pudo procesar la compra.' });
  }
});

app.get('/api/orders', (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  res.json(orders.map((o) => ({ ...o, items: getItems.all(o.id) })));
});

app.patch('/api/orders/:id/status', (req, res) => {
  const allowed = ['pendiente', 'preparado', 'enviado', 'entregado'];
  const { status } = req.body;
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Estado inválido' });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json(db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id));
});

app.get('/api/admin/analytics', (_req, res) => {
  const totals = db.prepare('SELECT COUNT(*) AS orderCount, COALESCE(SUM(total), 0) AS revenue FROM orders').get();
  const topProducts = db
    .prepare(
      `SELECT sku, name, SUM(quantity) AS units_sold, SUM(line_total) AS revenue
       FROM order_items
       GROUP BY sku, name
       ORDER BY units_sold DESC
       LIMIT 6`
    )
    .all();
  const lowStock = db
    .prepare('SELECT id, sku, name, stock FROM products WHERE is_active = 1 AND stock <= 4 ORDER BY stock ASC')
    .all();
  const byStatus = db.prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status').all();

  res.json({
    orderCount: totals.orderCount,
    revenue: totals.revenue,
    topProducts,
    lowStock,
    byStatus,
  });
});

// Serve built frontend in production if present
const DIST_DIR = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Universo del Mate API listening on http://localhost:${PORT}`);
});
