import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LiveService } from './live.service';
import { Exercise, Setup, Snapshot, Student } from './models';

const PIN_KEY = 'hyrox.pin';
export type Auth = 'checking' | 'ok' | 'pin';
export type StudentInput = Pick<Student, 'firstName' | 'lastName' | 'nickname' | 'defaultPresent'>;
export type ExerciseInput = Pick<Exercise, 'name' | 'category'>;
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly live = inject(LiveService);
  private pin = readPin();

  readonly auth = signal<Auth>('checking');
  readonly error = signal('');
  readonly busy = signal(false);

  async check(pin?: string): Promise<void> {
    if (pin !== undefined) this.pin = pin;
    const ok = await this.request<{ ok: boolean }>('GET', 'auth');
    if (ok) {
      this.auth.set('ok');
      try {
        localStorage.setItem(PIN_KEY, this.pin);
      } catch { /* si richiederà al prossimo accesso */ }
    } else {
      this.auth.set('pin');
      if (pin === undefined) this.error.set('');
    }
  }

  /** Comando sulla lezione: la risposta aggiorna subito lo stato. */
  async command(method: Method, path: string, body?: object): Promise<boolean> {
    this.busy.set(true);
    const snapshot = await this.request<Snapshot>(method, path, body);
    this.busy.set(false);
    if (snapshot) this.live.apply(snapshot);
    return !!snapshot;
  }

  lastSetup = async () => (await this.request<{ setup: Setup | null }>('GET', 'last-setup'))?.setup ?? null;
  exercises = async () => (await this.request<Exercise[]>('GET', 'exercises')) ?? [];
  addExercise = (e: ExerciseInput) => this.request<Exercise>('POST', 'exercises', e);
  updateExercise = (id: string, e: ExerciseInput) => this.request<Exercise>('PUT', `exercises/${id}`, e);
  deleteExercise = (id: string) => this.request('DELETE', `exercises/${id}`);
  moveExercise = (id: string, direction: 'up' | 'down') => this.request<Exercise[]>('PATCH', `exercises/${id}/move`, { direction });
  students = async () => (await this.request<Student[]>('GET', 'students')) ?? [];
  addStudent = (s: StudentInput) => this.request<Student>('POST', 'students', s);
  updateStudent = (id: string, s: StudentInput) => this.request<Student>('PUT', `students/${id}`, s);
  deleteStudent = (id: string) => this.request('DELETE', `students/${id}`);
  addDemo = () => this.request<Student[]>('POST', 'students/demo');
  deleteDemo = () => this.request<Student[]>('DELETE', 'students/demo');

  private async request<T>(method: Method, path: string, body?: object): Promise<T | null> {
    this.error.set('');
    try {
      const response = await firstValueFrom(
        this.http.request<T>(method, `/api/${path}`, {
          body,
          headers: new HttpHeaders({ 'x-pin': encodeURIComponent(this.pin) }),
        }),
      );
      // le risposte vuote (204) contano come riuscite
      return (response ?? true) as T;
    } catch (e) {
      const { status, error } = e as HttpErrorResponse;
      if (status === 401) this.auth.set('pin');
      const message = [error?.message].flat().filter(Boolean).join(' · ');
      this.error.set(status === 0 || status >= 500 ? 'Server non raggiungibile' : message || 'Operazione non riuscita');
      return null;
    }
  }
}

function readPin(): string {
  try {
    return localStorage.getItem(PIN_KEY) ?? '';
  } catch {
    return '';
  }
}
