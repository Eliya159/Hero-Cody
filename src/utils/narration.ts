/**
 * Hebrew Voice Narration Service (Client-side Web Speech API)
 * Provides gentle kid-friendly Hebrew narration for level stories, hints, and Code Book entries.
 * Respects mute state, safely cancels overlapping utterances, and degrades gracefully if unsupported.
 */

export type NarrationListener = (speakingId: string | null) => void;

export interface SpeechSynthLike {
  cancel: () => void;
  speak: (utterance: SpeechSynthesisUtterance) => void;
  getVoices?: () => SpeechSynthesisVoice[];
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export function selectHebrewVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const exact = voices.find((v) => v.lang.toLowerCase() === 'he-il');
  if (exact) return exact;
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith('he'));
  if (prefix) return prefix;
  const byName = voices.find((v) => /hebrew|עברית|carmit|asaf/i.test(v.name));
  return byName ?? null;
}

export class HebrewNarrator {
  private _muted = false;
  private _volume = 0.95;
  private _speakingId: string | null = null;
  private listeners = new Set<NarrationListener>();
  private cachedVoice: SpeechSynthesisVoice | null = null;
  private synthOverride?: SpeechSynthLike | null;
  private utteranceFactory?: (text: string) => SpeechSynthesisUtterance;

  constructor(
    synthOverride?: SpeechSynthLike | null,
    utteranceFactory?: (text: string) => SpeechSynthesisUtterance
  ) {
    this.synthOverride = synthOverride;
    this.utteranceFactory = utteranceFactory;
    this.refreshVoices();

    const synth = this.getSynth();
    if (synth && typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', () => this.refreshVoices());
    }
  }

  private getSynth(): SpeechSynthLike | null {
    if (this.synthOverride !== undefined) {
      return this.synthOverride;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    return window.speechSynthesis;
  }

  public isSupported(): boolean {
    const synth = this.getSynth();
    if (!synth) return false;
    if (this.utteranceFactory) return true;
    return typeof SpeechSynthesisUtterance !== 'undefined';
  }

  public get muted(): boolean {
    return this._muted;
  }

  public set muted(val: boolean) {
    this._muted = val;
    if (val) {
      this.stop();
    }
  }

  public get volume(): number {
    return this._volume;
  }

  public set volume(val: number) {
    this._volume = Math.max(0, Math.min(1, val));
    if (this._volume <= 0) {
      this.stop();
    }
  }

  public get speakingId(): string | null {
    return this._speakingId;
  }

  public subscribe(listener: NarrationListener): () => void {
    this.listeners.add(listener);
    listener(this._speakingId);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this._speakingId);
    }
  }

  private refreshVoices(): void {
    const synth = this.getSynth();
    if (!synth || typeof synth.getVoices !== 'function') return;
    try {
      const voices = synth.getVoices();
      this.cachedVoice = selectHebrewVoice(voices);
    } catch {
      this.cachedVoice = null;
    }
  }

  public stop(): void {
    const synth = this.getSynth();
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Ignore browser speech cancel quirks
      }
    }
    if (this._speakingId !== null) {
      this._speakingId = null;
      this.notify();
    }
  }

  /**
   * Speaks the given Hebrew text under a unique semantic id (e.g. 'story-1', 'hint-1', 'book-loop').
   * If the exact same id is already speaking, toggles it off (stops).
   * Returns true if playback started, false otherwise.
   */
  public toggleSpeak(id: string, text: string): boolean {
    if (this._speakingId === id) {
      this.stop();
      return false;
    }
    return this.speak(id, text);
  }

  public speak(id: string, text: string): boolean {
    const clean = text.trim();
    if (!clean || this._muted || this._volume <= 0 || !this.isSupported()) {
      return false;
    }

    const synth = this.getSynth();
    if (!synth) return false;

    try {
      synth.cancel();
    } catch {
      // Ignore cancel errors
    }

    if (!this.cachedVoice) {
      this.refreshVoices();
    }

    try {
      const utterance = this.utteranceFactory
        ? this.utteranceFactory(clean)
        : new SpeechSynthesisUtterance(clean);

      utterance.lang = 'he-IL';
      utterance.rate = 0.94;
      utterance.pitch = 1.05;
      utterance.volume = this._volume;
      if (this.cachedVoice) {
        utterance.voice = this.cachedVoice;
      }

      this._speakingId = id;
      this.notify();

      utterance.onend = () => {
        if (this._speakingId === id) {
          this._speakingId = null;
          this.notify();
        }
      };
      utterance.onerror = () => {
        if (this._speakingId === id) {
          this._speakingId = null;
          this.notify();
        }
      };

      synth.speak(utterance);
      return true;
    } catch {
      this._speakingId = null;
      this.notify();
      return false;
    }
  }
}

export const narrator = new HebrewNarrator();
