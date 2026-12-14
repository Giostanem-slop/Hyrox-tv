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
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { PinGuard } from '../auth/pin.guard.js';
import { ExerciseDto } from './exercise.dto.js';
import { ExercisesService } from './exercises.service.js';
let ExercisesController = class ExercisesController {
    exercises;
    constructor(exercises) {
        this.exercises = exercises;
    }
    list() {
        return this.exercises.list();
    }
    create(dto) {
        return this.exercises.create(dto);
    }
    update(id, dto) {
        return this.exercises.update(id, dto);
    }
    async delete(id) {
        await this.exercises.delete(id);
    }
    move(id, body) {
        const direction = body?.direction === 'down' ? 'down' : 'up';
        return this.exercises.move(id, direction);
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ExercisesController.prototype, "list", null);
__decorate([
    Post(),
    UseGuards(PinGuard),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ExerciseDto]),
    __metadata("design:returntype", void 0)
], ExercisesController.prototype, "create", null);
__decorate([
    Put(':id'),
    UseGuards(PinGuard),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ExerciseDto]),
    __metadata("design:returntype", void 0)
], ExercisesController.prototype, "update", null);
__decorate([
    Delete(':id'),
    UseGuards(PinGuard),
    HttpCode(204),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ExercisesController.prototype, "delete", null);
__decorate([
    Patch(':id/move'),
    UseGuards(PinGuard),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ExercisesController.prototype, "move", null);
ExercisesController = __decorate([
    Controller('exercises'),
    __metadata("design:paramtypes", [ExercisesService])
], ExercisesController);
export { ExercisesController };
//# sourceMappingURL=exercises.controller.js.map