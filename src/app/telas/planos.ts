import { Component, computed, inject, signal } from '@angular/core';
import { Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { numero, reais } from '../nucleo/textos';

@Component({
  imports: [Selo],
  template: `
    <div class="pg" style="max-width: 1080px; margin: auto">
      <div class="row" style="margin-bottom: 18px">
        <p class="sp" style="margin: 0">Preços de exemplo.</p>
        <button class="chip" type="button" [class.on]="!anual()" (click)="anual.set(false)">
          Mensal
        </button>
        <button class="chip" type="button" [class.on]="anual()" (click)="anual.set(true)">
          Anual, 2 meses grátis
        </button>
      </div>
      <div class="pl">
        @for (p of planos(); track p.nome) {
          <div>
            <div class="row">
              <h2 class="sp">{{ p.nome }}</h2>
              @if (p.atual) {
                <app-selo tom="ok" icone="check">Seu plano</app-selo>
              }
            </div>
            <div class="preco">
              R$ {{ p.mensal }}<span class="s" style="font-family: 'IBM Plex Sans'"> por mês</span>
            </div>
            <p class="s">{{ p.cobranca }}</p>
            <p>
              {{ p.creditos }} créditos por mês<br />{{ p.emails }} e-mails por dia<br />{{
                p.tarefas
              }}
              {{ p.tarefas > 1 ? 'tarefas simultâneas' : 'tarefa por vez' }}
            </p>
            @if (p.atual) {
              <button class="b" type="button" disabled>Plano atual</button>
            } @else {
              <button class="b" type="button" (click)="mudar(p.nome)">
                Mudar para {{ p.nome }}
              </button>
            }
          </div>
        }
      </div>
      <h2 style="margin: 34px 0 12px">Quanto custa cada ação</h2>
      <div class="tw">
        <table>
          <thead>
            <tr>
              <th>Ação</th>
              <th class="n">Créditos</th>
            </tr>
          </thead>
          <tbody>
            @for (c of loja.planos.custos; track c.acao) {
              <tr>
                <td style="white-space: normal; max-width: none">{{ c.acao }}</td>
                <td class="n">{{ c.creditos }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <h2 style="margin: 34px 0 12px">Exemplo de uso</h2>
      <div class="tw">
        <table>
          <tbody>
            <tr>
              <td>10 pessoas com correspondência total</td>
              <td class="n">20</td>
            </tr>
            <tr>
              <td>10 e-mails verificados</td>
              <td class="n">30</td>
            </tr>
            <tr>
              <td><b>Total</b></td>
              <td class="n"><b>50</b></td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2 style="margin: 34px 0 6px">Perguntas</h2>
      @for (q of loja.planos.perguntas; track q.p) {
        <details class="linha">
          <summary>{{ q.p }}</summary>
          <p>{{ q.r }}</p>
        </details>
      }
    </div>
  `,
})
export class TelaPlanos {
  protected readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  protected readonly anual = signal(false);
  protected readonly planos = computed(() =>
    this.loja.planos.planos.map((p) => {
      const mensal = this.anual() ? (p.preco * 10) / 12 : p.preco;
      return {
        nome: p.nome,
        atual: p.nome === 'Pro',
        mensal: mensal.toLocaleString('pt-BR', {
          minimumFractionDigits: mensal % 1 ? 2 : 0,
          maximumFractionDigits: 2,
        }),
        cobranca: this.anual() ? `${reais(p.preco * 10)} cobrados por ano` : 'Sem fidelidade',
        creditos: numero(p.creditos),
        emails: p.emails,
        tarefas: p.tarefas,
      };
    }),
  );

  protected mudar(nome: string) {
    this.acoes.confirmar(
      'Mudar para ' + nome,
      'Nenhuma cobrança acontece na demonstração.',
      'Simular mudança',
      () => this.camadas.avisar('Mudança simulada.'),
    );
  }
}
