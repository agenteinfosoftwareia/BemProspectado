import { Component, computed, inject } from '@angular/core';
import { Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Loja } from '../nucleo/loja';

@Component({
  imports: [Selo],
  template: `
    <div style="background: var(--avf); color: var(--av); padding: 8px 24px; font-weight: 500">
      Administração. Dados simulados.
    </div>
    <div class="pg">
      <div class="nums">
        @for (n of admin.numeros; track n.nome) {
          <div>
            <b>{{ n.valor }}</b>{{ n.nome }}
          </div>
        }
      </div>
      <div class="g2" style="gap: 32px">
        <section>
          <h2 style="margin-bottom: 10px">Filas</h2>
          <div class="tw">
            <table>
              <thead>
                <tr>
                  <th>Fila</th>
                  <th class="n">Esperando</th>
                  <th class="n">Falhas</th>
                </tr>
              </thead>
              <tbody>
                @for (f of admin.filas; track f.nome) {
                  <tr>
                    <td>{{ f.nome }}</td>
                    <td class="n">{{ f.esperando }}</td>
                    <td class="n">
                      @if (f.falhas) {
                        <button
                          class="lk"
                          type="button"
                          (click)="acoes.simular('Reenvio de ' + f.falhas + ' da fila ' + f.nome)"
                        >
                          {{ f.falhas }}, reenviar
                        </button>
                      } @else {
                        0
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2 style="margin-bottom: 10px">Custo por fonte hoje</h2>
          @for (c of admin.custos; track c.nome) {
            <div class="hb">
              <span>{{ c.nome }}</span>
              <div class="barra"><i [style.width.%]="(c.valor / maior()) * 100"></i></div>
              <span class="n">R$ {{ c.valor }}</span>
            </div>
          }
        </section>
      </div>
      <h2 style="margin: 28px 0 10px">Fontes de dados</h2>
      <div class="tw">
        @for (f of admin.fontes; track f.nome) {
          <div class="li">
            <b class="sp">{{ f.nome }}</b><span class="s">{{ f.texto }}</span>
            <app-selo [tom]="f.ok ? 'ok' : 'av'" [icone]="f.ok ? 'circle-check' : 'circle-alert'">
              {{ f.ok ? 'Funcionando' : 'Atenção' }}
            </app-selo>
          </div>
        }
      </div>
    </div>
  `,
})
export class TelaAdmin {
  protected readonly acoes = inject(Acoes);
  protected readonly admin = inject(Loja).admin;
  protected readonly maior = computed(() => Math.max(...this.admin.custos.map((c) => c.valor)));
}
