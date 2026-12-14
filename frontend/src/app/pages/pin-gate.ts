import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../core/api.service';

/** Mostra il contenuto solo dopo il PIN (chiesto una volta per telefono). */
@Component({
  selector: 'app-pin-gate',
  template: `
    @switch (api.auth()) {
      @case ('ok') { <ng-content /> }
      @case ('pin') {
        <form class="page stack" (submit)="submit($event)">
          <h1>Inserisci il PIN</h1>
          <input type="password" inputmode="numeric" autocomplete="current-password" aria-label="PIN"
            [value]="pin()" (input)="pin.set($any($event.target).value)" />
          @if (api.error()) { <p class="error">{{ api.error() }}</p> }
          <button class="primary huge">Entra</button>
        </form>
      }
      @default {
        <div class="page stack">
          <p class="muted">{{ api.error() || 'Collegamento…' }}</p>
          @if (api.error()) { <button (click)="api.check()">Riprova</button> }
        </div>
      }
    }
  `,
})
export class PinGate implements OnInit {
  protected readonly api = inject(ApiService);
  protected readonly pin = signal('');

  ngOnInit(): void {
    void this.api.check();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    void this.api.check(this.pin().trim());
  }
}
