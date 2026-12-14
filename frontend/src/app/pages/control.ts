import { Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../core/api.service';
import { FORMAT_LABELS, clock, phaseLabel, shortNames } from '../core/board';
import { LiveService } from '../core/live.service';
import { Exercise, Group, Member, Student } from '../core/models';

type Sheet =
  | { kind: 'exercise'; station?: number }
  | { kind: 'group'; group?: Group }
  | { kind: 'people'; member?: Member }
  | { kind: 'late' }
  | { kind: 'plan' }
  | { kind: 'close' };

/** Il telecomando durante la lezione: pochi pulsanti grandi. */
@Component({
  selector: 'app-control',
  templateUrl: './control.html',
  styleUrl: './control.css',
})
export class Control {
  protected readonly api = inject(ApiService);
  protected readonly live = inject(LiveService);
  protected readonly names = shortNames;

  protected readonly sheet = signal<Sheet | null>(null);
  protected readonly exercises = signal<Exercise[]>([]);
  protected readonly roster = signal<Student[]>([]);

  protected readonly lesson = this.live.lesson;
  protected readonly board = this.live.board;
  protected readonly time = computed(() => clock(this.board()?.remainingMs ?? 0));
  protected readonly label = computed(() => {
    const b = this.board();
    if (!b) return '';
    return b.phase.title && b.status !== 'ready' ? b.phase.title : phaseLabel(b);
  });
  protected readonly summary = computed(() => {
    const l = this.lesson()!;
    const present = l.groups.reduce((n, g) => n + g.members.length, 0);
    return `${present} presenti · ${FORMAT_LABELS[l.config.format]} · ${l.config.workSec / 60}+${l.config.changeSec / 60}`;
  });
  protected readonly minutes = computed(() =>
    Math.round((this.lesson()?.phases.reduce((n, p) => n + p.durationSec, 0) ?? 0) / 60),
  );
  protected readonly absent = computed(() => {
    const here = new Set(this.lesson()?.groups.flatMap((g) => g.members.map((m) => m.id)));
    return this.roster().filter((s) => !here.has(s.id));
  });

  constructor() {
    void this.api.exercises().then((list) => this.exercises.set(list));
  }

  protected inGroup(group: Group, member: Member): boolean {
    return group.members.some((m) => m.id === member.id);
  }

  protected open(sheet: Sheet): void {
    this.sheet.set(sheet);
    if (sheet.kind === 'late') void this.api.students().then((list) => this.roster.set(list));
  }

  protected start(): void {
    void this.api.command('POST', 'lesson/start');
  }

  protected toggle(): void {
    void this.api.command('POST', this.board()?.status === 'paused' ? 'lesson/resume' : 'lesson/pause');
  }

  protected phaseCommand(command: 'skip' | 'back' | 'add-minute'): void {
    void this.api.command('POST', `lesson/${command}`, { fromPhase: this.board()!.phaseIndex });
  }

  protected async setExercise(station: number, exerciseId: string): Promise<void> {
    if (await this.api.command('PATCH', `lesson/stations/${station}`, { exerciseId })) this.sheet.set(null);
  }

  protected async moveGroup(groupId: string, stationIndex: number): Promise<void> {
    if (await this.api.command('POST', 'lesson/move-group', { groupId, stationIndex })) this.sheet.set(null);
  }

  protected async moveStudent(studentId: string, toGroupId: string): Promise<void> {
    if (await this.api.command('POST', 'lesson/move-student', { studentId, toGroupId })) this.sheet.set(null);
  }

  protected async removeStudent(id: string): Promise<void> {
    if (await this.api.command('DELETE', `lesson/students/${id}`)) this.sheet.set(null);
  }

  protected async addLate(studentId: string): Promise<void> {
    if (await this.api.command('POST', 'lesson/students', { studentId })) this.sheet.set(null);
  }

  protected shuffle(): void {
    void this.api.command('POST', 'lesson/shuffle');
  }

  protected plan(stationDelta: number, rotationDelta: number): void {
    const l = this.lesson()!;
    const stations = l.stations.map((s) => s.id);
    if (stationDelta < 0) stations.pop();
    if (stationDelta > 0) {
      stations.push(this.exercises().find((e) => !stations.includes(e.id))?.id ?? 'run');
    }
    // di norma il giro è completo: le rotazioni seguono le stazioni
    const rotations = Math.min(40, Math.max(1, l.rotations + rotationDelta + stationDelta));
    void this.api.command('PUT', 'lesson/plan', { stations, rotations });
  }

  protected async close(): Promise<void> {
    if (await this.api.command('DELETE', 'lesson')) this.sheet.set(null);
  }
}
