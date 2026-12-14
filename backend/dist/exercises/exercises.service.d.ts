import { LessonService } from '../lesson/lesson.service.js';
import { DbService } from '../store/db.service.js';
import { StoreService, type ExerciseRecord } from '../store/store.service.js';
import type { ExerciseDto } from './exercise.dto.js';
export declare class ExercisesService {
    private readonly store;
    private readonly db;
    private readonly lessons;
    constructor(store: StoreService, db: DbService, lessons: LessonService);
    list(): ExerciseRecord[];
    create(dto: ExerciseDto): Promise<ExerciseRecord>;
    update(id: string, dto: ExerciseDto): Promise<ExerciseRecord>;
    delete(id: string): Promise<void>;
    move(id: string, direction: 'up' | 'down'): Promise<ExerciseRecord[]>;
    private find;
    private uniqueId;
}
