import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';

@Component({
  imports: [Icone, Selo, RouterLink],
  template: `
    <div class="heroi">
      <h2>Para quem você quer vender?</h2>
      <div class="cx">
        <textarea
          #q
          id="q"
          maxlength="4000"
          aria-label="Descreva quem você procura"
          placeholder="Diga o que você vende e quem pode comprar. Por exemplo: vendo computadores e quero empresas de Campinas que estão contratando."
          [value]="loja.pedido()"
          (input)="digitar(q)"
          (keydown.enter)="$event.preventDefault(); acoes.buscar(q.value)"
        ></textarea>
        @if (anexo()) {
          <div class="row">
            <app-selo tom="inf" icone="paperclip">{{ anexo() }}</app-selo>
          </div>
        }
        <div class="row">
          <button
            class="ib"
            type="button"
            title="Anexar CSV, planilha, PDF ou imagem"
            aria-label="Anexar CSV, planilha, PDF ou imagem"
            (click)="arquivo.click()"
          >
            <app-icone nome="paperclip" />
          </button>
          <button
            class="ib"
            type="button"
            title="Usar a voz"
            aria-label="Usar a voz"
            (click)="ditar()"
          >
            <app-icone nome="mic" />
          </button>
          <input
            #arquivo
            type="file"
            hidden
            accept=".csv,.xlsx,.pdf,.txt,image/*"
            (change)="anexo.set(arquivo.files?.[0]?.name ?? '')"
          />
          <span class="sp"></span>
          <button
            class="b p"
            type="button"
            [disabled]="!loja.pedido().trim()"
            (click)="acoes.buscar(loja.pedido())"
          >
            <app-icone nome="arrow-up" />Buscar
          </button>
        </div>
      </div>
      <p class="s" style="margin: 16px 0 8px">O que você vende?</p>
      <div class="row" style="margin: 0 0 44px">
        @for (x of vendas; track x.nome) {
          <button class="chip" type="button" (click)="usar(loja.busca(x.busca).pedido)">
            {{ x.nome }}
          </button>
        }
      </div>
      <div class="row">
        <h2 class="sp">Exemplos</h2>
        <button class="b m" type="button" (click)="acoes.exemploGuiado()">
          <app-icone nome="play" />Exemplo guiado
        </button>
      </div>
      <div class="row" style="margin: 12px 0 6px">
        @for (c of categorias; track c) {
          <button
            class="chip"
            type="button"
            [class.on]="categoria() === c"
            (click)="categoria.set(c)"
          >
            {{ c }}
          </button>
        }
      </div>
      @for (e of exemplos(); track e.pedido) {
        <div class="ex">
          <div>{{ e.pedido }}</div>
          <button class="b m d" type="button" (click)="usar(e.pedido)">Usar esta busca</button>
          <a class="b m" [routerLink]="['/conversa', e.busca]">Ver resultado</a>
        </div>
      }
    </div>
  `,
})
export class Buscar {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  private readonly campo = viewChild.required<ElementRef<HTMLTextAreaElement>>('q');
  protected readonly anexo = signal('');
  protected readonly categoria = signal('Todos');
  protected readonly categorias = ['Todos', ...new Set(this.loja.exemplos.map((e) => e.cat))];
  protected readonly exemplos = computed(() =>
    this.loja.exemplos.filter((e) => this.categoria() === 'Todos' || e.cat === this.categoria()),
  );
  protected readonly vendas = [
    { nome: 'Sites', busca: 'clinicas' },
    { nome: 'Computadores', busca: 'computadores' },
    { nome: 'Software', busca: 'lideres' },
    { nome: 'Seguros', busca: 'restaurantes' },
    { nome: 'Serviços', busca: 'startups' },
  ];

  protected digitar(campo: HTMLTextAreaElement) {
    this.loja.pedido.set(campo.value);
    campo.style.height = 'auto';
    campo.style.height = Math.min(200, campo.scrollHeight) + 'px';
  }

  protected usar(pedido: string) {
    this.loja.pedido.set(pedido);
    this.campo().nativeElement.focus();
    this.campo().nativeElement.scrollIntoView({ block: 'center' });
  }

  protected ditar() {
    this.usar(this.loja.busca('clinicas').pedido);
    this.camadas.avisar('Ditado simulado: o texto de exemplo foi preenchido.');
  }
}
