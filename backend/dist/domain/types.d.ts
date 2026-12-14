export declare const FORMATS: readonly ["pairs", "fours", "halves", "thirds"];
export type Format = (typeof FORMATS)[number];
export interface Student {
    id: string;
    firstName: string;
    lastName: string;
    nickname: string;
    demo?: boolean;
    defaultPresent?: boolean;
}
export interface WarmupConfig {
    enabled: boolean;
    runMinutes: number;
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
    station: number;
}
export type PhaseKind = 'run' | 'warmup' | 'prep' | 'work' | 'change';
export interface Phase {
    kind: PhaseKind;
    durationSec: number;
    rotation: number;
    title?: string;
}
export type TimerStatus = 'ready' | 'running' | 'paused' | 'finished';
export interface Timer {
    status: TimerStatus;
    phaseIndex: number;
    phaseStartedAt: number | null;
    elapsedMs: number;
}
export interface Lesson {
    config: LessonConfig;
    stations: string[];
    rotations: number;
    groups: Group[];
    phases: Phase[];
    timer: Timer;
}
