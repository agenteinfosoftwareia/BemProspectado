import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProvaLead } from '../compartilhado/lead';
import { Acoes } from '../nucleo/acoes';
import { Loja } from '../nucleo/loja';

/** O que vê quem recebe o link: a tabela, sem contatos. */
@Component({
  imports: [RouterLink, ProvaLead],
  host: { style: 'display: contents' },
  template: `
    <div class="demo">
      <span>Prévia da página compartilhada</span>
      <a [routerLink]="['/conversa', busca().id]">Voltar ao Bem Prospectado</a>
    </div>
    <div style="overflow: auto; flex: 1">
      <div class="pg">
        <div class="row" style="margin-bottom: 18px">
          <div class="sp">
            <span class="marca" style="padding: 0">Bem Prospectado</span>
            <h1 style="font-size: 24px; margin-top: 14px">{{ busca().nome }}</h1>
            <p class="s">{{ leads().length }} leads. Contatos ocultos. Válido por 7 dias.</p>
          </div>
          <button class="b p" type="button" (click)="usar()">Usar esta busca</button>
        </div>
        <div class="tw">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Empresa</th>
                @for (c of busca().criterios; track c) {
                  <th>{{ c }}</th>
                }
                <th>Cidade</th>
              </tr>
            </thead>
            <tbody>
              @for (l of leads(); track l.id) {
                <tr>
                  <td>
                    <b>{{ l.nome }}</b>
                  </td>
                  <td>{{ l.emp }}</td>
                  @for (c of l.crit; track $index) {
                    <td><app-prova [lead]="l" [indice]="$index" /></td>
                  }
                  <td>{{ l.cid }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class Compartilhado {
  private readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  private readonly router = inject(Router);
  readonly id = input.required<string>();
  protected readonly busca = computed(() => this.loja.busca(this.id()) ?? this.loja.buscas[0]);
  protected readonly leads = computed(() =>
    this.loja.leads().filter((l) => l.busca === this.busca().id && l.total),
  );

  protected usar() {
    this.acoes.confirmar(
      'Quer uma lista como esta?',
      'Repita esta busca na sua conta. Você pode mudar o texto antes de enviar.',
      'Fazer a mesma busca',
      () => {
        this.loja.pedido.set(this.busca().pedido);
        void this.router.navigateByUrl('/buscar');
      },
    );
  }
}
