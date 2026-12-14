var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, IsBoolean, IsIn, IsInt, IsObject, IsOptional, IsString, Max, Min, ValidateNested, } from 'class-validator';
import { FORMATS } from '../domain/types.js';
export const MAX_STATIONS = 24;
export const MAX_ROTATIONS = 40;
export class WarmupDto {
    enabled;
    runMinutes;
    stepSeconds;
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], WarmupDto.prototype, "enabled", void 0);
__decorate([
    IsInt(),
    Min(0),
    Max(30),
    __metadata("design:type", Number)
], WarmupDto.prototype, "runMinutes", void 0);
__decorate([
    IsInt(),
    Min(10),
    Max(300),
    __metadata("design:type", Number)
], WarmupDto.prototype, "stepSeconds", void 0);
export class CreateLessonDto {
    format;
    workSec;
    changeSec;
    warmup;
    presentIds;
    stations;
    rotations;
}
__decorate([
    IsIn(FORMATS),
    __metadata("design:type", String)
], CreateLessonDto.prototype, "format", void 0);
__decorate([
    IsInt(),
    Min(10),
    Max(1800),
    __metadata("design:type", Number)
], CreateLessonDto.prototype, "workSec", void 0);
__decorate([
    IsInt(),
    Min(0),
    Max(600),
    __metadata("design:type", Number)
], CreateLessonDto.prototype, "changeSec", void 0);
__decorate([
    IsObject(),
    ValidateNested(),
    Type(() => WarmupDto),
    __metadata("design:type", WarmupDto)
], CreateLessonDto.prototype, "warmup", void 0);
__decorate([
    IsArray(),
    ArrayNotEmpty(),
    ArrayUnique(),
    ArrayMaxSize(60),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreateLessonDto.prototype, "presentIds", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayNotEmpty(),
    ArrayMaxSize(MAX_STATIONS),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreateLessonDto.prototype, "stations", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(MAX_ROTATIONS),
    __metadata("design:type", Number)
], CreateLessonDto.prototype, "rotations", void 0);
export class PhaseDto {
    fromPhase;
}
__decorate([
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], PhaseDto.prototype, "fromPhase", void 0);
export class PlanDto {
    stations;
    rotations;
}
__decorate([
    IsArray(),
    ArrayNotEmpty(),
    ArrayMaxSize(MAX_STATIONS),
    IsString({ each: true }),
    __metadata("design:type", Array)
], PlanDto.prototype, "stations", void 0);
__decorate([
    IsInt(),
    Min(1),
    Max(MAX_ROTATIONS),
    __metadata("design:type", Number)
], PlanDto.prototype, "rotations", void 0);
export class StationDto {
    exerciseId;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], StationDto.prototype, "exerciseId", void 0);
export class StudentRefDto {
    studentId;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], StudentRefDto.prototype, "studentId", void 0);
export class MoveStudentDto extends StudentRefDto {
    toGroupId;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], MoveStudentDto.prototype, "toGroupId", void 0);
export class MoveGroupDto {
    groupId;
    stationIndex;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], MoveGroupDto.prototype, "groupId", void 0);
__decorate([
    IsInt(),
    Min(0),
    Max(MAX_STATIONS - 1),
    __metadata("design:type", Number)
], MoveGroupDto.prototype, "stationIndex", void 0);
//# sourceMappingURL=lesson.dto.js.map