import { Component, WritableSignal, computed, inject, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ConectarCanal } from '../janelas/gerais';
import { Moldura } from '../janelas/base';
import { Acoes } from '../nucleo/acoes';
import { Camadas, ItemMenu } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Canal, Dialogo, ItemFila, SITUACOES_FILA } from '../nucleo/modelos';
import { Tela } from '../nucleo/tela';
import { SUGESTAO, mensagens, plural, primeiroNome } from '../nucleo/textos';
import { Icone, Selo } from './ui';

export interface Aba {
  id: string;
  nome: string;
  total: number;
}

/** Abas de um canal, com a tela embaixo. */
@Component({
  selector: 'app-abas-canal',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="coluna">
      <div class="tabs" style="padding: 0 16px; flex: none">
        @for (a of abas(); track a.id) {
          <a [routerLink]="['/mensagens', canal(), a.id]" routerLinkActive="on">
            {{ a.nome }} <span class="s">{{ a.total }}</span>
          </a>
        }
      </div>
      <div class="resto"><ng-content /></div>
    </div>
  `,
  host: { style: 'display: contents' },
})
export class AbasCanal {
  readonly canal = input.required<Canal>();
  readonly abas = input.required<Aba[]>();
}

@Component({
  selector: 'app-fila-canal',
  imports: [Icone, Selo],
  host: { style: 'display: contents' },
  template: `
    <div class="pg">
      <div class="row" style="margin-bottom: 14px">
        <p class="sp" style="margin: 0">
          Nada sai sem aprovação.
          @if (custo(); as c) {
            Custo estimado: R$ {{ c }}.
          }
        </p>
        @if (aguardando().length; as n) {
          <button class="b p" type="button" (click)="aprovar()">
            <app-icone nome="check" />Aprovar {{ n }} {{ n > 1 ? 'mensagens' : 'mensagem' }}
          </button>
        }
      </div>
      <div class="tw">
        @for (f of itens(); track f.id) {
          @let l = loja.lead(f.lead);
          <div class="li">
            <span class="ava" aria-hidden="true">{{ l.ini }}</span>
            <div class="sp">
              <button class="lk" type="button" (click)="acoes.ficha(l.id)">{{ l.nome }}</button>
              <div class="s">{{ f.erro || f.quando }}</div>
            </div>
            <app-selo [tom]="situacoes[f.st].tom" [icone]="situacoes[f.st].icone">
              {{ situacoes[f.st].nome }}
            </app-selo>
            <button
              class="ib m"
              type="button"
              title="Ações"
              [attr.aria-label]="'Ações para ' + l.nome"
              (click)="menu($event, f)"
            >
              <app-icone nome="ellipsis" />
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class FilaCanal {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  protected readonly situacoes = SITUACOES_FILA;
  readonly canal = input.required<Canal>();
  protected readonly itens = computed(() =>
    this.loja.fila().filter((f) => f.canal === this.canal()),
  );
  protected readonly aguardando = computed(() => this.itens().filter((f) => f.st === 0));
  protected readonly custo = computed(() => {
    const total = this.aguardando().reduce((s, f) => s + f.custo, 0);
    return total ? total.toFixed(2).replace('.', ',') : '';
  });

  private mudar(ids: number[], mudanca: Partial<ItemFila>) {
    this.loja.fila.update((fila) =>
      fila.map((f) => (ids.includes(f.id) ? { ...f, ...mudanca } : f)),
    );
  }

  protected aprovar() {
    const ids = this.aguardando().map((f) => f.id);
    const rotulo = `${ids.length} ${plural(ids.length, 'mensagem', 'mensagens')}`;
    this.acoes.confirmar(
      'Aprovar mensagens',
      `O envio de ${rotulo} será agendado. Ele é simulado.`,
      `Aprovar ${rotulo}`,
      () => {
        this.mudar(ids, { st: 1, quando: 'Hoje, 16h' });
        this.camadas.avisar(`Envio agendado: ${rotulo}.`);
      },
    );
  }

  protected menu(evento: Event, f: ItemFila) {
    const lead = this.loja.lead(f.lead);
    const itens: ItemMenu[] = [];
    if (f.st < 2) {
      itens.push(
        {
          texto: 'Ver e editar',
          icone: 'pencil',
          acao: () =>
            this.acoes.perguntar(
              'Mensagem para ' + lead.nome,
              [
                {
                  nome: 'texto',
                  rotulo: 'Mensagem',
                  tipo: 'area',
                  valor: f.texto ?? mensagens(lead)[0],
                },
              ],
              'Salvar',
              (v) => {
                this.mudar([f.id], { texto: v['texto'] });
                this.camadas.avisar('Mensagem atualizada.');
              },
            ),
        },
        {
          texto: 'Adiar um dia',
          icone: 'clock',
          acao: () => this.mudar([f.id], { quando: 'Amanhã, 14h' }),
        },
        { texto: 'Cancelar', icone: 'ban', acao: () => this.mudar([f.id], { st: 5 }) },
      );
    }
    if (f.st === 4) {
      itens.push(
        {
          texto: 'Ver motivo',
          icone: 'circle-alert',
          acao: () => this.acoes.explicar('Por que não foi enviada', f.erro + '.'),
        },
        {
          texto: 'Tentar de novo',
          icone: 'refresh-cw',
          acao: () =>
            this.camadas.avisar(
              f.erro.includes('bloqueio')
                ? 'O contato está bloqueado e não pode receber mensagens.'
                : 'O prazo terminou. Escolha um modelo aprovado.',
            ),
        },
      );
    }
    itens.push({
      texto: 'Abrir ficha',
      icone: 'panel-right-open',
      acao: () => this.acoes.ficha(f.lead),
    });
    this.camadas.abrirMenu(evento, itens);
  }
}

@Component({
  imports: [Moldura],
  template: `
    <app-moldura titulo="Escolher modelo">
      @for (m of aprovados(); track m.nome) {
        <button class="it" type="button" (click)="escolher()(m.texto)">
          <b>{{ m.nome }}</b>
          <div class="s" style="white-space: normal">{{ m.texto }}</div>
        </button>
      }
    </app-moldura>
  `,
})
export class EscolherModelo {
  private readonly loja = inject(Loja);
  readonly escolher = input.required<(texto: string) => void>();
  protected readonly aprovados = computed(() =>
    this.loja.modelos().filter((m) => m.st === 'Aprovado'),
  );
}

/** Conversas do WhatsApp ou do Instagram, com a janela de resposta livre de 24 horas. */
@Component({
  selector: 'app-conversas-canal',
  imports: [Icone, Selo],
  host: { style: 'display: contents' },
  template: `
    <div class="duo" [class.ab]="tela.celular() && atual()">
      <div>
        @for (d of dialogos(); track d.lead) {
          @let l = loja.lead(d.lead);
          <button class="it" type="button" [class.on]="atual() === d" (click)="aberta.set(d.lead)">
            <div class="row semquebra">
              <span class="ava" aria-hidden="true">{{ l.ini }}</span>
              <div class="sp">
                <b>{{ l.nome }}</b>
                <div class="s">{{ d.mensagens.at(-1)?.texto }}</div>
              </div>
            </div>
          </button>
        }
      </div>
      <div style="display: flex; flex-direction: column; overflow: hidden">
        @if (atual(); as d) {
          <div class="row" style="padding: 10px 16px; border-bottom: 1px solid var(--linha)">
            @if (tela.celular()) {
              <button
                class="ib"
                type="button"
                title="Voltar"
                aria-label="Voltar"
                (click)="aberta.set(null)"
              >
                <app-icone nome="arrow-left" />
              </button>
            }
            <b class="sp">{{ lead()!.nome }}</b>
            @if (d.horas) {
              <app-selo tom="ok" icone="clock">Resposta livre por {{ d.horas }} h</app-selo>
            } @else {
              <app-selo tom="av" icone="clock">Prazo encerrado</app-selo>
            }
          </div>
          <div class="rol">
            @for (m of d.mensagens; track $index) {
              <div class="bal" [class.m]="m.minha">{{ m.texto }}</div>
            }
          </div>
          <div style="padding: 12px; border-top: 1px solid var(--linha)">
            @if (d.horas) {
              <form
                class="row semquebra"
                (submit)="$event.preventDefault(); falar(t.value); t.value = ''"
              >
                <input #t class="in" aria-label="Mensagem" placeholder="Escreva a resposta" />
                <button
                  class="ib"
                  type="button"
                  title="Sugerir com IA"
                  aria-label="Sugerir com IA"
                  (click)="t.value = sugestao; t.focus()"
                >
                  <app-icone nome="sparkles" />
                </button>
                <button class="b p">Enviar</button>
              </form>
            } @else if (canal() === 'whatsapp') {
              <div class="row">
                <span class="sp s">O prazo de resposta livre terminou.</span>
                <button class="b p" type="button" (click)="usarModelo()">Escolher modelo</button>
              </div>
            } @else {
              <p class="s" style="margin: 0">Aguarde uma nova mensagem da pessoa para responder.</p>
            }
          </div>
        } @else {
          <div class="vz"><h3>Escolha uma conversa</h3></div>
        }
      </div>
      <div class="pg" style="padding: 18px">
        @if (atual(); as d) {
          <h3>Detalhes</h3>
          <p style="margin-top: 10px">
            <button class="lk" type="button" (click)="acoes.ficha(d.lead)">
              {{ lead()!.nome }}</button><br /><span class="s">{{ lead()!.emp }}</span>
          </p>
          <div class="s">Etiqueta</div>
          <p>{{ d.etiqueta }}</p>
          <div class="s">Atendente</div>
          <p>Ana</p>
          @if (canal() === 'whatsapp') {
            <div class="s">Consentimento</div>
            <p><app-selo tom="ok" icone="circle-check">Registrado</app-selo></p>
            <p class="s">Formulário do site, 12 dez</p>
          }
          <button class="b m x" type="button" (click)="bloquear()">
            <app-icone nome="ban" />Bloquear contato
          </button>
        }
      </div>
    </div>
  `,
})
export class ConversasCanal {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly tela = inject(Tela);
  private readonly camadas = inject(Camadas);
  protected readonly sugestao = SUGESTAO;
  readonly canal = input.required<'whatsapp' | 'instagram'>();
  protected readonly aberta = signal<number | null>(null);
  private readonly origem = computed<WritableSignal<Dialogo[]>>(() => this.loja[this.canal()]);
  protected readonly dialogos = computed(() => this.origem()());
  protected readonly atual = computed(
    () =>
      this.dialogos().find((d) => d.lead === this.aberta()) ??
      (this.tela.celular() ? undefined : this.dialogos()[0]),
  );
  protected readonly lead = computed(() => {
    const d = this.atual();
    return d && this.loja.lead(d.lead);
  });

  protected falar(texto: string) {
    const lead = this.atual()?.lead;
    if (!texto.trim() || !lead) return;
    this.origem().update((ds) =>
      ds.map((d) =>
        d.lead === lead
          ? { ...d, mensagens: [...d.mensagens, { minha: true, texto: texto.trim() }] }
          : d,
      ),
    );
  }

  protected usarModelo() {
    this.camadas.abrir(EscolherModelo, {
      escolher: (texto: string) => {
        this.falar(texto.replace('{nome}', primeiroNome(this.lead()!)));
        this.camadas.fechar();
        this.camadas.avisar('Modelo enviado (simulado).');
      },
    });
  }

  protected bloquear() {
    const { email } = this.lead()!;
    this.acoes.confirmar(
      'Bloquear contato',
      'A pessoa não receberá mais mensagens por nenhum canal.',
      'Bloquear',
      () => {
        this.loja.bloqueio.update((b) => [
          ...b,
          { contato: email, motivo: 'Bloqueado por você', data: 'Hoje' },
        ]);
        this.camadas.avisar('Contato bloqueado.');
      },
      true,
    );
  }
}

@Component({
  selector: 'app-conta-canal',
  imports: [Icone, Selo],
  host: { style: 'display: contents' },
  template: `
    <div class="pg e">
      <div class="sec" style="padding-top: 0">
        <div class="row">
          <div class="sp">
            <h3>{{ conta() }}</h3>
            <p class="s" style="margin: 4px 0">{{ detalhe() }}</p>
          </div>
          <app-selo tom="ok" icone="check">Conectada (demo)</app-selo>
        </div>
      </div>
      <div style="padding-top: 20px">
        <button class="b p" type="button" (click)="conectar()">
          <app-icone nome="plus" />Adicionar conta
        </button>
        <p class="s" style="margin-top: 12px">
          {{
            nome() === 'LinkedIn'
              ? 'O envio é sempre feito por você.'
              : 'A conexão real usa a autorização oficial da Meta.'
          }}
        </p>
      </div>
    </div>
  `,
})
export class ContaCanal {
  private readonly camadas = inject(Camadas);
  readonly nome = input.required<string>();
  readonly conta = input.required<string>();
  readonly detalhe = input.required<string>();

  protected conectar() {
    this.camadas.abrir(ConectarCanal, { canal: this.nome() });
  }
}
