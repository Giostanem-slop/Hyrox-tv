import { LessonService } from '../lesson/lesson.service.js';
import { StudentDto } from './student.dto.js';
import { StudentsService } from './students.service.js';
export declare class StudentsController {
    private readonly students;
    private readonly lessons;
    constructor(students: StudentsService, lessons: LessonService);
    list(): import("../domain/types.js").Student[];
    create(dto: StudentDto): Promise<import("../domain/types.js").Student>;
    addDemo(): Promise<import("../domain/types.js").Student[]>;
    deleteDemo(): Promise<import("../domain/types.js").Student[]>;
    update(id: string, dto: StudentDto): Promise<import("../domain/types.js").Student>;
    delete(id: string): Promise<void>;
}
