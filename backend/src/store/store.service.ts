import { Injectable, Logger } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Lesson, LessonConfig, Student } from '../domain/types.js';

export interface LastSetup {
  config: LessonConfig;
  stations: string[];
  rotations: number;
  presentIds: string[];
}

export interface Data {
  students: Student[];
  lesson: Lesson | null;
  lastSetup: LastSetup | null;
}

/**
 * Per una sola sala e poche decine di allievi basta un file JSON,
 * riscritto in modo atomico a ogni modifica.
 */
@Injectable()
export class StoreService {
  private readonly logger = new Logger(StoreService.name);
  private readonly dir = process.env.DATA_DIR ?? './data';
  private readonly file = join(this.dir, 'state.json');
  readonly data: Data;

  constructor() {
    mkdirSync(this.dir, { recursive: true });
    this.data = this.load();
  }

  save(): void {
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.data));
    renameSync(tmp, this.file);
  }

  private load(): Data {
    const empty: Data = { students: [], lesson: null, lastSetup: null };
    if (!existsSync(this.file)) return empty;
    try {
      return { ...empty, ...(JSON.parse(readFileSync(this.file, 'utf8')) as Data) };
    } catch (error) {
      // Non blocca la lezione: conserva il file illeggibile e riparte da zero.
      const backup = `${this.file}.corrotto-${Date.now()}`;
      renameSync(this.file, backup);
      this.logger.error(`Archivio illeggibile, spostato in ${backup}: ${String(error)}`);
      return empty;
    }
  }
}
