import { useCallback, useEffect, useState } from 'react';
import { Leaf, ShoppingCart, ShieldCheck, Settings, User, LogOut } from 'lucide-react';
import AmbientPlayer from './components/AmbientPlayer';
import EncyclopediaSection from './components/EncyclopediaSection';
import StoreSection from './components/StoreSection';
import OffersSidebar from './components/OffersSidebar';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';

export default function App() {
  // Vistas: 'yuyos' (principal), 'tienda', 'admin'
  const [view, setView] = useState('yuyos');
  const [storeCategory, setStoreCategory] = useState('mates');

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('um_user') || 'null');
    } catch {
      return null;
    }
  });
  const [authOpen, setAuthOpen] = useState(false);

  const [encyclopedia, setEncyclopedia] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [combos, setCombos] = useState([]);
  const [allAds, setAllAds] = useState([]);

  const [modalTarget, setModalTarget] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('um_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const fetchAllData = useCallback(async () => {
    const [encRes, catRes, prodRes, cmbRes, allAdsRes] = await Promise.all([
      fetch('/api/encyclopedia'),
      fetch('/api/categories'),
      fetch('/api/products?includeOutOfStock=true'),
      fetch('/api/combos?includeOutOfStock=true'),
      fetch('/api/ads?all=true'),
    ]);
    if (encRes.ok) setEncyclopedia(await encRes.json());
    if (catRes.ok) setCategories(await catRes.json());
    if (prodRes.ok) setProducts(await prodRes.json());
    if (cmbRes.ok) setCombos(await cmbRes.json());
    if (allAdsRes.ok) setAllAds(await allAdsRes.json());
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    localStorage.setItem('um_cart', JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = (type, item) => {
    if (!item || item.stock <= 0) {
      showToast('Este producto está agotado.');
      return;
    }
    const unitPrice = type === 'combo' ? Number(item.combo_price) : Number(item.effective_price);
    const image = type === 'combo' ? item.image : item.images?.[0] || '/images/real/mate-calabaza.jpg';

    setCart((prev) => {
      const existing = prev.find((c) => c.type === type && c.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) {
          showToast(`Stock máximo alcanzado (${item.stock} u.) para ${item.name}.`);
          return prev;
        }
        showToast(`Sumaste otra unidad de ${item.name}.`);
        return prev.map((c) =>
          c.type === type && c.id === item.id ? { ...c, quantity: c.quantity + 1, maxStock: item.stock } : c
        );
      }
      showToast(`Agregado al carrito: ${item.name}`);
      return [
        ...prev,
        {
          type,
          id: item.id,
          name: item.name,
          image,
          unitPrice,
          quantity: 1,
          maxStock: item.stock,
        },
      ];
    });
  };

  const handleUpdateCartQty = (type, id, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((c) => !(c.type === type && c.id === id)));
      return;
    }
    setCart((prev) =>
      prev.map((c) => {
        if (c.type === type && c.id === id) {
          return { ...c, quantity: Math.min(nextQty, c.maxStock) };
        }
        return c;
      })
    );
  };

  const handleRemoveCartItem = (type, id) => {
    setCart((prev) => prev.filter((c) => !(c.type === type && c.id === id)));
  };

  const handleOrderSuccess = () => {
    setCart([]);
    fetchAllData();
  };

  const goStoreCat = (slug) => {
    setStoreCategory(slug);
    setView('tienda');
  };

  const totalCartUnits = cart.reduce((acc, c) => acc + c.quantity, 0);

  const storeMenuItems = [
    { slug: 'mates', label: 'Mates' },
    { slug: 'bombillas', label: 'Bombillas' },
    { slug: 'termos', label: 'Termos' },
    { slug: 'porta-termos', label: 'Porta Termos' },
    { slug: 'accesorios-materos', label: 'Accesorios' },
    { slug: 'combos-y-ofertas', label: 'Combos' },
  ];

  return (
    <div className="min-h-screen flex flex-col text-[#1F241E]">
      {/* Sticky Top Header en 2 niveles limpios con whitespace-nowrap */}
      <header className="sticky top-0 z-40 bg-[#EAE6DA]/95 backdrop-blur-md border-b border-[#1E4620]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <button onClick={() => setView('yuyos')} className="flex items-center gap-2.5 text-left cursor-pointer shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[#1E4620] text-[#FAF7F0] flex items-center justify-center shadow-xs">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <div className="font-serif-display text-xl sm:text-2xl font-semibold text-[#1E4620] leading-none whitespace-nowrap">
                Universo del Mate
              </div>
              <div className="text-[11px] text-[#8B5E3C] font-medium hidden sm:block">Herboristería & Tienda Matera</div>
            </div>
          </button>

          {/* Controles derecha */}
          <div className="flex items-center gap-2 shrink-0">
            <AmbientPlayer />

            {user ? (
              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F3EFE6] border border-[#1E4620]/15 text-xs whitespace-nowrap">
                <User className="w-3.5 h-3.5 text-[#1E4620]" />
                <span className="hidden sm:inline font-semibold max-w-[90px] truncate">{user.full_name.split(' ')[0]}</span>
                <button
                  onClick={() => {
                    setUser(null);
                    localStorage.removeItem('um_user');
                    showToast('Sesión cerrada.');
                  }}
                  className="text-stone-500 hover:text-rose-700 cursor-pointer ml-1"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#F3EFE6] text-[#1E4620] border border-[#1E4620]/20 hover:border-[#8B5E3C] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ingresar</span>
              </button>
            )}

            <button
              onClick={() => setView('admin')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                view === 'admin'
                  ? 'bg-[#1E4620] text-white border-[#1E4620]'
                  : 'bg-[#F3EFE6] text-[#424940] border-[#1E4620]/20 hover:border-[#8B5E3C]'
              }`}
              title="Modo Admin: cargar fotos, productos y pedidos"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#8B5E3C] hover:bg-[#734C2F] text-[#FAF7F0] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Carrito</span>
              {totalCartUnits > 0 && (
                <span className="bg-[#FAF7F0] text-[#8B5E3C] text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {totalCartUnits}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sub-barra de navegación horizontal sin saltos de línea */}
        <div className="border-t border-[#1E4620]/10 bg-[#E3DFD2]/70">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 text-xs font-medium">
            <button
              onClick={() => setView('yuyos')}
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
                view === 'yuyos'
                  ? 'bg-[#1E4620] text-[#FAF7F0] font-semibold'
                  : 'text-[#1E4620] hover:bg-[#F3EFE6]'
              }`}
            >
              Yuyos para el Mate
            </button>
            <span className="text-[#1E4620]/20 mx-1">|</span>
            {storeMenuItems.map((item) => {
              const active = view === 'tienda' && storeCategory === item.slug;
              return (
                <button
                  key={item.slug}
                  onClick={() => goStoreCat(item.slug)}
                  className={`px-3.5 py-1.5 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#8B5E3C] text-[#FAF7F0] font-semibold'
                      : 'text-[#424940] hover:bg-[#F3EFE6] hover:text-[#1E4620]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content with Desktop Right Offers Sidebar (hidden on mobile) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {view === 'admin' ? (
          <AdminPanel
            categories={categories}
            products={products}
            combos={combos}
            ads={allAds}
            onRefreshAll={fetchAllData}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 xl:col-span-9 min-w-0">
              {view === 'yuyos' && encyclopedia && (
                <EncyclopediaSection encyclopedia={encyclopedia} />
              )}

              {view === 'tienda' && (
                <StoreSection
                  categories={categories}
                  products={products}
                  combos={combos}
                  activeCategory={storeCategory}
                  onSelectCategory={setStoreCategory}
                  onViewTarget={(type, item) => setModalTarget({ type, item })}
                  onAddToCart={handleAddToCart}
                />
              )}
            </div>

            {/* Sidebar derecha solo en PC (hidden lg:block) con Ofertas de Mates y Combos */}
            <OffersSidebar
              products={products}
              combos={combos}
              onViewTarget={(type, item) => setModalTarget({ type, item })}
              onAddToCart={handleAddToCart}
              onGoToCombos={() => goStoreCat('combos-y-ofertas')}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-[#1E4620]/14 bg-[#F2EDE2]/60 py-5 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#424940]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1E4620]" />
            <span>
              Universo del Mate — Información botánica orientativa. Ante patologías crónicas, diabetes o embarazo consultá a tu médico.
            </span>
          </div>
          <span>Envíos y medios de pago en preparación.</span>
        </div>
      </footer>

      <ProductModal targetInfo={modalTarget} onClose={() => setModalTarget(null)} onAddToCart={handleAddToCart} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        user={user}
        onOpenAuth={() => {
          setCartOpen(false);
          setAuthOpen(true);
        }}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveCartItem}
        onOrderSuccess={handleOrderSuccess}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => {
          setUser(u);
          localStorage.setItem('um_user', JSON.stringify(u));
          showToast(`¡Bienvenido/a, ${u.full_name}!`);
        }}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#1E4620] text-[#FAF7F0] text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
