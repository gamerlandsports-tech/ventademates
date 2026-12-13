import { useEffect, useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, CheckCircle2, AlertCircle, UserCheck } from 'lucide-react';
import { formatPrice } from '../utils/format';

export default function CartDrawer({
  open,
  onClose,
  cart,
  user,
  onOpenAuth,
  onUpdateQty,
  onRemove,
  onOrderSuccess,
}) {
  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(
    user ? `${user.address}, ${user.city}, ${user.province} (CP ${user.postal_code})` : ''
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (user) {
      setCustomerName(user.full_name || '');
      setCustomerEmail(user.email || '');
      setCustomerPhone(user.phone || '');
      setShippingAddress(`${user.address}, ${user.city}, ${user.province} (CP ${user.postal_code})`);
    }
  }, [user]);

  if (!open) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          shipping_address: shippingAddress,
          notes,
          items: cart.map((c) => ({
            item_type: c.type,
            item_id: c.id,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo confirmar el pedido.');
      } else {
        setReceipt(data);
        onOrderSuccess();
      }
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="bg-[#FAF7F2] w-full max-w-md h-full flex flex-col shadow-2xl border-l border-[#E6DEC8]">
        <div className="px-5 py-4 bg-white border-b border-[#EFE8DA] flex items-center justify-between">
          <h3 className="font-serif-display text-2xl font-bold text-[#242B22] flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#3A5A40]" /> Tu Carrito Matero
          </h3>
          <button
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-[#F2ECE1] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {receipt ? (
            <div className="bg-white rounded-3xl border border-emerald-200 p-6 space-y-4 text-center shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h4 className="font-serif-display text-3xl font-bold text-[#242B22]">¡Compra Confirmada!</h4>
              <p className="text-sm text-[#5E574B]">
                Tu pedido <strong className="text-[#3A5A40]">{receipt.order_code}</strong> fue registrado y el stock se actualizó automáticamente.
              </p>
              <div className="rounded-2xl bg-[#FAF7F2] p-4 text-left text-xs space-y-1.5 border border-[#EAE2D3]">
                {receipt.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>
                      {it.quantity}× {it.name}
                    </span>
                    <span className="font-semibold">{formatPrice(it.line_total)}</span>
                  </div>
                ))}
                <div className="border-t border-[#DFD6C5] pt-2 mt-2 flex justify-between text-sm font-bold text-[#3A5A40]">
                  <span>Total</span>
                  <span>{formatPrice(receipt.total)}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="w-full py-3 rounded-xl bg-[#3A5A40] text-white font-semibold text-sm cursor-pointer"
              >
                Seguir navegando
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="font-serif-display text-2xl text-[#242B22]">Tu carrito está vacío</p>
              <p className="text-xs text-[#5E574B]">
                Agregá mates, bombillas, termos, paquetes de yuyos o combos materos.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="bg-white rounded-2xl border border-[#E6DEC8] p-3.5 flex gap-3 items-center"
                  >
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover bg-[#F3ECE1]" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-[#242B22] truncate">{item.name}</div>
                      <div className="text-[11px] text-stone-500">
                        {formatPrice(item.unitPrice)} c/u · Máx {item.maxStock} u.
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => onUpdateQty(item.type, item.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg border border-[#D8CEBE] flex items-center justify-center hover:bg-[#F2ECE1] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                        <button
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => onUpdateQty(item.type, item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg border border-[#D8CEBE] flex items-center justify-center hover:bg-[#F2ECE1] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <div className="text-sm font-bold text-[#3A5A40]">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </div>
                      <button
                        onClick={() => onRemove(item.type, item.id)}
                        className="text-stone-400 hover:text-rose-600 cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4 ml-auto" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-[#E6DEC8] p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#5E574B]">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#242B22] pt-2 border-t border-[#EFE8DA]">
                  <span>Total</span>
                  <span className="text-[#3A5A40]">{formatPrice(subtotal)}</span>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {!user ? (
                <div className="bg-[#F3EFE6] rounded-2xl border border-[#8B5E3C]/30 p-5 space-y-3 text-center">
                  <UserCheck className="w-8 h-8 text-[#1E4620] mx-auto" />
                  <h4 className="font-serif-display text-xl font-medium text-[#1E4620]">
                    Registrate para confirmar tu compra
                  </h4>
                  <p className="text-xs text-[#424940]">
                    Podés navegar libremente, pero para finalizar el pedido necesitás estar registrado con tu correo electrónico.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="w-full py-2.5 rounded-xl bg-[#8B5E3C] hover:bg-[#734C2F] text-white font-semibold text-xs cursor-pointer"
                  >
                    Registrarme / Ingresar con mi Correo
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCheckout} className="bg-[#F3EFE6] rounded-2xl border border-[#E6DEC8] p-4 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#8C5A3C]">
                    Datos de envío ({user.email})
                  </h4>
                  <input
                    required
                    type="text"
                    placeholder="Nombre y apellido"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#FAF7F2]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#FAF7F2]"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Teléfono / WhatsApp"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#FAF7F2]"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Dirección, localidad, provincia y CP"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#FAF7F2]"
                  />
                  <textarea
                    rows="2"
                    placeholder="Notas adicionales (ej. grabado o aclaración)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DED5C3] text-xs bg-[#FAF7F2]"
                  />
                  <button
                    disabled={submitting}
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#1E4620] hover:bg-[#153316] text-white font-semibold text-sm cursor-pointer shadow-sm"
                  >
                    {submitting ? 'Verificando stock y confirmando...' : 'Confirmar Compra'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
