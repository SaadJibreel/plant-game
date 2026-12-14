import type { WeatherMood } from './types';

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private muted = false;
  private paused = false;
  private weather: WeatherMood = 'rain';
  private initialized = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);
      this.setupRainLoop();
      this.initialized = true;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private setupRainLoop(): void {
    if (!this.ctx || !this.masterGain || this.rainSource) return;

    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish warm rain noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.06) * 0.25;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 950;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.rainSource = source;
    this.rainFilter = filter;
    this.rainGain = gain;
    this.updateAmbientGain();
  }

  private updateAmbientGain(): void {
    if (!this.ctx || !this.rainGain || !this.rainFilter) return;
    const now = this.ctx.currentTime;
    const targetVol =
      this.muted || this.paused
        ? 0
        : this.weather === 'rain'
        ? 0.14
        : this.weather === 'mist'
        ? 0.07
        : this.weather === 'golden'
        ? 0.035
        : 0.04;

    const targetFreq =
      this.weather === 'rain'
        ? 1100
        : this.weather === 'mist'
        ? 650
        : 480;

    this.rainGain.gain.setTargetAtTime(targetVol, now, 0.25);
    this.rainFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);
  }

  public unlock(): void {
    this.ensureContext();
    this.updateAmbientGain();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.7,
        this.ctx.currentTime,
        0.05
      );
    }
    this.updateAmbientGain();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.updateAmbientGain();
  }

  public setWeather(weather: WeatherMood): void {
    this.weather = weather;
    this.updateAmbientGain();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    slideTo?: number
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Subtle pitch variance +-6%
    const pitchVar = 0.94 + Math.random() * 0.12;
    const f0 = freq * pitchVar;
    osc.type = type;
    osc.frequency.setValueAtTime(f0, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, slideTo * pitchVar),
        start + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  public playPlant(): void {
    this.playTone(190, 0.09, 'triangle', 0.12, 0, 120);
    this.playTone(392, 0.14, 'sine', 0.08, 0.04);
  }

  public playWater(): void {
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'sine', 0.065, idx * 0.045, n * 1.12);
    });
  }

  public playMovePick(): void {
    this.playTone(280, 0.1, 'triangle', 0.09, 0, 340);
  }

  public playMovePlace(): void {
    this.playTone(240, 0.11, 'triangle', 0.11, 0, 170);
    this.playTone(440, 0.12, 'sine', 0.05, 0.02);
  }

  public playHarvest(): void {
    this.playTone(587.33, 0.18, 'sine', 0.1, 0);
    this.playTone(783.99, 0.24, 'sine', 0.09, 0.07);
    this.playTone(1046.5, 0.3, 'triangle', 0.06, 0.14);
  }

  public playBloomReady(): void {
    this.playTone(880, 0.25, 'sine', 0.05, 0);
    this.playTone(1174.66, 0.32, 'sine', 0.045, 0.09);
  }

  public playOrderComplete(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, i) => {
      this.playTone(n, 0.32, 'sine', 0.09, i * 0.08);
    });
  }

  public playSeasonComplete(): void {
    const arpeggio = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    arpeggio.forEach((n, i) => {
      this.playTone(n, 0.48, 'sine', 0.09, i * 0.085);
    });
  }

  public playPurr(): void {
    this.playTone(112, 0.28, 'sine', 0.08, 0, 98);
    this.playTone(124, 0.26, 'triangle', 0.04, 0.16, 105);
  }

  public playTeaSip(): void {
    this.playTone(698.46, 0.16, 'sine', 0.07, 0);
    this.playTone(880, 0.22, 'sine', 0.05, 0.08);
  }

  public dispose(): void {
    if (this.rainSource) {
      try {
        this.rainSource.stop();
      } catch {
        // ignore
      }
      this.rainSource = null;
    }
    if (this.ctx && this.initialized) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.initialized = false;
    }
  }
}

export const cozyAudio = new CozyAudioEngine();
