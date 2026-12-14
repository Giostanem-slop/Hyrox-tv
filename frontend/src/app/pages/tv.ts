import { Component, computed, effect, inject } from '@angular/core';
import { FORMAT_LABELS, Board, clock, phaseLabel, shortNames } from '../core/board';
import { FitDirective } from '../core/fit.directive';
import { Icon } from '../core/icon';
import { LiveService } from '../core/live.service';
import { SoundService } from '../core/sound';

const COLUMNS = [1, 1, 2, 3, 2, 3, 3, 4, 4, 3, 5, 4, 4, 5, 5, 5, 4, 6, 6, 5, 5, 6, 6, 6, 6];

@Component({
  selector: 'app-tv',
  imports: [Icon, FitDirective],
  templateUrl: './tv.html',
  styleUrl: './tv.css',
  host: { '(click)': 'sound.unlock()', '(document:keydown)': 'sound.unlock()' },
})
export class Tv {
  protected readonly live = inject(LiveService);
  protected readonly sound = inject(SoundService);
  protected readonly names = shortNames;
  protected readonly address = location.hostname === 'localhost' ? '' : `${location.host}/telecomando`;

  protected readonly board = this.live.board;
  protected readonly time = computed(() => clock(this.board()?.remainingMs ?? 0));
  protected readonly label = computed(() => {
    const b = this.board();
    return b ? phaseLabel(b) : '';
  });
  protected readonly subtitle = computed(() => {
    const lesson = this.live.lesson();
    const b = this.board();
    if (!lesson || !b) return '';
    if (b.status === 'finished') return 'Ottimo lavoro a tutti';
    if (b.status === 'ready') return `${FORMAT_LABELS[lesson.config.format]} · cercate il vostro nome`;
    if (b.phase.kind === 'run' || b.phase.kind === 'warmup') return 'Senza recupero';
    return `Circuito a stazioni · rotazione ${b.phase.rotation + 1} di ${lesson.rotations}`;
  });
  protected readonly warmup = computed(() => {
    const lesson = this.live.lesson();
    const b = this.board();
    if (!lesson || !b || b.status === 'ready' || b.status === 'finished') return null;
    if (b.phase.kind !== 'run' && b.phase.kind !== 'warmup') return null;
    return lesson.phases
      .map((p, index) => ({ ...p, index }))
      .filter((p) => p.kind === 'run' || p.kind === 'warmup');
  });
  protected readonly columns = computed(() => COLUMNS[this.board()?.slots.length ?? 0] ?? 6);

  private previous: Board | null = null;

  constructor() {
    this.sound.unlock();
    void this.keepAwake();
    effect(() => this.cues(this.board()));
  }

  /** Bip distinti per fine lavoro, cambio in scadenza e ripartenza. */
  private cues(now: Board | null): void {
    const before = this.previous;
    this.previous = now;
    if (!now || !before) return;

    const moved = now.phaseIndex !== before.phaseIndex;
    if (before.status === 'running' && now.status === 'finished') {
      this.sound.play('work-end');
    } else if (now.status === 'running' && moved) {
      if (now.phase.kind === 'work') this.sound.play('restart');
      else if (before.phase.kind === 'work') this.sound.play('work-end');
      else this.sound.play('step');
    } else if (now.status === 'running') {
      const second = Math.ceil(now.remainingMs / 1000);
      if (second === Math.ceil(before.remainingMs / 1000)) return;
      const pause = now.phase.kind === 'change' || now.phase.kind === 'prep';
      if (pause && second === 10) this.sound.play('hurry');
      if (second >= 1 && second <= 3) this.sound.play('count');
    }
  }

  /** Disponibile solo su https o localhost; altrove pensa il mini PC. */
  private async keepAwake(): Promise<void> {
    try {
      await navigator.wakeLock?.request('screen');
    } catch { /* non concesso */ }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void navigator.wakeLock?.request('screen').catch(() => undefined);
    });
  }
}
