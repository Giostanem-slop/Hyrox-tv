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
  async create(@Body() dto: StudentDto) {
    const student = await this.students.create(dto);
    await this.lessons.studentsChanged();
    return student;
  }

  @Post('demo')
  async addDemo() {
    return this.students.addDemo();
  }

  @Delete('demo')
  async deleteDemo() {
    const list = await this.students.deleteDemo();
    await this.lessons.studentsChanged();
    return list;
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: StudentDto) {
    const student = await this.students.update(id, dto);
    await this.lessons.studentsChanged();
    return student;
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id') id: string) {
    await this.students.delete(id);
    await this.lessons.studentsChanged();
  }
}
