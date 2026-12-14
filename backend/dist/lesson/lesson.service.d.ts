import { OnModuleDestroy } from '@nestjs/common';
import { type Observable } from 'rxjs';
import type { LessonConfig } from '../domain/types.js';
import { StoreService } from '../store/store.service.js';
import { type CreateLessonDto } from './lesson.dto.js';
export type Snapshot = ReturnType<LessonService['snapshot']>;
export declare class LessonService implements OnModuleDestroy {
    private readonly store;
    private readonly changes;
    constructor(store: StoreService);
    onModuleDestroy(): void;
    private exerciseName;
    private isExercise;
    snapshot(): {
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    };
    stream(): Observable<Snapshot>;
    create(dto: CreateLessonDto): Promise<Snapshot>;
    plan(stations: string[], rotations: number): Promise<Snapshot>;
    shuffle(): Promise<Snapshot>;
    close(): Promise<Snapshot>;
    start(): Promise<Snapshot>;
    pause(): Promise<Snapshot>;
    resume(): Promise<Snapshot>;
    skip(fromPhase: number): Promise<Snapshot>;
    back(fromPhase: number): Promise<Snapshot>;
    addMinute(fromPhase: number): Promise<Snapshot>;
    changeExercise(index: number, exerciseId: string): Promise<Snapshot>;
    moveGroup(groupId: string, stationIndex: number): Promise<Snapshot>;
    moveStudent(studentId: string, toGroupId: string): Promise<Snapshot>;
    addStudent(studentId: string): Promise<Snapshot>;
    removeStudent(studentId: string): Promise<Snapshot>;
    lastSetup(): {
        presentIds: string[];
        config: LessonConfig;
        stations: string[];
        rotations: number;
    } | null;
    exercisesChanged(): void;
    studentsChanged(): Promise<void>;
    private commit;
    private students;
    private require;
    private requireReady;
    private group;
    private dropEmptyGroups;
    private fitStations;
    private checkExercises;
    private freeStation;
    private nextGroupId;
}
