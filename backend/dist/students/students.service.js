var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { StoreService } from '../store/store.service.js';
import { DEMO_STUDENTS } from './demo-students.js';
let StudentsService = class StudentsService {
    store;
    constructor(store) {
        this.store = store;
    }
    list() {
        return [...this.store.data.students].sort((a, b) => a.firstName.localeCompare(b.firstName, 'it') || a.lastName.localeCompare(b.lastName, 'it'));
    }
    async create(dto) {
        const student = {
            id: randomUUID(),
            firstName: dto.firstName,
            lastName: dto.lastName ?? '',
            nickname: dto.nickname ?? '',
            defaultPresent: dto.defaultPresent ?? true,
        };
        this.store.data.students.push(student);
        await this.store.upsertStudent(student);
        return student;
    }
    async update(id, dto) {
        const student = this.find(id);
        student.firstName = dto.firstName;
        student.lastName = dto.lastName ?? '';
        student.nickname = dto.nickname ?? '';
        if (dto.defaultPresent !== undefined)
            student.defaultPresent = dto.defaultPresent;
        delete student.demo;
        await this.store.upsertStudent(student);
        return student;
    }
    find(id) {
        const student = this.store.data.students.find((s) => s.id === id);
        if (!student)
            throw new NotFoundException('Allievo non trovato');
        return student;
    }
    async delete(id) {
        this.find(id);
        this.store.data.students = this.store.data.students.filter((s) => s.id !== id);
        await this.store.deleteStudent(id);
    }
    async addDemo() {
        if (!this.store.data.students.some((s) => s.demo)) {
            const demos = DEMO_STUDENTS.map(([firstName, lastName, nickname = '']) => ({
                id: randomUUID(),
                firstName,
                lastName,
                nickname,
                demo: true,
            }));
            this.store.data.students.push(...demos);
            await this.store.replaceDemoStudents(demos);
        }
        return this.list();
    }
    async deleteDemo() {
        this.store.data.students = this.store.data.students.filter((s) => !s.demo);
        await this.store.deleteDemoStudents();
        return this.list();
    }
};
StudentsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [StoreService])
], StudentsService);
export { StudentsService };
//# sourceMappingURL=students.service.js.map