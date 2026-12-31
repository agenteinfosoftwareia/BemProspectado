import { Component, ElementRef, afterRenderEffect, inject, viewChild } from '@angular/core';
import { NavigationStart, Router, RouterOutlet } from '@angular/router';
import { Icone } from './compartilhado/ui';
import { Janela } from './janelas/base';
import { Acoes } from './nucleo/acoes';
import { Camadas, ItemMenu } from './nucleo/camadas';
import { Loja } from './nucleo/loja';
import { Tela } from './nucleo/tela';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Janela, Icone],
  host: {
    style: 'display: contents',
    '(document:click)': 'camadas.fecharMenu()',
    '(document:keydown)': 'tecla($event)',
  },
  template: `
    <router-outlet />
    <app-janela />
    @if (camadas.menu(); as m) {
      <div #menu id="menu" role="menu" (click)="$event.stopPropagation()">
        @for (i of m.itens; track $index) {
          @if (i === '-') {
            <hr class="divisa" />
          } @else {
            <button type="button" role="menuitem" (click)="escolher(i)">
              <app-icone [nome]="i.icone" /><span class="sp">{{ i.texto }}</span>
              @if (i.sub) {
                <app-icone nome="chevron-right" />
              }
            </button>
          }
        }
      </div>
    }
    <div #avisos id="avisos" popover="manual">
      @for (a of camadas.avisos(); track a.id) {
        <div class="avi" role="status">{{ a.texto }}</div>
      }
    </div>
  `,
})
export class App {
  protected readonly camadas = inject(Camadas);
  private readonly acoes = inject(Acoes);
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');
  private readonly avisos = viewChild.required<ElementRef<HTMLElement>>('avisos');

  constructor() {
    inject(Tela);
    const loja = inject(Loja);
    inject(Router).events.subscribe((e) => {
      if (!(e instanceof NavigationStart)) return;
      this.camadas.fechar();
      this.camadas.fecharMenu();
      loja.limparSelecao();
    });

    afterRenderEffect(() => {
      const aberto = this.camadas.menu();
      const m = this.menu()?.nativeElement;
      if (!aberto || !m) return;
      const alvo = aberto.alvo.getBoundingClientRect();
      const caixa = m.getBoundingClientRect();
      const abaixo = alvo.bottom + caixa.height + 8 <= innerHeight;
      m.style.left = Math.max(8, Math.min(alvo.left, innerWidth - caixa.width - 8)) + 'px';
      m.style.top = (abaixo ? alvo.bottom + 6 : Math.max(8, alvo.top - caixa.height - 6)) + 'px';
      m.querySelector('button')?.focus();
    });

    // Reabrir põe os avisos acima da janela, se houver uma.
    afterRenderEffect(() => {
      const total = this.camadas.avisos().length;
      const caixa = this.avisos().nativeElement;
      if (caixa.matches(':popover-open')) caixa.hidePopover();
      if (total) caixa.showPopover();
    });
  }

  protected escolher(item: ItemMenu) {
    if (!item.sub) this.camadas.fecharMenu();
    item.acao();
  }

  protected async tecla(e: KeyboardEvent) {
    if (e.key === 'Escape') this.camadas.fecharMenu();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      await this.router.navigateByUrl('/buscar');
      this.acoes.focarBusca();
    }
  }
  private readonly router = inject(Router);
}
