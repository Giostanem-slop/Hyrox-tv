import { WARMUP_STEPS } from './exercises.js';
import type { LessonConfig, Phase, Timer, TimerStatus } from './types.js';

export function buildPhases(config: LessonConfig, rotations: number): Phase[] {
  const phases: Phase[] = [];
  const { warmup, workSec, changeSec } = config;
  if (warmup.enabled) {
    if (warmup.runMinutes > 0) {
      phases.push({ kind: 'run', durationSec: warmup.runMinutes * 60, rotation: 0, title: 'Corsa 1-2 km' });
    }
    for (const title of WARMUP_STEPS) {
      phases.push({ kind: 'warmup', durationSec: warmup.stepSeconds, rotation: 0, title });
    }
  }
  if (changeSec > 0) phases.push({ kind: 'prep', durationSec: changeSec, rotation: 0 });
  for (let r = 0; r < rotations; r++) {
    phases.push({ kind: 'work', durationSec: workSec, rotation: r });
    if (changeSec > 0 && r < rotations - 1) {
      phases.push({ kind: 'change', durationSec: changeSec, rotation: r + 1 });
    }
  }
  return phases;
}

export const newTimer = (): Timer => ({
  status: 'ready',
  phaseIndex: 0,
  phaseStartedAt: null,
  elapsedMs: 0,
});

export interface Position {
  status: TimerStatus;
  phaseIndex: number;
  elapsedMs: number;
}

/**
 * Posizione del timer all'istante `now`. È una funzione pura: il server non ha
 * bisogno di intervalli e la TV può continuare a calcolarla da sola.
 */
export function position(timer: Timer, phases: Phase[], now: number): Position {
  if (timer.status !== 'running') {
    return { status: timer.status, phaseIndex: timer.phaseIndex, elapsedMs: timer.elapsedMs };
  }
  let index = timer.phaseIndex;
  let elapsed = Math.max(0, now - (timer.phaseStartedAt ?? now));
  while (index < phases.length && elapsed >= phases[index].durationSec * 1000) {
    elapsed -= phases[index].durationSec * 1000;
    index++;
  }
  return index >= phases.length
    ? { status: 'finished', phaseIndex: phases.length - 1, elapsedMs: 0 }
    : { status: 'running', phaseIndex: index, elapsedMs: elapsed };
}

/** Costruisce un timer che all'istante `now` si trova nella posizione data. */
export function at(status: TimerStatus, phaseIndex: number, elapsedMs: number, now: number): Timer {
  return status === 'running'
    ? { status, phaseIndex, phaseStartedAt: now - elapsedMs, elapsedMs: 0 }
    : { status, phaseIndex, phaseStartedAt: null, elapsedMs };
}
