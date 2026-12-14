import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';
import { concat, defer, interval, map, merge, of, Subject, type Observable } from 'rxjs';
import { EXERCISES, exerciseName, isExercise } from '../domain/exercises.js';
import { groupCount, makeGroups } from '../domain/groups.js';
import { displayNames } from '../domain/names.js';
import { at, buildPhases, newTimer, position } from '../domain/timer.js';
import type { Group, Lesson, LessonConfig, Student } from '../domain/types.js';
import { StoreService } from '../store/store.service.js';
import { MAX_ROTATIONS, type CreateLessonDto } from './lesson.dto.js';

const HEARTBEAT_MS = 10_000;

export type Snapshot = ReturnType<LessonService['snapshot']>;

@Injectable()
export class LessonService implements OnModuleDestroy {
  private readonly changes = new Subject<void>();

  constructor(private readonly store: StoreService) {}

  onModuleDestroy(): void {
    this.changes.complete();
  }

  /** Stato pubblico per la TV: solo nomi brevi, mai cognomi completi. */
  snapshot() {
    const lesson = this.store.data.lesson;
    const serverNow = Date.now();
    if (!lesson) return { serverNow, lesson: null };

    const present = this.students(lesson.groups.flatMap((g) => g.studentIds));
    const names = displayNames(present);
    return {
      serverNow,
      lesson: {
        config: lesson.config,
        rotations: lesson.rotations,
        phases: lesson.phases,
        timer: lesson.timer,
        stations: lesson.stations.map((id) => ({ id, name: exerciseName(id) })),
        groups: lesson.groups.map((g) => ({
          id: g.id,
          station: g.station,
          members: g.studentIds.map((id) => ({ id, name: names.get(id) ?? '?' })),
        })),
      },
    };
  }

  /** Flusso SSE: stato subito, a ogni modifica e periodicamente come battito. */
  stream(): Observable<Snapshot> {
    return concat(
      defer(() => of(this.snapshot())),
      merge(this.changes, interval(HEARTBEAT_MS)).pipe(map(() => this.snapshot())),
    );
  }

  create(dto: CreateLessonDto): Snapshot {
    const current = this.store.data.lesson;
    if (current) {
      const { status } = position(current.timer, current.phases, Date.now());
      if (status === 'running' || status === 'paused') {
        throw new ConflictException('C’è una lezione in corso: chiudila prima di crearne un’altra');
      }
    }
    if (this.students(dto.presentIds).length !== dto.presentIds.length) {
      throw new BadRequestException('Un allievo selezionato non è più in rubrica');
    }

    const groups = makeGroups(dto.presentIds, dto.format);
    const stations = this.fitStations(dto.stations, groups.length);
    const rotations = dto.rotations ?? stations.length;
    const config: LessonConfig = {
      format: dto.format,
      workSec: dto.workSec,
      changeSec: dto.changeSec,
      warmup: {
        enabled: dto.warmup.enabled,
        runMinutes: dto.warmup.runMinutes,
        stepSeconds: dto.warmup.stepSeconds,
      },
    };
    this.store.data.lesson = {
      config,
      stations,
      rotations,
      groups,
      phases: buildPhases(config, rotations),
      timer: newTimer(),
    };
    return this.commit();
  }

  /** Stazioni e numero di rotazioni, modificabili prima dell'avvio. */
  plan(stations: string[], rotations: number): Snapshot {
    const lesson = this.requireReady();
    this.checkExercises(stations);
    if (stations.length < lesson.groups.length) {
      throw new BadRequestException('Servono almeno tante stazioni quanti sono i gruppi');
    }
    if (rotations > MAX_ROTATIONS) throw new BadRequestException('Troppe rotazioni');
    lesson.stations = [...stations];
    lesson.rotations = rotations;
    lesson.groups.forEach((g, i) => {
      if (g.station >= stations.length) g.station = this.freeStation(lesson, i);
    });
    lesson.phases = buildPhases(lesson.config, rotations);
    return this.commit();
  }

  shuffle(): Snapshot {
    const lesson = this.requireReady();
    const ids = lesson.groups.flatMap((g) => g.studentIds);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const stations = lesson.groups.map((g) => g.station);
    lesson.groups = makeGroups(ids, lesson.config.format);
    lesson.groups.forEach((g, i) => (g.station = stations[i] ?? g.station));
    return this.commit();
  }

  close(): Snapshot {
    this.store.data.lesson = null;
    this.store.save();
    this.changes.next();
    return this.snapshot();
  }

  start(): Snapshot {
    const lesson = this.require();
    if (lesson.timer.status === 'ready') lesson.timer = at('running', 0, 0, Date.now());
    return this.commit();
  }

  pause(): Snapshot {
    const lesson = this.require();
    const now = Date.now();
    const pos = position(lesson.timer, lesson.phases, now);
    if (pos.status === 'running') lesson.timer = at('paused', pos.phaseIndex, pos.elapsedMs, now);
    return this.commit();
  }

  resume(): Snapshot {
    const lesson = this.require();
    const { timer } = lesson;
    if (timer.status === 'paused') {
      lesson.timer = at('running', timer.phaseIndex, timer.elapsedMs, Date.now());
    }
    return this.commit();
  }

  skip(fromPhase: number): Snapshot {
    const lesson = this.require();
    const now = Date.now();
    const pos = position(lesson.timer, lesson.phases, now);
    if (pos.phaseIndex !== fromPhase || (pos.status !== 'running' && pos.status !== 'paused')) {
      return this.snapshot();
    }
    const next = pos.phaseIndex + 1;
    lesson.timer =
      next >= lesson.phases.length
        ? at('finished', pos.phaseIndex, 0, now)
        : at(pos.status, next, 0, now);
    return this.commit();
  }

  /** Ricomincia la fase; se è appena iniziata torna alla precedente. */
  back(fromPhase: number): Snapshot {
    const lesson = this.require();
    const now = Date.now();
    const pos = position(lesson.timer, lesson.phases, now);
    if (pos.phaseIndex !== fromPhase || pos.status === 'ready') return this.snapshot();
    if (pos.status === 'finished') {
      lesson.timer = at('paused', pos.phaseIndex, 0, now);
    } else {
      const index = pos.elapsedMs > 5000 ? pos.phaseIndex : Math.max(0, pos.phaseIndex - 1);
      lesson.timer = at(pos.status, index, 0, now);
    }
    return this.commit();
  }

  addMinute(fromPhase: number): Snapshot {
    const lesson = this.require();
    const now = Date.now();
    const pos = position(lesson.timer, lesson.phases, now);
    if (pos.phaseIndex !== fromPhase || pos.status === 'finished') return this.snapshot();
    if (pos.status !== 'ready') lesson.timer = at(pos.status, pos.phaseIndex, pos.elapsedMs, now);
    lesson.phases[pos.phaseIndex].durationSec += 60;
    return this.commit();
  }

  changeExercise(index: number, exerciseId: string): Snapshot {
    const lesson = this.require();
    if (index < 0 || index >= lesson.stations.length) throw new NotFoundException('Stazione inesistente');
    this.checkExercises([exerciseId]);
    lesson.stations[index] = exerciseId;
    return this.commit();
  }

  /** Sposta un gruppo su una stazione (quella vista adesso); se è occupata si scambiano. */
  moveGroup(groupId: string, stationIndex: number): Snapshot {
    const lesson = this.require();
    const group = this.group(lesson, groupId);
    const total = lesson.stations.length;
    if (stationIndex >= total) throw new NotFoundException('Stazione inesistente');
    const phase = lesson.phases[position(lesson.timer, lesson.phases, Date.now()).phaseIndex];
    const target = (((stationIndex - phase.rotation) % total) + total) % total;
    const other = lesson.groups.find((g) => g.station === target);
    if (other) other.station = group.station;
    group.station = target;
    return this.commit();
  }

  moveStudent(studentId: string, toGroupId: string): Snapshot {
    const lesson = this.require();
    const from = lesson.groups.find((g) => g.studentIds.includes(studentId));
    if (!from) throw new NotFoundException('Allievo non presente in questa lezione');
    const to = this.group(lesson, toGroupId);
    if (from === to) return this.snapshot();
    from.studentIds = from.studentIds.filter((id) => id !== studentId);
    to.studentIds.push(studentId);
    this.dropEmptyGroups(lesson);
    return this.commit();
  }

  /** Ritardatario: entra nel gruppo meno numeroso, senza rimescolare gli altri. */
  addStudent(studentId: string): Snapshot {
    const lesson = this.require();
    if (!this.students([studentId]).length) throw new NotFoundException('Allievo non trovato');
    if (lesson.groups.some((g) => g.studentIds.includes(studentId))) return this.snapshot();

    const wanted = groupCount(
      lesson.groups.flatMap((g) => g.studentIds).length + 1,
      lesson.config.format,
    );
    const canGrow = lesson.timer.status === 'ready' && lesson.groups.length < wanted;
    if (!lesson.groups.length || (canGrow && lesson.groups.length < lesson.stations.length)) {
      lesson.groups.push({
        id: this.nextGroupId(lesson),
        studentIds: [studentId],
        station: this.freeStation(lesson),
      });
    } else {
      const smallest = lesson.groups.reduce((a, b) => (b.studentIds.length < a.studentIds.length ? b : a));
      smallest.studentIds.push(studentId);
    }
    return this.commit();
  }

  removeStudent(studentId: string): Snapshot {
    const lesson = this.require();
    for (const g of lesson.groups) g.studentIds = g.studentIds.filter((id) => id !== studentId);
    this.dropEmptyGroups(lesson);
    return this.commit();
  }

  lastSetup() {
    const last = this.store.data.lastSetup;
    if (!last) return null;
    return { ...last, presentIds: this.students(last.presentIds).map((s) => s.id) };
  }

  /** Dopo una modifica in rubrica: toglie gli eliminati e ridistribuisce i nomi. */
  studentsChanged(): void {
    const lesson = this.store.data.lesson;
    if (!lesson) return;
    const known = new Set(this.store.data.students.map((s) => s.id));
    for (const g of lesson.groups) g.studentIds = g.studentIds.filter((id) => known.has(id));
    this.dropEmptyGroups(lesson);
    this.store.save();
    this.changes.next();
  }

  private commit(): Snapshot {
    const lesson = this.require();
    this.store.data.lastSetup = {
      config: lesson.config,
      stations: lesson.stations,
      rotations: lesson.rotations,
      presentIds: lesson.groups.flatMap((g) => g.studentIds),
    };
    this.store.save();
    this.changes.next();
    return this.snapshot();
  }

  private students(ids: string[]): Student[] {
    const byId = new Map(this.store.data.students.map((s) => [s.id, s]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  private require(): Lesson {
    const lesson = this.store.data.lesson;
    if (!lesson) throw new NotFoundException('Nessuna lezione preparata');
    return lesson;
  }

  private requireReady(): Lesson {
    const lesson = this.require();
    if (lesson.timer.status !== 'ready') throw new ConflictException('La lezione è già iniziata');
    return lesson;
  }

  private group(lesson: Lesson, id: string): Group {
    const group = lesson.groups.find((g) => g.id === id);
    if (!group) throw new NotFoundException('Gruppo inesistente');
    return group;
  }

  private dropEmptyGroups(lesson: Lesson): void {
    lesson.groups = lesson.groups.filter((g) => g.studentIds.length);
  }

  private nextGroupId(lesson: Lesson): string {
    return `g${Math.max(0, ...lesson.groups.map((g) => Number(g.id.slice(1)))) + 1}`;
  }

  private freeStation(lesson: Lesson, ignore = -1): number {
    const taken = new Set(lesson.groups.filter((_, i) => i !== ignore).map((g) => g.station));
    let station = 0;
    while (taken.has(station)) station++;
    return station;
  }

  private checkExercises(ids: string[]): void {
    if (!ids.every(isExercise)) throw new BadRequestException('Esercizio sconosciuto');
  }

  /** Stazioni scelte, completate fino ad averne almeno una per gruppo. */
  private fitStations(chosen: string[] | undefined, groups: number): string[] {
    const stations = [...(chosen ?? [])];
    this.checkExercises(stations);
    const wanted = Math.max(stations.length, groups);
    for (let i = 0; stations.length < wanted; i++) {
      const unused = EXERCISES.find((e) => !stations.includes(e.id));
      stations.push(unused?.id ?? EXERCISES[i % EXERCISES.length].id);
    }
    return stations;
  }
}
