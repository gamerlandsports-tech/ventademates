import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Search,
  HeartPulse,
  Info,
} from 'lucide-react';

const STATUS_STYLE = {
  seguro: { label: 'Seguro', icon: ShieldCheck, cls: 'bg-emerald-50/90 text-emerald-900 border-emerald-200' },
  precaucion: { label: 'Precaución', icon: AlertTriangle, cls: 'bg-amber-50/90 text-amber-900 border-amber-200' },
  contraindicado: { label: 'Evitar', icon: ShieldAlert, cls: 'bg-rose-50/90 text-rose-900 border-rose-200' },
};

export default function EncyclopediaSection({ encyclopedia }) {
  const { yuyos = [], pathologies = [] } = encyclopedia || {};

  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('todos');
  const [selectedPathology, setSelectedPathology] = useState('');
  const [cardTabById, setCardTabById] = useState({});

  const tags = [
    { id: 'todos', label: 'Todos' },
    { id: 'digestivo', label: 'Digestivos' },
    { id: 'relajante', label: 'Relajantes' },
    { id: 'energetico', label: 'Energizantes' },
    { id: 'hepatico', label: 'Hepáticos' },
    { id: 'gastritis', label: 'Suaves / Gastritis' },
    { id: 'terere', label: 'Tereré' },
  ];

  const filteredYuyos = useMemo(() => {
    return yuyos.filter((y) => {
      const matchSearch =
        !search ||
        y.name.toLowerCase().includes(search.toLowerCase()) ||
        y.scientificName.toLowerCase().includes(search.toLowerCase()) ||
        y.benefits.some((b) => b.toLowerCase().includes(search.toLowerCase()));
      const matchTag = selectedTag === 'todos' || y.tags.includes(selectedTag);
      return matchSearch && matchTag;
    });
  }, [yuyos, search, selectedTag]);

  const getTab = (id) => cardTabById[id] || 'beneficios';
  const setTab = (id, tab) => setCardTabById((prev) => ({ ...prev, [id]: tab }));

  return (
    <div className="space-y-6">
      {/* Banner editorial compacto y profesional */}
      <div className="relative rounded-2xl overflow-hidden border border-[#1E4620]/15 bg-[#223824] text-[#FAF7F0] shadow-sm">
        <img
          src="/images/real/combo-equipo.jpg"
          alt="Hierbas y mate artesanal argentino"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div className="relative z-10 px-6 py-7 sm:px-8 sm:py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D7C3A3]">
              Herboristería & Tradición Matera
            </span>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-medium leading-tight">
              Guía Botánica de Yuyos para el Mate
            </h1>
            <p className="text-xs sm:text-sm text-[#E5E0D3] leading-relaxed">
              Explorá propiedades medicinales, combinaciones saludables y contraindicaciones reales para cada cebada.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 bg-[#182819]/80 backdrop-blur-xs border border-white/15 rounded-xl px-3 py-2">
            <HeartPulse className="w-4 h-4 text-[#D7C3A3] shrink-0" />
            <select
              value={selectedPathology}
              onChange={(e) => setSelectedPathology(e.target.value)}
              className="text-xs bg-transparent text-[#FAF7F0] focus:outline-none cursor-pointer"
            >
              <option value="" className="text-[#1C1C18]">Filtrar por patología...</option>
              {pathologies.map((p) => (
                <option key={p.id} value={p.id} className="text-[#1C1C18]">
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Buscador y pills de categorías */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F3EFE6] border border-[#1E4620]/12 rounded-xl p-3.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5C6359] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar yuyo o beneficio (digestivo, diabetes, relax)..."
            className="w-full pl-9 pr-3 py-2 bg-[#FAF7F0] border border-[#1E4620]/15 rounded-lg text-xs sm:text-sm text-[#1C1C18] placeholder:text-[#72796F] focus:outline-none focus:border-[#8B5E3C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTag(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                selectedTag === t.id
                  ? 'bg-[#1E4620] text-[#FAF7F0]'
                  : 'bg-[#FAF7F0] border border-[#1E4620]/15 text-[#424940] hover:border-[#1E4620]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {selectedPathology && (
        <div className="rounded-xl bg-[#F5ECD8] border border-[#D8BE8E] p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#8B5E3C] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[#4F3B1B]">
            <p className="font-bold">{pathologies.find((p) => p.id === selectedPathology)?.name}</p>
            <p className="mt-0.5">{pathologies.find((p) => p.id === selectedPathology)?.generalAdvice}</p>
          </div>
        </div>
      )}

      {/* Grilla profesional 2 columnas con pestañas limpias por tarjeta */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredYuyos.map((y) => {
          const activeTab = getTab(y.id);
          const pathInfo = selectedPathology ? y.pathologyStatus?.[selectedPathology] : null;
          const stMeta = pathInfo ? STATUS_STYLE[pathInfo.level] : null;
          const StIcon = stMeta?.icon;

          return (
            <article
              key={y.id}
              className="group bg-[#F3EFE6] rounded-2xl border border-[#1E4620]/14 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#8B5E3C]/50 transition-all"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#E6E1D3] relative">
                  <img
                    src={y.image}
                    alt={y.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />
                  <span className="absolute bottom-3 left-4 text-[11px] font-semibold uppercase tracking-wider text-[#FAF7F0]">
                    {y.category}
                  </span>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <h2 className="font-serif-display text-2xl font-medium text-[#1C1C18] leading-snug">{y.name}</h2>
                    <p className="text-xs italic text-[#5C6359]">
                      {y.scientificName} · {y.origin}
                    </p>
                  </div>

                  {stMeta && StIcon && (
                    <div className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${stMeta.cls}`}>
                      <StIcon className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong>{stMeta.label}:</strong> {pathInfo.note}
                      </div>
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-[#424940] leading-relaxed">{y.description}</p>

                  {/* Pestañas editoriales limpias sin cajas chillonas */}
                  <div className="pt-2">
                    <div className="flex border-b border-[#1E4620]/15 gap-4 text-xs">
                      <button
                        onClick={() => setTab(y.id, 'beneficios')}
                        className={`pb-2 font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          activeTab === 'beneficios'
                            ? 'text-[#1E4620] border-b-2 border-[#1E4620]'
                            : 'text-[#6B7266] hover:text-[#1C1C18]'
                        }`}
                      >
                        Beneficios
                      </button>
                      <button
                        onClick={() => setTab(y.id, 'combinaciones')}
                        className={`pb-2 font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          activeTab === 'combinaciones'
                            ? 'text-[#8B5E3C] border-b-2 border-[#8B5E3C]'
                            : 'text-[#6B7266] hover:text-[#1C1C18]'
                        }`}
                      >
                        Combinaciones
                      </button>
                      <button
                        onClick={() => setTab(y.id, 'contraindicaciones')}
                        className={`pb-2 font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          activeTab === 'contraindicaciones'
                            ? 'text-rose-800 border-b-2 border-rose-800'
                            : 'text-[#6B7266] hover:text-[#1C1C18]'
                        }`}
                      >
                        Contraindicaciones
                      </button>
                    </div>

                    <div className="pt-3 text-xs text-[#2F352E] min-h-[84px] leading-relaxed">
                      {activeTab === 'beneficios' && (
                        <ul className="space-y-1.5">
                          {y.benefits.map((b, i) => (
                            <li key={i}>• {b}</li>
                          ))}
                        </ul>
                      )}

                      {activeTab === 'combinaciones' && (
                        <div className="space-y-2">
                          {y.healthCombinations?.length > 0 ? (
                            y.healthCombinations.map((hc, i) => (
                              <p key={i}>
                                <strong className="text-[#8B5E3C]">{hc.goal} ({hc.combo}):</strong> {hc.detail}
                              </p>
                            ))
                          ) : (
                            <p className="text-[#5C6359]">Combinable con yerbas suaves o cedrón.</p>
                          )}
                        </div>
                      )}

                      {activeTab === 'contraindicaciones' && (
                        <ul className="space-y-1.5 text-rose-900">
                          {y.contraindications.map((c, i) => (
                            <li key={i}>• {c}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#E9E4D6]/60 border-t border-[#1E4620]/10 text-[11px] text-[#424940]">
                💡 {y.usageTip}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
