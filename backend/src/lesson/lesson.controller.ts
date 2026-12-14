import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  MessageEvent,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { PinGuard } from '../auth/pin.guard.js';
import { EXERCISES } from '../domain/exercises.js';
import {
  CreateLessonDto,
  MoveGroupDto,
  MoveStudentDto,
  PhaseDto,
  PlanDto,
  StationDto,
  StudentRefDto,
} from './lesson.dto.js';
import { LessonService } from './lesson.service.js';

/** Lettura pubblica per la TV (nessun PIN, nessun dato oltre i nomi brevi). */
@Controller()
export class ScreenController {
  constructor(private readonly lessons: LessonService) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  @Get('state')
  state() {
    return this.lessons.snapshot();
  }

  @Get('exercises')
  exercises() {
    return EXERCISES;
  }

  @Sse('stream')
  stream(): Observable<MessageEvent> {
    return this.lessons.stream().pipe(map((data) => ({ data })));
  }
}

/** Comandi del telecomando. */
@Controller()
@UseGuards(PinGuard)
export class LessonController {
  constructor(private readonly lessons: LessonService) {}

  @Get('auth')
  auth() {
    return { ok: true };
  }

  @Get('last-setup')
  lastSetup() {
    return { setup: this.lessons.lastSetup() };
  }

  @Post('lesson')
  create(@Body() dto: CreateLessonDto) {
    return this.lessons.create(dto);
  }

  @Delete('lesson')
  close() {
    return this.lessons.close();
  }

  @Put('lesson/plan')
  plan(@Body() dto: PlanDto) {
    return this.lessons.plan(dto.stations, dto.rotations);
  }

  @Post('lesson/shuffle')
  @HttpCode(200)
  shuffle() {
    return this.lessons.shuffle();
  }

  @Post('lesson/start')
  @HttpCode(200)
  start() {
    return this.lessons.start();
  }

  @Post('lesson/pause')
  @HttpCode(200)
  pause() {
    return this.lessons.pause();
  }

  @Post('lesson/resume')
  @HttpCode(200)
  resume() {
    return this.lessons.resume();
  }

  @Post('lesson/skip')
  @HttpCode(200)
  skip(@Body() dto: PhaseDto) {
    return this.lessons.skip(dto.fromPhase);
  }

  @Post('lesson/back')
  @HttpCode(200)
  back(@Body() dto: PhaseDto) {
    return this.lessons.back(dto.fromPhase);
  }

  @Post('lesson/add-minute')
  @HttpCode(200)
  addMinute(@Body() dto: PhaseDto) {
    return this.lessons.addMinute(dto.fromPhase);
  }

  @Patch('lesson/stations/:index')
  station(@Param('index', ParseIntPipe) index: number, @Body() dto: StationDto) {
    return this.lessons.changeExercise(index, dto.exerciseId);
  }

  @Post('lesson/move-group')
  @HttpCode(200)
  moveGroup(@Body() dto: MoveGroupDto) {
    return this.lessons.moveGroup(dto.groupId, dto.stationIndex);
  }

  @Post('lesson/move-student')
  @HttpCode(200)
  moveStudent(@Body() dto: MoveStudentDto) {
    return this.lessons.moveStudent(dto.studentId, dto.toGroupId);
  }

  @Post('lesson/students')
  addStudent(@Body() dto: StudentRefDto) {
    return this.lessons.addStudent(dto.studentId);
  }

  @Delete('lesson/students/:id')
  removeStudent(@Param('id') id: string) {
    return this.lessons.removeStudent(id);
  }
}
