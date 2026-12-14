import { Module } from '@nestjs/common';
import { PinGuard } from './auth/pin.guard.js';
import { LessonController, ScreenController } from './lesson/lesson.controller.js';
import { LessonService } from './lesson/lesson.service.js';
import { StoreModule } from './store/store.module.js';
import { StudentsController } from './students/students.controller.js';
import { StudentsService } from './students/students.service.js';

@Module({
  imports: [StoreModule],
  controllers: [ScreenController, LessonController, StudentsController],
  providers: [LessonService, StudentsService, PinGuard],
})
export class AppModule {}
