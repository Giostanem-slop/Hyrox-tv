var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StoreService_1;
import { Injectable, Logger } from '@nestjs/common';
import { DbService } from './db.service.js';
let StoreService = StoreService_1 = class StoreService {
    db;
    logger = new Logger(StoreService_1.name);
    data = { students: [], exercises: [], lesson: null, lastSetup: null };
    constructor(db) {
        this.db = db;
    }
    async onModuleInit() {
        await this.db.ensureReady();
        await this.load();
    }
    async load() {
        const students = await this.db.query('SELECT id, first_name, last_name, nickname, demo, default_present FROM students ORDER BY first_name, last_name');
        this.data.students = students.rows.map((r) => ({
            id: r.id,
            firstName: r.first_name,
            lastName: r.last_name,
            nickname: r.nickname,
            demo: r.demo || undefined,
            defaultPresent: r.default_present ?? true,
        }));
        await this.loadExercises();
        const state = await this.db.query(`SELECT key, value FROM app_state WHERE key IN ('lesson', 'lastSetup')`);
        for (const row of state.rows) {
            if (row.key === 'lesson')
                this.data.lesson = row.value ?? null;
            if (row.key === 'lastSetup')
                this.data.lastSetup = row.value ?? null;
        }
        this.logger.log(`Caricati ${this.data.students.length} allievi e ${this.data.exercises.length} esercizi dal database`);
    }
    async loadExercises() {
        const rows = await this.db.query('SELECT id, name, category, position FROM exercises ORDER BY position, name');
        this.data.exercises = rows.rows.map((r) => ({
            id: r.id,
            name: r.name,
            category: r.category,
            position: r.position,
        }));
    }
    async saveLesson() {
        await this.upsertState('lesson', this.data.lesson);
    }
    async saveLastSetup() {
        await this.upsertState('lastSetup', this.data.lastSetup);
    }
    async saveState() {
        await this.saveLesson();
        await this.saveLastSetup();
    }
    async upsertStudent(student) {
        await this.db.query(`INSERT INTO students (id, first_name, last_name, nickname, demo, default_present)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (id) DO UPDATE SET first_name=EXCLUDED.first_name, last_name=EXCLUDED.last_name,
         nickname=EXCLUDED.nickname, demo=EXCLUDED.demo, default_present=EXCLUDED.default_present`, [student.id, student.firstName, student.lastName ?? '', student.nickname ?? '', !!student.demo, student.defaultPresent ?? true]);
    }
    async deleteStudent(id) {
        await this.db.query('DELETE FROM students WHERE id=$1', [id]);
    }
    async deleteDemoStudents() {
        await this.db.query('DELETE FROM students WHERE demo = true');
    }
    async replaceDemoStudents(students) {
        await this.db.transaction(async (q) => {
            await q('DELETE FROM students WHERE demo = true');
            for (const s of students) {
                await q(`INSERT INTO students (id, first_name, last_name, nickname, demo, default_present) VALUES ($1,$2,$3,$4,$5,$6)`, [s.id, s.firstName, s.lastName ?? '', s.nickname ?? '', true, s.defaultPresent ?? true]);
            }
        });
    }
    async upsertState(key, value) {
        await this.db.query(`INSERT INTO app_state (key, value) VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [key, JSON.stringify(value)]);
    }
};
StoreService = StoreService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [DbService])
], StoreService);
export { StoreService };
//# sourceMappingURL=store.service.js.map