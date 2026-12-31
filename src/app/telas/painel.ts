import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Icone } from '../compartilhado/ui';
import { Ajuda, Novidades } from '../janelas/gerais';
import { Acoes } from '../nucleo/acoes';
import { Camadas, ItemMenu } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Tela } from '../nucleo/tela';
import { numero } from '../nucleo/textos';
import { Titulo } from '../nucleo/titulo';

interface Destino {
  rota: string;
  icone: string;
  nome: string;
}

const NAVEGACAO: Destino[] = [
  { rota: '/tarefas', icone: 'target', nome: 'Tarefas' },
  { rota: '/historico', icone: 'history', nome: 'Histórico' },
  { rota: '/mensagens/email', icone: 'mail', nome: 'E-mails' },
  { rota: '/mensagens/linkedin', icone: 'c-linkedin', nome: 'LinkedIn' },
  { rota: '/mensagens/whatsapp', icone: 'c-whatsapp', nome: 'WhatsApp' },
  { rota: '/mensagens/instagram', icone: 'c-instagram', nome: 'Instagram' },
  { rota: '/listas', icone: 'user', nome: 'Minha lista' },
  { rota: '/funil', icone: 'square-kanban', nome: 'Funil' },
];

/** Barra lateral, topo e menu do celular em volta das telas. */
@Component({
  selector: 'app-painel',
  imports: [Icone, RouterLink, RouterLinkActive, RouterOutlet],
  host: { style: 'display: contents' },
  templateUrl: './painel.html',
})
export class Painel {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly titulo = inject(Titulo);
  private readonly camadas = inject(Camadas);
  private readonly tela = inject(Tela);
  private readonly router = inject(Router);
  private readonly miolo = viewChild<ElementRef<HTMLElement>>('miolo');

  protected readonly navegacao = NAVEGACAO;
  protected readonly recolhido = signal(false);
  protected readonly verTarefas = signal(true);
  protected readonly verConversas = signal(true);
  protected readonly novidade = signal(true);
  protected readonly saldo = computed(() => numero(this.loja.saldo()));

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => {
        this.miolo()?.nativeElement.scrollTo(0, 0);
        return e.urlAfterRedirects;
      }),
    ),
    { initialValue: this.router.url },
  );
  protected readonly conversa = computed(() => {
    const [, tela, id] = this.url().split('/');
    return tela === 'conversa' ? this.loja.conversa(id) : undefined;
  });

  private ir = (rota: string) => () => void this.router.navigateByUrl(rota);

  protected renomear() {
    const c = this.conversa()!;
    this.acoes.perguntar(
      'Renomear conversa',
      [{ nome: 'nome', rotulo: 'Nome', valor: c.nome }],
      'Salvar nome',
      (v) => this.loja.mudarConversa(c.id, { nome: v['nome'] }),
    );
  }

  protected compartilhar() {
    const c = this.conversa()!;
    this.acoes.confirmar(
      'Compartilhar resultados',
      'Quem tiver o link vê a tabela, sem contatos. O link vale por 7 dias.',
      'Ver como visitante',
      this.ir('/compartilhado/' + c.busca),
    );
  }

  protected verNovidades() {
    this.camadas.abrir(Novidades, {}, 'larga');
  }

  protected opiniao() {
    this.acoes.perguntar(
      'Enviar opinião',
      [
        {
          nome: 'assunto',
          rotulo: 'Assunto',
          tipo: 'escolha',
          opcoes: ['Sugestão', 'Problema', 'Elogio'],
        },
        { nome: 'mensagem', rotulo: 'Mensagem', tipo: 'area' },
      ],
      'Enviar',
      () => this.acoes.simular('Opinião'),
    );
  }

  private idiomas(): ItemMenu[] {
    return [
      { texto: 'Português (Brasil)', icone: 'check', acao: () => undefined },
      {
        texto: 'English',
        icone: 'languages',
        acao: () => this.acoes.simular('Troca para inglês'),
      },
      {
        texto: 'Español',
        icone: 'languages',
        acao: () => this.acoes.simular('Troca para espanhol'),
      },
    ];
  }

  protected idioma(evento: Event) {
    this.camadas.abrirMenu(evento, this.idiomas());
  }

  protected conta(alvo: Event | HTMLElement) {
    const botao = alvo instanceof Event ? (alvo.currentTarget as HTMLElement) : alvo;
    if (alvo instanceof Event) alvo.stopPropagation();
    const voltar: ItemMenu = {
      texto: 'Voltar',
      icone: 'arrow-left',
      sub: false,
      acao: () => this.conta(botao),
    };
    const sub = (texto: string, icone: string, itens: ItemMenu[]): ItemMenu => ({
      texto,
      icone,
      sub: true,
      acao: () => this.camadas.abrirMenu(botao, [voltar, '-', ...itens]),
    });
    const tema = (texto: string, icone: string, valor: string): ItemMenu => ({
      texto,
      icone,
      acao: () => this.tela.mudarTema(valor),
    });
    this.camadas.abrirMenu(botao, [
      { texto: 'Ana, plano Pro', icone: 'user', acao: this.ir('/configuracoes/conta') },
      {
        texto: `${this.saldo()} créditos: ver extrato`,
        icone: 'coins',
        acao: this.ir('/configuracoes/plano'),
      },
      { texto: 'Mudar de plano', icone: 'credit-card', acao: this.ir('/planos') },
      '-',
      sub('Canais conectados', 'link-2', [
        {
          texto: 'LinkedIn: 1 de 1',
          icone: 'c-linkedin',
          acao: this.ir('/mensagens/linkedin/contas'),
        },
        {
          texto: 'WhatsApp: 1 de 1',
          icone: 'c-whatsapp',
          acao: this.ir('/mensagens/whatsapp/contas'),
        },
        {
          texto: 'Instagram: 1 de 1',
          icone: 'c-instagram',
          acao: this.ir('/mensagens/instagram/contas'),
        },
        { texto: 'Todas as contas', icone: 'link-2', acao: this.ir('/configuracoes/contas') },
      ]),
      { texto: 'Configurações', icone: 'settings', acao: this.ir('/configuracoes/geral') },
      {
        texto: 'Personalização',
        icone: 'sparkles',
        acao: this.ir('/configuracoes/personalizacao'),
      },
      { texto: 'Ajuda', icone: 'circle-help', acao: () => this.camadas.abrir(Ajuda) },
      sub('Tema', 'moon', [
        tema('Claro', 'sun', 'light'),
        tema('Escuro', 'moon', 'dark'),
        tema('Do sistema', 'settings', 'auto'),
      ]),
      sub('Idioma', 'languages', this.idiomas()),
      '-',
      { texto: 'Administração', icone: 'shield', acao: this.ir('/admin') },
      { texto: 'Guia visual', icone: 'palette', acao: this.ir('/guia-visual') },
      { texto: 'Testar créditos acabando', icone: 'coins', acao: () => this.poucosCreditos() },
      '-',
      { texto: 'Sair', icone: 'log-out', acao: () => location.assign('/portao/sair') },
    ]);
  }

  protected mais(evento: Event) {
    const noRodape = ['/funil', '/listas', '/mensagens/whatsapp'];
    this.camadas.abrirMenu(evento, [
      ...NAVEGACAO.filter((n) => !noRodape.includes(n.rota)).map((n) => ({
        texto: n.nome,
        icone: n.icone,
        acao: this.ir(n.rota),
      })),
      { texto: 'Planos', icone: 'coins', acao: this.ir('/planos') },
      { texto: 'Configurações', icone: 'settings', acao: this.ir('/configuracoes') },
    ]);
  }

  private poucosCreditos() {
    if (this.loja.saldo() > 40) this.loja.gastar(this.loja.saldo() - 40, 'Ajuste da demonstração');
    void this.router.navigate(['/conversa', this.loja.conversas()[0].id]);
    this.camadas.avisar('Saldo simulado em 40 créditos. Use Reiniciar para voltar.');
  }
}
