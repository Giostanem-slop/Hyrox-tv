var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { concat, defer, interval, map, merge, of, Subject } from 'rxjs';
import { exerciseName as staticExerciseName } from '../domain/exercises.js';
import { groupCount, makeGroups } from '../domain/groups.js';
import { displayNames } from '../domain/names.js';
import { at, buildPhases, newTimer, position } from '../domain/timer.js';
import { StoreService } from '../store/store.service.js';
import { MAX_ROTATIONS } from './lesson.dto.js';
const HEARTBEAT_MS = 10_000;
let LessonService = class LessonService {
    store;
    changes = new Subject();
    constructor(store) {
        this.store = store;
    }
    onModuleDestroy() {
        this.changes.complete();
    }
    exerciseName(id) {
        return this.store.data.exercises.find((e) => e.id === id)?.name ?? staticExerciseName(id);
    }
    isExercise(id) {
        return this.store.data.exercises.some((e) => e.id === id);
    }
    snapshot() {
        const lesson = this.store.data.lesson;
        const serverNow = Date.now();
        if (!lesson)
            return { serverNow, lesson: null };
        const present = this.students(lesson.groups.flatMap((g) => g.studentIds));
        const names = displayNames(present);
        return {
            serverNow,
            lesson: {
                config: lesson.config,
                rotations: lesson.rotations,
                phases: lesson.phases,
                timer: lesson.timer,
                stations: lesson.stations.map((id) => ({ id, name: this.exerciseName(id) })),
                groups: lesson.groups.map((g) => ({
                    id: g.id,
                    station: g.station,
                    members: g.studentIds.map((id) => ({ id, name: names.get(id) ?? '?' })),
                })),
            },
        };
    }
    stream() {
        return concat(defer(() => of(this.snapshot())), merge(this.changes, interval(HEARTBEAT_MS)).pipe(map(() => this.snapshot())));
    }
    async create(dto) {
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
        const config = {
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
    async plan(stations, rotations) {
        const lesson = this.requireReady();
        this.checkExercises(stations);
        if (stations.length < lesson.groups.length) {
            throw new BadRequestException('Servono almeno tante stazioni quanti sono i gruppi');
        }
        if (rotations > MAX_ROTATIONS)
            throw new BadRequestException('Troppe rotazioni');
        lesson.stations = [...stations];
        lesson.rotations = rotations;
        lesson.groups.forEach((g, i) => {
            if (g.station >= stations.length)
                g.station = this.freeStation(lesson, i);
        });
        lesson.phases = buildPhases(lesson.config, rotations);
        return this.commit();
    }
    async shuffle() {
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
    async close() {
        this.store.data.lesson = null;
        await this.store.saveState();
        this.changes.next();
        return this.snapshot();
    }
    async start() {
        const lesson = this.require();
        if (lesson.timer.status === 'ready')
            lesson.timer = at('running', 0, 0, Date.now());
        return this.commit();
    }
    async pause() {
        const lesson = this.require();
        const now = Date.now();
        const pos = position(lesson.timer, lesson.phases, now);
        if (pos.status === 'running')
            lesson.timer = at('paused', pos.phaseIndex, pos.elapsedMs, now);
        return this.commit();
    }
    async resume() {
        const lesson = this.require();
        const { timer } = lesson;
        if (timer.status === 'paused') {
            lesson.timer = at('running', timer.phaseIndex, timer.elapsedMs, Date.now());
        }
        return this.commit();
    }
    async skip(fromPhase) {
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
    async back(fromPhase) {
        const lesson = this.require();
        const now = Date.now();
        const pos = position(lesson.timer, lesson.phases, now);
        if (pos.phaseIndex !== fromPhase || pos.status === 'ready')
            return this.snapshot();
        if (pos.status === 'finished') {
            lesson.timer = at('paused', pos.phaseIndex, 0, now);
        }
        else {
            const index = pos.elapsedMs > 5000 ? pos.phaseIndex : Math.max(0, pos.phaseIndex - 1);
            lesson.timer = at(pos.status, index, 0, now);
        }
        return this.commit();
    }
    async addMinute(fromPhase) {
        const lesson = this.require();
        const now = Date.now();
        const pos = position(lesson.timer, lesson.phases, now);
        if (pos.phaseIndex !== fromPhase || pos.status === 'finished')
            return this.snapshot();
        if (pos.status !== 'ready')
            lesson.timer = at(pos.status, pos.phaseIndex, pos.elapsedMs, now);
        lesson.phases[pos.phaseIndex].durationSec += 60;
        return this.commit();
    }
    async changeExercise(index, exerciseId) {
        const lesson = this.require();
        if (index < 0 || index >= lesson.stations.length)
            throw new NotFoundException('Stazione inesistente');
        this.checkExercises([exerciseId]);
        lesson.stations[index] = exerciseId;
        return this.commit();
    }
    async moveGroup(groupId, stationIndex) {
        const lesson = this.require();
        const group = this.group(lesson, groupId);
        const total = lesson.stations.length;
        if (stationIndex >= total)
            throw new NotFoundException('Stazione inesistente');
        const phase = lesson.phases[position(lesson.timer, lesson.phases, Date.now()).phaseIndex];
        const target = (((stationIndex - phase.rotation) % total) + total) % total;
        const other = lesson.groups.find((g) => g.station === target);
        if (other)
            other.station = group.station;
        group.station = target;
        return this.commit();
    }
    async moveStudent(studentId, toGroupId) {
        const lesson = this.require();
        const from = lesson.groups.find((g) => g.studentIds.includes(studentId));
        if (!from)
            throw new NotFoundException('Allievo non presente in questa lezione');
        const to = this.group(lesson, toGroupId);
        if (from === to)
            return this.snapshot();
        from.studentIds = from.studentIds.filter((id) => id !== studentId);
        to.studentIds.push(studentId);
        this.dropEmptyGroups(lesson);
        return this.commit();
    }
    async addStudent(studentId) {
        const lesson = this.require();
        if (!this.students([studentId]).length)
            throw new NotFoundException('Allievo non trovato');
        if (lesson.groups.some((g) => g.studentIds.includes(studentId)))
            return this.snapshot();
        const wanted = groupCount(lesson.groups.flatMap((g) => g.studentIds).length + 1, lesson.config.format);
        const canGrow = lesson.timer.status === 'ready' && lesson.groups.length < wanted;
        if (!lesson.groups.length || (canGrow && lesson.groups.length < lesson.stations.length)) {
            lesson.groups.push({
                id: this.nextGroupId(lesson),
                studentIds: [studentId],
                station: this.freeStation(lesson),
            });
        }
        else {
            const smallest = lesson.groups.reduce((a, b) => (b.studentIds.length < a.studentIds.length ? b : a));
            smallest.studentIds.push(studentId);
        }
        return this.commit();
    }
    async removeStudent(studentId) {
        const lesson = this.require();
        for (const g of lesson.groups)
            g.studentIds = g.studentIds.filter((id) => id !== studentId);
        this.dropEmptyGroups(lesson);
        return this.commit();
    }
    lastSetup() {
        const last = this.store.data.lastSetup;
        if (!last)
            return null;
        return { ...last, presentIds: this.students(last.presentIds).map((s) => s.id) };
    }
    exercisesChanged() {
        this.changes.next();
    }
    async studentsChanged() {
        const lesson = this.store.data.lesson;
        if (!lesson)
            return;
        const known = new Set(this.store.data.students.map((s) => s.id));
        for (const g of lesson.groups)
            g.studentIds = g.studentIds.filter((id) => known.has(id));
        this.dropEmptyGroups(lesson);
        await this.store.saveState();
        this.changes.next();
    }
    async commit() {
        const lesson = this.require();
        this.store.data.lastSetup = {
            config: lesson.config,
            stations: lesson.stations,
            rotations: lesson.rotations,
            presentIds: lesson.groups.flatMap((g) => g.studentIds),
        };
        await this.store.saveState();
        this.changes.next();
        return this.snapshot();
    }
    students(ids) {
        const byId = new Map(this.store.data.students.map((s) => [s.id, s]));
        return ids.flatMap((id) => byId.get(id) ?? []);
    }
    require() {
        const lesson = this.store.data.lesson;
        if (!lesson)
            throw new NotFoundException('Nessuna lezione preparata');
        return lesson;
    }
    requireReady() {
        const lesson = this.require();
        if (lesson.timer.status !== 'ready')
            throw new ConflictException('La lezione è già iniziata');
        return lesson;
    }
    group(lesson, id) {
        const group = lesson.groups.find((g) => g.id === id);
        if (!group)
            throw new NotFoundException('Gruppo inesistente');
        return group;
    }
    dropEmptyGroups(lesson) {
        lesson.groups = lesson.groups.filter((g) => g.studentIds.length);
    }
    fitStations(requested, groupCount) {
        if (requested?.length) {
            this.checkExercises(requested);
            if (requested.length < groupCount) {
                throw new BadRequestException('Servono almeno tante stazioni quanti sono i gruppi');
            }
            return [...requested];
        }
        const ids = this.store.data.exercises.map((e) => e.id);
        const base = ids.length ? ids : ['run'];
        const list = base.slice(0, Math.max(groupCount, 1));
        while (list.length < groupCount)
            list.push(base[list.length % base.length]);
        return list;
    }
    checkExercises(ids) {
        for (const id of ids) {
            if (!this.isExercise(id))
                throw new BadRequestException(`Esercizio sconosciuto: ${id}`);
        }
    }
    freeStation(lesson, skip = -1) {
        const used = new Set(lesson.groups.flatMap((g, i) => (i === skip ? [] : [g.station])));
        for (let i = 0; i < lesson.stations.length; i++)
            if (!used.has(i))
                return i;
        return 0;
    }
    nextGroupId(lesson) {
        let n = lesson.groups.length + 1;
        while (lesson.groups.some((g) => g.id === `g${n}`))
            n++;
        return `g${n}`;
    }
};
LessonService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [StoreService])
], LessonService);
export { LessonService };
//# sourceMappingURL=lesson.service.js.map