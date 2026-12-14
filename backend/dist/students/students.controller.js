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
import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, UseGuards } from '@nestjs/common';
import { PinGuard } from '../auth/pin.guard.js';
import { LessonService } from '../lesson/lesson.service.js';
import { StudentDto } from './student.dto.js';
import { StudentsService } from './students.service.js';
let StudentsController = class StudentsController {
    students;
    lessons;
    constructor(students, lessons) {
        this.students = students;
        this.lessons = lessons;
    }
    list() {
        return this.students.list();
    }
    async create(dto) {
        const student = await this.students.create(dto);
        await this.lessons.studentsChanged();
        return student;
    }
    async addDemo() {
        return this.students.addDemo();
    }
    async deleteDemo() {
        const list = await this.students.deleteDemo();
        await this.lessons.studentsChanged();
        return list;
    }
    async update(id, dto) {
        const student = await this.students.update(id, dto);
        await this.lessons.studentsChanged();
        return student;
    }
    async delete(id) {
        await this.students.delete(id);
        await this.lessons.studentsChanged();
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StudentsController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [StudentDto]),
    __metadata("design:returntype", Promise)
], StudentsController.prototype, "create", null);
__decorate([
    Post('demo'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StudentsController.prototype, "addDemo", null);
__decorate([
    Delete('demo'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StudentsController.prototype, "deleteDemo", null);
__decorate([
    Put(':id'),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, StudentDto]),
    __metadata("design:returntype", Promise)
], StudentsController.prototype, "update", null);
__decorate([
    Delete(':id'),
    HttpCode(204),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StudentsController.prototype, "delete", null);
StudentsController = __decorate([
    Controller('students'),
    UseGuards(PinGuard),
    __metadata("design:paramtypes", [StudentsService,
        LessonService])
], StudentsController);
export { StudentsController };
//# sourceMappingURL=students.controller.js.map