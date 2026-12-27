import { resolveCherriStreamUrl } from '../services/cherriMusic';
import type { AudioQualityTier, EQPreset, Track } from '../types/music';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Dual-mode Audio Engine for nori:
 * 1) Streams real full-length audio via x8rr/cherri-v3's Tidal/HiFi mirror resolvers
 *    (native HTML5 <audio> with instant seeking, volume, and MediaSession support)
 *    plus user-imported local MP3/WAV/M4A files.
 * 2) Automatically falls back to the built-in polyphonic Web Audio synthesizer
 *    if playing an offline demo track or if mirrors are unreachable offline.
 */
class NoriAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowEq: BiquadFilterNode | null = null;
  private midEq: BiquadFilterNode | null = null;
  private highEq: BiquadFilterNode | null = null;
  private spatialDelayL: DelayNode | null = null;
  private spatialDelayR: DelayNode | null = null;
  private spatialWet: GainNode | null = null;

  private currentTrack: Track | null = null;
  private isPlaying = false;
  private volume = 0.78;
  private eqPreset: EQPreset = 'off';
  private spatialEnabled = true;
  private audioQuality: AudioQualityTier = 'high-quality';

  // Synth fallback timing
  private synthOffset = 0;
  private synthStartCtxTime = 0;
  private stepTimer: number | null = null;
  private lastScheduledStep = -1;

  // Real HTML5 audio stream element
  private htmlAudio: HTMLAudioElement | null = null;
  private loadGeneration = 0;

  private onEndedCallback: (() => void) | null = null;
  private onLoadingCallback: ((loading: boolean) => void) | null = null;
  private onErrorCallback: ((message: string) => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.lowEq = this.ctx.createBiquadFilter();
      this.lowEq.type = 'lowshelf';
      this.lowEq.frequency.value = 120;

      this.midEq = this.ctx.createBiquadFilter();
      this.midEq.type = 'peaking';
      this.midEq.frequency.value = 1200;
      this.midEq.Q.value = 1.0;

      this.highEq = this.ctx.createBiquadFilter();
      this.highEq.type = 'highshelf';
      this.highEq.frequency.value = 6500;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.55;

      this.spatialDelayL = this.ctx.createDelay(0.5);
      this.spatialDelayL.delayTime.value = 0.14;
      this.spatialDelayR = this.ctx.createDelay(0.5);
      this.spatialDelayR.delayTime.value = 0.21;

      const panL = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const panR = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (panL) panL.pan.value = -0.55;
      if (panR) panR.pan.value = 0.55;

      this.spatialWet = this.ctx.createGain();
      this.spatialWet.gain.value = this.spatialEnabled ? 0.22 : 0.0;

      this.lowEq.connect(this.midEq);
      this.midEq.connect(this.highEq);
      this.highEq.connect(this.masterGain);

      this.highEq.connect(this.spatialDelayL);
      this.highEq.connect(this.spatialDelayR);
      if (panL && panR) {
        this.spatialDelayL.connect(panL);
        this.spatialDelayR.connect(panR);
        panL.connect(this.spatialWet);
        panR.connect(this.spatialWet);
      } else {
        this.spatialDelayL.connect(this.spatialWet);
        this.spatialDelayR.connect(this.spatialWet);
      }
      this.spatialWet.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyEQ(this.eqPreset);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setOnEnded(cb: () => void): void {
    this.onEndedCallback = cb;
  }

  public setOnLoading(cb: (loading: boolean) => void): void {
    this.onLoadingCallback = cb;
  }

  public setOnError(cb: (msg: string) => void): void {
    this.onErrorCallback = cb;
  }

  public setQuality(tier: AudioQualityTier): void {
    this.audioQuality = tier;
  }

  private teardownHtmlAudio(): void {
    if (this.htmlAudio) {
      this.htmlAudio.onended = null;
      this.htmlAudio.onerror = null;
      this.htmlAudio.oncanplay = null;
      this.htmlAudio.pause();
      this.htmlAudio.src = '';
      this.htmlAudio = null;
    }
  }

  public loadTrack(track: Track, autoPlay: boolean): void {
    const gen = ++this.loadGeneration;
    this.stopScheduler();
    this.teardownHtmlAudio();

    this.currentTrack = track;
    this.synthOffset = 0;
    this.lastScheduledStep = -1;

    // 1. Direct local/explicit audio URL
    if (track.audioUrl) {
      this.attachHtmlAudio(track.audioUrl, autoPlay, gen);
      return;
    }

    // 2. Live x8rr/cherri-v3 Tidal mirror stream
    if (track.tidalId) {
      this.isPlaying = autoPlay;
      if (!autoPlay) {
        this.onLoadingCallback?.(false);
        return;
      }
      this.resolveAndPlayTidal(track, gen);
      return;
    }

    // 3. Offline curated track -> polyphonic synth engine
    this.onLoadingCallback?.(false);
    if (autoPlay) {
      this.playSynth();
    } else {
      this.isPlaying = false;
    }
  }

  private attachHtmlAudio(url: string, autoPlay: boolean, gen: number): void {
    if (gen !== this.loadGeneration) return;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    audio.volume = this.volume;

    audio.oncanplay = () => {
      if (gen !== this.loadGeneration) return;
      this.onLoadingCallback?.(false);
    };

    audio.onended = () => {
      if (gen !== this.loadGeneration) return;
      this.isPlaying = false;
      this.onEndedCallback?.();
    };

    audio.onerror = () => {
      if (gen !== this.loadGeneration) return;
      this.onLoadingCallback?.(false);
      this.onErrorCallback?.('Stream unavailable — switching to offline audio');
      this.teardownHtmlAudio();
      if (this.isPlaying) {
        this.playSynth();
      }
    };

    this.htmlAudio = audio;

    if (autoPlay) {
      this.isPlaying = true;
      void audio.play().catch(() => {
        this.onLoadingCallback?.(false);
      });
    } else {
      this.isPlaying = false;
      this.onLoadingCallback?.(false);
    }
  }

  private resolveAndPlayTidal(track: Track, gen: number): void {
    if (!track.tidalId) return;
    this.onLoadingCallback?.(true);

    void resolveCherriStreamUrl(track.tidalId, this.audioQuality)
      .then((resolved) => {
        if (gen !== this.loadGeneration) return;
        this.attachHtmlAudio(resolved.url, this.isPlaying, gen);
      })
      .catch(() => {
        if (gen !== this.loadGeneration) return;
        this.onLoadingCallback?.(false);
        this.onErrorCallback?.('Mirrors offline — playing built-in audio preview');
        if (this.isPlaying) {
          this.playSynth();
        }
      });
  }

  private playSynth(): void {
    if (!this.currentTrack) return;
    const ctx = this.ensureContext();
    this.isPlaying = true;
    if (ctx) {
      this.synthStartCtxTime = ctx.currentTime - this.synthOffset;
    } else {
      this.synthStartCtxTime = performance.now() / 1000 - this.synthOffset;
    }
    this.lastScheduledStep = -1;
    this.startScheduler();
  }

  public play(): void {
    if (!this.currentTrack) return;

    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
      this.isPlaying = true;
      void this.htmlAudio.play().catch(() => {});
      return;
    }

    // If a Tidal track was loaded paused and now user hits Play, resolve stream now
    if (this.currentTrack.tidalId && !this.htmlAudio) {
      const gen = ++this.loadGeneration;
      this.isPlaying = true;
      this.resolveAndPlayTidal(this.currentTrack, gen);
      return;
    }

    if (!this.isPlaying) {
      this.playSynth();
    }
  }

  public pause(): void {
    if (!this.isPlaying) return;
    this.synthOffset = this.getCurrentTime();
    this.isPlaying = false;
    this.stopScheduler();
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
  }

  public seek(seconds: number): void {
    if (!this.currentTrack) return;
    const maxDur =
      this.htmlAudio && Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0
        ? this.htmlAudio.duration
        : this.currentTrack.duration;
    const clamped = Math.max(0, Math.min(seconds, maxDur));
    this.synthOffset = clamped;
    this.lastScheduledStep = -1;

    if (this.htmlAudio) {
      try {
        this.htmlAudio.currentTime = clamped;
      } catch {
        // Ignore seek before metadata ready
      }
      return;
    }

    if (this.ctx) {
      this.synthStartCtxTime = this.ctx.currentTime - clamped;
    } else {
      this.synthStartCtxTime = performance.now() / 1000 - clamped;
    }
  }

  public getCurrentTime(): number {
    if (!this.currentTrack) return 0;
    if (this.htmlAudio) {
      return this.htmlAudio.currentTime || 0;
    }
    if (!this.isPlaying) return this.synthOffset;
    const now = this.ctx ? this.ctx.currentTime : performance.now() / 1000;
    const elapsed = Math.max(0, now - this.synthStartCtxTime);
    if (elapsed >= this.currentTrack.duration) {
      this.synthOffset = this.currentTrack.duration;
      this.isPlaying = false;
      this.stopScheduler();
      queueMicrotask(() => this.onEndedCallback?.());
      return this.currentTrack.duration;
    }
    return elapsed;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.55, this.ctx.currentTime, 0.02);
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
  }

  public setSpatialAudio(enabled: boolean): void {
    this.spatialEnabled = enabled;
    if (this.spatialWet && this.ctx) {
      this.spatialWet.gain.setTargetAtTime(enabled ? 0.24 : 0.0, this.ctx.currentTime, 0.08);
    }
  }

  public applyEQ(preset: EQPreset): void {
    this.eqPreset = preset;
    if (!this.ctx || !this.lowEq || !this.midEq || !this.highEq) return;

    const gains: Record<EQPreset, [number, number, number]> = {
      off: [0, 0, 0],
      'late-night': [3.5, -1.5, -2.5],
      'bass-booster': [6.5, 0.5, 1.0],
      'vocal-clarity': [-1.5, 4.5, 2.5],
      acoustic: [2.0, 1.5, 3.5],
    };

    const [low, mid, high] = gains[preset];
    const t = this.ctx.currentTime;
    this.lowEq.gain.setTargetAtTime(low, t, 0.05);
    this.midEq.gain.setTargetAtTime(mid, t, 0.05);
    this.highEq.gain.setTargetAtTime(high, t, 0.05);
  }

  private startScheduler(): void {
    this.stopScheduler();
    this.tickSynth();
    this.stepTimer = window.setInterval(() => this.tickSynth(), 65);
  }

  private stopScheduler(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private tickSynth(): void {
    if (!this.isPlaying || !this.currentTrack || !this.ctx || !this.lowEq) return;
    if (this.ctx.state !== 'running') return;

    const recipe = this.currentTrack.synth;
    const currentPos = this.getCurrentTime();
    const eighthDur = 60 / recipe.bpm / 2;
    const stepIndex = Math.floor(currentPos / eighthDur);

    if (stepIndex === this.lastScheduledStep) return;
    this.lastScheduledStep = stepIndex;

    const now = this.ctx.currentTime + 0.02;
    const barIndex = Math.floor(stepIndex / 8);
    const stepInBar = stepIndex % 8;
    const chord = recipe.chords[barIndex % recipe.chords.length];

    if (stepInBar === 0) {
      this.playChord(chord, now, eighthDur * 7.6, recipe.flavor, recipe.warmth);
      this.playBass(chord[0] - 12, now, eighthDur * 4.0);
    } else if (stepInBar === 4 && recipe.percussion > 0.4) {
      this.playBass(chord[0] - 12, now, eighthDur * 3.5);
    }

    const melodyPattern = [0, 2, 3, 5, 6];
    if (melodyPattern.includes(stepInBar)) {
      const noteIdx = (barIndex * 2 + stepInBar) % recipe.melody.length;
      const midi = recipe.melody[noteIdx];
      this.playMelodyNote(midi, now, eighthDur * 2.4, recipe.flavor, recipe.warmth);
    }

    if (recipe.percussion > 0.15) {
      if (stepInBar === 0 || (recipe.percussion > 0.6 && stepInBar === 4)) {
        this.playKick(now, recipe.percussion * 0.24);
      }
      if (stepInBar === 2 || stepInBar === 6) {
        this.playSoftHat(now, recipe.percussion * 0.06);
      }
    }
  }

  private playChord(
    notes: number[],
    startTime: number,
    duration: number,
    flavor: Track['synth']['flavor'],
    warmth: number
  ): void {
    if (!this.ctx || !this.lowEq) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(warmth * 0.65, startTime);
    filter.frequency.exponentialRampToValueAtTime(warmth, startTime + 0.45);
    filter.frequency.exponentialRampToValueAtTime(warmth * 0.45, startTime + duration);

    const env = this.ctx.createGain();
    const peak = flavor === 'pad' ? 0.11 : 0.085;
    const attack = flavor === 'pad' ? 0.45 : 0.06;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + attack);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    filter.connect(env);
    env.connect(this.lowEq);

    const oscType: OscillatorType =
      flavor === 'pulse' ? 'sawtooth' : flavor === 'brass' ? 'triangle' : 'sine';

    notes.forEach((midi, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? oscType : 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(midi), startTime);
      osc.detune.setValueAtTime((i - 1.5) * 4.5, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    });
  }

  private playBass(midi: number, startTime: number, duration: number): void {
    if (!this.ctx || !this.lowEq) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFreq(Math.max(30, midi)), startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.16, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(this.lowEq);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playMelodyNote(
    midi: number,
    startTime: number,
    duration: number,
    flavor: Track['synth']['flavor'],
    warmth: number
  ): void {
    if (!this.ctx || !this.lowEq) return;
    const osc = this.ctx.createOscillator();
    osc.type = flavor === 'acoustic' || flavor === 'pluck' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(midiToFreq(midi), startTime);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(3400, warmth * 1.45);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.065, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.lowEq);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.06);
  }

  private playKick(startTime: number, level: number): void {
    if (!this.ctx || !this.lowEq) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);

    osc.connect(gain);
    gain.connect(this.lowEq);
    osc.start(startTime);
    osc.stop(startTime + 0.24);
  }

  private playSoftHat(startTime: number, level: number): void {
    if (!this.ctx || !this.lowEq) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 0.045);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.lowEq);
    noise.start(startTime);
  }
}

export const audioEngine = new NoriAudioEngine();

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 10): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported platforms
    }
  }
}
