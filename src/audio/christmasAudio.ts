/**
 * Gentle, heartfelt instrumental Christmas music controller.
 *
 * - Never autoplays without explicit user interaction.
 * - If `audioSrc` is provided in `giftContent.ts`, it streams and loops that file cleanly.
 * - If `audioSrc` is empty (no licensed audio file embedded), it synthesizes a soft,
 *   warm original instrumental music-box & string-pad progression via Web Audio API
 *   with zero external dependencies or copyright concerns.
 */

const MELODY_INTERVAL_MS = 1650;

// Warm, reflective F-major Christmas lullaby chords & bell melody (Hz)
const PROGRESSION: Array<{ pad: number[]; melody: Array<number | null> }> = [
  { pad: [174.61, 220.0, 261.63], melody: [523.25, 440.0, 523.25, 659.25] }, // Fmaj7
  { pad: [146.83, 220.0, 261.63], melody: [587.33, 523.25, 440.0, null] }, // Dm7
  { pad: [155.56, 233.08, 293.66], melody: [466.16, 523.25, 587.33, 698.46] }, // Bbmaj7
  { pad: [130.81, 196.0, 261.63], melody: [659.25, 587.33, 523.25, 392.0] }, // C
  { pad: [174.61, 220.0, 329.63], melody: [440.0, 523.25, 698.46, 659.25] }, // Fmaj7
  { pad: [164.81, 246.94, 329.63], melody: [587.33, 523.25, 493.88, 392.0] }, // Em7
  { pad: [155.56, 233.08, 293.66], melody: [440.0, 466.16, 523.25, null] }, // Bbmaj7
  { pad: [130.81, 196.0, 261.63], melody: [523.25, 440.0, 349.23, null] }, // C → rest
];

export class ChristmasAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private stepIndex = 0;
  private isPlaying = false;
  private src: string;
  private targetVolume: number;

  constructor(src: string, volume = 0.4) {
    this.src = src.trim();
    this.targetVolume = volume;
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  public async play(): Promise<boolean> {
    if (this.src) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(this.src);
          this.audioEl.loop = true;
          this.audioEl.volume = this.targetVolume;
        }
        await this.audioEl.play();
        this.isPlaying = true;
        return true;
      } catch {
        // Fallback to soft synthesized instrumental if configured URL fails
      }
    }

    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain!.gain.cancelScheduledValues(now);
      this.masterGain!.gain.setValueAtTime(Math.max(0.001, this.masterGain!.gain.value), now);
      this.masterGain!.gain.exponentialRampToValueAtTime(this.targetVolume * 0.55, now + 0.8);

      this.isPlaying = true;
      if (this.timer === null) {
        this.scheduleStep();
        this.timer = window.setInterval(() => this.scheduleStep(), MELODY_INTERVAL_MS);
      }
      return true;
    } catch {
      return false;
    }
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    }
  }

  public playGiftChime(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      this.playBellNote(freq, this.ctx!.currentTime + i * 0.14, 2.8, 0.2);
    });
  }

  private scheduleStep(): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const barIdx = Math.floor(this.stepIndex / 4) % PROGRESSION.length;
    const beatIdx = this.stepIndex % 4;
    const chord = PROGRESSION[barIdx];
    const now = this.ctx.currentTime;

    // Play soft warm string pad on beat 0 of every bar
    if (beatIdx === 0) {
      chord.pad.forEach((freq) => {
        this.playPadTone(freq, now, (MELODY_INTERVAL_MS * 4.2) / 1000, 0.085);
      });
    }

    // Play delicate music-box bell melody note
    const note = chord.melody[beatIdx];
    if (note) {
      this.playBellNote(note, now, 3.2, 0.13);
    }

    this.stepIndex++;
  }

  private playBellNote(freq: number, start: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, start);

    const hGain = this.ctx.createGain();
    hGain.gain.setValueAtTime(0.18, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    harmonic.start(start);
    osc.stop(start + duration + 0.05);
    harmonic.stop(start + duration + 0.05);
  }

  private playPadTone(freq: number, start: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 1.1);
    gain.gain.linearRampToValueAtTime(peakGain * 0.72, start + duration - 1.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + duration + 0.1);
  }

  public dispose(): void {
    this.pause();
    if (this.audioEl) {
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
