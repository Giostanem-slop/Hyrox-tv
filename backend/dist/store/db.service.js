var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DbService_1;
import { Injectable, Logger } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { Pool } from 'pg';
let DbService = DbService_1 = class DbService {
    logger = new Logger(DbService_1.name);
    pool;
    memory;
    initPromise = null;
    constructor() {
        const url = process.env.DATABASE_URL;
        if (url) {
            this.pool = new Pool({ connectionString: url });
            this.memory = null;
        }
        else {
            this.pool = null;
            this.memory = new MemoryDb();
            this.logger.warn('DATABASE_URL non impostato: uso persistenza in-memory (dati non persistenti).');
        }
    }
    async onModuleInit() {
        await this.ensureReady();
    }
    ensureReady() {
        this.initPromise ??= this.migrate();
        return this.initPromise;
    }
    async migrate() {
        if (this.pool) {
            const sql = readFileSync(new URL('../../sql/init.sql', import.meta.url), 'utf8');
            await this.pool.query(sql);
            this.logger.log('Schema applicato da backend/sql/init.sql');
            return;
        }
        await this.migrateMemory();
    }
    async migrateMemory() {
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
        const { rows } = await this.query('SELECT COUNT(*)::text AS count FROM exercises');
        if (Number(rows[0].count) === 0) {
            const defaults = [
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
                await this.query('INSERT INTO exercises (id, name, category, position) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING', [id, name, category, position]);
            }
            this.logger.log('Esercizi predefiniti inseriti (modalità in-memory)');
        }
    }
    async onModuleDestroy() {
        await this.pool?.end();
    }
    async query(text, params = []) {
        if (this.pool) {
            const res = await this.pool.query(text, params);
            return { rows: res.rows };
        }
        return { rows: this.memory.query(text, params) };
    }
    async transaction(fn) {
        if (this.pool) {
            const client = await this.pool.connect();
            try {
                await client.query('BEGIN');
                const result = await fn(async (text, params = []) => {
                    const res = await client.query(text, params);
                    return { rows: res.rows };
                });
                await client.query('COMMIT');
                return result;
            }
            catch (e) {
                await client.query('ROLLBACK');
                throw e;
            }
            finally {
                client.release();
            }
        }
        return fn((text, params = []) => this.query(text, params));
    }
};
DbService = DbService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], DbService);
export { DbService };
class MemoryDb {
    students = [];
    exercises = [];
    appState = [];
    query(text, params = []) {
        const sql = text.trim().replace(/\s+/g, ' ');
        if (/^CREATE TABLE/i.test(sql))
            return [];
        if (/^ALTER TABLE/i.test(sql))
            return [];
        if (/FROM students ORDER BY/i.test(sql)) {
            return [...this.students]
                .map((s) => ({ default_present: true, ...s }))
                .sort((a, b) => a.first_name.localeCompare(b.first_name, 'it') || a.last_name.localeCompare(b.last_name, 'it'));
        }
        if (/SELECT COUNT\(\*\)::text AS count FROM exercises/i.test(sql)) {
            return [{ count: String(this.exercises.length) }];
        }
        if (/FROM exercises ORDER BY/i.test(sql)) {
            return [...this.exercises].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'it'));
        }
        if (/FROM app_state WHERE key IN/i.test(sql)) {
            const keys = params.length ? params : ['lesson', 'lastSetup'];
            return this.appState.filter((r) => keys.includes(r.key)).map((r) => ({ ...r }));
        }
        if (/INSERT INTO students/i.test(sql) && /ON CONFLICT \(id\) DO UPDATE/i.test(sql)) {
            const [id, first_name, last_name, nickname, demo, default_present] = params;
            const ex = this.students.find((s) => s.id === id);
            if (ex)
                Object.assign(ex, { first_name, last_name, nickname, demo: !!demo, default_present: default_present ?? true });
            else
                this.students.push({ id, first_name, last_name, nickname, demo: !!demo, default_present: default_present ?? true, created_at: new Date().toISOString() });
            return [];
        }
        if (/INSERT INTO students/i.test(sql)) {
            const [id, first_name, last_name, nickname, demo, default_present] = params;
            if (!this.students.find((s) => s.id === id)) {
                this.students.push({ id, first_name, last_name, nickname, demo: !!demo, default_present: default_present ?? true, created_at: new Date().toISOString() });
            }
            return [];
        }
        if (/DELETE FROM students WHERE demo = true/i.test(sql)) {
            this.students = this.students.filter((s) => !s.demo);
            return [];
        }
        if (/DELETE FROM students WHERE id=\$1/i.test(sql)) {
            this.students = this.students.filter((s) => s.id !== params[0]);
            return [];
        }
        if (/INSERT INTO exercises/i.test(sql)) {
            const [id, name, category, position] = params;
            if (!this.exercises.find((e) => e.id === id))
                this.exercises.push({ id, name, category, position });
            return [];
        }
        if (/UPDATE exercises SET name=\$2, category=\$3 WHERE id=\$1/i.test(sql)) {
            const [id, name, category] = params;
            const ex = this.exercises.find((e) => e.id === id);
            if (ex)
                Object.assign(ex, { name, category });
            return [];
        }
        if (/UPDATE exercises SET position=\$2 WHERE id=\$1/i.test(sql)) {
            const [id, position] = params;
            const ex = this.exercises.find((e) => e.id === id);
            if (ex)
                ex.position = position;
            return [];
        }
        if (/DELETE FROM exercises WHERE id=\$1/i.test(sql)) {
            this.exercises = this.exercises.filter((e) => e.id !== params[0]);
            return [];
        }
        if (/INSERT INTO app_state/i.test(sql)) {
            const [key, value] = params;
            const parsed = typeof value === 'string' ? JSON.parse(value) : value;
            const ex = this.appState.find((r) => r.key === key);
            if (ex)
                ex.value = parsed;
            else
                this.appState.push({ key, value: parsed });
            return [];
        }
        if (/^(BEGIN|COMMIT|ROLLBACK)/i.test(sql))
            return [];
        throw new Error(`MemoryDb: query non supportata: ${sql}`);
    }
}
//# sourceMappingURL=db.service.js.map