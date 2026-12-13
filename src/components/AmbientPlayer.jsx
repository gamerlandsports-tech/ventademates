import { useEffect, useState } from 'react';
import { Bird, Volume2, VolumeX, SlidersHorizontal } from 'lucide-react';
import { ambientEngine } from '../utils/ambientAudio';

export default function AmbientPlayer() {
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [waterMix, setWaterMix] = useState(0.7);
  const [birdsMix, setBirdsMix] = useState(0.85);
  const [musicMix, setMusicMix] = useState(0.55);
  const [openMix, setOpenMix] = useState(false);

  useEffect(() => {
    let active = true;
    if (enabled) {
      ambientEngine.start();
    }
    const unlock = async () => {
      if (!active || !enabled) return;
      const running = await ambientEngine.resumeIfNeeded();
      if (running) {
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
      active = false;
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [enabled]);

  const togglePlay = async () => {
    if (enabled) {
      ambientEngine.stop();
      setEnabled(false);
    } else {
      setEnabled(true);
      await ambientEngine.start();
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
        title="Mezclador de arroyo, pájaros y música"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
      </button>

      {openMix && (
        <div className="absolute right-0 top-11 z-50 w-64 bg-[#FAF7F0] rounded-xl shadow-xl border border-[#1E4620]/20 p-4 text-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E4620]/10 pb-2">
            <span className="font-semibold text-[#1E4620] flex items-center gap-1.5">
              <Bird className="w-3.5 h-3.5" /> Ambiente Natural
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
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                ambientEngine.setVolume(v);
              }}
              className="w-full accent-[#1E4620]"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-stone-700">
              <span>💧 Arroyo Suave</span>
              <span>{Math.round(waterMix * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={waterMix}
              onChange={(e) => {
                const v = Number(e.target.value);
                setWaterMix(v);
                ambientEngine.setWaterMix(v);
              }}
              className="w-full accent-[#1E4620]"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-stone-700">
              <span>🐦 Cantos de Pájaros</span>
              <span>{Math.round(birdsMix * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={birdsMix}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBirdsMix(v);
                ambientEngine.setBirdsMix(v);
              }}
              className="w-full accent-[#1E4620]"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-stone-700">
              <span>🎹 Música Suave</span>
              <span>{Math.round(musicMix * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={musicMix}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMusicMix(v);
                ambientEngine.setMusicMix(v);
              }}
              className="w-full accent-[#1E4620]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
