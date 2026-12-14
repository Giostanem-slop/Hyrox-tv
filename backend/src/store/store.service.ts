import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import type { Lesson, LessonConfig, Student } from '../domain/types.js';
import { DbService } from './db.service.js';

export interface ExerciseRecord {
  id: string;
  name: string;
  category: 'hyrox' | 'funzionale';
  position: number;
}

export interface LastSetup {
  config: LessonConfig;
  stations: string[];
  rotations: number;
  presentIds: string[];
}

export interface Data {
  students: Student[];
  exercises: ExerciseRecord[];
  lesson: Lesson | null;
  lastSetup: LastSetup | null;
}

/**
 * Stato in memoria, persistito su PostgreSQL.
 * Gli allievi sono la tabella `students`; lezione e ultimo setup sono in `app_state`.
 */
@Injectable()
export class StoreService implements OnModuleInit {
  private readonly logger = new Logger(StoreService.name);
  readonly data: Data = { students: [], exercises: [], lesson: null, lastSetup: null };

  constructor(private readonly db: DbService) {}

  async onModuleInit(): Promise<void> {
    await this.db.ensureReady();
    await this.load();
  }

  async load(): Promise<void> {
    const students = await this.db.query<{
      id: string; first_name: string; last_name: string; nickname: string; demo: boolean; default_present: boolean;
    }>('SELECT id, first_name, last_name, nickname, demo, default_present FROM students ORDER BY first_name, last_name');
    this.data.students = students.rows.map((r) => ({
      id: r.id,
      firstName: r.first_name,
      lastName: r.last_name,
      nickname: r.nickname,
      demo: r.demo || undefined,
      defaultPresent: r.default_present ?? true,
    }));

    await this.loadExercises();

    const state = await this.db.query<{ key: string; value: unknown }>(
      `SELECT key, value FROM app_state WHERE key IN ('lesson', 'lastSetup')`,
    );
    for (const row of state.rows) {
      if (row.key === 'lesson') this.data.lesson = (row.value as Lesson | null) ?? null;
      if (row.key === 'lastSetup') this.data.lastSetup = (row.value as LastSetup | null) ?? null;
    }
    this.logger.log(`Caricati ${this.data.students.length} allievi e ${this.data.exercises.length} esercizi dal database`);
  }

  async loadExercises(): Promise<void> {
    const rows = await this.db.query<{ id: string; name: string; category: 'hyrox' | 'funzionale'; position: number }>(
      'SELECT id, name, category, position FROM exercises ORDER BY position, name',
    );
    this.data.exercises = rows.rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      position: r.position,
    }));
  }

  async saveLesson(): Promise<void> {
    await this.upsertState('lesson', this.data.lesson);
  }

  async saveLastSetup(): Promise<void> {
    await this.upsertState('lastSetup', this.data.lastSetup);
  }

  async saveState(): Promise<void> {
    await this.saveLesson();
    await this.saveLastSetup();
  }

  async upsertStudent(student: Student): Promise<void> {
    await this.db.query(
      `INSERT INTO students (id, first_name, last_name, nickname, demo, default_present)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (id) DO UPDATE SET first_name=EXCLUDED.first_name, last_name=EXCLUDED.last_name,
         nickname=EXCLUDED.nickname, demo=EXCLUDED.demo, default_present=EXCLUDED.default_present`,
      [student.id, student.firstName, student.lastName ?? '', student.nickname ?? '', !!student.demo, student.defaultPresent ?? true],
    );
  }

  async deleteStudent(id: string): Promise<void> {
    await this.db.query('DELETE FROM students WHERE id=$1', [id]);
  }

  async deleteDemoStudents(): Promise<void> {
    await this.db.query('DELETE FROM students WHERE demo = true');
  }

  async replaceDemoStudents(students: Student[]): Promise<void> {
    await this.db.transaction(async (q) => {
      await q('DELETE FROM students WHERE demo = true');
      for (const s of students) {
        await q(
          `INSERT INTO students (id, first_name, last_name, nickname, demo, default_present) VALUES ($1,$2,$3,$4,$5,$6)`,
          [s.id, s.firstName, s.lastName ?? '', s.nickname ?? '', true, s.defaultPresent ?? true],
        );
      }
    });
  }

  private async upsertState(key: string, value: unknown): Promise<void> {
    await this.db.query(
      `INSERT INTO app_state (key, value) VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [key, JSON.stringify(value)],
    );
  }
}
