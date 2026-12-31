import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Campo, Confirmacao, Formulario } from '../janelas/base';
import { ExemploGuiado, Oferta, SemCredito } from '../janelas/gerais';
import { Exportar, Ficha, ProvaDetalhe, Redigir, SalvarEmLista } from '../janelas/lead';
import { Camadas, ItemMenu } from './camadas';
import { Loja } from './loja';
import { ETAPAS } from './modelos';
import { numero, plural } from './textos';

/** Ações que aparecem em mais de uma tela. */
@Injectable({ providedIn: 'root' })
export class Acoes {
  private readonly camadas = inject(Camadas);
  private readonly loja = inject(Loja);
  private readonly router = inject(Router);
  private viuExemplo = false;

  constructor() {
    this.loja.avisoSemCredito = (creditos) => this.camadas.abrir(SemCredito, { creditos });
  }

  confirmar(titulo: string, texto: string, ok: string, acao: () => void, perigo = false) {
    this.camadas.abrir(Confirmacao, { titulo, texto, ok, acao, perigo });
  }

  explicar(titulo: string, texto: string) {
    this.camadas.abrir(Confirmacao, { titulo, texto });
  }

  perguntar(
    titulo: string,
    campos: Campo[],
    ok: string,
    acao: (v: Record<string, string>) => void,
    extra: { texto?: string; rodape?: string } = {},
  ) {
    this.camadas.abrir(Formulario, { titulo, campos, ok, acao, ...extra });
  }

  simular(oque: string) {
    this.camadas.fechar();
    this.camadas.fecharMenu();
    this.camadas.avisar(`${oque}: simulada na demonstração.`);
  }

  // Leads

  ficha(id: number, aba = 'Resumo') {
    this.camadas.abrir(Ficha, { id, abaInicial: aba }, 'lat');
  }

  prova(id: number, indice: number) {
    this.camadas.abrir(ProvaDetalhe, { id, indice });
  }

  redigir(ids: number[], canal = 'E-mail') {
    if (ids.length) this.camadas.abrir(Redigir, { ids, canalInicial: canal });
  }

  salvar(ids: number[]) {
    this.camadas.abrir(SalvarEmLista, { ids });
  }

  exportar(ids: number[]) {
    this.camadas.abrir(Exportar, { ids });
  }

  liberar(ids: number[]) {
    const novos = ids.map((id) => this.loja.lead(id)).filter((l) => !l.lib);
    if (!novos.length) {
      return this.camadas.avisar('Os contatos selecionados já foram verificados.');
    }
    const rotulo = `Liberar ${novos.length} ${plural(novos.length, 'e-mail', 'e-mails')}`;
    this.confirmar(
      rotulo,
      `Pode usar até ${novos.length * 3} créditos. Saldo: ${numero(this.loja.saldo())}. Contato não encontrado não é cobrado.`,
      rotulo,
      () => {
        // Regra da demonstração: um em cada sete não é encontrado.
        const achados = novos.filter((l) => l.id % 7).length;
        if (achados && !this.loja.gastar(achados * 3, `${achados} e-mails verificados`)) return;
        this.loja.mudarLeads(
          novos.map((l) => l.id),
          (l) => ({ lib: l.id % 7 ? true : 'nao' }),
        );
        this.camadas.avisar(
          `${achados} encontrados, ${novos.length - achados} não encontrados. ${achados * 3} créditos usados.`,
        );
      },
    );
  }

  liberarTelefone(id: number) {
    const l = this.loja.lead(id);
    if (id % 5 === 0) {
      return this.camadas.avisar('Telefone não encontrado. Nada foi cobrado.');
    }
    if (!this.loja.gastar(8, 'Telefone de ' + l.nome)) return;
    this.loja.mudarLeads([id], { tel: true });
    this.camadas.avisar('Telefone liberado: 8 créditos.');
  }

  porNoFunil(ids: number[]) {
    const novos = ids.map((id) => this.loja.lead(id)).filter((l) => !l.etapa);
    if (ids.length === 1 && !novos.length) {
      const l = this.loja.lead(ids[0]);
      return this.camadas.avisar(`${l.nome} já está em ${l.etapa}.`);
    }
    novos.forEach((l) => this.loja.mudarEtapa(l.id, 'Novo'));
    this.loja.limparSelecao();
    this.camadas.avisar(
      ids.length === 1
        ? `${novos[0].nome} entrou no funil.`
        : `${novos.length} leads entraram no funil.`,
    );
  }

  marcar(id: number, marca: 'certo' | 'errado') {
    this.loja.mudarLeads([id], { marca });
    this.camadas.fechar();
    this.camadas.avisar(
      marca === 'certo' ? 'Marcado como certo.' : 'Marcado como errado. Obrigado pelo retorno.',
    );
  }

  mover(id: number, etapa: string) {
    const l = this.loja.lead(id);
    if (l.etapa === etapa) return;
    if (etapa === 'Perdido') {
      return this.perguntar(
        'Motivo da perda',
        [
          {
            nome: 'motivo',
            rotulo: 'Motivo',
            tipo: 'escolha',
            opcoes: ['Preço', 'Sem interesse agora', 'Escolheu outro', 'Não respondeu'],
          },
        ],
        'Mover para Perdido',
        (v) => this.loja.mudarEtapa(id, etapa, v['motivo']),
      );
    }
    this.loja.mudarEtapa(id, etapa);
    this.camadas.avisar(`${l.nome} foi para ${etapa}.`);
  }

  menuLead(evento: Event, id: number) {
    this.camadas.abrirMenu(evento, [
      { texto: 'Abrir ficha', icone: 'panel-right-open', acao: () => this.ficha(id) },
      { texto: 'Redigir mensagem', icone: 'send', acao: () => this.redigir([id]) },
      { texto: 'Salvar em lista', icone: 'list', acao: () => this.salvar([id]) },
      { texto: 'Pôr no funil', icone: 'square-kanban', acao: () => this.porNoFunil([id]) },
      { texto: 'Marcar como certo', icone: 'thumbs-up', acao: () => this.marcar(id, 'certo') },
      { texto: 'Marcar como errado', icone: 'thumbs-down', acao: () => this.marcar(id, 'errado') },
    ]);
  }

  menuMover(evento: Event, id: number) {
    const atual = this.loja.lead(id).etapa;
    this.camadas.abrirMenu(
      evento,
      ETAPAS.filter((e) => e !== atual).map((e): ItemMenu => ({
        texto: 'Mover para ' + e,
        icone: 'chevron-right',
        acao: () => this.mover(id, e),
      })),
    );
  }

  // Busca

  /** Novo chat com a oferta por cima. Na primeira vez que ela fecha, vem o exemplo guiado. */
  async novoChat() {
    await this.router.navigateByUrl('/buscar');
    this.oferta();
  }

  oferta() {
    this.camadas.abrir(Oferta, {}, 'of', () => {
      if (this.router.url !== '/buscar') return;
      if (this.viuExemplo) return this.focarBusca();
      this.viuExemplo = true;
      setTimeout(() => {
        if (this.router.url === '/buscar' && !this.camadas.janela()) this.exemploGuiado();
      }, 150);
    });
  }

  exemploGuiado() {
    this.camadas.abrir(ExemploGuiado);
  }

  focarBusca() {
    setTimeout(() => document.getElementById('q')?.focus());
  }

  buscar(texto: string): string | null {
    const pedido = texto.trim();
    if (!pedido) return null;
    const id = this.loja.criarConversa(pedido);
    this.router.navigate(['/conversa', id]);
    return id;
  }
}
