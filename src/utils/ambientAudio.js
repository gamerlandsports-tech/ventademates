// Motor de audio ambiental suave: Arroyo de montaña / cascada serena + cantos de pájaros del bosque (sin zumbido)

class MountainStreamBirdsongEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.waterGain = null;
    this.birdsGain = null;
    this.musicGain = null;
    this.isRunning = false;
    this.volume = 0.7;
    this.waterMix = 0.7;
    this.birdsMix = 0.85;
    this.musicMix = 0.55;
    this.chordTimer = null;
    this.birdTimer = null;
    this.nodes = [];
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    this.waterGain = this.ctx.createGain();
    this.waterGain.gain.value = this.waterMix;
    this.waterGain.connect(this.masterGain);

    this.birdsGain = this.ctx.createGain();
    this.birdsGain.gain.value = this.birdsMix;
    this.birdsGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicMix;
    this.musicGain.connect(this.masterGain);
  }

  _createSmoothStreamLayer() {
    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);

    // Ruido marrón ultra-suave (sin frecuencias medias estridentes ni zumbido)
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.015 * white) / 1.015;
        data[i] = lastOut * 0.65;
      }
    }

    // Capa 1: Cuerpo profundo y sedoso del arroyo (grave/medio-bajo)
    const bodySource = this.ctx.createBufferSource();
    bodySource.buffer = buffer;
    bodySource.loop = true;

    const bodyLp = this.ctx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.value = 340;

    const bodyGain = this.ctx.createGain();
    bodyGain.gain.value = 0.48;

    bodySource.connect(bodyLp);
    bodyLp.connect(bodyGain);
    bodyGain.connect(this.waterGain);
    bodySource.start();

    // Capa 2: Brisa suave de agua cristalina (sin zumbido, muy aireada)
    const shimmerSource = this.ctx.createBufferSource();
    shimmerSource.buffer = buffer;
    shimmerSource.loop = true;

    const shimmerHp = this.ctx.createBiquadFilter();
    shimmerHp.type = 'highpass';
    shimmerHp.frequency.value = 500;

    const shimmerLp = this.ctx.createBiquadFilter();
    shimmerLp.type = 'lowpass';
    shimmerLp.frequency.value = 1100;

    const shimmerGain = this.ctx.createGain();
    shimmerGain.gain.value = 0.09;

    // Modulación orgánica muy lenta del caudal
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.04;
    lfo.connect(lfoGain);
    lfoGain.connect(shimmerGain.gain);

    shimmerSource.connect(shimmerHp);
    shimmerHp.connect(shimmerLp);
    shimmerLp.connect(shimmerGain);
    shimmerGain.connect(this.waterGain);

    shimmerSource.start();
    lfo.start();
    this.nodes.push(bodySource, shimmerSource, lfo);
  }

  _startForestBirdsong() {
    const sing = () => {
      if (!this.isRunning || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      // Motivos suaves de aves de montaña (flauta natural limpia, sin trino áspero)
      const patterns = [
        [2100, 2550, 2300],
        [2400, 2900],
        [1950, 2250, 2650, 2450],
        [2600, 2350],
      ];
      const motif = patterns[Math.floor(Math.random() * patterns.length)];
      let offset = 0;

      motif.forEach((baseFreq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const startT = now + offset;
        const dur = 0.14 + Math.random() * 0.12;
        const jitter = (Math.random() - 0.5) * 140;
        const fStart = baseFreq + jitter;
        const fEnd = fStart + (Math.random() > 0.5 ? 240 : -160);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(fStart, startT);
        osc.frequency.exponentialRampToValueAtTime(Math.max(1400, fEnd), startT + dur);

        // Envolvente suave y claramente audible
        gain.gain.setValueAtTime(0.0001, startT);
        gain.gain.linearRampToValueAtTime(0.11, startT + dur * 0.3);
        gain.gain.exponentialRampToValueAtTime(0.0001, startT + dur);

        osc.connect(gain);
        gain.connect(this.birdsGain);

        osc.start(startT);
        osc.stop(startT + dur + 0.03);

        offset += dur + 0.09 + Math.random() * 0.08;
      });
    };

    // Primer canto suave al iniciar
    setTimeout(sing, 600);
    this.birdTimer = setInterval(() => {
      if (Math.random() < 0.78) sing();
    }, 3100);
  }

  _startMusicPads() {
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 329.63],
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
    ];
    let step = 0;

    const playChord = () => {
      if (!this.isRunning || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const notes = chords[step % chords.length];
      step++;

      notes.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.value = 460;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 2.2);
        gain.gain.linearRampToValueAtTime(0.055, now + 5.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 8.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + 9.0);
      });
    };

    playChord();
    this.chordTimer = setInterval(playChord, 7800);
  }

  async start() {
    this._initContext();
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Autoplay policy waiting for first user interaction
      }
    }
    if (!this.isRunning) {
      this.isRunning = true;
      this._createSmoothStreamLayer();
      this._startForestBirdsong();
      this._startMusicPads();
    }
    if (this.ctx.state === 'running') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 1.0);
    }
    return this.ctx.state === 'running';
  }

  async resumeIfNeeded() {
    if (!this.isRunning || !this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0001, now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.8);
      return true;
    }
    return this.ctx.state === 'running';
  }

  stop() {
    if (!this.isRunning || !this.ctx) return;
    this.isRunning = false;
    clearInterval(this.chordTimer);
    clearInterval(this.birdTimer);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    setTimeout(() => {
      this.nodes.forEach((n) => {
        try { n.stop(); } catch {}
      });
      this.nodes = [];
    }, 500);
  }

  setVolume(val) {
    this.volume = val;
    if (this.ctx && this.isRunning) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
    }
  }

  setWaterMix(val) {
    this.waterMix = val;
    if (this.waterGain && this.ctx) {
      this.waterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
    }
  }

  setBirdsMix(val) {
    this.birdsMix = val;
    if (this.birdsGain && this.ctx) {
      this.birdsGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
    }
  }

  setMusicMix(val) {
    this.musicMix = val;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
    }
  }
}

export const ambientEngine = new MountainStreamBirdsongEngine();
