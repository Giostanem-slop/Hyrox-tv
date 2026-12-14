import { type Format } from '../domain/types.js';
export declare const MAX_STATIONS = 24;
export declare const MAX_ROTATIONS = 40;
export declare class WarmupDto {
    enabled: boolean;
    runMinutes: number;
    stepSeconds: number;
}
export declare class CreateLessonDto {
    format: Format;
    workSec: number;
    changeSec: number;
    warmup: WarmupDto;
    presentIds: string[];
    stations?: string[];
    rotations?: number;
}
export declare class PhaseDto {
    fromPhase: number;
}
export declare class PlanDto {
    stations: string[];
    rotations: number;
}
export declare class StationDto {
    exerciseId: string;
}
export declare class StudentRefDto {
    studentId: string;
}
export declare class MoveStudentDto extends StudentRefDto {
    toGroupId: string;
}
export declare class MoveGroupDto {
    groupId: string;
    stationIndex: number;
}
