import { Component, computed, inject, input } from '@angular/core';
import { Canal, Tom } from '../nucleo/modelos';
import { Logos } from '../nucleo/logos';

const CANAIS: Record<Canal, string> = {
  linkedin: 'briefcase',
  whatsapp: 'message-circle',
  instagram: 'camera',
};

/** Ícone Lucide, ou a marca de um canal quando o nome começa com "c-". */
@Component({
  selector: 'app-icone',
  host: { style: 'display: contents' },
  template: `
    @if (canal(); as c) {
      @if (logo(); as src) {
        <img class="cn" [src]="src" alt="" />
      } @else {
        <span class="cn {{ c }}">
          <svg class="i" aria-hidden="true"><use [attr.href]="endereco()" /></svg>
        </span>
      }
    } @else {
      <svg class="i {{ classe() }}" aria-hidden="true"><use [attr.href]="endereco()" /></svg>
    }
  `,
})
export class Icone {
  private readonly logos = inject(Logos);
  readonly nome = input.required<string>();
  readonly classe = input('');
  readonly canal = computed(() =>
    this.nome().startsWith('c-') ? (this.nome().slice(2) as Canal) : null,
  );
  readonly logo = computed(() => this.logos.todos()[this.canal() ?? '']);
  readonly endereco = computed(() => {
    const canal = this.canal();
    return `icones.svg#i-${canal ? CANAIS[canal] : this.nome()}`;
  });
}

/** Etiqueta de estado: sempre ícone e texto, nunca só a cor. */
@Component({
  selector: 'app-selo',
  imports: [Icone],
  host: { style: 'display: contents' },
  template: `<span class="st {{ tom() }}"><app-icone [nome]="icone()" /><ng-content /></span>`,
})
export class Selo {
  readonly tom = input<Tom>('');
  readonly icone = input.required<string>();
}
