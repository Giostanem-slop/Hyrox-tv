export const FORMATS = ['pairs', 'fours', 'halves', 'thirds'] as const;
export type Format = (typeof FORMATS)[number];

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  /** Nome breve opzionale mostrato sulla TV (es. "Ale"). */
  nickname: string;
  /** Nomi di prova, eliminabili tutti insieme. */
  demo?: boolean;
  /** Partecipa al corso di default (preselezionato in creazione lezione). */
  defaultPresent?: boolean;
}

export interface WarmupConfig {
  enabled: boolean;
  /** Corsa all'aperto; 0 = non si corre. */
  runMinutes: number;
  /** Durata di ogni esercizio a corpo libero, senza recupero. */
  stepSeconds: number;
}

export interface LessonConfig {
  format: Format;
  workSec: number;
  changeSec: number;
  warmup: WarmupConfig;
}

export interface Group {
  id: string;
  studentIds: string[];
  /** Stazione occupata alla prima rotazione; poi avanza di una a ogni cambio. */
  station: number;
}

export type PhaseKind = 'run' | 'warmup' | 'prep' | 'work' | 'change';

export interface Phase {
  kind: PhaseKind;
  durationSec: number;
  /** Rotazione (da 0). Per "prep" e "change" è quella che sta per iniziare. */
  rotation: number;
  /** Nome dell'esercizio per le fasi di riscaldamento. */
  title?: string;
}

export type TimerStatus = 'ready' | 'running' | 'paused' | 'finished';

export interface Timer {
  status: TimerStatus;
  phaseIndex: number;
  /** Istante (epoch ms) di inizio della fase, solo se in corsa. */
  phaseStartedAt: number | null;
  /** Tempo trascorso nella fase, solo se in pausa. */
  elapsedMs: number;
}

export interface Lesson {
  config: LessonConfig;
  /** Id esercizio per ogni stazione. */
  stations: string[];
  rotations: number;
  groups: Group[];
  phases: Phase[];
  timer: Timer;
}
