import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Loja } from '../nucleo/loja';

@Component({
  imports: [Icone, RouterLink],
  template: `
    <div class="pg e" style="max-width: 920px">
      <input
        #p
        class="in"
        type="search"
        placeholder="Pesquisar conversas"
        aria-label="Pesquisar conversas"
        (input)="pesquisa.set(p.value)"
      />
      @for (g of grupos(); track g.quando) {
        <div class="gr">{{ g.quando }}</div>
        <div class="tw">
          @for (c of g.conversas; track c.id) {
            <div class="li">
              <div class="sp">
                <a class="lk" [routerLink]="['/conversa', c.id]">{{ c.nome }}</a>
                <div class="s">{{ c.categoria }} · {{ c.leads }} leads</div>
              </div>
              <span class="so-d"
                ><a class="b m" [routerLink]="['/conversa', c.id]">Continuar</a></span
              >
              <button
                class="ib m"
                type="button"
                title="Excluir conversa"
                aria-label="Excluir conversa"
                (click)="excluir(c.id)"
              >
                <app-icone nome="trash-2" />
              </button>
            </div>
          }
        </div>
      } @empty {
        <div class="vz">
          <h2>Nada encontrado</h2>
          <p>Tente outra palavra.</p>
        </div>
      }
    </div>
  `,
})
export class Historico {
  private readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  protected readonly pesquisa = signal('');

  protected readonly grupos = computed(() => {
    const texto = this.pesquisa().trim().toLowerCase();
    const conversas = this.loja
      .conversas()
      .filter((c) => c.nome.toLowerCase().includes(texto))
      .map((c) => ({
        id: c.id,
        nome: c.nome,
        quando: c.quando,
        categoria: this.loja.busca(c.busca).cat,
        leads: this.loja.visiveis(c).length,
      }));
    return [...new Set(conversas.map((c) => c.quando))].map((quando) => ({
      quando,
      conversas: conversas.filter((c) => c.quando === quando),
    }));
  });

  protected excluir(id: string) {
    this.acoes.confirmar(
      'Excluir conversa',
      'A conversa e a tabela serão removidas. Leads salvos em listas continuam.',
      'Excluir conversa',
      () => this.loja.conversas.update((cs) => cs.filter((c) => c.id !== id)),
      true,
    );
  }
}
