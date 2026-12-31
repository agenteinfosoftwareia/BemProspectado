import { Component, computed, inject, input, signal } from '@angular/core';
import { EmailLead, ProvaLead } from '../compartilhado/lead';
import { Icone, Selo } from '../compartilhado/ui';
import { Moldura } from '../janelas/base';
import { Acoes } from '../nucleo/acoes';
import { Camadas, ItemMenu } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Busca, Conversa, Lead } from '../nucleo/modelos';
import { Tela } from '../nucleo/tela';

const FILTROS: Record<string, { nome: string; icone: string; botao: string }> = {
  todos: { nome: 'Todos', icone: 'list', botao: 'Filtrar' },
  total: {
    nome: 'Só correspondência total',
    icone: 'circle-check',
    botao: 'Só correspondência total',
  },
  mail: { nome: 'Com e-mail liberado', icone: 'mail', botao: 'Com e-mail' },
  semfunil: { nome: 'Fora do funil', icone: 'square-kanban', botao: 'Fora do funil' },
};
type Texto = 'nome' | 'emp' | 'cid' | 'cargo';

/** Tabela ou lista de leads de uma conversa. */
@Component({
  selector: 'app-resultados',
  imports: [Icone, ProvaLead, EmailLead],
  templateUrl: './resultados.html',
})
export class Resultados {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  private readonly tela = inject(Tela);
  readonly conversa = input.required<Conversa>();
  readonly busca = input.required<Busca>();
  readonly leads = input.required<Lead[]>();

  private readonly filtro = signal('todos');
  protected readonly ordem = signal<Texto | null>(null);
  private readonly grupo = signal<Texto | null>(null);
  private readonly modo = signal('tabela');
  protected readonly fechados = signal<ReadonlySet<string>>(new Set());
  protected readonly coluna = signal('');

  protected readonly nomeFiltro = computed(() => FILTROS[this.filtro()].botao);
  protected readonly lista = computed(() => this.tela.celular() || this.modo() === 'lista');
  protected readonly carregando = computed(
    () => this.conversa().fase > 0 && this.conversa().fase < 4,
  );
  protected readonly colunas = computed(
    () => 6 + this.busca().criterios.length + this.busca().extras.length + (this.coluna() ? 1 : 0),
  );

  protected readonly filtrados = computed(() => {
    const f = this.filtro();
    const ordem = this.ordem();
    const leads = this.leads().filter(
      (l) =>
        f === 'todos' ||
        (f === 'total' && l.total) ||
        (f === 'mail' && l.lib === true) ||
        (f === 'semfunil' && !l.etapa),
    );
    return ordem ? leads.sort((a, b) => a[ordem].localeCompare(b[ordem], 'pt')) : leads;
  });

  protected readonly grupos = computed(() => {
    const leads = this.filtrados();
    const campo = this.grupo();
    const grupos = campo
      ? [...new Set(leads.map((l) => l[campo]))]
          .sort((a, b) => a.localeCompare(b, 'pt'))
          .map((nome) => ({ nome, leads: leads.filter((l) => l[campo] === nome) }))
      : [
          { nome: 'Correspondência total', leads: leads.filter((l) => l.total) },
          { nome: 'Correspondência parcial', leads: leads.filter((l) => !l.total) },
        ];
    return grupos.filter((g) => g.leads.length);
  });

  protected readonly todosMarcados = computed(() =>
    this.filtrados().every((l) => this.loja.selecao().has(l.id)),
  );
  protected readonly idsSelecionados = computed(() => [...this.loja.selecao()]);
  protected readonly custoLiberar = computed(
    () => this.loja.selecionados().filter((l) => !l.lib).length * 3,
  );

  protected confirmados(l: Lead) {
    return l.crit.filter((c) => c.st === 'ok').length;
  }

  protected marcarTodos(marcar: boolean) {
    this.loja.selecionar(
      this.filtrados().map((l) => l.id),
      marcar,
    );
  }

  protected alternarGrupo(nome: string) {
    this.fechados.update((f) => {
      const novo = new Set(f);
      if (!novo.delete(nome)) novo.add(nome);
      return novo;
    });
  }

  protected menuFiltro(evento: Event) {
    this.camadas.abrirMenu(
      evento,
      Object.entries(FILTROS).map(([id, f]) => ({
        texto: f.nome,
        icone: f.icone,
        acao: () => this.filtro.set(id),
      })),
    );
  }

  protected limparFiltro() {
    this.filtro.set('todos');
  }

  protected menuOrdem(evento: Event) {
    const item = (texto: string, icone: string, ordem: Texto | null): ItemMenu => ({
      texto,
      icone,
      acao: () => this.ordem.set(ordem),
    });
    this.camadas.abrirMenu(evento, [
      item('Ordem da busca', 'list', null),
      item('Nome', 'user', 'nome'),
      item('Empresa', 'building-2', 'emp'),
      item('Cidade', 'globe', 'cid'),
    ]);
  }

  protected menuGrupo(evento: Event) {
    const item = (texto: string, icone: string, grupo: Texto | null): ItemMenu => ({
      texto,
      icone,
      acao: () => {
        this.grupo.set(grupo);
        this.fechados.set(new Set());
      },
    });
    this.camadas.abrirMenu(evento, [
      item('Correspondência', 'circle-check', null),
      item('Cidade', 'globe', 'cid'),
      item('Cargo', 'user', 'cargo'),
      item('Empresa', 'building-2', 'emp'),
    ]);
  }

  protected menuContato(evento: Event) {
    const item = (texto: string, icone: string, canal: string): ItemMenu => ({
      texto,
      icone,
      acao: () =>
        this.loja.selecao().size
          ? this.acoes.redigir(this.idsSelecionados(), canal)
          : this.camadas.avisar('Selecione um ou mais leads na tabela.'),
    });
    this.camadas.abrirMenu(evento, [
      item('Por e-mail', 'mail', 'E-mail'),
      item('Pelo LinkedIn', 'c-linkedin', 'LinkedIn'),
      item('Pelo WhatsApp', 'c-whatsapp', 'WhatsApp'),
      item('Pelo Instagram', 'c-instagram', 'Instagram'),
    ]);
  }

  protected verComo(modo: string) {
    this.modo.set(modo);
  }

  protected exportar() {
    const ids = this.loja.selecao().size ? this.idsSelecionados() : this.leads().map((l) => l.id);
    this.acoes.exportar(ids);
  }

  protected descartar() {
    const ids = this.idsSelecionados();
    this.acoes.confirmar(
      'Descartar leads',
      `${ids.length} leads saem desta tabela. Você pode restaurar em Versões.`,
      'Descartar',
      () => {
        this.loja.descartados.update((d) => new Set([...d, ...ids]));
        this.loja.limparSelecao();
        this.camadas.avisar('Leads descartados.');
      },
      true,
    );
  }

  protected versoes() {
    this.camadas.abrir(Versoes);
  }

  protected novaColuna() {
    this.acoes.perguntar(
      'Adicionar coluna',
      [
        {
          nome: 'dado',
          rotulo: 'Qual dado você quer?',
          dica: 'Usa agendamento online',
          ajuda: 'Custa 1 crédito por lead encontrado.',
        },
      ],
      'Adicionar coluna',
      (v) => {
        const n = this.leads().filter((l) => l.id % 4).length;
        if (!this.loja.gastar(n, 'Coluna: ' + v['dado'])) return;
        this.coluna.set(v['dado']);
        this.camadas.avisar(`Coluna criada: ${n} créditos.`);
      },
    );
  }
}

@Component({
  imports: [Moldura, Selo],
  template: `
    <app-moldura titulo="Versões da tabela">
      @for (v of versoes; track v.nome) {
        <div class="row linha">
          <div class="sp">
            <b>{{ v.nome }}</b>
            <div class="s">{{ v.data }}</div>
          </div>
          @if ($first) {
            <app-selo tom="ok" icone="check">Em uso</app-selo>
          } @else {
            <button class="b m" type="button" (click)="restaurar()">Restaurar</button>
          }
        </div>
      }
    </app-moldura>
  `,
})
export class Versoes {
  private readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  protected readonly versoes = [
    { nome: 'Versão atual', data: 'Agora' },
    { nome: 'Antes de liberar contatos', data: '19 dez, 10h12' },
    { nome: 'Primeiro resultado', data: '18 dez, 16h40' },
  ];

  /** Na demonstração, restaurar traz de volta os leads descartados. */
  protected restaurar() {
    this.loja.descartados.set(new Set());
    this.camadas.fechar();
    this.camadas.avisar('Versão restaurada: os leads descartados voltaram.');
  }
}
