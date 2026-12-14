import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, UseGuards } from '@nestjs/common';
import { PinGuard } from '../auth/pin.guard.js';
import { LessonService } from '../lesson/lesson.service.js';
import { StudentDto } from './student.dto.js';
import { StudentsService } from './students.service.js';

@Controller('students')
@UseGuards(PinGuard)
export class StudentsController {
  constructor(
    private readonly students: StudentsService,
    private readonly lessons: LessonService,
  ) {}

  @Get()
  list() {
    return this.students.list();
  }

  @Post()
  create(@Body() dto: StudentDto) {
    const student = this.students.create(dto);
    this.lessons.studentsChanged();
    return student;
  }

  @Post('demo')
  addDemo() {
    return this.students.addDemo();
  }

  @Delete('demo')
  deleteDemo() {
    const list = this.students.deleteDemo();
    this.lessons.studentsChanged();
    return list;
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: StudentDto) {
    const student = this.students.update(id, dto);
    this.lessons.studentsChanged();
    return student;
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@Param('id') id: string) {
    this.students.delete(id);
    this.lessons.studentsChanged();
  }
}
