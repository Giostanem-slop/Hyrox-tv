import { Injectable, computed, signal } from '@angular/core';
import { board } from './board';
import { Snapshot } from './models';

const CACHE = 'hyrox.snapshot';
const SILENCE_MS = 25_000;

/** Stato in tempo reale (Server-Sent Events) e orologio allineato al server. */
@Injectable({ providedIn: 'root' })
export class LiveService {
  private readonly snapshot = signal<Snapshot | null>(null);
  private readonly offset = signal(0);
  private readonly tick = signal(Date.now());
  private source?: EventSource;
  private lastMessage = Date.now();
  private retry?: ReturnType<typeof setTimeout>;

  readonly connected = signal(false);
  readonly loaded = computed(() => this.snapshot() !== null);
  readonly lesson = computed(() => this.snapshot()?.lesson ?? null);
  readonly board = computed(() => {
    const lesson = this.lesson();
    return lesson ? board(lesson, this.tick() + this.offset()) : null;
  });

  constructor() {
    this.restore();
    this.connect();
    setInterval(() => {
      this.tick.set(Date.now());
      if (Date.now() - this.lastMessage > SILENCE_MS) this.connect();
    }, 200);
    // il telefono che si risveglia riallinea subito lo stato
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.connect();
    });
  }

  apply(snapshot: Snapshot): void {
    const offset = snapshot.serverNow - Date.now();
    this.offset.set(offset);
    this.tick.set(Date.now());
    this.snapshot.set(snapshot);
    try {
      localStorage.setItem(CACHE, JSON.stringify({ snapshot, offset }));
    } catch {
      /* memoria non disponibile: si vive senza copia locale */
    }
  }

  private connect(): void {
    clearTimeout(this.retry);
    this.source?.close();
    this.lastMessage = Date.now();
    const source = new EventSource('/api/stream');
    this.source = source;
    source.onmessage = (event) => {
      this.lastMessage = Date.now();
      this.connected.set(true);
      this.apply(JSON.parse(event.data) as Snapshot);
    };
    source.onerror = () => {
      this.connected.set(false);
      // dopo un 502 il browser non ritenta da solo
      source.close();
      clearTimeout(this.retry);
      this.retry = setTimeout(() => this.connect(), 2000);
    };
  }

  private restore(): void {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE) ?? 'null');
      if (cached) {
        this.offset.set(cached.offset);
        this.snapshot.set(cached.snapshot);
      }
    } catch {
      /* copia locale illeggibile */
    }
  }
}
