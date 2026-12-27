import type { GameEvent } from '../shared/types.js';

export type SoundCue = GameEvent['type'] | 'click' | 'ready' | 'countdown' | 'victory' | 'defeat';
interface Note { hz: number; duration: number; delay?: number; end?: number; wave?: OscillatorType; }
interface Voice { oscillator: OscillatorNode; gain: GainNode; }
// Brief, deliberately non-melodic original gestures. No samples or remote media.
const MOTIFS: Record<SoundCue, readonly Note[]> = {
  dot: [{ hz: 410, end: 570, duration: .045 }],
  power: [{ hz: 235, end: 705, duration: .19, wave: 'triangle' }, { hz: 940, end: 610, delay: .12, duration: .11 }],
  ghost_eaten: [{ hz: 790, end: 260, duration: .16, wave: 'triangle' }, { hz: 1120, end: 450, delay: .07, duration: .13 }],
  fruit: [{ hz: 530, end: 670, duration: .07 }, { hz: 830, end: 970, delay: .09, duration: .1 }],
  life_lost: [{ hz: 330, end: 90, duration: .35, wave: 'triangle' }, { hz: 180, end: 70, delay: .18, duration: .2 }],
  level: [{ hz: 310, end: 460, duration: .12 }, { hz: 690, end: 920, delay: .14, duration: .17, wave: 'triangle' }],
  won: [{ hz: 360, end: 600, duration: .14 }, { hz: 760, end: 1050, delay: .16, duration: .22, wave: 'triangle' }],
  game_over: [{ hz: 280, end: 110, duration: .3, wave: 'triangle' }, { hz: 150, end: 65, delay: .22, duration: .22 }],
  victory: [{ hz: 360, end: 600, duration: .14 }, { hz: 760, end: 1050, delay: .16, duration: .22, wave: 'triangle' }],
  defeat: [{ hz: 280, end: 110, duration: .3, wave: 'triangle' }, { hz: 150, end: 65, delay: .22, duration: .22 }],
  click: [{ hz: 280, end: 390, duration: .035 }],
  ready: [{ hz: 470, end: 650, duration: .08 }, { hz: 710, end: 790, delay: .085, duration: .06 }],
  countdown: [{ hz: 540, end: 510, duration: .075, wave: 'triangle' }],
};
export class LocalSound {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices = new Set<Voice>();
  private enabled = false;
  private volume = .45;
  private activation = 0;
  private lastDot = -Infinity;
  constructor(private contextFactory: () => AudioContext = () => new AudioContext()) {}
  get on(): boolean { return this.enabled; }
  get volumePercent(): number { return Math.round(this.volume * 100); }
  /** Call only inside a click/key gesture. Other methods never create/resume context. */
  async toggleFromGesture(): Promise<boolean> {
    if (this.enabled) { this.mute(); return false; }
    const token = ++this.activation;
    try {
      this.context ??= this.contextFactory();
      if (!this.master) { this.master = this.context.createGain(); this.master.gain.value = 0; this.master.connect(this.context.destination); }
      await this.context.resume();
      if (token !== this.activation) return this.enabled;
      this.enabled = this.context.state === 'running';
      this.master.gain.setValueAtTime(this.enabled ? this.volume * .14 : 0, this.context.currentTime);
      return this.enabled;
    } catch { this.mute(); return false; }
  }
  setVolume(percent: number): void {
    if (!Number.isFinite(percent)) return;
    this.volume = Math.max(0, Math.min(100, percent)) / 100;
    if (this.context && this.master) {
      this.master.gain.cancelScheduledValues(this.context.currentTime);
      this.master.gain.setValueAtTime(this.enabled ? this.volume * .14 : 0, this.context.currentTime);
    }
    if (this.volume === 0) this.stopVoices();
  }
  mute(): void {
    this.enabled = false; this.activation++;
    if (this.context && this.master) {
      this.master.gain.cancelScheduledValues(this.context.currentTime);
      this.master.gain.setValueAtTime(0, this.context.currentTime);
    }
    this.stopVoices();
  }
  private retire(voice: Voice): void {
    if (!this.voices.delete(voice)) return;
    voice.oscillator.onended = null;
    try { voice.oscillator.stop(); } catch { /* Already stopped. */ }
    voice.oscillator.disconnect(); voice.gain.disconnect();
  }
  private stopVoices(): void { for (const voice of [...this.voices]) this.retire(voice); }
  play(cue: SoundCue): void {
    const context = this.context;
    if (!this.enabled || !context || !this.master || context.state !== 'running' || this.volume === 0) return;
    const now = context.currentTime;
    if (cue === 'dot' && now - this.lastDot < .065) return;
    if (cue === 'dot') this.lastDot = now;
    for (const note of MOTIFS[cue]) {
      // Count scheduled voices too: mute/dispose can stop every single oscillator.
      while (this.voices.size >= 10) this.retire(this.voices.values().next().value!);
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + (note.delay ?? 0);
      oscillator.type = note.wave ?? 'sine';
      oscillator.frequency.setValueAtTime(note.hz, start);
      oscillator.frequency.exponentialRampToValueAtTime(note.end ?? note.hz, start + note.duration);
      gain.gain.setValueAtTime(0, now);
      gain.gain.setValueAtTime(.001, start);
      gain.gain.linearRampToValueAtTime(.5, start + .005);
      gain.gain.exponentialRampToValueAtTime(.001, start + note.duration);
      oscillator.connect(gain); gain.connect(this.master);
      const voice = { oscillator, gain }; this.voices.add(voice);
      oscillator.onended = () => this.retire(voice);
      oscillator.start(start); oscillator.stop(start + note.duration + .01);
    }
  }
  dispose(): void {
    this.mute(); this.master?.disconnect(); this.master = null;
    if (this.context) void this.context.close().catch(() => {});
    this.context = null;
  }
}
