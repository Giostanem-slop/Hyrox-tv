import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <main class="page stack">
      <h1>HYROX TV</h1>
      <p class="muted">Che cosa è questo dispositivo?</p>
      <a class="choice main" routerLink="/telecomando"><b>Telecomando</b><span>Il telefono dell'istruttore</span></a>
      <a class="choice" routerLink="/tv"><b>Schermo TV</b><span>Il mini PC collegato al monitor in sala</span></a>
      <a class="choice" routerLink="/rubrica"><b>Rubrica allievi</b><span>Nomi brevi per la TV</span></a>
      <a class="choice" routerLink="/esercizi"><b>Esercizi</b><span>Modifica gli esercizi predefiniti</span></a>
    </main>
  `,
  styles: `
    h1 { font-size: 56px; color: var(--accent); }
    .choice { display: grid; padding: 18px; border-radius: 16px; background: var(--panel); text-decoration: none; }
    .choice b { font: 800 30px/1.1 var(--display); }
    .choice span { color: var(--muted); }
    .main { background: var(--accent); color: var(--accent-ink); }
    .main span { color: inherit; }
  `,
})
export class Home {}
