import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'universo_mate.db');

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    display_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category_slug TEXT NOT NULL,
    brand TEXT NOT NULL,
    description TEXT NOT NULL,
    materials TEXT NOT NULL,
    colors TEXT NOT NULL DEFAULT '[]',
    sizes TEXT NOT NULL DEFAULT '[]',
    images TEXT NOT NULL DEFAULT '[]',
    price REAL NOT NULL,
    promo_price REAL,
    stock INTEGER NOT NULL DEFAULT 0,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS combos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    combo_price REAL NOT NULL,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS combo_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    combo_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (combo_id) REFERENCES combos(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS ads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    placement TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id INTEGER NOT NULL,
    badge_text TEXT DEFAULT 'Recomendado',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    province TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    phone TEXT NOT NULL,
    dni TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    notes TEXT DEFAULT '',
    payment_method TEXT DEFAULT 'A coordinar / Mercado Pago (próximamente)',
    subtotal REAL NOT NULL,
    discount_total REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'pendiente',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    item_type TEXT NOT NULL,
    item_id INTEGER NOT NULL,
    sku TEXT NOT NULL,
    name TEXT NOT NULL,
    unit_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    line_total REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  );
`);

export function computeStockStatus(stock, lowThreshold = 4) {
  if (stock <= 0) return 'agotado';
  if (stock <= lowThreshold) return 'ultimas_unidades';
  return 'disponible';
}

export function seedIfEmpty() {
  const catCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  if (catCount > 0) return;

  const insertCat = db.prepare(
    'INSERT INTO categories (slug, name, description, display_order) VALUES (?, ?, ?, ?)'
  );

  const categories = [
    ['mates', 'Mates', 'Calabaza seleccionada, acero inoxidable térmico, madera curada y diseños personalizados.', 1],
    ['termos', 'Termos', 'Termos de acero inoxidable doble capa y pico cebador de precisión.', 2],
    ['bombillas', 'Bombillas', 'Bombillas de alpaca cincelada y acero inoxidable con filtro anti-tapado.', 3],
    ['porta-termos', 'Porta termos', 'Materas y porta termos en cuero vacuno y lona reforzada.', 4],
    ['equipos-materos-completos', 'Equipos materos completos', 'Sets completos listos para salir a matear con todo incluido.', 5],
    ['paquetes-de-yuyos-naturales', 'Paquetes de yuyos naturales', 'Blends de hierbas serranas y medicinales argentinas listas para el mate.', 6],
    ['accesorios-materos', 'Accesorios materos', 'Yerberos, azucareros, limpiabombillas y termómetros.', 7],
    ['combos-y-ofertas', 'Combos y ofertas', 'Combinaciones armadas con descuento especial y stock real.', 8],
    ['productos-destacados', 'Productos destacados', 'Nuestra selección curada de favoritos materos.', 9],
  ];

  for (const c of categories) insertCat.run(...c);

  const insertProd = db.prepare(`
    INSERT INTO products (sku, name, category_slug, brand, description, materials, colors, sizes, images, price, promo_price, stock, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    // Mates
    [
      'MAT-CAL-01',
      'Mate Imperial de Calabaza y Alpaca',
      'mates',
      'Artesanías del Litoral',
      'Mate imperial artesanal de calabaza brasileña gruesa seleccionada, forrado en cuero vacuno legítimo con virola y fleje de alpaca cincelada.',
      'Calabaza gruesa, cuero vacuno, alpaca cincelada',
      JSON.stringify(['Negro', 'Suela', 'Marrón Oscuro']),
      JSON.stringify(['Mediano', 'Grande']),
      JSON.stringify(['/images/real/mate-calabaza.jpg']),
      48500,
      42900,
      14,
      1,
    ],
    [
      'MAT-ACE-01',
      'Mate Térmico de Acero Inoxidable',
      'mates',
      'Pampa Steel',
      'Mate de doble pared con aislamiento al vacío en acero inoxidable 304. Mantiene la temperatura ideal sin quemar las manos ni absorber humedad.',
      'Acero inoxidable 304 doble capa',
      JSON.stringify(['Verde Musgo', 'Negro Mate', 'Terracota']),
      JSON.stringify(['230 ml']),
      JSON.stringify(['/images/real/mate-acero.jpg']),
      29900,
      null,
      22,
      1,
    ],
    [
      'MAT-MAD-01',
      'Mate de Algarrobo Torneado',
      'mates',
      'Monte Nativo',
      'Mate tradicional torneado a mano en madera maciza de algarrobo chaqueño, curado con aceite vegetal y terminación satinada.',
      'Madera maciza de algarrobo',
      JSON.stringify(['Natural Veteado', 'Tostado']),
      JSON.stringify(['Clásico']),
      JSON.stringify(['/images/real/mate-calabaza.jpg']),
      21500,
      18900,
      8,
      0,
    ],
    [
      'MAT-PER-01',
      'Mate Camionero Personalizado',
      'mates',
      'Taller Criollo',
      'Mate camionero de boca ancha con virola lisa de acero inoxidable apta para grabado láser personalizado de iniciales o escudo.',
      'Calabaza seleccionada, cuero vacuno, acero inoxidable',
      JSON.stringify(['Suela', 'Borravino', 'Negro']),
      JSON.stringify(['Único']),
      JSON.stringify(['/images/real/mate-calabaza.jpg']),
      39500,
      null,
      3,
      1,
    ],
    // Termos
    [
      'TER-ACE-01',
      'Termo Media Manija 1 Litro Acero',
      'termos',
      'Pampa Steel',
      'Termo térmico de 1 litro con pico cebador direccional de alta precisión. Conserva agua caliente hasta 24 horas.',
      'Acero inoxidable 18/8 libre de BPA',
      JSON.stringify(['Verde Oliva', 'Negro Mate', 'Acero Cepillado']),
      JSON.stringify(['1 Litro']),
      JSON.stringify(['/images/real/termo.jpg']),
      74900,
      67900,
      11,
      1,
    ],
    [
      'TER-CLA-02',
      'Termo Bala Clásico 750 ml',
      'termos',
      'Andes Gear',
      'Liviano y compacto, ideal para llevar en mochila o porta termo urbano. Tapón cebador de rosca suave.',
      'Acero inoxidable doble pared',
      JSON.stringify(['Acero', 'Arena']),
      JSON.stringify(['750 ml']),
      JSON.stringify(['/images/real/termo.jpg']),
      56000,
      null,
      6,
      0,
    ],
    // Bombillas
    [
      'BOM-ALP-01',
      'Bombilla Pico de Loro en Alpaca',
      'bombillas',
      'Platería Serrana',
      'Bombilla curva pico de loro fabricada en alpaca maciza con filtro pala ranurado anti-tapado.',
      'Alpaca maciza',
      JSON.stringify(['Plata Alpaca']),
      JSON.stringify(['17 cm']),
      JSON.stringify(['/images/real/bombilla-alpaca.jpg']),
      24500,
      null,
      18,
      1,
    ],
    [
      'BOM-ACE-01',
      'Bombilla Cuchara de Acero Inoxidable',
      'bombillas',
      'Pampa Steel',
      'Bombilla recta con filtro cuchara desmontable para limpieza profunda. Ideal para yerba despalada o con yuyos.',
      'Acero inoxidable quirúrgico',
      JSON.stringify(['Acero', 'Negro PVD']),
      JSON.stringify(['16.5 cm']),
      JSON.stringify(['/images/real/bombilla-alpaca.jpg']),
      14200,
      12500,
      25,
      0,
    ],
    // Porta termos
    [
      'POR-CUE-01',
      'Porta Termo Matero en Cuero Vacuno',
      'porta-termos',
      'Talabartería Sur',
      'Porta termo rígido con división interna para mate, yerbero y bombilla. Costuras reforzadas y correa regulable.',
      'Cuero vacuno curtido vegetal y herrajes metálicos',
      JSON.stringify(['Suela', 'Marrón Chocolate', 'Negro']),
      JSON.stringify(['Para termo 1 L']),
      JSON.stringify(['/images/real/combo-equipo.jpg']),
      62000,
      55900,
      7,
      1,
    ],
    [
      'POR-LON-02',
      'Bolso Matero Lona Encerada',
      'porta-termos',
      'Monte Nativo',
      'Bolso matero liviano impermeable con base reforzada y bolsillo frontal para paquetes de yuyos.',
      'Lona algodonera encerada y cuero',
      JSON.stringify(['Verde Bosque', 'Arena']),
      JSON.stringify(['Estándar']),
      JSON.stringify(['/images/real/combo-equipo.jpg']),
      44000,
      null,
      0, // Agotado intencional para validar regla de stock
      0,
    ],
    // Paquetes de yuyos naturales
    [
      'YUY-DIG-01',
      'Pack Yuyos Digestivo Clásico (150 g)',
      'paquetes-de-yuyos-naturales',
      'Herboristería Serrana',
      'Mezcla artesanal de hojas secas seleccionadas de Burrito, Cedrón e Incayuyo de las Sierras de Córdoba. Listo para sumar al mate.',
      'Hierbas naturales secadas a la sombra (Burrito, Cedrón, Incayuyo)',
      JSON.stringify(['Natural']),
      JSON.stringify(['150 g (rinde ~45 mates)']),
      JSON.stringify(['/images/real/peperina.jpg']),
      8900,
      7900,
      30,
      1,
    ],
    [
      'YUY-REL-01',
      'Pack Yuyos Calma y Estómago Suave (150 g)',
      'paquetes-de-yuyos-naturales',
      'Herboristería Serrana',
      'Blend armónico de flores de Manzanilla, Melisa (Toronjil) y Tilo. Ideal para mates de tarde y estómagos sensibles.',
      'Flores y hojas secas agroecológicas',
      JSON.stringify(['Natural']),
      JSON.stringify(['150 g']),
      JSON.stringify(['/images/real/peperina.jpg']),
      9400,
      null,
      20,
      0,
    ],
    [
      'YUY-SER-01',
      'Pack Yuyos Serrano Refrescante (150 g)',
      'paquetes-de-yuyos-naturales',
      'Herboristería Serrana',
      'Peperina cordobesa y menta piperita seleccionadas para mate caliente o tereré.',
      'Peperina y menta secadas naturalmente',
      JSON.stringify(['Natural']),
      JSON.stringify(['150 g']),
      JSON.stringify(['/images/real/peperina.jpg']),
      8600,
      null,
      16,
      0,
    ],
    [
      'YUY-ENE-01',
      'Pack Yuyos Enfoque y Estudio (120 g)',
      'paquetes-de-yuyos-naturales',
      'Herboristería Serrana',
      'Combinación tónica de Romero de huerta, Menta y cáscara seca de limón.',
      'Romero, menta y cítricos deshidratados',
      JSON.stringify(['Natural']),
      JSON.stringify(['120 g']),
      JSON.stringify(['/images/real/peperina.jpg']),
      8500,
      null,
      12,
      0,
    ],
    // Accesorios materos
    [
      'ACC-YER-01',
      'Set Yerbero y Azucarero Cuero + Lata',
      'accesorios-materos',
      'Talabartería Sur',
      'Latas con pico vertedor forradas en cuero vacuno cocido a mano para conservar la yerba y el azúcar.',
      'Hojalata sanitaria y cuero vacuno',
      JSON.stringify(['Suela', 'Negro']),
      JSON.stringify(['Yerbero 500 g + Azucarero 250 g']),
      JSON.stringify(['/images/real/combo-equipo.jpg']),
      26800,
      23900,
      9,
      0,
    ],
    [
      'ACC-LIM-01',
      'Kit Limpiabombilla + Termómetro Matero',
      'accesorios-materos',
      'Pampa Steel',
      'Cepillo limpiador de acero flexible y termómetro analógico para lograr la temperatura justa de 75 °C.',
      'Acero inoxidable y cerdas naturales',
      JSON.stringify(['Acero']),
      JSON.stringify(['Estándar']),
      JSON.stringify(['/images/real/combo-equipo.jpg']),
      11500,
      null,
      15,
      0,
    ],
  ];

  for (const p of products) insertProd.run(...p);

  // Map SKUs to IDs for combos and ads
  const getProdBySku = (sku) => db.prepare('SELECT id FROM products WHERE sku = ?').get(sku);

  const insertCombo = db.prepare(`
    INSERT INTO combos (sku, name, description, image, combo_price, is_featured)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertComboItem = db.prepare(`
    INSERT INTO combo_items (combo_id, product_id, quantity) VALUES (?, ?, ?)
  `);

  const combosData = [
    {
      sku: 'CMB-MB-01',
      name: 'Combo Mate de Acero + Bombilla Cuchara',
      description: 'La dupla práctica para el día a día: Mate Térmico de Acero Inoxidable y Bombilla Cuchara desmontable.',
      image: '/images/real/mate-acero.jpg',
      comboPrice: 38900,
      isFeatured: 1,
      items: [
        ['MAT-ACE-01', 1],
        ['BOM-ACE-01', 1],
      ],
    },
    {
      sku: 'CMB-MTB-01',
      name: 'Combo Mate + Termo + Bombilla',
      description: 'Kit esencial para cebar sin pausas: Mate Imperial de Calabaza, Termo Media Manija 1 L y Bombilla Alpaca.',
      image: '/images/real/combo-equipo.jpg',
      comboPrice: 129900,
      isFeatured: 1,
      items: [
        ['MAT-CAL-01', 1],
        ['TER-ACE-01', 1],
        ['BOM-ALP-01', 1],
      ],
    },
    {
      sku: 'CMB-MTP-01',
      name: 'Combo Mate + Termo + Porta Termo',
      description: 'Pensado para viajar o trabajar: Mate de Acero, Termo 1 L y Porta Termo en Cuero Vacuno.',
      image: '/images/real/combo-equipo.jpg',
      comboPrice: 146900,
      isFeatured: 0,
      items: [
        ['MAT-ACE-01', 1],
        ['TER-ACE-01', 1],
        ['POR-CUE-01', 1],
      ],
    },
    {
      sku: 'CMB-EQP-01',
      name: 'Equipo Matero Completo con Accesorios',
      description: 'Todo lo que necesitás en una sola compra: Mate Imperial, Termo 1 L, Bombilla Alpaca, Porta Termo Cuero y Set Yerbero.',
      image: '/images/real/combo-equipo.jpg',
      comboPrice: 204900,
      isFeatured: 1,
      items: [
        ['MAT-CAL-01', 1],
        ['TER-ACE-01', 1],
        ['BOM-ALP-01', 1],
        ['POR-CUE-01', 1],
        ['ACC-YER-01', 1],
      ],
    },
    {
      sku: 'CMB-TRA-01',
      name: 'Combo Mate Tradicional',
      description: 'Mate de Algarrobo curado + Bombilla de Acero + Termo Bala 750 ml. Sabor auténtico de campo.',
      image: '/images/real/mate-acero.jpg',
      comboPrice: 79900,
      isFeatured: 0,
      items: [
        ['MAT-MAD-01', 1],
        ['BOM-ACE-01', 1],
        ['TER-CLA-02', 1],
      ],
    },
    {
      sku: 'CMB-PRE-01',
      name: 'Combo Matero Premium',
      description: 'Mate Imperial Calabaza + Termo 1 L + Bombilla Pico de Loro Alpaca + Pack Yuyos Digestivo.',
      image: '/images/real/combo-equipo.jpg',
      comboPrice: 137900,
      isFeatured: 1,
      items: [
        ['MAT-CAL-01', 1],
        ['TER-ACE-01', 1],
        ['BOM-ALP-01', 1],
        ['YUY-DIG-01', 1],
      ],
    },
    {
      sku: 'CMB-YUY-01',
      name: 'Combo Mate de Madera + Pack de Yuyos Naturales',
      description: 'Mate de Algarrobo artesanal acompañado de nuestro Pack Yuyos Digestivo Clásico de las sierras.',
      image: '/images/real/burrito.jpg',
      comboPrice: 26500,
      isFeatured: 1,
      items: [
        ['MAT-MAD-01', 1],
        ['YUY-DIG-01', 1],
      ],
    },
  ];

  const comboIdsBySku = {};
  for (const c of combosData) {
    const info = insertCombo.run(c.sku, c.name, c.description, c.image, c.comboPrice, c.isFeatured);
    const comboId = Number(info.lastInsertRowid);
    comboIdsBySku[c.sku] = comboId;
    for (const [prodSku, qty] of c.items) {
      const prod = getProdBySku(prodSku);
      if (prod) insertComboItem.run(comboId, prod.id, qty);
    }
  }

  // Visual Ads (non-invasive banners & inline cards)
  const insertAd = db.prepare(`
    INSERT INTO ads (title, subtitle, placement, target_type, target_id, badge_text, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `);

  insertAd.run(
    'Acompañá tu mate serrano con nuestro Mate Imperial',
    'Calabaza seleccionada y alpaca cincelada para realzar el aroma de tus yuyos.',
    'encyclopedia_banner',
    'product',
    getProdBySku('MAT-CAL-01').id,
    'Destacado Artesanal'
  );
  insertAd.run(
    '¿Cebás yerba despalada o con yuyos?',
    'La Bombilla Cuchara desmontable evita tapones y se limpia en segundos.',
    'yerba_inline',
    'product',
    getProdBySku('BOM-ACE-01').id,
    'Antitapado'
  );
  insertAd.run(
    'Llevá tu ritual con agua a temperatura justa',
    'Termo Media Manija 1 L: conserva 24 hs sin hervir las hojas.',
    'yuyo_inline',
    'product',
    getProdBySku('TER-ACE-01').id,
    '24 hs Térmico'
  );
  insertAd.run(
    'Equipo Matero Completo con Descuento',
    'Mate Imperial + Termo + Bombilla Alpaca + Porta Termo + Yerbero.',
    'home_promo',
    'combo',
    comboIdsBySku['CMB-EQP-01'],
    'Ahorro Combo'
  );
  insertAd.run(
    'Pack Yuyos Digestivo Clásico',
    'Burrito, Cedrón e Incayuyo listos para sumar a tu cebada.',
    'yuyo_inline',
    'product',
    getProdBySku('YUY-DIG-01').id,
    '100% Natural'
  );
}
