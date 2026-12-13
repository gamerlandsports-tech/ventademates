import { useEffect, useRef, useState } from 'react';
import { Bird, Volume2, VolumeX, SlidersHorizontal } from 'lucide-react';

export default function AmbientPlayer() {
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(0.65);
  const [waterMix, setWaterMix] = useState(0.6);
  const [birdsMix, setBirdsMix] = useState(0.85);
  const [openMix, setOpenMix] = useState(false);

  const creekRef = useRef(null);
  const birdsRef = useRef(null);

  useEffect(() => {
    const creek = new Audio('/audio/creek.ogg');
    const birds = new Audio('/audio/birds.ogg');
    creek.loop = true;
    birds.loop = true;
    creek.volume = volume * waterMix;
    birds.volume = volume * birdsMix;
    creekRef.current = creek;
    birdsRef.current = birds;

    const tryPlay = async () => {
      try {
        await Promise.all([creek.play(), birds.play()]);
        return true;
      } catch {
        return false;
      }
    };

    tryPlay();

    const unlock = async () => {
      if (!enabled) return;
      const ok = await tryPlay();
      if (ok) {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('touchstart', unlock);
        window.removeEventListener('click', unlock);
        window.removeEventListener('keydown', unlock);
      }
    };

    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchstart', unlock);
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      creek.pause();
      birds.pause();
    };
  }, []);

  useEffect(() => {
    if (creekRef.current) creekRef.current.volume = enabled ? volume * waterMix : 0;
    if (birdsRef.current) birdsRef.current.volume = enabled ? volume * birdsMix : 0;
  }, [enabled, volume, waterMix, birdsMix]);

  const togglePlay = async () => {
    const next = !enabled;
    setEnabled(next);
    if (next) {
      try {
        await creekRef.current?.play();
        await birdsRef.current?.play();
      } catch {}
    } else {
      creekRef.current?.pause();
      birdsRef.current?.pause();
    }
  };

  return (
    <div className="relative flex items-center gap-1.5">
      <button
        onClick={togglePlay}
        className={`p-2 rounded-full border transition-all cursor-pointer ${
          enabled
            ? 'bg-[#1E4620] text-[#FAF7F0] border-[#1E4620]'
            : 'bg-[#F2EDE2] text-[#1E4620] border-[#1E4620]/20 hover:bg-[#EAE3D3]'
        }`}
        title={enabled ? 'Silenciar sonido ambiental' : 'Activar sonido ambiental'}
        aria-label={enabled ? 'Silenciar sonido ambiental' : 'Activar sonido ambiental'}
      >
        {enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
      </button>

      <button
        onClick={() => setOpenMix((v) => !v)}
        className="p-2 rounded-full bg-[#F2EDE2] text-[#1E4620] border border-[#1E4620]/20 hover:bg-[#EAE3D3] cursor-pointer"
        title="Mezclador de arroyo y pájaros"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
      </button>

      {openMix && (
        <div className="absolute right-0 top-11 z-50 w-64 bg-[#FAF7F0] rounded-xl shadow-xl border border-[#1E4620]/20 p-4 text-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E4620]/10 pb-2">
            <span className="font-semibold text-[#1E4620] flex items-center gap-1.5">
              <Bird className="w-3.5 h-3.5" /> Sonido Real del Bosque
            </span>
            <button onClick={() => setOpenMix(false)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
              ✕
            </button>
          </div>
          <div>
            <div className="flex justify-between mb-1 text-stone-700">
              <span>Volumen General</span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-[#1E4620]"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-stone-700">
              <span>💧 Arroyo de Agua</span>
              <span>{Math.round(waterMix * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={waterMix}
              onChange={(e) => setWaterMix(Number(e.target.value))}
              className="w-full accent-[#1E4620]"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-stone-700">
              <span>🐦 Pájaros del Bosque</span>
              <span>{Math.round(birdsMix * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={birdsMix}
              onChange={(e) => setBirdsMix(Number(e.target.value))}
              className="w-full accent-[#1E4620]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
