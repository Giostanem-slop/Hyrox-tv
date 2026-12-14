var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Sse, UseGuards, } from '@nestjs/common';
import { map } from 'rxjs';
import { PinGuard } from '../auth/pin.guard.js';
import { CreateLessonDto, MoveGroupDto, MoveStudentDto, PhaseDto, PlanDto, StationDto, StudentRefDto, } from './lesson.dto.js';
import { LessonService } from './lesson.service.js';
let ScreenController = class ScreenController {
    lessons;
    constructor(lessons) {
        this.lessons = lessons;
    }
    health() {
        return { ok: true };
    }
    state() {
        return this.lessons.snapshot();
    }
    stream() {
        return this.lessons.stream().pipe(map((data) => ({ data })));
    }
};
__decorate([
    Get('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ScreenController.prototype, "health", null);
__decorate([
    Get('state'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ScreenController.prototype, "state", null);
__decorate([
    Sse('stream'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Function)
], ScreenController.prototype, "stream", null);
ScreenController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [LessonService])
], ScreenController);
export { ScreenController };
let LessonController = class LessonController {
    lessons;
    constructor(lessons) {
        this.lessons = lessons;
    }
    auth() {
        return { ok: true };
    }
    lastSetup() {
        return { setup: this.lessons.lastSetup() };
    }
    create(dto) {
        return this.lessons.create(dto);
    }
    close() {
        return this.lessons.close();
    }
    plan(dto) {
        return this.lessons.plan(dto.stations, dto.rotations);
    }
    shuffle() {
        return this.lessons.shuffle();
    }
    start() {
        return this.lessons.start();
    }
    pause() {
        return this.lessons.pause();
    }
    resume() {
        return this.lessons.resume();
    }
    skip(dto) {
        return this.lessons.skip(dto.fromPhase);
    }
    back(dto) {
        return this.lessons.back(dto.fromPhase);
    }
    addMinute(dto) {
        return this.lessons.addMinute(dto.fromPhase);
    }
    station(index, dto) {
        return this.lessons.changeExercise(index, dto.exerciseId);
    }
    moveGroup(dto) {
        return this.lessons.moveGroup(dto.groupId, dto.stationIndex);
    }
    moveStudent(dto) {
        return this.lessons.moveStudent(dto.studentId, dto.toGroupId);
    }
    addStudent(dto) {
        return this.lessons.addStudent(dto.studentId);
    }
    removeStudent(id) {
        return this.lessons.removeStudent(id);
    }
};
__decorate([
    Get('auth'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "auth", null);
__decorate([
    Get('last-setup'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "lastSetup", null);
__decorate([
    Post('lesson'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateLessonDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "create", null);
__decorate([
    Delete('lesson'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "close", null);
__decorate([
    Put('lesson/plan'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PlanDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "plan", null);
__decorate([
    Post('lesson/shuffle'),
    HttpCode(200),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "shuffle", null);
__decorate([
    Post('lesson/start'),
    HttpCode(200),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "start", null);
__decorate([
    Post('lesson/pause'),
    HttpCode(200),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "pause", null);
__decorate([
    Post('lesson/resume'),
    HttpCode(200),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "resume", null);
__decorate([
    Post('lesson/skip'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PhaseDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "skip", null);
__decorate([
    Post('lesson/back'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PhaseDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "back", null);
__decorate([
    Post('lesson/add-minute'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PhaseDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "addMinute", null);
__decorate([
    Patch('lesson/stations/:index'),
    __param(0, Param('index', ParseIntPipe)),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, StationDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "station", null);
__decorate([
    Post('lesson/move-group'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MoveGroupDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "moveGroup", null);
__decorate([
    Post('lesson/move-student'),
    HttpCode(200),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MoveStudentDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "moveStudent", null);
__decorate([
    Post('lesson/students'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [StudentRefDto]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "addStudent", null);
__decorate([
    Delete('lesson/students/:id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LessonController.prototype, "removeStudent", null);
LessonController = __decorate([
    Controller(),
    UseGuards(PinGuard),
    __metadata("design:paramtypes", [LessonService])
], LessonController);
export { LessonController };
//# sourceMappingURL=lesson.controller.js.map