var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { PinGuard } from './auth/pin.guard.js';
import { ExercisesController } from './exercises/exercises.controller.js';
import { ExercisesService } from './exercises/exercises.service.js';
import { LessonController, ScreenController } from './lesson/lesson.controller.js';
import { LessonService } from './lesson/lesson.service.js';
import { StoreModule } from './store/store.module.js';
import { StudentsController } from './students/students.controller.js';
import { StudentsService } from './students/students.service.js';
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [StoreModule],
        controllers: [ScreenController, LessonController, StudentsController, ExercisesController],
        providers: [LessonService, StudentsService, ExercisesService, PinGuard],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map