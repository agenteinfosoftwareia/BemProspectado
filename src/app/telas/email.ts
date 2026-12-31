import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone, Selo } from '../compartilhado/ui';
import { ConectarEmail } from '../janelas/gerais';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Email, Tom } from '../nucleo/modelos';
import { Tela } from '../nucleo/tela';
import { SUGESTAO, primeiroEmail } from '../nucleo/textos';

const PASTAS = [
  { id: 'entrada', icone: 'inbox', nome: 'Entrada' },
  { id: 'enviados', icone: 'send', nome: 'Enviados' },
  { id: 'rascunhos', icone: 'file-text', nome: 'Rascunhos' },
  { id: 'campanhas', icone: 'megaphone', nome: 'Campanhas' },
];

const ESTADOS: Record<string, { tom: Tom; icone: string; botao: string }> = {
  'Em andamento': { tom: 'ok', icone: 'play', botao: 'Pausar' },
  Pausada: { tom: '', icone: 'pause', botao: 'Retomar' },
  'Aguardando aprovação': { tom: 'av', icone: 'clock', botao: 'Revisar e aprovar' },
};

@Component({
  imports: [Icone, Selo, RouterLink],
  templateUrl: './email.html',
  host: { style: 'display: contents' },
})
export class TelaEmail {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly tela = inject(Tela);
  private readonly camadas = inject(Camadas);
  protected readonly primeiroEmail = primeiroEmail;
  protected readonly estados = ESTADOS;
  protected readonly variaveis = ['{nome}', '{empresa}', '{prova}'];
  protected readonly contas = ['ana', 'contato'];

  /** /mensagens/email?pasta=campanhas abre direto em uma pasta. */
  readonly pastaInicial = input<string | undefined>(undefined, { alias: 'pasta' });
  protected readonly pasta = linkedSignal(() => this.pastaInicial() ?? 'entrada');
  protected readonly conta = signal('');
  protected readonly novo = signal(false);
  private readonly escolhido = signal<number | null>(null);

  protected readonly pastas = computed(() =>
    PASTAS.map((p) => ({
      ...p,
      total:
        p.id === 'campanhas'
          ? this.loja.campanhas().length
          : this.loja.emails().filter((e) => e.pasta === p.id).length,
    })),
  );
  protected readonly emails = computed(() =>
    this.loja
      .emails()
      .filter(
        (e) =>
          e.pasta === this.pasta() &&
          (!this.conta() || (e.id % 2 ? 'ana' : 'contato') === this.conta()),
      )
      .map((e) => ({ ...e, pessoa: this.loja.lead(e.lead) })),
  );
  protected readonly atual = computed(() => {
    if (this.novo()) return undefined;
    const lista = this.emails();
    return (
      lista.find((e) => e.id === this.escolhido()) ?? (this.tela.celular() ? undefined : lista[0])
    );
  });
  protected readonly editando = computed(() => this.novo() || this.atual()?.pasta === 'rascunhos');

  protected abrirPasta(id: string) {
    this.pasta.set(id);
    this.voltar();
  }

  protected voltar() {
    this.novo.set(false);
    this.escolhido.set(null);
  }

  protected abrir(id: number) {
    this.escolhido.set(id);
    this.novo.set(false);
    this.mudar(id, { novo: false });
  }

  protected escrever() {
    this.novo.set(true);
  }

  protected conectar() {
    this.camadas.abrir(ConectarEmail);
  }

  protected sugerir(campo: HTMLTextAreaElement) {
    campo.value = SUGESTAO;
    campo.focus();
  }

  protected inserir(campo: HTMLTextAreaElement, texto: string) {
    campo.setRangeText(texto, campo.selectionStart, campo.selectionEnd, 'end');
    campo.focus();
  }

  protected responder(id: number, texto: string) {
    if (!texto.trim()) return;
    this.mudar(id, { resposta: texto.trim() });
    this.camadas.avisar('Resposta enviada (simulada).');
  }

  protected enviar(assunto: string, texto: string) {
    const rascunho = this.atual();
    if (rascunho) this.mudar(rascunho.id, { pasta: 'enviados', quando: 'Agora', assunto, texto });
    this.abrirPasta('enviados');
    this.camadas.avisar('Envio simulado. Nenhuma mensagem real saiu.');
  }

  protected descartar() {
    const rascunho = this.atual();
    if (rascunho) this.loja.emails.update((es) => es.filter((e) => e.id !== rascunho.id));
    this.voltar();
  }

  private mudar(id: number, mudanca: Partial<Email>) {
    this.loja.emails.update((es) => es.map((e) => (e.id === id ? { ...e, ...mudanca } : e)));
  }

  protected mudarCampanha(indice: number) {
    const c = this.loja.campanhas()[indice];
    const mudar = (mudanca: object) =>
      this.loja.campanhas.update((cs) =>
        cs.map((x, i) => (i === indice ? { ...x, ...mudanca } : x)),
      );
    if (c.st !== 'Aguardando aprovação') {
      return mudar({ st: c.st === 'Pausada' ? 'Em andamento' : 'Pausada' });
    }
    this.acoes.confirmar(
      'Aprovar campanha',
      `${c.pub} destinatários, 3 mensagens, de segunda a sexta, das 9h às 17h. O envio é simulado.`,
      `Aprovar ${c.pub} envios`,
      () => {
        const enviados = Math.min(5, c.pub);
        mudar({ st: 'Em andamento', env: enviados, ent: enviados });
        this.camadas.avisar('Campanha aprovada. Envio simulado.');
      },
    );
  }
}
