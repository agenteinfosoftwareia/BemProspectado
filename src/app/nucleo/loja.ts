import { Injectable, computed, inject, signal } from '@angular/core';
import { Camadas } from './camadas';
import { Dados } from './dados';
import { Conversa, Lead } from './modelos';
import { buscaParecida } from './textos';

const QUANDO = ['Hoje', 'Ontem', 'Ontem', 'Últimos 7 dias', 'Últimos 7 dias'];

/** Estado da demonstração. Tudo vive na memória e volta ao início ao recarregar. */
@Injectable({ providedIn: 'root' })
export class Loja {
  private readonly dados = inject(Dados).tudo;
  private readonly camadas = inject(Camadas);

  readonly buscas = this.dados.buscas;
  readonly exemplos = this.dados.exemplos;
  readonly planos = this.dados.planos;
  readonly admin = this.dados.admin;
  readonly ciclo = this.dados.conta.ciclo;

  readonly leads = signal(this.dados.leads);
  readonly listas = signal(this.dados.listas);
  readonly tarefas = signal(this.dados.tarefas);
  readonly emails = signal(this.dados.emails);
  readonly campanhas = signal(this.dados.campanhas);
  readonly whatsapp = signal(this.dados.conversas.whatsapp);
  readonly instagram = signal(this.dados.conversas.instagram);
  readonly comentarios = signal(this.dados.comentarios);
  readonly linkedin = signal(this.dados.linkedin);
  readonly fila = signal(this.dados.fila);
  readonly modelos = signal(this.dados.modelos);
  readonly saldo = signal(this.dados.conta.saldo);
  readonly extrato = signal(this.dados.conta.extrato);
  readonly bloqueio = signal(this.dados.conta.bloqueio);
  readonly preferencias = signal(this.dados.conta.preferencias);
  readonly memoria = signal(this.dados.conta.memoria);
  readonly equipe = signal(this.dados.conta.equipe);
  readonly chaves = signal(this.dados.conta.chaves);

  readonly conversas = signal<Conversa[]>(
    this.buscas.map((b, i) => ({
      id: b.id,
      busca: b.id,
      nome: b.nome,
      quando: QUANDO[i] ?? 'Dezembro',
      pronta: true,
      fase: 4,
      meta: b.meta ?? b.tot,
      crit: b.criterios.map((t) => ({ t, o: true })),
      nt: 0,
      np: 0,
      msgs: [],
    })),
  );

  readonly descartados = signal<ReadonlySet<number>>(new Set());
  readonly selecao = signal<ReadonlySet<number>>(new Set());
  readonly selecionados = computed(() => [...this.selecao()].map((id) => this.lead(id)));
  readonly noFunil = computed(() => this.leads().filter((l) => l.etapa));

  /** Texto do campo de busca, mantido ao trocar de tela. */
  readonly pedido = signal('');

  private readonly porId = computed(() => new Map(this.leads().map((l) => [l.id, l])));

  lead(id: number): Lead {
    return this.porId().get(id)!;
  }

  busca(id: string) {
    return this.buscas.find((b) => b.id === id)!;
  }

  conversa(id: string) {
    return this.conversas().find((c) => c.id === id);
  }

  mudarLeads(ids: number[], mudanca: Partial<Lead> | ((l: Lead) => Partial<Lead>)) {
    const alvo = new Set(ids);
    this.leads.update((ls) =>
      ls.map((l) =>
        alvo.has(l.id) ? { ...l, ...(typeof mudanca === 'function' ? mudanca(l) : mudanca) } : l,
      ),
    );
  }

  mudarConversa(id: string, mudanca: Partial<Conversa>) {
    this.conversas.update((cs) => cs.map((c) => (c.id === id ? { ...c, ...mudanca } : c)));
  }

  mudarEtapa(id: number, etapa: string | null, perda?: string) {
    this.mudarLeads([id], (l) => ({
      etapa,
      perda: perda ?? l.perda,
      valor: l.valor ?? 5000,
      prox: l.prox ?? 'Primeiro contato',
      prazo: l.prazo ?? 2,
    }));
  }

  selecionar(ids: number[], marcar: boolean) {
    this.selecao.update((atual) => {
      const nova = new Set(atual);
      ids.forEach((id) => (marcar ? nova.add(id) : nova.delete(id)));
      return nova;
    });
  }

  limparSelecao() {
    this.selecao.set(new Set());
  }

  /** Desconta do saldo e lança no extrato. Sem saldo, avisa e não faz nada. */
  gastar(creditos: number, texto: string): boolean {
    if (creditos > this.saldo()) {
      this.semCredito(creditos);
      return false;
    }
    this.saldo.update((s) => s - creditos);
    this.extrato.update((e) => [...e, { data: 'Hoje', texto, valor: -creditos }]);
    return true;
  }

  private semCredito(creditos: number) {
    this.avisoSemCredito?.(creditos);
  }
  /** Ligado pela janela de créditos, para a loja não depender das telas. */
  avisoSemCredito?: (creditos: number) => void;

  /** Leads da busca que esta conversa já recebeu. */
  visiveis(c: Conversa): Lead[] {
    const fora = this.descartados();
    const todos = this.leads().filter((l) => l.busca === c.busca && !fora.has(l.id));
    if (c.pronta) return todos;
    return [
      ...todos.filter((l) => l.total).slice(0, c.nt),
      ...todos.filter((l) => !l.total).slice(0, c.np),
    ];
  }

  /** Cria a conversa a partir do pedido e devolve o id. */
  criarConversa(texto: string): string {
    const exata = this.buscas.find((b) => b.pedido === texto);
    const busca = exata ?? this.busca(buscaParecida(texto));
    const id = 'nova' + Date.now().toString(36);
    const nome = texto.length > 46 ? texto.slice(0, 44).replace(/\s\S*$/, '') + '…' : texto;
    this.conversas.update((cs) => [
      {
        id,
        busca: busca.id,
        nome,
        pedido: texto,
        quando: 'Hoje',
        pronta: false,
        fase: 0,
        meta: busca.tot,
        crit: busca.criterios.map((t) => ({ t, o: true })),
        outro: !exata,
        nt: 0,
        np: 0,
        msgs: [],
      },
      ...cs,
    ]);
    this.pedido.set('');
    return id;
  }

  /** Simula as etapas Planejar, Pesquisar e Conferir. */
  iniciarBusca(id: string) {
    const inicio = this.conversa(id)!;
    if (inicio.meta * 2 > this.saldo()) return this.semCredito(inicio.meta * 2);
    const busca = this.busca(inicio.busca);
    const alvo = Math.min(inicio.meta, busca.tot);
    this.mudarConversa(id, { fase: 1, nt: 0, np: 0, parada: false });
    const passo = () => {
      const c = this.conversa(id);
      if (!c || c.fase === 0 || c.fase === 4) return;
      if (c.fase === 1) this.mudarConversa(id, { fase: 2 });
      else if (c.fase === 2) {
        const nt = Math.min(alvo, c.nt + Math.ceil(alvo / 7));
        this.mudarConversa(id, {
          nt,
          np: Math.min(busca.par, c.np + 2),
          fase: nt >= alvo ? 3 : 2,
        });
      } else return this.concluirBusca(id);
      setTimeout(passo, this.conversa(id)!.fase === 2 ? 700 : 1500);
    };
    setTimeout(passo, 1300);
  }

  concluirBusca(id: string, parada = false) {
    this.mudarConversa(id, { fase: 4, parada });
    const c = this.conversa(id)!;
    if (c.nt) this.gastar(c.nt * 2, `Busca: ${c.nome}, ${c.nt} pessoas`);
    this.camadas.avisar(`Busca concluída: ${c.nt} leads, ${c.nt * 2} créditos.`);
  }

  reiniciar() {
    location.assign('/buscar');
  }
}
