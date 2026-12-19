class SoundFX {
  private ctx: AudioContext | null = null;
  public muted = false;
  public volume = 0.85; // 0..1

  private ensureContext(): AudioContext | null {
    if (this.muted || this.volume <= 0 || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const scaledPeak = Math.max(0.001, gainPeak * this.volume);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playFilteredNoise(duration: number, filterFreq: number, gainPeak = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const scaledPeak = Math.max(0.001, gainPeak * this.volume);
    const now = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone(520, 0.065, 'triangle', 0.09, 0, 640);
  }

  /** Satisfying wooden/magnetic snap when placing or adding a Scratch code block */
  playBlockSnap() {
    this.playTone(390, 0.055, 'triangle', 0.11, 0, 560);
    this.playTone(780, 0.05, 'sine', 0.07, 0.02, 920);
  }

  /** Soft descending pop when removing or trashing a code block */
  playBlockDelete() {
    this.playTone(460, 0.09, 'sine', 0.09, 0, 220);
  }

  /** Mechanical ratchet click when changing a loop repeat counter */
  playLoopTick(up = true) {
    this.playTone(up ? 600 : 480, 0.055, 'triangle', 0.09, 0, up ? 760 : 380);
  }

  /** Energetic launch chime when starting code execution */
  playRunStart() {
    this.playTone(440, 0.09, 'triangle', 0.1, 0, 554.37);
    this.playTone(659.25, 0.13, 'sine', 0.11, 0.06, 880);
  }

  /** Curious lightbulb sparkle when opening a hint */
  playHintChime() {
    this.playTone(783.99, 0.12, 'sine', 0.09, 0);
    this.playTone(1046.5, 0.16, 'triangle', 0.08, 0.065);
  }

  playMove() {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(350 * jitter, 0.085, 'sine', 0.095, 0, 445 * jitter);
  }

  playTurn() {
    this.playTone(430, 0.075, 'triangle', 0.085, 0, 330);
  }

  playJump() {
    this.playTone(300, 0.19, 'sine', 0.12, 0, 780);
    this.playTone(540, 0.11, 'triangle', 0.06, 0.05, 920);
  }

  playGem(comboCount = 1) {
    const pitchScale = Math.min(1.45, 1 + (Math.max(1, comboCount) - 1) * 0.1);
    this.playTone(660 * pitchScale, 0.11, 'triangle', 0.12, 0);
    this.playTone(880 * pitchScale, 0.16, 'sine', 0.12, 0.065);
  }

  playSwitch() {
    this.playTone(440, 0.085, 'square', 0.06, 0);
    this.playTone(587.33, 0.14, 'triangle', 0.11, 0.055);
    this.playTone(880, 0.16, 'sine', 0.07, 0.11);
  }

  playBump() {
    this.playTone(175, 0.16, 'sawtooth', 0.08, 0, 88);
    this.playFilteredNoise(0.08, 320, 0.06, 0);
  }

  playSplash() {
    this.playTone(310, 0.22, 'sine', 0.1, 0, 115);
    this.playFilteredNoise(0.24, 920, 0.09, 0.02);
  }

  playSlide() {
    this.playTone(620, 0.16, 'sine', 0.085, 0, 980);
    this.playFilteredNoise(0.14, 2400, 0.04, 0);
  }

  playTeleport() {
    this.playTone(420, 0.15, 'sine', 0.1, 0, 1220);
    this.playTone(840, 0.18, 'triangle', 0.085, 0.055, 1620);
  }

  playStarChime(starIndex: 1 | 2 | 3) {
    const freqs: Record<1 | 2 | 3, number> = {
      1: 783.99,
      2: 987.77,
      3: 1318.51,
    };
    const f = freqs[starIndex];
    this.playTone(f, 0.22, 'triangle', 0.13, 0);
    this.playTone(f * 1.5, 0.24, 'sine', 0.075, 0.04);
  }

  playWin() {
    const fanfare = [
      { freq: 523.25, delay: 0, dur: 0.14 },
      { freq: 659.25, delay: 0.08, dur: 0.14 },
      { freq: 783.99, delay: 0.16, dur: 0.16 },
      { freq: 1046.5, delay: 0.25, dur: 0.36 },
      { freq: 783.99, delay: 0.42, dur: 0.12 },
      { freq: 1046.5, delay: 0.52, dur: 0.48 },
      { freq: 1318.51, delay: 0.55, dur: 0.45 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.freq, n.dur, 'triangle', 0.14, n.delay);
    });
    [1318.5, 1567.98, 2093.0, 2637.02].forEach((freq, idx) => {
      this.playTone(freq, 0.24, 'sine', 0.075, 0.5 + idx * 0.07);
    });
  }

  /** Triumphant detective fanfare when squashing a bug in Find the Bug mode */
  playBugFixed() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.2, 'triangle', 0.12, idx * 0.07);
    });
  }

  /** Royal award chime when opening or exporting a World Champion Certificate */
  playCertificateFanfare() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 0.42, 'sine', 0.1, idx * 0.06);
    });
    this.playTone(1567.98, 0.35, 'triangle', 0.09, 0.28);
  }

  playUnlock() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'sine', 0.13, idx * 0.08);
    });
  }

  playLevelTransition() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.16, 'triangle', 0.11, idx * 0.065);
    });
  }
}

export const soundFX = new SoundFX();
