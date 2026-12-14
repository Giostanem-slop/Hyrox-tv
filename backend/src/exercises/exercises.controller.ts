import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { PinGuard } from '../auth/pin.guard.js';
import { ExerciseDto } from './exercise.dto.js';
import { ExercisesService } from './exercises.service.js';

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercises: ExercisesService) {}

  /** Public: usato da TV/telecomando per mostrare la lista. */
  @Get()
  list() {
    return this.exercises.list();
  }

  @Post()
  @UseGuards(PinGuard)
  create(@Body() dto: ExerciseDto) {
    return this.exercises.create(dto);
  }

  @Put(':id')
  @UseGuards(PinGuard)
  update(@Param('id') id: string, @Body() dto: ExerciseDto) {
    return this.exercises.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(PinGuard)
  @HttpCode(204)
  async delete(@Param('id') id: string) {
    await this.exercises.delete(id);
  }

  @Patch(':id/move')
  @UseGuards(PinGuard)
  move(@Param('id') id: string, @Body() body: { direction: 'up' | 'down' }) {
    const direction = body?.direction === 'down' ? 'down' : 'up';
    return this.exercises.move(id, direction);
  }
}
