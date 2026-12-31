import { Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { CriterioEditavel } from '../nucleo/modelos';
import { numero } from '../nucleo/textos';
import { Resultados } from './resultados';

@Component({
  imports: [Icone, Selo, RouterLink, Resultados],
  host: { style: 'display: contents' },
  templateUrl: './conversa.html',
})
export class TelaConversa {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly camadas = inject(Camadas);
  private readonly rolagem = viewChild<ElementRef<HTMLElement>>('rolagem');
  readonly id = input.required<string>();

  /** No celular: 0 mostra a conversa, 1 mostra os resultados. */
  protected readonly aba = signal(0);
  protected readonly largura = signal(380);
  protected readonly conversa = computed(() => this.loja.conversa(this.id()));
  protected readonly busca = computed(() => this.loja.busca(this.conversa()!.busca));
  protected readonly leads = computed(() => this.loja.visiveis(this.conversa()!));
  protected readonly saldo = computed(() => numero(this.loja.saldo()));

  protected readonly etapas = computed(() => {
    const { fase } = this.conversa()!;
    return [
      { nome: 'Planejar', texto: `${this.busca().criterios.length} critérios e fontes definidos` },
      { nome: 'Pesquisar', texto: this.busca().fontes },
      { nome: 'Conferir', texto: `${this.leads().length} analisados` },
    ].map((e, i) => ({
      ...e,
      texto: fase >= i + 1 ? e.texto : 'Aguardando',
      icone: fase > i + 1 ? 'circle-check' : fase === i + 1 ? 'loader' : 'clock',
    }));
  });

  protected readonly resumo = computed(() => {
    const totais = this.leads().filter((l) => l.total);
    const porCidade = new Map<string, number>();
    totais.forEach((l) => porCidade.set(l.cid, (porCidade.get(l.cid) ?? 0) + 1));
    const cidades = [...porCidade].sort((a, b) => b[1] - a[1]).slice(0, 2);
    const { meta } = this.conversa()!;
    return {
      totais: totais.length,
      parciais: this.leads().length - totais.length,
      cidades: cidades.length > 1 ? cidades.map((c) => c[0]).join(' e ') : '',
      meta,
      faltam: Math.max(0, meta - totais.length),
    };
  });

  protected readonly proximos = [
    { texto: 'Liberar os e-mails', acao: () => this.acoes.liberar(this.completos()) },
    {
      texto: 'Escrever uma mensagem para cada um',
      acao: () => this.acoes.redigir(this.completos()),
    },
    { texto: 'Encontrar mais 10', acao: () => this.maisDez() },
  ];

  private completos() {
    return this.leads()
      .filter((l) => l.total)
      .map((l) => l.id);
  }

  // Critérios

  protected mudarCriterio(indice: number, mudanca: Partial<CriterioEditavel>) {
    this.mudarCriterios((cs) => cs.map((c, i) => (i === indice ? { ...c, ...mudanca } : c)));
  }

  protected excluirCriterio(indice: number) {
    if (this.conversa()!.crit.length < 2) {
      return this.camadas.avisar('A busca precisa de pelo menos um critério.');
    }
    this.mudarCriterios((cs) => cs.filter((_, i) => i !== indice));
  }

  protected adicionarCriterio() {
    this.mudarCriterios((cs) => [...cs, { t: 'Novo critério', o: false }]);
  }

  private mudarCriterios(mudar: (cs: CriterioEditavel[]) => CriterioEditavel[]) {
    this.loja.mudarConversa(this.id(), { crit: mudar(this.conversa()!.crit) });
  }

  protected mudarMeta(valor: string) {
    const meta = Math.max(1, Math.min(100, Math.floor(+valor) || 1));
    this.loja.mudarConversa(this.id(), { meta });
  }

  protected iniciar() {
    this.loja.limparSelecao();
    this.loja.iniciarBusca(this.id());
  }

  protected refazer() {
    this.loja.limparSelecao();
    this.loja.mudarConversa(this.id(), {
      pronta: false,
      fase: 0,
      nt: 0,
      np: 0,
      parada: false,
      pedido: this.conversa()!.pedido ?? this.busca().pedido,
    });
    this.aba.set(0);
  }

  // Conversa

  protected responder(campo: HTMLInputElement) {
    const texto = campo.value.trim();
    if (!texto) return;
    if (this.conversa()!.fase !== 4) {
      return this.camadas.avisar('Confirme os critérios para começar a busca.');
    }
    campo.value = '';
    const atalho = this.proximos[+texto - 1];
    if (atalho) return atalho.acao();
    const lembrar = /lembre/i.test(texto);
    if (lembrar) {
      const preferencia = texto.replace(/^lembre-se( de)?( que)?\s*/i, '');
      this.loja.preferencias.update((p) => [...p, preferencia]);
    }
    this.falar(
      texto,
      lembrar
        ? 'Certo, guardei essa preferência. Você pode ver em Configurações, Personalização.'
        : 'Entendi. Nesta demonstração, use Editar e buscar de novo para mudar os critérios.',
    );
  }

  private falar(minha: string, resposta: string) {
    this.loja.mudarConversa(this.id(), {
      msgs: [
        ...this.conversa()!.msgs,
        { minha: true, texto: minha },
        { minha: false, texto: resposta },
      ],
    });
    setTimeout(() => {
      const caixa = this.rolagem()?.nativeElement;
      caixa?.scrollTo(0, caixa.scrollHeight);
    });
  }

  private maisDez() {
    this.acoes.confirmar(
      'Encontrar mais 10',
      'A busca continua com os mesmos critérios e pode usar até 20 créditos.',
      'Buscar mais 10',
      () =>
        this.falar(
          'Encontrar mais 10',
          'Nesta demonstração não há novos resultados. Nenhum crédito foi usado.',
        ),
    );
  }

  protected naoGostei() {
    this.acoes.perguntar(
      'O que não ficou bom?',
      [{ nome: 'motivo', rotulo: 'Motivo', tipo: 'area', livre: true }],
      'Enviar',
      () => this.camadas.avisar('Obrigado. Vamos usar isso para melhorar.'),
    );
  }

  // Divisor entre conversa e resultados

  protected arrastar(evento: PointerEvent) {
    const divisor = evento.currentTarget as HTMLElement;
    if (evento.type === 'pointerdown') divisor.setPointerCapture(evento.pointerId);
    else if (divisor.hasPointerCapture(evento.pointerId)) {
      this.ajustar(evento.clientX - divisor.parentElement!.getBoundingClientRect().left);
    }
  }

  protected ajustar(largura: number) {
    this.largura.set(Math.max(320, Math.min(520, largura)));
  }
}
