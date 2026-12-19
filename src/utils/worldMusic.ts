import { WorldId } from '../game/types';

export type MusicTrackId = WorldId | 'title' | 'bug_hunt';

export type LeadInstrument =
  | 'flute'
  | 'marimba'
  | 'lute'
  | 'glockenspiel'
  | 'kalimba'
  | 'guitar'
  | 'vibraphone'
  | 'celesta'
  | 'space_pad'
  | 'synth_brass'
  | 'title_bell'
  | 'detective_pizz';

export interface MusicThemeDef {
  id: MusicTrackId;
  titleHe: string;
  instrumentLabelHe: string;
  bpm: number;
  leadInstrument: LeadInstrument;
  bassWave: OscillatorType;
  /** MIDI note numbers (0 = rest) for 16-step eighth-note melody loop */
  melody: number[];
  /** MIDI note numbers (0 = rest) for 16-step bass/harmony accompaniment */
  bass: number[];
  /** Optional subtle pulse/percussion steps (1 = soft woodblock/tick, 2 = soft shaker/drum) */
  rhythm?: number[];
}

export const WORLD_MUSIC_THEMES: Record<MusicTrackId, MusicThemeDef> = {
  title: {
    id: 'title',
    titleHe: 'שיר הפתיחה של קודי',
    instrumentLabelHe: 'פעמוני הרפתקה ונבל',
    bpm: 112,
    leadInstrument: 'title_bell',
    bassWave: 'sine',
    melody: [72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 79, 81, 79, 0, 76, 0],
    bass: [48, 0, 0, 0, 55, 0, 0, 0, 50, 0, 0, 0, 55, 0, 52, 0],
  },
  meadow: {
    id: 'meadow',
    titleHe: 'עמק הצעדים',
    instrumentLabelHe: 'חליל ונבל אביבי',
    bpm: 108,
    leadInstrument: 'flute',
    bassWave: 'sine',
    melody: [72, 74, 76, 0, 79, 0, 76, 74, 72, 0, 69, 72, 74, 0, 76, 0],
    bass: [48, 0, 55, 0, 52, 0, 55, 0, 45, 0, 52, 0, 50, 0, 55, 0],
  },
  bridge: {
    id: 'bridge',
    titleHe: 'גשר הלולאות',
    instrumentLabelHe: 'מרימבה וקצב עץ',
    bpm: 116,
    leadInstrument: 'marimba',
    bassWave: 'triangle',
    melody: [67, 71, 74, 71, 79, 0, 74, 71, 69, 72, 76, 72, 74, 0, 71, 0],
    bass: [43, 0, 50, 0, 43, 0, 50, 0, 45, 0, 52, 0, 50, 0, 47, 0],
    rhythm: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
  },
  citadel: {
    id: 'citadel',
    titleHe: 'מבצר התנאים',
    instrumentLabelHe: 'לאוטה וחלילית טירה',
    bpm: 104,
    leadInstrument: 'lute',
    bassWave: 'triangle',
    melody: [62, 0, 65, 69, 74, 72, 69, 0, 67, 0, 69, 65, 64, 0, 62, 0],
    bass: [50, 0, 0, 0, 48, 0, 0, 0, 46, 0, 0, 0, 45, 0, 50, 0],
  },
  glacier: {
    id: 'glacier',
    titleHe: 'פסגות הקרח והטלפורט',
    instrumentLabelHe: 'גלוקנשפיל ופעמוני קרח',
    bpm: 96,
    leadInstrument: 'glockenspiel',
    bassWave: 'sine',
    melody: [81, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 74, 76, 0],
    bass: [45, 0, 0, 52, 48, 0, 0, 55, 43, 0, 0, 50, 45, 0, 0, 0],
  },
  jungle: {
    id: 'jungle',
    titleHe: 'ג׳ונגל הפונקציות',
    instrumentLabelHe: 'קלימבה ותופי עץ',
    bpm: 118,
    leadInstrument: 'kalimba',
    bassWave: 'triangle',
    melody: [65, 69, 72, 0, 74, 72, 69, 65, 67, 72, 74, 0, 77, 74, 72, 0],
    bass: [41, 0, 48, 0, 46, 0, 48, 0, 43, 0, 50, 0, 48, 0, 41, 0],
    rhythm: [2, 0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 0, 2, 0, 1, 1],
  },
  canyon: {
    id: 'canyon',
    titleHe: 'קניון ההחלטות',
    instrumentLabelHe: 'גיטרה אקוסטית וחליל מדבר',
    bpm: 106,
    leadInstrument: 'guitar',
    bassWave: 'triangle',
    melody: [64, 0, 67, 71, 76, 0, 74, 71, 67, 69, 71, 0, 67, 64, 62, 0],
    bass: [40, 0, 47, 0, 40, 0, 47, 0, 43, 0, 50, 0, 47, 0, 40, 0],
  },
  coral: {
    id: 'coral',
    titleHe: 'שונית האלמוגים',
    instrumentLabelHe: 'ויברפון תת-ימי וגלים',
    bpm: 98,
    leadInstrument: 'vibraphone',
    bassWave: 'sine',
    melody: [75, 0, 70, 72, 75, 0, 79, 0, 77, 0, 74, 70, 72, 0, 75, 0],
    bass: [51, 0, 0, 0, 46, 0, 0, 0, 48, 0, 0, 0, 46, 0, 51, 0],
  },
  clockwork: {
    id: 'clockwork',
    titleHe: 'מגדל השעונים',
    instrumentLabelHe: 'תיבת נגינה ותקתוק שעון',
    bpm: 122,
    leadInstrument: 'celesta',
    bassWave: 'triangle',
    melody: [74, 78, 81, 78, 86, 81, 78, 74, 76, 79, 83, 79, 81, 78, 74, 0],
    bass: [50, 0, 57, 0, 50, 0, 57, 0, 52, 0, 59, 0, 57, 0, 50, 0],
    rhythm: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  nebula: {
    id: 'nebula',
    titleHe: 'ערפילית הכוכבים',
    instrumentLabelHe: 'סינתיסייזר חללי ונצנוצי כוכבים',
    bpm: 92,
    leadInstrument: 'space_pad',
    bassWave: 'sine',
    melody: [71, 0, 78, 0, 81, 0, 78, 74, 73, 0, 76, 0, 78, 0, 71, 0],
    bass: [47, 0, 0, 0, 50, 0, 0, 0, 49, 0, 0, 0, 42, 0, 47, 0],
  },
  core: {
    id: 'core',
    titleHe: 'ליבת האלגוריתמים',
    instrumentLabelHe: 'סינת׳ הירואי ובס אנרגטי',
    bpm: 124,
    leadInstrument: 'synth_brass',
    bassWave: 'sawtooth',
    melody: [72, 0, 75, 79, 84, 0, 79, 75, 77, 0, 79, 82, 84, 0, 79, 0],
    bass: [48, 48, 0, 48, 46, 46, 0, 46, 44, 44, 0, 44, 43, 0, 47, 0],
    rhythm: [2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 1, 2, 0],
  },
  bug_hunt: {
    id: 'bug_hunt',
    titleHe: 'מעבדת בלש הבאגים',
    instrumentLabelHe: 'פיקצ׳יקטו בלשי ומסתורי',
    bpm: 110,
    leadInstrument: 'detective_pizz',
    bassWave: 'triangle',
    melody: [69, 0, 72, 0, 75, 76, 72, 0, 69, 0, 68, 0, 69, 0, 0, 0],
    bass: [45, 0, 0, 45, 48, 0, 0, 48, 47, 0, 46, 0, 45, 0, 52, 0],
    rhythm: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0],
  },
};

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class WorldMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private stepIndex = 0;

  private _trackId: MusicTrackId = 'title';
  private _volume = 0.45;
  private _muted = false;
  private _ducked = false;
  private _unlocked = false;

  public get trackId(): MusicTrackId {
    return this._trackId;
  }

  public get currentTheme(): MusicThemeDef {
    return WORLD_MUSIC_THEMES[this._trackId];
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.computeEffectiveGain();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private computeEffectiveGain(): number {
    if (this._muted || this._volume <= 0) return 0;
    const base = this._volume * 0.24; // Gentle background bed so SFX & narration shine
    return this._ducked ? base * 0.24 : base;
  }

  private applyGainSmooth(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.computeEffectiveGain();
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(target, now + 0.16);
    } catch {
      this.masterGain.gain.value = target;
    }
  }

  /** Must be triggered after first user pointer/keyboard gesture to satisfy browser autoplay rules */
  public unlock(): void {
    this._unlocked = true;
    if (!this._muted && this._volume > 0) {
      this.startLoop();
    }
  }

  public setVolume(vol: number): void {
    this._volume = Math.max(0, Math.min(1, vol));
    this.applyGainSmooth();
    if (this._unlocked && !this._muted && this._volume > 0 && this.timerId === null) {
      this.startLoop();
    } else if ((this._muted || this._volume <= 0) && this.timerId !== null) {
      this.stopLoop();
    }
  }

  public setMuted(muted: boolean): void {
    this._muted = muted;
    this.applyGainSmooth();
    if (muted) {
      this.stopLoop();
    } else if (this._unlocked && this._volume > 0) {
      this.startLoop();
    }
  }

  public setDucked(ducked: boolean): void {
    if (this._ducked === ducked) return;
    this._ducked = ducked;
    this.applyGainSmooth();
  }

  public setTrack(trackId: MusicTrackId): void {
    if (this._trackId === trackId) return;
    this._trackId = trackId;
    this.stepIndex = 0;
    if (this.timerId !== null) {
      this.stopLoop();
      if (this._unlocked && !this._muted && this._volume > 0) {
        this.startLoop();
      }
    }
  }

  private startLoop(): void {
    if (typeof window === 'undefined' || this.timerId !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.applyGainSmooth();
    const theme = WORLD_MUSIC_THEMES[this._trackId];
    const stepMs = Math.round(((60 / theme.bpm) / 2) * 1000); // Eighth-note pulse

    this.playStep(theme, this.stepIndex);
    this.stepIndex = (this.stepIndex + 1) % theme.melody.length;

    this.timerId = window.setInterval(() => {
      if (this._muted || this._volume <= 0) return;
      const activeTheme = WORLD_MUSIC_THEMES[this._trackId];
      this.playStep(activeTheme, this.stepIndex);
      this.stepIndex = (this.stepIndex + 1) % activeTheme.melody.length;
    }, stepMs);
  }

  public stopLoop(): void {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private playStep(theme: MusicThemeDef, step: number): void {
    const ctx = this.ctx;
    const out = this.masterGain;
    if (!ctx || !out || ctx.state !== 'running') return;

    const now = ctx.currentTime + 0.015;
    const stepSec = (60 / theme.bpm) / 2;

    const leadMidi = theme.melody[step % theme.melody.length];
    if (leadMidi > 0) {
      this.triggerLeadVoice(ctx, out, theme.leadInstrument, midiToFreq(leadMidi), now, stepSec);
    }

    const bassMidi = theme.bass[step % theme.bass.length];
    if (bassMidi > 0) {
      this.triggerBassVoice(ctx, out, theme.bassWave, midiToFreq(bassMidi), now, stepSec * 1.8);
    }

    const perc = theme.rhythm?.[step % theme.rhythm.length] ?? 0;
    if (perc > 0) {
      this.triggerPercussion(ctx, out, perc, now);
    }
  }

  private triggerLeadVoice(
    ctx: AudioContext,
    dest: AudioNode,
    inst: LeadInstrument,
    freq: number,
    now: number,
    stepSec: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    let duration = stepSec * 1.1;
    let peak = 0.42;

    switch (inst) {
      case 'flute':
        osc.type = 'sine';
        duration = stepSec * 1.5;
        peak = 0.45;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        break;
      case 'marimba':
      case 'kalimba':
        osc.type = 'triangle';
        duration = stepSec * 0.72;
        peak = 0.5;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        break;
      case 'lute':
      case 'guitar':
      case 'detective_pizz':
        osc.type = 'triangle';
        duration = inst === 'detective_pizz' ? stepSec * 0.45 : stepSec * 0.95;
        peak = 0.42;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        break;
      case 'glockenspiel':
      case 'celesta':
      case 'title_bell': {
        osc.type = 'sine';
        duration = stepSec * 1.35;
        peak = 0.34;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        // Bell shimmer overtone (2x harmonic)
        const overtone = ctx.createOscillator();
        const overGain = ctx.createGain();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(0.001, now);
        overGain.gain.linearRampToValueAtTime(peak * 0.28, now + 0.005);
        overGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.65);
        overtone.connect(overGain);
        overGain.connect(dest);
        overtone.start(now);
        overtone.stop(now + duration * 0.7);
        break;
      }
      case 'vibraphone':
      case 'space_pad':
        osc.type = 'sine';
        duration = stepSec * 2.0;
        peak = 0.36;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        break;
      case 'synth_brass': {
        osc.type = 'sawtooth';
        duration = stepSec * 0.85;
        peak = 0.24;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(520, now + duration);

        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + duration + 0.02);
        return;
      }
    }

    osc.frequency.setValueAtTime(freq, now);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private triggerBassVoice(
    ctx: AudioContext,
    dest: AudioNode,
    wave: OscillatorType,
    freq: number,
    now: number,
    duration: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const peak = wave === 'sawtooth' ? 0.22 : 0.34;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private triggerPercussion(
    ctx: AudioContext,
    dest: AudioNode,
    type: number,
    now: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (type === 1) {
      // Soft woodblock / clock tick
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.05);
    } else {
      // Soft jungle / core hand-drum thump
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }
}

export const worldMusic = new WorldMusicEngine();
