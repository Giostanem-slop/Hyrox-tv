import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, StudentInput } from '../core/api.service';
import { Student } from '../core/models';
import { PinGate } from './pin-gate';

const EMPTY: StudentInput = { firstName: '', lastName: '', nickname: '', defaultPresent: true };

@Component({
  selector: 'app-roster-list',
  template: `
    <form class="card stack" (submit)="save($event)">
      <h2>{{ editing() ? 'Modifica' : 'Nuovo allievo' }}</h2>
      <input placeholder="Nome" aria-label="Nome" maxlength="30" [value]="form().firstName" (input)="set('firstName', $event)" />
      <input placeholder="Cognome (serve per gli omonimi)" aria-label="Cognome" maxlength="40" [value]="form().lastName" (input)="set('lastName', $event)" />
      <input placeholder="Nome breve in TV (facoltativo, es. Ale)" aria-label="Nome breve" maxlength="14" [value]="form().nickname" (input)="set('nickname', $event)" />
      <label class="row" style="gap:10px; align-items:center">
        <input type="checkbox" style="width:20px; min-height:20px" [checked]="form().defaultPresent !== false" (change)="setDefault($event)" />
        <span>Presente di default al corso</span>
      </label>
      <div class="row fill">
        <button class="primary" [disabled]="!form().firstName.trim()">Salva</button>
        @if (editing()) { <button type="button" class="ghost" (click)="reset()">Annulla</button> }
      </div>
    </form>

    @if (api.error()) { <p class="error" role="alert">{{ api.error() }}</p> }
    <p class="label">{{ students().length }} allievi</p>
    @for (s of students(); track s.id) {
      <div class="card row">
        <span style="flex: 1">
          <b>{{ s.firstName }} {{ s.lastName }}</b>
          @if (s.nickname) { <span class="muted"> · in TV: {{ s.nickname }}</span> }
          @if (s.defaultPresent === false) { <span class="muted"> · non di default</span> }
        </span>
        <button class="ghost" (click)="edit(s)">Modifica</button>
        <button [class.danger]="removing() === s.id" class="ghost" (click)="remove(s)">
          {{ removing() === s.id ? 'Confermi?' : 'Elimina' }}
        </button>
      </div>
    }
    <div class="row fill">
      @if (hasDemo()) {
        <button class="danger" (click)="demo(false)">Elimina i nomi di prova</button>
      } @else {
        <button class="ghost" (click)="demo(true)">Carica nomi di prova</button>
      }
    </div>
  `,
})
export class RosterList {
  protected readonly api = inject(ApiService);
  protected readonly students = signal<Student[]>([]);
  protected readonly form = signal<StudentInput>({ ...EMPTY });
  protected readonly editing = signal<string | null>(null);
  protected readonly removing = signal<string | null>(null);
  protected readonly hasDemo = () => this.students().some((s) => s.demo);

  constructor() {
    void this.reload();
  }

  protected set(field: keyof StudentInput, event: Event): void {
    this.form.update((f) => ({ ...f, [field]: (event.target as HTMLInputElement).value }));
  }

  protected setDefault(event: Event): void {
    this.form.update((f) => ({ ...f, defaultPresent: (event.target as HTMLInputElement).checked }));
  }

  protected edit({ id, firstName, lastName, nickname, defaultPresent }: Student): void {
    this.editing.set(id);
    this.form.set({ firstName, lastName, nickname, defaultPresent: defaultPresent !== false });
    window.scrollTo(0, 0);
  }

  protected reset(): void {
    this.editing.set(null);
    this.form.set({ ...EMPTY });
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const id = this.editing();
    const saved = id
      ? await this.api.updateStudent(id, this.form())
      : await this.api.addStudent(this.form());
    if (!saved) return;
    this.reset();
    await this.reload();
  }

  protected async remove(student: Student): Promise<void> {
    if (this.removing() !== student.id) {
      this.removing.set(student.id);
      return;
    }
    await this.api.deleteStudent(student.id);
    await this.reload();
  }

  protected async demo(load: boolean): Promise<void> {
    await (load ? this.api.addDemo() : this.api.deleteDemo());
    await this.reload();
  }

  private async reload(): Promise<void> {
    this.students.set(await this.api.students());
  }
}

@Component({
  selector: 'app-roster',
  imports: [PinGate, RosterList, RouterLink],
  template: `
    <app-pin-gate>
      @if (api.auth() === 'ok') {
      <main class="page">
        <div class="topbar">
          <h1>Rubrica</h1>
          <a routerLink="/telecomando">← Telecomando</a>
        </div>
        <app-roster-list />
      </main>
      }
    </app-pin-gate>
  `,
})
export class Roster {
  protected readonly api = inject(ApiService);
}
