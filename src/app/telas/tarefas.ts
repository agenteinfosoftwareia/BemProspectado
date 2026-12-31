import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icone, Selo } from '../compartilhado/ui';
import { Moldura } from '../janelas/base';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Tarefa, Tom } from '../nucleo/modelos';

const ESTADOS: Record<string, { tom: Tom; icone: string }> = {
  Ativa: { tom: 'ok', icone: 'play' },
  Pausada: { tom: '', icone: 'pause' },
  'Aguardando aprovação': { tom: 'av', icone: 'clock' },
  Concluída: { tom: 'inf', icone: 'check' },
};

function alternar(loja: Loja, camadas: Camadas, id: number) {
  const ativa = loja.tarefas().find((t) => t.id === id)!.st === 'Ativa';
  loja.tarefas.update((ts) =>
    ts.map((t) =>
      t.id === id
        ? { ...t, st: ativa ? 'Pausada' : 'Ativa', prox: ativa ? 'Sem data' : 'Segunda, 8h' }
        : t,
    ),
  );
  camadas.avisar(ativa ? 'Tarefa pausada.' : 'Tarefa ativa.');
}

@Component({
  imports: [Moldura, Selo, RouterLink],
  template: `
    <app-moldura [titulo]="tarefa().nome">
      <p>
        <app-selo [tom]="estado().tom" [icone]="estado().icone">{{ tarefa().st }}</app-selo>
      </p>
      <div class="col">
        <div>
          <div class="s">Próxima execução</div>
          {{ tarefa().prox }}
        </div>
        <div>
          <div class="s">Modo</div>
          {{ tarefa().modo }}
        </div>
        <div>
          <div class="s">Créditos</div>
          <div class="barra" style="margin: 6px 0">
            <i [style.width.%]="(tarefa().usado / tarefa().teto) * 100"></i>
          </div>
          {{ tarefa().usado }} de {{ tarefa().teto }}
        </div>
        <div>
          <div class="s">Leads encontrados</div>
          {{ tarefa().leads }}
        </div>
      </div>
      @if (tarefa().st === 'Aguardando aprovação') {
        <a pe class="b p" routerLink="/mensagens/whatsapp/fila">Ver mensagens</a>
      } @else {
        <button pe class="b" type="button" (click)="alternar()">
          {{ tarefa().st === 'Ativa' ? 'Pausar' : 'Retomar' }}
        </button>
      }
    </app-moldura>
  `,
})
export class DetalheTarefa {
  private readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  readonly id = input.required<number>();
  protected readonly tarefa = computed(() => this.loja.tarefas().find((t) => t.id === this.id())!);
  protected readonly estado = computed(() => ESTADOS[this.tarefa().st]);

  protected alternar() {
    alternar(this.loja, this.camadas, this.id());
    this.camadas.fechar();
  }
}

@Component({
  imports: [Icone, Selo, RouterLink],
  template: `
    <div class="pg">
      <div class="row" style="margin-bottom: 18px">
        <p class="sp" style="margin: 0">
          O Bem Prospectado repete a busca e avisa quando encontrar pessoas novas.
        </p>
        <a class="b p" routerLink="/tarefas/nova"><app-icone nome="plus" />Nova tarefa</a>
      </div>
      <div class="tw">
        @for (t of loja.tarefas(); track t.id) {
          <div class="li">
            <div class="sp">
              <button class="lk" type="button" (click)="abrir(t.id)">{{ t.nome }}</button>
              <div class="s">Próxima: {{ t.prox }} · {{ t.leads }} leads · {{ t.modo }}</div>
            </div>
            <div style="width: 170px" class="so-d">
              <div class="barra"><i [style.width.%]="(t.usado / t.teto) * 100"></i></div>
              <div class="s">{{ t.usado }} de {{ t.teto }} créditos</div>
            </div>
            <app-selo [tom]="estados[t.st].tom" [icone]="estados[t.st].icone">{{ t.st }}</app-selo>
            <button
              class="ib m"
              type="button"
              title="Ações da tarefa"
              aria-label="Ações da tarefa"
              (click)="menu($event, t)"
            >
              <app-icone nome="ellipsis" />
            </button>
          </div>
        } @empty {
          <div class="vz"><h2>Nenhuma tarefa</h2></div>
        }
      </div>
    </div>
  `,
})
export class Tarefas {
  protected readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  private readonly router = inject(Router);
  protected readonly estados = ESTADOS;
  /** Vem do atalho da barra lateral: /tarefas?ver=1 */
  readonly ver = input<string>();

  constructor() {
    effect(() => {
      const id = Number(this.ver());
      if (!id) return;
      untracked(() => {
        if (!this.loja.tarefas().some((t) => t.id === id)) return;
        this.camadas.abrir(DetalheTarefa, { id }, 'lat', () => {
          if (this.router.url.startsWith('/tarefas?')) void this.router.navigateByUrl('/tarefas');
        });
      });
    });
  }

  protected abrir(id: number) {
    this.camadas.abrir(DetalheTarefa, { id }, 'lat');
  }

  protected menu(evento: Event, t: Tarefa) {
    const ativa = t.st === 'Ativa';
    this.camadas.abrirMenu(evento, [
      {
        texto: ativa ? 'Pausar' : 'Retomar',
        icone: ativa ? 'pause' : 'play',
        acao: () => alternar(this.loja, this.camadas, t.id),
      },
      { texto: 'Executar agora', icone: 'refresh-cw', acao: () => this.executar(t) },
      { texto: 'Duplicar', icone: 'copy', acao: () => this.duplicar(t) },
      { texto: 'Excluir', icone: 'trash-2', acao: () => this.excluir(t) },
    ]);
  }

  private executar(t: Tarefa) {
    if (t.usado + 6 > t.teto) {
      return this.camadas.avisar('O teto de créditos desta tarefa foi atingido.');
    }
    if (!this.loja.gastar(6, 'Tarefa: ' + t.nome)) return;
    this.loja.tarefas.update((ts) =>
      ts.map((x) => (x.id === t.id ? { ...x, leads: x.leads + 3, usado: x.usado + 6 } : x)),
    );
    this.camadas.avisar('Tarefa executada: 3 leads novos, 6 créditos.');
  }

  private duplicar(t: Tarefa) {
    const copia = { id: Date.now(), nome: t.nome + ' (cópia)', st: 'Pausada', prox: 'Sem data' };
    this.loja.tarefas.update((ts) => [...ts, { ...t, ...copia, leads: 0, usado: 0 }]);
  }

  private excluir(t: Tarefa) {
    this.acoes.confirmar(
      'Excluir tarefa',
      'Os leads já encontrados continuam nas suas listas.',
      'Excluir tarefa',
      () => this.loja.tarefas.update((ts) => ts.filter((x) => x.id !== t.id)),
      true,
    );
  }
}

@Component({
  imports: [RouterLink],
  template: `
    <div class="pg fm">
      <form (submit)="$event.preventDefault(); criar(nome.value, frequencia.value, modo.value)">
        <div class="sec" style="padding-top: 0">
          <h2>Objetivo</h2>
          <div class="col">
            <label class="f">
              Nome da tarefa
              <input #nome class="in" required placeholder="Clínicas novas toda semana" />
            </label>
            <label class="f">
              Quem encontrar
              <textarea
                class="in"
                placeholder="Clínicas abertas nos últimos 30 dias em Campinas"
              ></textarea>
            </label>
          </div>
        </div>
        <div class="sec">
          <h2>Quando</h2>
          <div class="g2">
            <label class="f">
              Frequência
              <select #frequencia class="in">
                <option>Toda semana</option>
                <option>Todo dia</option>
                <option>Todo mês</option>
              </select>
            </label>
            <label class="f">Horário<input class="in" type="time" value="08:00" /></label>
            <label class="f">Data final<input class="in" type="date" /></label>
          </div>
        </div>
        <div class="sec">
          <h2>Limites</h2>
          <div class="g2">
            <label class="f">
              Leads por execução
              <input
                #q
                class="in"
                type="number"
                min="1"
                max="100"
                value="10"
                (input)="quantidade.set(+q.value)"
              />
            </label>
            <label class="f">
              Teto de créditos
              <input #t class="in" type="number" min="2" value="200" (input)="teto.set(+t.value)" />
            </label>
          </div>
        </div>
        <div class="sec">
          <h2>Envio</h2>
          <div class="col">
            <label class="f">
              O que fazer com os leads
              <select #modo class="in">
                <option>Preparar rascunhos</option>
                <option>Apenas encontrar</option>
                <option>Enviar após aprovação</option>
              </select>
            </label>
            <label class="f">
              Salvar em
              <select class="in">
                @for (l of loja.listas(); track $index) {
                  <option>{{ l.nome }}</option>
                }
              </select>
            </label>
          </div>
        </div>
        <div class="row" style="padding-top: 20px">
          <button class="b p">Criar tarefa</button>
          <a class="b d" routerLink="/tarefas">Cancelar</a>
        </div>
      </form>
      <aside>
        <h3>Resumo</h3>
        <p style="margin-top: 8px">
          Até <b>{{ quantidade() }} leads</b> por execução.
        </p>
        <p>
          Até <b>{{ quantidade() * 2 }} créditos</b> por execução.
        </p>
        <p>
          O teto permite cerca de <b>{{ execucoes() }} execuções</b>.
        </p>
        <p class="s">Nada é enviado sem sua aprovação.</p>
      </aside>
    </div>
  `,
})
export class NovaTarefa {
  protected readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  private readonly router = inject(Router);
  protected readonly quantidade = signal(10);
  protected readonly teto = signal(200);
  protected readonly execucoes = computed(() =>
    Math.max(0, Math.floor(this.teto() / (this.quantidade() * 2 || 1))),
  );

  protected async criar(nome: string, frequencia: string, modo: string) {
    const tarefa: Tarefa = {
      id: Date.now(),
      nome,
      st: 'Ativa',
      prox: frequencia === 'Todo dia' ? 'Amanhã, 8h' : 'Segunda, 8h',
      leads: 0,
      usado: 0,
      teto: this.teto() || 200,
      modo,
    };
    this.loja.tarefas.update((ts) => [tarefa, ...ts]);
    await this.router.navigateByUrl('/tarefas');
    this.camadas.avisar('Tarefa criada.');
  }
}
