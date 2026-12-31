import { Component, computed, inject, signal } from '@angular/core';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Loja } from '../nucleo/loja';
import { ETAPAS, Lead } from '../nucleo/modelos';
import { Tela } from '../nucleo/tela';
import { reais } from '../nucleo/textos';

const RESPONDERAM = ['Respondeu', 'Reunião', 'Proposta', 'Ganho'];
const porcento = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const soma = (leads: Lead[]) => leads.reduce((s, l) => s + (l.valor ?? 0), 0);

@Component({
  imports: [Icone, Selo],
  template: `
    <div class="coluna">
      <div class="tabs" style="padding: 0 20px; flex: none">
        @for (t of ['Quadro', 'Desempenho']; track t) {
          <button type="button" [class.on]="aba() === t" (click)="aba.set(t)">{{ t }}</button>
        }
      </div>
      @if (aba() === 'Quadro') {
        <div class="so-m" style="padding: 12px 12px 0">
          <select #s class="in" aria-label="Etapa" (change)="etapa.set(s.value)">
            @for (c of colunas(); track c.nome) {
              <option [value]="c.nome" [selected]="etapa() === c.nome">
                {{ c.nome }} ({{ c.leads.length }})
              </option>
            }
          </select>
        </div>
        <div class="kan">
          @for (c of visiveis(); track c.nome) {
            <section
              class="kc"
              [class.al]="alvo() === c.nome"
              (dragover)="$event.preventDefault(); alvo.set(c.nome)"
              (dragleave)="alvo.set('')"
              (drop)="soltar($event, c.nome)"
            >
              <div class="row" style="padding: 2px 4px 10px">
                <b class="sp"
                  >{{ c.nome }} <span class="s">{{ c.leads.length }}</span></b
                >
                <span class="s">{{ c.soma }}</span>
              </div>
              <div class="kl">
                @for (l of c.leads; track l.id) {
                  <article class="kk" draggable="true" (dragstart)="arrastado = l.id">
                    <div class="row semquebra">
                      <button class="lk sp" type="button" (click)="acoes.ficha(l.id)">
                        {{ l.nome }}
                      </button>
                      <button
                        class="ib m"
                        type="button"
                        title="Mover"
                        [attr.aria-label]="'Mover ' + l.nome"
                        (click)="acoes.menuMover($event, l.id)"
                      >
                        <app-icone nome="ellipsis" />
                      </button>
                    </div>
                    <div class="s">{{ l.emp }}</div>
                    <div style="margin-top: 6px">{{ reais(l.valor ?? 0) }}</div>
                    @if (c.nome === 'Perdido') {
                      @if (l.perda) {
                        <div class="s">Motivo: {{ l.perda }}</div>
                      }
                    } @else if (c.nome !== 'Ganho') {
                      <div class="s">{{ l.prox }}</div>
                      @if ((l.prazo ?? 0) < 0) {
                        <app-selo tom="av" icone="clock">
                          Atrasado {{ -l.prazo! }} {{ l.prazo === -1 ? 'dia' : 'dias' }}
                        </app-selo>
                      }
                    }
                  </article>
                }
              </div>
            </section>
          }
        </div>
      } @else {
        @let d = desempenho();
        <div class="pg" style="overflow: auto">
          <div class="nums">
            <div>
              <b>{{ d.contatados }}</b>contatados
            </div>
            <div>
              <b>{{ d.taxa }}%</b>responderam
            </div>
            <div>
              <b>{{ d.ganhos }}</b>ganhos
            </div>
            <div>
              <b>{{ d.vendas }}</b>em vendas
            </div>
          </div>
          <h2 style="margin-bottom: 10px">Taxa de resposta por segmento</h2>
          <div style="max-width: 680px">
            @for (x of d.segmentos; track x.nome) {
              <div style="padding: 8px 0">
                <div class="row">
                  <span class="sp">{{ x.nome }}</span><span class="s"
                    >{{ x.responderam }} de {{ x.contatados }}</span
                  ><b>{{ x.taxa }}%</b>
                </div>
                <div class="barra"><i [style.width.%]="x.taxa"></i></div>
              </div>
            }
          </div>
          <h2 style="margin: 28px 0 10px">Leads por etapa</h2>
          <div style="max-width: 680px">
            @for (c of colunas(); track c.nome) {
              <div class="hb">
                <span>{{ c.nome }}</span>
                <div class="barra"><i [style.width.%]="(c.leads.length / d.maior) * 100"></i></div>
                <span class="n">{{ c.leads.length }}</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class Funil {
  private readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  private readonly tela = inject(Tela);
  protected readonly reais = reais;
  protected readonly aba = signal('Quadro');
  protected readonly etapa = signal(ETAPAS[0]);
  protected readonly alvo = signal('');
  protected arrastado = 0;

  protected readonly colunas = computed(() =>
    ETAPAS.map((nome) => {
      const leads = this.loja.noFunil().filter((l) => l.etapa === nome);
      return { nome, leads, soma: reais(soma(leads)) };
    }),
  );
  /** No celular aparece uma etapa por vez. */
  protected readonly visiveis = computed(() =>
    this.colunas().filter((c) => !this.tela.celular() || c.nome === this.etapa()),
  );

  protected readonly desempenho = computed(() => {
    const contatados = this.loja.noFunil().filter((l) => l.etapa !== 'Novo');
    const responderam = contatados.filter((l) => RESPONDERAM.includes(l.etapa!));
    const ganhos = contatados.filter((l) => l.etapa === 'Ganho');
    return {
      contatados: contatados.length,
      taxa: porcento(responderam.length, contatados.length),
      ganhos: ganhos.length,
      vendas: reais(soma(ganhos)),
      maior: Math.max(1, ...this.colunas().map((c) => c.leads.length)),
      segmentos: this.loja.buscas
        .map((b) => {
          const c = contatados.filter((l) => l.busca === b.id).length;
          const r = responderam.filter((l) => l.busca === b.id).length;
          return { nome: b.nome, contatados: c, responderam: r, taxa: porcento(r, c) };
        })
        .filter((s) => s.contatados),
    };
  });

  protected soltar(evento: DragEvent, etapa: string) {
    evento.preventDefault();
    this.alvo.set('');
    if (this.arrastado) this.acoes.mover(this.arrastado, etapa);
    this.arrastado = 0;
  }
}
