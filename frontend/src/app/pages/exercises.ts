import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, ExerciseInput } from '../core/api.service';
import { Exercise } from '../core/models';
import { PinGate } from './pin-gate';

const EMPTY: ExerciseInput = { name: '', category: 'funzionale' };

@Component({
  selector: 'app-exercises-list',
  template: `
    <form class="card stack" (submit)="save($event)">
      <h2>{{ editing() ? 'Modifica esercizio' : 'Nuovo esercizio' }}</h2>
      <input placeholder="Nome esercizio" aria-label="Nome esercizio" maxlength="60"
        [value]="form().name" (input)="setName($event)" />
      <div class="row">
        <button type="button" [class.on]="form().category === 'hyrox'" (click)="setCategory('hyrox')">HYROX</button>
        <button type="button" [class.on]="form().category === 'funzionale'" (click)="setCategory('funzionale')">Funzionale</button>
      </div>
      <div class="row fill">
        <button class="primary" [disabled]="!form().name.trim()">Salva</button>
        @if (editing()) { <button type="button" class="ghost" (click)="reset()">Annulla</button> }
      </div>
    </form>

    @if (api.error()) { <p class="error" role="alert">{{ api.error() }}</p> }
    <p class="label">{{ exercises().length }} esercizi</p>
    @for (ex of exercises(); track ex.id; let i = $index) {
      <div class="card row">
        <span style="flex: 1">
          <b>{{ ex.name }}</b>
          <span class="muted"> · {{ ex.category === 'hyrox' ? 'HYROX' : 'Funzionale' }}</span>
        </span>
        <button class="ghost" aria-label="Sposta su" [disabled]="i === 0" (click)="move(ex.id, 'up')">↑</button>
        <button class="ghost" aria-label="Sposta giù" [disabled]="i === exercises().length - 1" (click)="move(ex.id, 'down')">↓</button>
        <button class="ghost" (click)="edit(ex)">Modifica</button>
        <button [class.danger]="removing() === ex.id" class="ghost" (click)="remove(ex)">
          {{ removing() === ex.id ? 'Confermi?' : 'Elimina' }}
        </button>
      </div>
    }
  `,
})
export class ExercisesList {
  protected readonly api = inject(ApiService);
  protected readonly exercises = signal<Exercise[]>([]);
  protected readonly form = signal<ExerciseInput>({ ...EMPTY });
  protected readonly editing = signal<string | null>(null);
  protected readonly removing = signal<string | null>(null);

  constructor() {
    void this.reload();
  }

  protected setName(event: Event): void {
    this.form.update((f) => ({ ...f, name: (event.target as HTMLInputElement).value }));
  }

  protected setCategory(category: 'hyrox' | 'funzionale'): void {
    this.form.update((f) => ({ ...f, category }));
  }

  protected edit(ex: Exercise): void {
    this.editing.set(ex.id);
    this.form.set({ name: ex.name, category: ex.category === 'hyrox' ? 'hyrox' : 'funzionale' });
    window.scrollTo(0, 0);
  }

  protected reset(): void {
    this.editing.set(null);
    this.form.set({ ...EMPTY });
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const id = this.editing();
    const saved = id ? await this.api.updateExercise(id, this.form()) : await this.api.addExercise(this.form());
    if (!saved) return;
    this.reset();
    await this.reload();
  }

  protected async remove(ex: Exercise): Promise<void> {
    if (this.removing() !== ex.id) {
      this.removing.set(ex.id);
      return;
    }
    await this.api.deleteExercise(ex.id);
    this.removing.set(null);
    await this.reload();
  }

  protected async move(id: string, direction: 'up' | 'down'): Promise<void> {
    const list = await this.api.moveExercise(id, direction);
    if (list) this.exercises.set(list);
  }

  private async reload(): Promise<void> {
    this.exercises.set(await this.api.exercises());
  }
}

@Component({
  selector: 'app-exercises-page',
  imports: [PinGate, ExercisesList, RouterLink],
  template: `
    <app-pin-gate>
      @if (api.auth() === 'ok') {
      <main class="page">
        <div class="topbar">
          <h1>Esercizi</h1>
          <a routerLink="/telecomando">← Telecomando</a>
        </div>
        <p class="muted" style="margin-bottom: 12px">Questi sono gli esercizi predefiniti usati per le stazioni. Puoi modificarli qui.</p>
        <app-exercises-list />
      </main>
      }
    </app-pin-gate>
  `,
})
export class ExercisesPage {
  protected readonly api = inject(ApiService);
}
