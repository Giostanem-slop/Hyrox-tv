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

  create(dto: StudentDto): Student {
    const student: Student = {
      id: randomUUID(),
      firstName: dto.firstName,
      lastName: dto.lastName ?? '',
      nickname: dto.nickname ?? '',
    };
    this.store.data.students.push(student);
    this.store.save();
    return student;
  }

  update(id: string, dto: StudentDto): Student {
    const student = this.find(id);
    student.firstName = dto.firstName;
    student.lastName = dto.lastName ?? '';
    student.nickname = dto.nickname ?? '';
    delete student.demo;
    this.store.save();
    return student;
  }

  find(id: string): Student {
    const student = this.store.data.students.find((s) => s.id === id);
    if (!student) throw new NotFoundException('Allievo non trovato');
    return student;
  }

  delete(id: string): void {
    this.find(id);
    this.store.data.students = this.store.data.students.filter((s) => s.id !== id);
    this.store.save();
  }

  addDemo(): Student[] {
    if (!this.store.data.students.some((s) => s.demo)) {
      for (const [firstName, lastName, nickname = ''] of DEMO_STUDENTS) {
        this.store.data.students.push({ id: randomUUID(), firstName, lastName, nickname, demo: true });
      }
      this.store.save();
    }
    return this.list();
  }

  deleteDemo(): Student[] {
    this.store.data.students = this.store.data.students.filter((s) => !s.demo);
    this.store.save();
    return this.list();
  }
}
