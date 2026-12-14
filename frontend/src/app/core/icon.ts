import { Component, computed, input } from '@angular/core';

const head = (x: number, y: number) => `M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0-4 0`;
const bell = (x: number, y: number) =>
  `M${x - 2} ${y}c-3 2-3 7 0 7h4c3 0 3-5 0-7M${x - 1.5} ${y}v-2h3v2`;

/** Pittogrammi a linea, uno per esercizio. */
const PATHS: Record<string, string> = {
  run: `${head(15, 4)}M13 8l-3 6 4 3-1 5M10 14l-3 4H3M13 8l-4 1-2 3M13 8l3 4h4`,
  skierg: `M19 2v20M16 22h6M19 4l-8 6M19 4l-5 8${head(8, 6)}M9 9l-2 6 3 3-1 4M7 15l-3 7`,
  'sled-push': `${head(6, 5)}M7 9l3 5 5-4M10 14l-4 3-3 5M10 14l2 4-1 4M15 8v12M15 20h7M18 20v-7h3v7`,
  'sled-pull': `${head(18, 5)}M17 9l-2 6 4 3v4M15 15l-2 7M17 10l-5 3M12 13l-5 5M2 18h6v3H2zM2 22h8`,
  'burpee-jump': `${head(10, 4)}M10 7l1 6-4 2v4M11 13l4 2v4M10 8L5 5M10 8l5-3M3 22h4M11 22h4M18 14h4M20 12l2 2-2 2`,
  rowing: `M2 19h20M4 19v3M20 19v3${head(8, 6)}M8 9l1 7 5-4 3 5M9 11l6 1h4M19 9v8`,
  farmers: `${head(12, 4)}M12 7v7l-3 8M12 14l3 8M12 8L6 9v3M12 8l6 1v3M4 12h4l1 5H3zM16 12h4l1 5h-6z`,
  lunges: `${head(11, 5)}M6 8h10M11 8v6l5 1v7M11 14l-4 5-5 1M16 22h3`,
  'wall-balls': `M21 2v20M9 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0${head(9, 12)}M9 14l-1 4 3 2v2M8 18l-3 4M9 15l3-4`,
  trx: `M12 2v3M12 5L6 17M12 5l6 12M6 17l-2 4h4zM18 17l-2 4h4z`,
  'step-up': `M11 14h10v8H11zM3 22h5${head(8, 3)}M8 6l-1 7 4 1M7 13l-2 9M8 7l4 3`,
  'push-ups': `${head(19, 8)}M3 18l5-3 9-4M8 15l-1 4M16 12l1 7M2 21h20`,
  'kb-deadlift': `${bell(10, 13)}M20 16V5M17 8l3-3 3 3`,
  'kb-press': `${bell(12, 5)}${head(12, 17)}M5 22v-3l5-7M19 22v-3l-5-7`,
};

@Component({
  selector: 'app-icon',
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="path()" /></svg>`,
  styles: `:host { display: inline-block; width: 1em; height: 1em; flex: none; } svg { width: 100%; height: 100%; }`,
})
export class Icon {
  readonly name = input.required<string>();
  protected readonly path = computed(() => PATHS[this.name()] ?? PATHS['run']);
}
