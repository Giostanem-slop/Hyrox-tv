import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { LiveService } from '../core/live.service';
import { PinGate } from './pin-gate';
import { Control } from './control';
import { Setup } from './setup';

@Component({
  selector: 'app-remote',
  imports: [PinGate, Setup, Control, RouterLink],
  template: `
    <app-pin-gate>
      <!-- creati solo dopo il PIN: il contenuto proiettato nasce comunque -->
      @if (api.auth() === 'ok') {
      <main class="page">
        <div class="topbar">
          <h1>HYROX serale</h1>
          <div class="row" style="gap: 12px">
            <a routerLink="/esercizi">Esercizi</a>
            <a routerLink="/rubrica">Rubrica</a>
          </div>
        </div>
        @if (!live.connected()) {
          <div class="banner" role="status">Telefono non collegato. La TV continua da sola.</div>
        }
        @if (api.error()) { <div class="banner" role="alert">{{ api.error() }}</div> }

        @if (!live.loaded()) {
          <p class="muted">Collegamento…</p>
        } @else if (live.lesson()) {
          <app-control />
        } @else {
          <app-setup />
        }
      </main>
      }
    </app-pin-gate>
  `,
})
export class Remote {
  protected readonly live = inject(LiveService);
  protected readonly api = inject(ApiService);
}
