import { ExerciseDto } from './exercise.dto.js';
import { ExercisesService } from './exercises.service.js';
export declare class ExercisesController {
    private readonly exercises;
    constructor(exercises: ExercisesService);
    list(): import("../store/store.service.js").ExerciseRecord[];
    create(dto: ExerciseDto): Promise<import("../store/store.service.js").ExerciseRecord>;
    update(id: string, dto: ExerciseDto): Promise<import("../store/store.service.js").ExerciseRecord>;
    delete(id: string): Promise<void>;
    move(id: string, body: {
        direction: 'up' | 'down';
    }): Promise<import("../store/store.service.js").ExerciseRecord[]>;
}
