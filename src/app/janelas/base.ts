import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { Icone } from '../compartilhado/ui';
import { Camadas } from '../nucleo/camadas';

/** Título, corpo e rodapé de toda janela. Os botões do rodapé levam o atributo "pe". */
@Component({
  selector: 'app-moldura',
  imports: [Icone],
  host: { style: 'display: contents' },
  template: `
    <div class="dh">
      <h2 class="sp">{{ titulo() }}<ng-content select="[subtitulo]" /></h2>
      <button
        class="ib"
        type="button"
        title="Fechar"
        aria-label="Fechar"
        (click)="camadas.fechar()"
      >
        <app-icone nome="x" />
      </button>
    </div>
    <div class="db"><ng-content /></div>
    <div class="df"><ng-content select="[pe]" /></div>
  `,
})
export class Moldura {
  protected readonly camadas = inject(Camadas);
  readonly titulo = input.required<string>();
}

@Component({
  imports: [Moldura],
  template: `
    <app-moldura [titulo]="titulo()">
      <p>{{ texto() }}</p>
      @if (acao(); as fazer) {
        <ng-container ngProjectAs="[pe]">
          <button class="b" type="button" (click)="camadas.fechar()">Cancelar</button>
          <button
            class="b"
            type="button"
            [class.x]="perigo()"
            [class.p]="!perigo()"
            (click)="camadas.fechar(); fazer()"
          >
            {{ ok() }}
          </button>
        </ng-container>
      }
    </app-moldura>
  `,
})
export class Confirmacao {
  protected readonly camadas = inject(Camadas);
  readonly titulo = input.required<string>();
  readonly texto = input.required<string>();
  readonly ok = input('');
  readonly perigo = input(false);
  readonly acao = input<() => void>();
}

export interface Campo {
  nome: string;
  rotulo: string;
  tipo?: 'texto' | 'area' | 'escolha' | 'email';
  valor?: string;
  opcoes?: string[];
  dica?: string;
  ajuda?: string;
  livre?: boolean;
}

/** Janela com poucos campos. Campos vazios impedem o envio, a não ser que sejam livres. */
@Component({
  imports: [Moldura],
  template: `
    <app-moldura [titulo]="titulo()">
      @if (texto()) {
        <p>{{ texto() }}</p>
      }
      <form id="formJanela" class="col" (submit)="enviar($event)">
        @for (c of campos(); track c.nome) {
          <label class="f">
            {{ c.rotulo }}
            @switch (c.tipo) {
              @case ('area') {
                <textarea
                  class="in"
                  rows="5"
                  [name]="c.nome"
                  [value]="c.valor ?? ''"
                  [placeholder]="c.dica ?? ''"
                  [required]="!c.livre"
                ></textarea>
              }
              @case ('escolha') {
                <select class="in" [name]="c.nome">
                  @for (o of c.opcoes; track o) {
                    <option>{{ o }}</option>
                  }
                </select>
              }
              @default {
                <input
                  class="in"
                  [type]="c.tipo === 'email' ? 'email' : 'text'"
                  [name]="c.nome"
                  [value]="c.valor ?? ''"
                  [placeholder]="c.dica ?? ''"
                  [required]="!c.livre"
                />
              }
            }
            @if (c.ajuda) {
              <small>{{ c.ajuda }}</small>
            }
          </label>
        }
      </form>
      @if (rodape()) {
        <p class="s" style="margin-top: 8px">{{ rodape() }}</p>
      }
      <button pe class="b p" form="formJanela">{{ ok() }}</button>
    </app-moldura>
  `,
})
export class Formulario {
  private readonly camadas = inject(Camadas);
  readonly titulo = input.required<string>();
  readonly texto = input('');
  readonly rodape = input('');
  readonly campos = input.required<Campo[]>();
  readonly ok = input.required<string>();
  readonly acao = input.required<(valores: Record<string, string>) => void>();

  protected enviar(evento: Event) {
    evento.preventDefault();
    const dados = new FormData(evento.target as HTMLFormElement);
    const valores: Record<string, string> = {};
    dados.forEach((v, k) => (valores[k] = String(v).trim()));
    if (this.campos().some((c) => !c.livre && !valores[c.nome])) return;
    this.camadas.fechar();
    this.acao()(valores);
  }
}

/** O dialog do navegador, com a janela atual dentro. */
@Component({
  selector: 'app-janela',
  imports: [NgComponentOutlet],
  template: `
    <dialog
      #caixa
      [class]="camadas.janela()?.classe ?? ''"
      (close)="aoFechar()"
      (click)="fora($event)"
    >
      @if (camadas.janela(); as j) {
        <ng-container *ngComponentOutlet="j.componente; inputs: j.entradas" />
      }
    </dialog>
  `,
})
export class Janela {
  protected readonly camadas = inject(Camadas);
  private readonly caixa = viewChild.required<ElementRef<HTMLDialogElement>>('caixa');

  constructor() {
    afterRenderEffect(() => {
      const aberta = this.camadas.janela();
      const caixa = untracked(this.caixa).nativeElement;
      if (!aberta) return caixa.close();
      if (!caixa.open) caixa.showModal();
      caixa.scrollTop = 0;
    });
  }

  /** Esc fecha pelo navegador; aqui o estado acompanha. */
  protected aoFechar() {
    if (!this.caixa().nativeElement.open) this.camadas.fechar();
  }

  protected fora(evento: MouseEvent) {
    if (evento.target === this.caixa().nativeElement) this.camadas.fechar();
  }
}
