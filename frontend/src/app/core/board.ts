import { Format, Group, Lesson, Phase, TimerStatus } from './models';

export const FORMAT_LABELS: Record<Format, string> = {
  pairs: 'Gruppi da 2',
  fours: 'Gruppi da 4',
  halves: 'Metà classe',
  thirds: 'Tre gruppi',
};

/** Stessa regola del server, usata solo per l'anteprima del preset. */
export function groupCount(present: number, format: Format): number {
  if (present <= 0) return 0;
  if (format === 'pairs') return Math.max(1, Math.floor(present / 2));
  if (format === 'fours') return Math.ceil(present / 4);
  return Math.min(format === 'halves' ? 2 : 3, present);
}

export function clock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export interface Slot {
  index: number;
  exerciseId: string;
  exercise: string;
  group: Group | null;
  /** Prossima destinazione del gruppo che occupa la stazione. */
  next: string;
}

export interface Board {
  status: TimerStatus;
  phaseIndex: number;
  phase: Phase;
  remainingMs: number;
  /** Negli ultimi 30 secondi di lavoro. */
  showNext: boolean;
  slots: Slot[];
}

/**
 * Calcola cosa mostrare all'istante `now` (ora del server). Vive anche sul
 * client, così la TV continua a contare se la rete si interrompe.
 */
export function board(lesson: Lesson, now: number): Board {
  const { timer, phases, stations, groups, rotations } = lesson;
  let status = timer.status;
  let phaseIndex = timer.phaseIndex;
  let elapsed = timer.elapsedMs;

  if (status === 'running') {
    elapsed = Math.max(0, now - (timer.phaseStartedAt ?? now));
    while (phaseIndex < phases.length && elapsed >= phases[phaseIndex].durationSec * 1000) {
      elapsed -= phases[phaseIndex].durationSec * 1000;
      phaseIndex++;
    }
    if (phaseIndex >= phases.length) {
      status = 'finished';
      phaseIndex = phases.length - 1;
      elapsed = 0;
    }
  }

  const phase = phases[phaseIndex];
  const remainingMs = status === 'finished' ? 0 : phase.durationSec * 1000 - elapsed;
  const total = stations.length;

  const slots = stations.map((station, index) => {
    const group = groups.find((g) => (g.station + phase.rotation) % total === index) ?? null;
    const last = phase.rotation >= rotations - 1;
    return {
      index,
      exerciseId: station.id,
      exercise: station.name,
      group,
      next: last ? 'Fine' : stations[(index + 1) % total].name,
    };
  });

  const showNext = phase.kind === 'work' && status !== 'ready' && status !== 'finished' && remainingMs <= 30_000;
  return { status, phaseIndex, phase, remainingMs, showNext, slots };
}

export function phaseLabel(b: Board): string {
  if (b.status === 'finished') return 'Finita';
  if (b.status === 'ready') return 'Pronti';
  switch (b.phase.kind) {
    case 'work': return 'Lavoro';
    case 'change': return 'Cambio';
    case 'prep': return 'Alle stazioni';
    default: return 'Riscaldamento';
  }
}

export const shortNames = (g: Group) => g.members.map((m) => m.name).join(' + ');
