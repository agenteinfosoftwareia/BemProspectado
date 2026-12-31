import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmailLead } from '../compartilhado/lead';
import { Icone } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Tela } from '../nucleo/tela';

@Component({
  imports: [Icone, EmailLead, RouterLink],
  templateUrl: './listas.html',
})
export class TelaListas {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly tela = inject(Tela);
  private readonly camadas = inject(Camadas);

  /** Posição da lista, ou "todas", "recentes", "exportados" e "bloqueio". */
  protected readonly aberta = signal('0');
  protected readonly opcoes = computed(() => {
    const listas = this.loja.listas();
    return [
      { id: 'todas', nome: 'Todas', ids: [...new Set(listas.flatMap((l) => l.ids))] },
      { id: 'recentes', nome: 'Adicionados recentemente', ids: listas.at(-1)!.ids.slice(-10) },
      { id: 'exportados', nome: 'Exportados', ids: listas[0].ids.slice(0, 8) },
      ...listas.map((l, i) => ({ id: String(i), nome: l.nome, ids: l.ids })),
    ];
  });
  protected readonly atual = computed(() => this.opcoes().find((o) => o.id === this.aberta()));
  /** Listas criadas pela pessoa podem ser mudadas; as automáticas, não. */
  protected readonly propria = computed(() => /^\d+$/.test(this.aberta()));
  protected readonly leads = computed(() =>
    (this.atual()?.ids ?? []).map((id) => this.loja.lead(id)),
  );
  protected readonly todosMarcados = computed(
    () => !!this.leads().length && this.leads().every((l) => this.loja.selecao().has(l.id)),
  );
  protected readonly selecionados = computed(() => [...this.loja.selecao()]);

  protected abrir(id: string) {
    this.loja.limparSelecao();
    this.aberta.set(id);
  }

  protected marcarTodos(marcar: boolean) {
    this.loja.selecionar(this.atual()!.ids, marcar);
  }

  protected tirar() {
    const fora = this.loja.selecao();
    this.loja.listas.update((ls) =>
      ls.map((l, i) =>
        i === +this.aberta() ? { ...l, ids: l.ids.filter((id) => !fora.has(id)) } : l,
      ),
    );
    this.loja.limparSelecao();
    this.camadas.avisar(`${fora.size} fora da lista. Os leads continuam nas buscas.`);
  }

  protected nova() {
    this.acoes.perguntar('Nova lista', [{ nome: 'nome', rotulo: 'Nome' }], 'Criar lista', (v) => {
      this.loja.listas.update((ls) => [...ls, { nome: v['nome'], ids: [] }]);
      this.abrir(String(this.loja.listas().length - 1));
    });
  }

  protected menu(evento: Event) {
    this.camadas.abrirMenu(evento, [
      {
        texto: 'Remover duplicados',
        icone: 'copy',
        acao: () => this.camadas.avisar('Nenhum lead duplicado.'),
      },
      { texto: 'Excluir lista', icone: 'trash-2', acao: () => this.excluir() },
    ]);
  }

  private excluir() {
    if (this.loja.listas().length < 2) {
      return this.camadas.avisar('Mantenha pelo menos uma lista na demonstração.');
    }
    this.acoes.confirmar(
      'Excluir lista',
      'Os leads continuam nas buscas.',
      'Excluir lista',
      () => {
        const posicao = +this.aberta();
        this.abrir('0');
        this.loja.listas.update((ls) => ls.filter((_, i) => i !== posicao));
      },
      true,
    );
  }

  protected bloquear(contato: string) {
    if (!contato.trim()) return;
    this.loja.bloqueio.update((b) => [
      ...b,
      { contato: contato.trim(), motivo: 'Bloqueado por você', data: 'Hoje' },
    ]);
  }

  protected desbloquear(posicao: number) {
    this.loja.bloqueio.update((b) => b.filter((_, i) => i !== posicao));
  }
}
