import { Component, computed, inject, input } from '@angular/core';
import { Acoes } from '../nucleo/acoes';
import { Lead } from '../nucleo/modelos';
import { Icone } from './ui';

const ICONES = { ok: 'circle-check', av: 'circle-alert', nt: 'circle-minus' };

/** Marca de prova: abre a fonte do critério. */
@Component({
  selector: 'app-prova',
  imports: [Icone],
  host: { style: 'display: contents' },
  template: `
    <button class="pv {{ prova().st }}" type="button" (click)="acoes.prova(lead().id, indice())">
      <app-icone [nome]="icone()" /><span>{{ prova().v }}</span>
    </button>
  `,
})
export class ProvaLead {
  protected readonly acoes = inject(Acoes);
  readonly lead = input.required<Lead>();
  readonly indice = input.required<number>();
  readonly prova = computed(() => this.lead().crit[this.indice()]);
  readonly icone = computed(() => ICONES[this.prova().st]);
}

@Component({
  selector: 'app-email-lead',
  host: { style: 'display: contents' },
  template: `
    @if (lead().lib === true) {
      <span class="mono">{{ lead().email }}</span>
    } @else if (lead().lib === 'nao') {
      <span class="s">Não encontrado</span>
    } @else {
      <button class="b m" type="button" (click)="acoes.liberar([lead().id])">Liberar</button>
    }
  `,
})
export class EmailLead {
  protected readonly acoes = inject(Acoes);
  readonly lead = input.required<Lead>();
}
