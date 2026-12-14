import { Injectable, signal } from '@angular/core';

export type Cue = 'work-end' | 'hurry' | 'count' | 'restart' | 'step';

/** Bip generati dal browser: nessun file audio e nessuna musica. */
@Injectable({ providedIn: 'root' })
export class SoundService {
  private context?: AudioContext;
  readonly ready = signal(false);

  unlock(): void {
    this.context ??= new AudioContext();
    this.context.onstatechange = () => this.ready.set(this.context?.state === 'running');
    void this.context.resume().then(() => this.ready.set(this.context?.state === 'running'));
  }

  play(cue: Cue): void {
    if (!this.ready()) return;
    switch (cue) {
      case 'work-end': [0, 0.5, 1].forEach((t) => this.tone(440, t, 0.35)); break;
      case 'hurry': [0, 0.22].forEach((t) => this.tone(660, t, 0.14)); break;
      case 'count': this.tone(880, 0, 0.12); break;
      case 'restart': this.tone(1320, 0, 1); break;
      case 'step': this.tone(880, 0, 0.3); break;
    }
  }

  private tone(frequency: number, delay: number, length: number): void {
    const ctx = this.context!;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.4, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length);
  }
}
