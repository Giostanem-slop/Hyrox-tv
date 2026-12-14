import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Sceglie il carattere più grande che sta nel riquadro: così i nomi restano
 * leggibili da lontano sia con 2 sia con 13 persone per stazione.
 */
@Directive({ selector: '[appFit]' })
export class FitDirective implements OnDestroy {
  private readonly box = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private resize?: ResizeObserver;
  private mutation?: MutationObserver;

  constructor() {
    afterNextRender(() => {
      this.resize = new ResizeObserver(() => this.fit());
      this.resize.observe(this.box);
      this.mutation = new MutationObserver(() => this.fit());
      this.mutation.observe(this.box, { childList: true, subtree: true, characterData: true });
      void document.fonts.ready.then(() => this.fit());
    });
  }

  ngOnDestroy(): void {
    this.resize?.disconnect();
    this.mutation?.disconnect();
  }

  private fit(): void {
    const box = this.box;
    let low = 8;
    let high = Math.max(8, Math.min(box.clientHeight / 2.2, box.clientWidth / 4));
    for (let i = 0; i < 9; i++) {
      const size = (low + high) / 2;
      box.style.fontSize = `${size}px`;
      const fits = box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1;
      if (fits) low = size;
      else high = size;
    }
    box.style.fontSize = `${low}px`;
  }
}
