import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Student } from '../domain/types.js';
import { StoreService } from '../store/store.service.js';
import { DEMO_STUDENTS } from './demo-students.js';
import type { StudentDto } from './student.dto.js';

@Injectable()
export class StudentsService {
  constructor(private readonly store: StoreService) {}

  list(): Student[] {
    return [...this.store.data.students].sort(
      (a, b) => a.firstName.localeCompare(b.firstName, 'it') || a.lastName.localeCompare(b.lastName, 'it'),
    );
  }

  async create(dto: StudentDto): Promise<Student> {
    const student: Student = {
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

  async update(id: string, dto: StudentDto): Promise<Student> {
    const student = this.find(id);
    student.firstName = dto.firstName;
    student.lastName = dto.lastName ?? '';
    student.nickname = dto.nickname ?? '';
    if (dto.defaultPresent !== undefined) student.defaultPresent = dto.defaultPresent;
    delete student.demo;
    await this.store.upsertStudent(student);
    return student;
  }

  find(id: string): Student {
    const student = this.store.data.students.find((s) => s.id === id);
    if (!student) throw new NotFoundException('Allievo non trovato');
    return student;
  }

  async delete(id: string): Promise<void> {
    this.find(id);
    this.store.data.students = this.store.data.students.filter((s) => s.id !== id);
    await this.store.deleteStudent(id);
  }

  async addDemo(): Promise<Student[]> {
    if (!this.store.data.students.some((s) => s.demo)) {
      const demos: Student[] = DEMO_STUDENTS.map(([firstName, lastName, nickname = '']) => ({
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

  async deleteDemo(): Promise<Student[]> {
    this.store.data.students = this.store.data.students.filter((s) => !s.demo);
    await this.store.deleteDemoStudents();
    return this.list();
  }
}
