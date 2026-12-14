import type { LessonConfig, Phase, Timer, TimerStatus } from './types.js';
export declare function buildPhases(config: LessonConfig, rotations: number): Phase[];
export declare const newTimer: () => Timer;
export interface Position {
    status: TimerStatus;
    phaseIndex: number;
    elapsedMs: number;
}
export declare function position(timer: Timer, phases: Phase[], now: number): Position;
export declare function at(status: TimerStatus, phaseIndex: number, elapsedMs: number, now: number): Timer;
