import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../core/api.service';
import { FORMAT_LABELS, groupCount } from '../core/board';
import { Format, Setup as LastSetup, Student } from '../core/models';

/** Preparazione: preset, presenti, gruppi proposti. */
@Component({
  selector: 'app-setup',
  templateUrl: './setup.html',
  styles: `
    .counts button, .formats button { flex: 1 1 0; }
    .formats button { flex-basis: 40%; }
    .stepper { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; }
    .stepper output { min-width: 4.5ch; text-align: center; font: 800 28px var(--display); }
    .stepper button { width: 56px; font-size: 26px; }
    .people { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
    .people button { min-height: 60px; padding: 6px; line-height: 1.15; overflow-wrap: anywhere; }
    .people small { display: block; font-weight: 500; opacity: .7; }
    .last { width: 100%; padding: 14px; text-align: left; }
    .last small { display: block; font-weight: 500; }
  `,
})
export class Setup implements OnInit {
  protected readonly api = inject(ApiService);
  protected readonly labels = FORMAT_LABELS;
  protected readonly formats = Object.keys(FORMAT_LABELS) as Format[];
  protected readonly counts = [18, 20, 22, 24, 26];

  protected readonly step = signal<'preset' | 'people'>('preset');
  protected readonly expected = signal(22);
  protected readonly format = signal<Format>('pairs');
  protected readonly workMin = signal(5);
  protected readonly changeSec = signal(60);
  protected readonly warmup = signal(false);
  protected readonly runMinutes = signal(10);
  protected readonly stepSeconds = signal(40);

  protected readonly students = signal<Student[]>([]);
  protected readonly last = signal<LastSetup | null>(null);
  protected readonly present = signal<string[]>([]);
  protected readonly search = signal('');
  /** Si riprende l'ultima lezione ("Come l'ultima volta"). */
  private reuse = false;

  protected readonly preview = computed(() => {
    const groups = groupCount(this.expected(), this.format());
    const minutes = groups * this.workMin() + (groups * this.changeSec()) / 60;
    return `${groups} gruppi · ${groups} stazioni · circa ${Math.round(minutes)} min`;
  });
  protected readonly visible = computed(() => {
    const q = this.search().trim().toLocaleLowerCase('it');
    return this.students().filter((s) =>
      `${s.firstName} ${s.lastName} ${s.nickname}`.toLocaleLowerCase('it').includes(q),
    );
  });

  async ngOnInit(): Promise<void> {
    const [students, last] = await Promise.all([this.api.students(), this.api.lastSetup()]);
    this.students.set(students);
    this.last.set(last);
    // Di default segna chi frequenta abitualmente; si può ancora cambiare nomine per nomine.
    this.present.set(students.filter((s) => s.defaultPresent !== false).map((s) => s.id));
    this.expected.set(this.present().length || 22);
  }

  protected useLast(): void {
    const last = this.last()!;
    this.format.set(last.config.format);
    this.workMin.set(last.config.workSec / 60);
    this.changeSec.set(last.config.changeSec);
    this.warmup.set(last.config.warmup.enabled);
    this.runMinutes.set(last.config.warmup.runMinutes);
    this.stepSeconds.set(last.config.warmup.stepSeconds);
    this.present.set(last.presentIds);
    this.expected.set(last.presentIds.length);
    this.reuse = true;
    this.step.set('people');
  }

  protected chooseFormat(format: Format): void {
    this.format.set(format);
    this.reuse = false;
  }

  protected bump(target: 'workMin' | 'changeSec' | 'runMinutes' | 'stepSeconds', delta: number, min: number, max: number): void {
    this[target].update((v) => Math.min(max, Math.max(min, v + delta)));
  }

  protected toggle(id: string): void {
    this.present.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  protected async quickAdd(): Promise<void> {
    const [firstName, ...rest] = this.search().trim().split(/\s+/);
    if (!firstName) return;
    const student = await this.api.addStudent({ firstName, lastName: rest.join(' '), nickname: '', defaultPresent: true });
    if (!student) return;
    this.students.update((list) => [...list, student]);
    this.toggle(student.id);
    this.search.set('');
  }

  protected async demo(): Promise<void> {
    this.students.set((await this.api.addDemo()) ?? []);
  }

  /**
   * Stessi esercizi dell'ultima volta. Se c'era una stazione per gruppo, numero
   * di stazioni e rotazioni seguono i presenti di oggi.
   */
  private lastPlan(): { stations?: string[]; rotations?: number } {
    const last = this.last();
    if (!this.reuse || !last) return {};
    const automatic =
      last.rotations === last.stations.length &&
      last.stations.length <= groupCount(last.presentIds.length, this.format());
    return automatic
      ? { stations: last.stations.slice(0, groupCount(this.present().length, this.format())) }
      : { stations: last.stations, rotations: last.rotations };
  }

  protected async create(): Promise<void> {
    await this.api.command('POST', 'lesson', {
      format: this.format(),
      workSec: Math.round(this.workMin() * 60),
      changeSec: this.changeSec(),
      warmup: { enabled: this.warmup(), runMinutes: this.runMinutes(), stepSeconds: this.stepSeconds() },
      presentIds: this.present(),
      ...this.lastPlan(),
    });
    window.scrollTo(0, 0);
  }
}
