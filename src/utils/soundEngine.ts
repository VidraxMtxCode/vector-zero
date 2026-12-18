class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem('vector_zero_muted') === '1';
      } catch {
        this.muted = false;
      }
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('vector_zero_muted', this.muted ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
    }
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.08,
    delay: number = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playMove() {
    this.tone(480, 0.055, 'triangle', 0.05, 0, 620);
  }

  public playBlocked() {
    this.tone(140, 0.08, 'square', 0.04, 0, 110);
  }

  public playOpenNode() {
    this.tone(587.33, 0.08, 'sine', 0.08, 0);
    this.tone(880, 0.12, 'triangle', 0.09, 0.05);
  }

  public playSpecialNode() {
    this.tone(523.25, 0.08, 'triangle', 0.08, 0);
    this.tone(659.25, 0.08, 'triangle', 0.08, 0.06);
    this.tone(1046.5, 0.16, 'sine', 0.1, 0.12);
  }

  public playShieldBlock() {
    this.tone(360, 0.1, 'sawtooth', 0.06, 0, 720);
    this.tone(720, 0.14, 'sine', 0.08, 0.07, 520);
  }

  public playTrapFail() {
    this.tone(190, 0.18, 'sawtooth', 0.1, 0, 75);
    this.tone(140, 0.22, 'square', 0.07, 0.09, 55);
  }

  public playTimeout() {
    this.tone(310, 0.12, 'sawtooth', 0.07, 0, 220);
    this.tone(210, 0.2, 'sawtooth', 0.08, 0.14, 110);
  }

  public playExecuteDamage() {
    this.tone(440, 0.07, 'square', 0.07, 0, 880);
    this.tone(880, 0.16, 'sawtooth', 0.08, 0.06, 220);
    this.tone(1318.5, 0.2, 'sine', 0.09, 0.1);
  }

  public playLevelClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.14, 'triangle', 0.08, idx * 0.08);
    });
  }

  public playGameOver() {
    const notes = [330, 277.18, 220, 146.83];
    notes.forEach((n, idx) => {
      this.tone(n, 0.18, 'sawtooth', 0.06, idx * 0.11);
    });
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'triangle', 0.09, idx * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
