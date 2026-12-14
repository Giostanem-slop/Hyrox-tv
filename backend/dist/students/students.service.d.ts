import type { Student } from '../domain/types.js';
import { StoreService } from '../store/store.service.js';
import type { StudentDto } from './student.dto.js';
export declare class StudentsService {
    private readonly store;
    constructor(store: StoreService);
    list(): Student[];
    create(dto: StudentDto): Promise<Student>;
    update(id: string, dto: StudentDto): Promise<Student>;
    find(id: string): Student;
    delete(id: string): Promise<void>;
    addDemo(): Promise<Student[]>;
    deleteDemo(): Promise<Student[]>;
}
