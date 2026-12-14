export type Format = 'pairs' | 'fours' | 'halves' | 'thirds';
export type PhaseKind = 'run' | 'warmup' | 'prep' | 'work' | 'change';
export type TimerStatus = 'ready' | 'running' | 'paused' | 'finished';

export interface Phase { kind: PhaseKind; durationSec: number; rotation: number; title?: string }
export interface Timer { status: TimerStatus; phaseIndex: number; phaseStartedAt: number | null; elapsedMs: number }
export interface WarmupConfig { enabled: boolean; runMinutes: number; stepSeconds: number }
export interface LessonConfig { format: Format; workSec: number; changeSec: number; warmup: WarmupConfig }
export interface Member { id: string; name: string }
export interface Group { id: string; station: number; members: Member[] }
export interface Exercise { id: string; name: string; category?: 'hyrox' | 'funzionale'; position?: number }
export interface Lesson {
  config: LessonConfig;
  rotations: number;
  phases: Phase[];
  timer: Timer;
  stations: Exercise[];
  groups: Group[];
}
export interface Snapshot { serverNow: number; lesson: Lesson | null }
export interface Student { id: string; firstName: string; lastName: string; nickname: string; demo?: boolean; defaultPresent?: boolean }
export interface Setup { config: LessonConfig; stations: string[]; rotations: number; presentIds: string[] }
