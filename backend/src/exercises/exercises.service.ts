import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { LessonService } from '../lesson/lesson.service.js';
import { DbService } from '../store/db.service.js';
import { StoreService, type ExerciseRecord } from '../store/store.service.js';
import type { ExerciseDto } from './exercise.dto.js';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'exercise';
}

@Injectable()
export class ExercisesService {
  constructor(
    private readonly store: StoreService,
    private readonly db: DbService,
    private readonly lessons: LessonService,
  ) {}

  list(): ExerciseRecord[] {
    return [...this.store.data.exercises].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'it'));
  }

  async create(dto: ExerciseDto): Promise<ExerciseRecord> {
    await this.db.ensureReady();
    const id = await this.uniqueId(slugify(dto.name));
    const position = (this.store.data.exercises.reduce((m, e) => Math.max(m, e.position), 0) || 0) + 1;
    const record: ExerciseRecord = { id, name: dto.name, category: dto.category ?? 'funzionale', position };
    await this.db.query(
      'INSERT INTO exercises (id, name, category, position) VALUES ($1,$2,$3,$4)',
      [record.id, record.name, record.category, record.position],
    );
    this.store.data.exercises.push(record);
    this.lessons.exercisesChanged();
    return record;
  }

  async update(id: string, dto: ExerciseDto): Promise<ExerciseRecord> {
    const ex = this.find(id);
    ex.name = dto.name;
    ex.category = dto.category ?? ex.category;
    await this.db.query('UPDATE exercises SET name=$2, category=$3 WHERE id=$1', [ex.id, ex.name, ex.category]);
    this.lessons.exercisesChanged();
    return ex;
  }

  async delete(id: string): Promise<void> {
    this.find(id);
    // Evita di rompere lezione/ultimo setup che referenziano questo id.
    const lesson = this.store.data.lesson;
    const last = this.store.data.lastSetup;
    if (lesson?.stations.includes(id) || last?.stations.includes(id)) {
      throw new BadRequestException('Questo esercizio è usato in una lezione. Sostituiscilo prima di eliminarlo.');
    }
    await this.db.query('DELETE FROM exercises WHERE id=$1', [id]);
    this.store.data.exercises = this.store.data.exercises.filter((e) => e.id !== id);
    this.lessons.exercisesChanged();
  }

  async move(id: string, direction: 'up' | 'down'): Promise<ExerciseRecord[]> {
    const list = this.list();
    const index = list.findIndex((e) => e.id === id);
    if (index < 0) throw new NotFoundException('Esercizio non trovato');
    const swapWith = direction === 'up' ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= list.length) return list;
    const a = list[index];
    const b = list[swapWith];
    const tmp = a.position;
    a.position = b.position;
    b.position = tmp;
    await this.db.query('UPDATE exercises SET position=$2 WHERE id=$1', [a.id, a.position]);
    await this.db.query('UPDATE exercises SET position=$2 WHERE id=$1', [b.id, b.position]);
    await this.store.loadExercises();
    this.lessons.exercisesChanged();
    return this.list();
  }

  private find(id: string): ExerciseRecord {
    const ex = this.store.data.exercises.find((e) => e.id === id);
    if (!ex) throw new NotFoundException('Esercizio non trovato');
    return ex;
  }

  private async uniqueId(base: string): Promise<string> {
    let id = base;
    let n = 2;
    while (this.store.data.exercises.some((e) => e.id === id)) id = `${base}-${n++}`;
    return id;
  }
}
