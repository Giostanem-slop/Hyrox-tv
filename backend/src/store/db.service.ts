import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { Pool } from 'pg';

export type DbRow = Record<string, unknown>;

/**
 * Piccolo wrapper Postgres. Se DATABASE_URL non è impostato, usa una modalità
 * in-memory (utile per test/sviluppo rapido). In produzione/docker impostare DATABASE_URL.
 */
@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DbService.name);
  readonly pool: Pool | null;
  private memory: MemoryDb | null;
  private initPromise: Promise<void> | null = null;

  constructor() {
    const url = process.env.DATABASE_URL;
    if (url) {
      this.pool = new Pool({ connectionString: url });
      this.memory = null;
    } else {
      this.pool = null;
      this.memory = new MemoryDb();
      this.logger.warn('DATABASE_URL non impostato: uso persistenza in-memory (dati non persistenti).');
    }
  }

  async onModuleInit(): Promise<void> {
    await this.ensureReady();
  }

  ensureReady(): Promise<void> {
    this.initPromise ??= this.migrate();
    return this.initPromise;
  }

  private async migrate(): Promise<void> {
    if (this.pool) {
      const sql = readFileSync(new URL('../../sql/init.sql', import.meta.url), 'utf8');
      await this.pool.query(sql);
      this.logger.log('Schema applicato da backend/sql/init.sql');
      return;
    }
    // Modalità in-memory per test: riproduce lo stesso schema/seed del file SQL.
    await this.migrateMemory();
  }

  private async migrateMemory(): Promise<void> {
    await this.query(`
      CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL DEFAULT '',
        nickname TEXT NOT NULL DEFAULT '',
        demo BOOLEAN NOT NULL DEFAULT FALSE,
        default_present BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS exercises (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'funzionale',
        position INT NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS app_state (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL
      );
    `);
    await this.query(`ALTER TABLE students ADD COLUMN IF NOT EXISTS default_present BOOLEAN NOT NULL DEFAULT TRUE`);

    const { rows } = await this.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM exercises');
    if (Number((rows[0] as any).count) === 0) {
      const defaults: Array<[string, string, string, number]> = [
        ['run', 'Corsa', 'hyrox', 1],
        ['skierg', 'SkiErg', 'hyrox', 2],
        ['sled-push', 'Sled push', 'hyrox', 3],
        ['sled-pull', 'Sled pull', 'hyrox', 4],
        ['burpee-jump', 'Burpee broad jump', 'hyrox', 5],
        ['rowing', 'Rowing', 'hyrox', 6],
        ['farmers', 'Farmers carry', 'hyrox', 7],
        ['lunges', 'Sandbag lunges', 'hyrox', 8],
        ['wall-balls', 'Wall balls', 'hyrox', 9],
        ['trx', 'Trazioni TRX', 'funzionale', 10],
        ['step-up', 'Step up su cubo', 'funzionale', 11],
        ['push-ups', 'Piegamenti', 'funzionale', 12],
        ['kb-deadlift', 'Stacchi kettlebell', 'funzionale', 13],
        ['kb-press', 'Spinte kettlebell', 'funzionale', 14],
      ];
      for (const [id, name, category, position] of defaults) {
        await this.query(
          'INSERT INTO exercises (id, name, category, position) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING',
          [id, name, category, position],
        );
      }
      this.logger.log('Esercizi predefiniti inseriti (modalità in-memory)');
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end();
  }

  async query<T extends DbRow = DbRow>(text: string, params: unknown[] = []): Promise<{ rows: T[] }> {
    if (this.pool) {
      const res = await this.pool.query(text, params);
      return { rows: res.rows as T[] };
    }
    return { rows: this.memory!.query<T>(text, params) };
  }

  async transaction<T>(fn: (q: (text: string, params?: unknown[]) => Promise<{ rows: DbRow[] }>) => Promise<T>): Promise<T> {
    if (this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        const result = await fn(async (text, params = []) => {
          const res = await client.query(text, params);
          return { rows: res.rows as DbRow[] };
        });
        await client.query('COMMIT');
        return result;
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }
    // memory mode: no real transactions, but our usage is simple.
    return fn((text, params = []) => this.query(text, params));
  }
}

/** Minimal in-memory SQL shim supporting the specific queries used by this app. */
class MemoryDb {
  private students: Array<any> = [];
  private exercises: Array<any> = [];
  private appState: Array<any> = [];

  query<T extends DbRow = DbRow>(text: string, params: unknown[] = []): T[] {
    const sql = text.trim().replace(/\s+/g, ' ');
    // CREATE/ALTER TABLE
    if (/^CREATE TABLE/i.test(sql)) return [] as any;
    if (/^ALTER TABLE/i.test(sql)) return [] as any;
    // SELECT students
    if (/FROM students ORDER BY/i.test(sql)) {
      return [...this.students]
        .map((s) => ({ default_present: true, ...s }))
        .sort((a, b) => a.first_name.localeCompare(b.first_name, 'it') || a.last_name.localeCompare(b.last_name, 'it')) as T[];
    }
    if (/SELECT COUNT\(\*\)::text AS count FROM exercises/i.test(sql)) {
      return [{ count: String(this.exercises.length) } as any] as T[];
    }
    if (/FROM exercises ORDER BY/i.test(sql)) {
      return [...this.exercises].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'it')) as T[];
    }
    if (/FROM app_state WHERE key IN/i.test(sql)) {
      const keys = params.length ? params : ['lesson', 'lastSetup'];
      return this.appState.filter((r) => keys.includes(r.key)).map((r) => ({ ...r })) as T[];
    }
    // INSERT students
    if (/INSERT INTO students/i.test(sql) && /ON CONFLICT \(id\) DO UPDATE/i.test(sql)) {
      const [id, first_name, last_name, nickname, demo, default_present] = params as any[];
      const ex = this.students.find((s) => s.id === id);
      if (ex) Object.assign(ex, { first_name, last_name, nickname, demo: !!demo, default_present: default_present ?? true });
      else this.students.push({ id, first_name, last_name, nickname, demo: !!demo, default_present: default_present ?? true, created_at: new Date().toISOString() });
      return [] as any;
    }
    if (/INSERT INTO students/i.test(sql)) {
      const [id, first_name, last_name, nickname, demo, default_present] = params as any[];
      if (!this.students.find((s) => s.id === id)) {
        this.students.push({ id, first_name, last_name, nickname, demo: !!demo, default_present: default_present ?? true, created_at: new Date().toISOString() });
      }
      return [] as any;
    }
    if (/DELETE FROM students WHERE demo = true/i.test(sql)) {
      this.students = this.students.filter((s) => !s.demo);
      return [] as any;
    }
    if (/DELETE FROM students WHERE id=\$1/i.test(sql)) {
      this.students = this.students.filter((s) => s.id !== params[0]);
      return [] as any;
    }
    // exercises
    if (/INSERT INTO exercises/i.test(sql)) {
      const [id, name, category, position] = params as any[];
      if (!this.exercises.find((e) => e.id === id)) this.exercises.push({ id, name, category, position });
      return [] as any;
    }
    if (/UPDATE exercises SET name=\$2, category=\$3 WHERE id=\$1/i.test(sql)) {
      const [id, name, category] = params as any[];
      const ex = this.exercises.find((e) => e.id === id);
      if (ex) Object.assign(ex, { name, category });
      return [] as any;
    }
    if (/UPDATE exercises SET position=\$2 WHERE id=\$1/i.test(sql)) {
      const [id, position] = params as any[];
      const ex = this.exercises.find((e) => e.id === id);
      if (ex) ex.position = position;
      return [] as any;
    }
    if (/DELETE FROM exercises WHERE id=\$1/i.test(sql)) {
      this.exercises = this.exercises.filter((e) => e.id !== params[0]);
      return [] as any;
    }
    // app_state
    if (/INSERT INTO app_state/i.test(sql)) {
      const [key, value] = params as any[];
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      const ex = this.appState.find((r) => r.key === key);
      if (ex) ex.value = parsed;
      else this.appState.push({ key, value: parsed });
      return [] as any;
    }
    // BEGIN/COMMIT/ROLLBACK
    if (/^(BEGIN|COMMIT|ROLLBACK)/i.test(sql)) return [] as any;

    throw new Error(`MemoryDb: query non supportata: ${sql}`);
  }
}
