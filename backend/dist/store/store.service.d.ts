import { OnModuleInit } from '@nestjs/common';
import type { Lesson, LessonConfig, Student } from '../domain/types.js';
import { DbService } from './db.service.js';
export interface ExerciseRecord {
    id: string;
    name: string;
    category: 'hyrox' | 'funzionale';
    position: number;
}
export interface LastSetup {
    config: LessonConfig;
    stations: string[];
    rotations: number;
    presentIds: string[];
}
export interface Data {
    students: Student[];
    exercises: ExerciseRecord[];
    lesson: Lesson | null;
    lastSetup: LastSetup | null;
}
export declare class StoreService implements OnModuleInit {
    private readonly db;
    private readonly logger;
    readonly data: Data;
    constructor(db: DbService);
    onModuleInit(): Promise<void>;
    load(): Promise<void>;
    loadExercises(): Promise<void>;
    saveLesson(): Promise<void>;
    saveLastSetup(): Promise<void>;
    saveState(): Promise<void>;
    upsertStudent(student: Student): Promise<void>;
    deleteStudent(id: string): Promise<void>;
    deleteDemoStudents(): Promise<void>;
    replaceDemoStudents(students: Student[]): Promise<void>;
    private upsertState;
}
