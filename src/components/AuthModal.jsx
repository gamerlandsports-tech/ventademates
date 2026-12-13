import { useState } from 'react';
import { X, UserPlus, LogIn, Mail, Lock, AlertCircle } from 'lucide-react';

const PROVINCIAS_AR = [
  'Buenos Aires',
  'CABA',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
];

export default function AuthModal({ open, onClose, onSuccess }) {
  const [mode, setMode] = useState('register'); // 'register' | 'login'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    address: '',
    city: '',
    province: 'Buenos Aires',
    postal_code: '',
    phone: '',
    dni: '',
  });

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = mode === 'register' ? form : { email: form.email, password: form.password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo completar la operación.');
      } else {
        onSuccess(data.user);
        onClose();
      }
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#F3EFE6] rounded-2xl max-w-lg w-full border border-[#1E4620]/20 shadow-2xl overflow-hidden my-6">
        <div className="px-5 py-4 bg-[#E9E4D6] border-b border-[#1E4620]/15 flex items-center justify-between">
          <div>
            <h3 className="font-serif-display text-2xl font-medium text-[#1E4620]">
              {mode === 'register' ? 'Registro para Comprar' : 'Ingresar a tu Cuenta'}
            </h3>
            <p className="text-xs text-[#424940]">
              Navegar es libre; registrate con tu correo para confirmar pedidos.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#DDD7C7] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border ${
                mode === 'register'
                  ? 'bg-[#1E4620] text-[#FAF7F0] border-[#1E4620]'
                  : 'bg-[#ECE7DA] text-[#1C1C18] border-[#1E4620]/20'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Registrarme
            </button>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border ${
                mode === 'login'
                  ? 'bg-[#1E4620] text-[#FAF7F0] border-[#1E4620]'
                  : 'bg-[#ECE7DA] text-[#1C1C18] border-[#1E4620]/20'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Ya tengo cuenta
            </button>
          </div>

          {error && (
            <div className="rounded bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="font-semibold text-[#1C1C18] flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#1E4620]" /> Correo electrónico *
                </span>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="tu@correo.com"
                  className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[#1C1C18] flex items-center gap-1">
                  <Lock className="w-3 h-3 text-[#1E4620]" /> Contraseña *
                </span>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                />
              </label>
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#1C1C18]">Nombre y Apellido *</span>
                    <input
                      required
                      type="text"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      placeholder="Ej. María González"
                      className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#1C1C18]">Celular *</span>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Ej. 11 5555-1234"
                      className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-[#1C1C18]">Dirección *</span>
                  <input
                    required
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Calle, número, piso/depto"
                    className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#1C1C18]">Localidad *</span>
                    <input
                      required
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Ej. Rosario"
                      className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#1C1C18]">Provincia *</span>
                    <select
                      value={form.province}
                      onChange={(e) => setForm({ ...form, province: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                    >
                      {PROVINCIAS_AR.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#1C1C18]">Código Postal *</span>
                    <input
                      required
                      type="text"
                      value={form.postal_code}
                      onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                      placeholder="Ej. 2000"
                      className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                    />
                  </label>
                </div>

                <div className="rounded-lg bg-[#ECE7DA] border border-[#1E4620]/15 p-3 space-y-1">
                  <label className="block space-y-1">
                    <span className="font-semibold text-[#1C1C18]">DNI (Opcional)</span>
                    <input
                      type="text"
                      value={form.dni}
                      onChange={(e) => setForm({ ...form, dni: e.target.value })}
                      placeholder="Opcional"
                      className="w-full px-3 py-2 rounded bg-[#FAF7F0] border border-[#1E4620]/20"
                    />
                  </label>
                  <p className="text-[11px] text-[#8B5E3C] font-medium">
                    ℹ️ Campo no obligatorio, solo necesario para envíos.
                  </p>
                </div>
              </>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full py-2.5 rounded bg-[#8B5E3C] hover:bg-[#734C2F] text-[#FAF7F0] font-semibold text-sm cursor-pointer"
            >
              {loading
                ? 'Procesando...'
                : mode === 'register'
                ? 'Crear Cuenta y Continuar'
                : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
