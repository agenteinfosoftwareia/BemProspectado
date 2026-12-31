import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { EmailLead, ProvaLead } from '../compartilhado/lead';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Canal, ETAPAS, Tom } from '../nucleo/modelos';
import { csv, fatoConfirmado, mensagens, plural } from '../nucleo/textos';
import { Moldura } from './base';

/** Painel lateral do lead. */
@Component({
  imports: [Moldura, Icone, Selo, ProvaLead, EmailLead],
  template: `
    <app-moldura [titulo]="lead().nome">
      <div subtitulo class="s" style="font-family: 'IBM Plex Sans'; font-weight: 400">
        {{ lead().emp }}{{ lead().etapa ? ' · ' + lead().etapa : '' }}
      </div>
      <div class="tabs" style="margin-bottom: 16px">
        @for (t of abas; track t) {
          <button type="button" [class.on]="aba() === t" (click)="aba.set(t)">{{ t }}</button>
        }
      </div>
      @switch (aba()) {
        @case ('Resumo') {
          <p>{{ lead().cargo }} em {{ lead().emp }}, {{ lead().cid }}, {{ lead().uf }}.</p>
          <p>{{ confirmados() }} de {{ lead().crit.length }} critérios confirmados.</p>
          <label class="f">
            Etapa do funil
            <select class="in" #e (change)="mudarEtapa(e.value)">
              <option value="" [selected]="!lead().etapa">Fora do funil</option>
              @for (x of etapas; track x) {
                <option [selected]="lead().etapa === x">{{ x }}</option>
              }
            </select>
          </label>
        }
        @case ('Provas') {
          @for (c of busca().criterios; track c) {
            <div class="linha">
              <div class="s">{{ c }}</div>
              <app-prova [lead]="lead()" [indice]="$index" />
            </div>
          }
        }
        @case ('Contatos') {
          <div class="col">
            <div>
              <div class="s">E-mail</div>
              @if (lead().lib === true) {
                @for (m of emails(); track m) {
                  <div class="row" style="padding: 4px 0">
                    <span class="mono sp">{{ m }}</span>
                    <app-selo tom="ok" icone="circle-check">Verificado</app-selo>
                  </div>
                }
              } @else {
                <app-email-lead [lead]="lead()" />
              }
            </div>
            <div>
              <div class="s">Telefone</div>
              @if (lead().tel) {
                <span class="mono">(00) 00000-0000</span>
              } @else {
                <button class="b m" type="button" (click)="acoes.liberarTelefone(id())">
                  Liberar por até 8 créditos
                </button>
              }
            </div>
            <div>
              <div class="s">Site</div>
              <span class="mono">{{ lead().dom }}</span>
            </div>
          </div>
        }
        @case ('Atividade') {
          @for (x of atividade(); track x.titulo) {
            <div class="linha">
              <b>{{ x.titulo }}</b>
              <div class="s">{{ x.texto }}</div>
            </div>
          }
        }
        @case ('Notas') {
          <textarea
            #n
            class="in"
            rows="7"
            aria-label="Notas"
            placeholder="Escreva uma nota"
            [value]="lead().nota"
            (input)="loja.mudarLeads([id()], { nota: n.value })"
          ></textarea>
        }
      }
      <button pe class="b" type="button" (click)="acoes.salvar([id()])">Salvar em lista</button>
      <button pe class="b p" type="button" (click)="acoes.redigir([id()])">
        <app-icone nome="send" />Contatar
      </button>
    </app-moldura>
  `,
})
export class Ficha {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  protected readonly abas = ['Resumo', 'Provas', 'Contatos', 'Atividade', 'Notas'];
  protected readonly etapas = ETAPAS;
  readonly id = input.required<number>();
  readonly abaInicial = input('Resumo');
  protected readonly aba = linkedSignal(() => this.abaInicial());
  protected readonly lead = computed(() => this.loja.lead(this.id()));
  protected readonly busca = computed(() => this.loja.busca(this.lead().busca));
  protected readonly confirmados = computed(
    () => this.lead().crit.filter((c) => c.st === 'ok').length,
  );
  protected readonly emails = computed(() => [
    this.lead().email,
    ...(this.id() % 2 ? ['contato@' + this.lead().dom] : []),
  ]);
  protected readonly atividade = computed(() => [
    { titulo: 'Encontrado em', texto: this.busca().nome },
    ...(this.lead().lib === true ? [{ titulo: 'E-mail verificado', texto: '19 dez' }] : []),
    ...(this.lead().etapa ? [{ titulo: 'Etapa atual', texto: this.lead().etapa! }] : []),
  ]);

  protected mudarEtapa(etapa: string) {
    this.loja.mudarEtapa(this.id(), etapa || null);
    this.camadas.avisar('Etapa atualizada.');
  }
}

const ESTADOS: Record<string, { tom: Tom; icone: string; nome: string }> = {
  ok: { tom: 'ok', icone: 'circle-check', nome: 'Atendido' },
  av: { tom: 'av', icone: 'circle-alert', nome: 'Não confirmado' },
  nt: { tom: '', icone: 'circle-minus', nome: 'Não atendido' },
};

@Component({
  imports: [Moldura, Icone, Selo],
  template: `
    <app-moldura [titulo]="criterio()">
      <p>
        <app-selo [tom]="estado().tom" [icone]="estado().icone">{{ estado().nome }}</app-selo>
      </p>
      <p>
        <b>{{ lead().nome }}</b>, {{ lead().emp }}
      </p>
      @if (prova().st === 'ok') {
        <p>{{ prova().v }}.</p>
        <dl class="col" style="gap: 8px">
          <div>
            <dt class="s">Trecho</dt>
            <dd style="margin: 0">“{{ prova().v }}, conforme página consultada.”</dd>
          </div>
          <div>
            <dt class="s">Fonte</dt>
            <dd style="margin: 0" class="mono">{{ lead().dom }}</dd>
          </div>
          <div>
            <dt class="s">Data</dt>
            <dd style="margin: 0">
              Há {{ prova().dias }} {{ prova().dias === 1 ? 'dia' : 'dias' }}
            </dd>
          </div>
          <div>
            <dt class="s">Confiança</dt>
            <dd style="margin: 0">{{ confianca() }}%</dd>
          </div>
        </dl>
      } @else if (prova().st === 'av') {
        <p>
          Consultamos as fontes disponíveis e não encontramos prova. O critério não foi marcado como
          atendido.
        </p>
      } @else {
        <p>A fonte mostra que esta condição não é atendida.</p>
      }
      @if (prova().st === 'ok') {
        <button
          pe
          class="b"
          type="button"
          (click)="
            acoes.explicar(
              'Fonte fictícia da demonstração',
              'No sistema real, este botão abre a página usada como prova.'
            )
          "
        >
          <app-icone nome="external-link" />Abrir fonte
        </button>
      }
      <button pe class="b" type="button" (click)="acoes.marcar(id(), 'errado')">
        Marcar como errado
      </button>
    </app-moldura>
  `,
})
export class ProvaDetalhe {
  private readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  readonly id = input.required<number>();
  readonly indice = input.required<number>();
  protected readonly lead = computed(() => this.loja.lead(this.id()));
  protected readonly prova = computed(() => this.lead().crit[this.indice()]);
  protected readonly estado = computed(() => ESTADOS[this.prova().st]);
  protected readonly confianca = computed(() => Math.round(this.prova().conf * 100));
  protected readonly criterio = computed(
    () => this.loja.busca(this.lead().busca).criterios[this.indice()],
  );
}

@Component({
  imports: [Moldura, Icone],
  template: `
    <app-moldura titulo="Redigir mensagem">
      <p class="s">
        @if (ids().length > 1) {
          {{ ids().length }} destinatários. Prévia para {{ lead().nome }}.
        } @else {
          Para {{ lead().nome }}, {{ lead().emp }}.
        }
      </p>
      <div class="g2" style="margin-bottom: 12px">
        <label class="f">
          Canal
          <select class="in" #c (change)="canal.set(c.value)">
            @for (x of canais; track x) {
              <option [selected]="canal() === x">{{ x }}</option>
            }
          </select>
        </label>
        <label class="f">
          Tom
          <select class="in">
            <option>Direto</option>
            <option>Próximo</option>
            <option>Formal</option>
          </select>
        </label>
      </div>
      <div class="row" style="margin-bottom: 8px">
        @for (i of [0, 1]; track i) {
          <button
            class="chip"
            type="button"
            [class.on]="variacao() === i"
            (click)="variacao.set(i)"
          >
            Variação {{ i + 1 }}
          </button>
        }
      </div>
      <textarea
        #t
        class="in"
        rows="6"
        aria-label="Mensagem"
        [value]="texto()"
        (input)="texto.set(t.value)"
      ></textarea>
      <p class="s" style="margin-top: 10px">Fato usado: {{ fato() }} <app-icone nome="link-2" /></p>
      <button pe class="b" type="button" (click)="rascunho()">Salvar rascunho</button>
      <button pe class="b p" type="button" (click)="enviar()">Enviar para aprovação</button>
    </app-moldura>
  `,
})
export class Redigir {
  private readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  protected readonly canais = ['E-mail', 'LinkedIn', 'WhatsApp', 'Instagram'];
  readonly ids = input.required<number[]>();
  readonly canalInicial = input('E-mail');
  protected readonly canal = linkedSignal(() => this.canalInicial());
  protected readonly variacao = signal(0);
  protected readonly lead = computed(() => this.loja.lead(this.ids()[0]));
  protected readonly texto = linkedSignal(() => mensagens(this.lead())[this.variacao()]);
  protected readonly fato = computed(() => fatoConfirmado(this.lead()));

  protected rascunho() {
    this.guardarRascunhos([this.ids()[0]], 'Mensagem para ');
    this.camadas.fechar();
    this.camadas.avisar('Rascunho salvo em E-mails.');
  }

  protected enviar() {
    const canal = this.canal();
    const n = this.ids().length;
    if (canal === 'E-mail') this.guardarRascunhos(this.ids(), 'Uma ideia para a ');
    else {
      const c = canal.toLowerCase() as Canal;
      this.loja.fila.update((fila) => [
        ...fila,
        ...this.ids().map((lead, i) => ({
          id: fila.length + 1 + i,
          canal: c,
          lead,
          st: 0,
          quando: 'Após aprovação',
          erro: '',
          custo: c === 'whatsapp' ? 0.32 : 0,
          texto: this.textoPara(lead, i),
        })),
      ]);
    }
    this.camadas.fechar();
    this.loja.limparSelecao();
    this.camadas.avisar(
      `${n} ${plural(n, 'mensagem aguarda', 'mensagens aguardam')} aprovação. Nada foi enviado.`,
    );
  }

  /** O primeiro leva o texto editado; os outros, o mesmo modelo com os dados de cada um. */
  private textoPara(id: number, posicao: number) {
    return posicao ? mensagens(this.loja.lead(id))[this.variacao()] : this.texto();
  }

  private guardarRascunhos(ids: number[], assunto: string) {
    const base = Date.now();
    this.loja.emails.update((emails) => [
      ...emails,
      ...ids.map((lead, i) => ({
        id: base + i,
        pasta: 'rascunhos',
        lead,
        assunto: assunto + this.loja.lead(lead).emp,
        texto: this.textoPara(lead, i),
        quando: 'Agora',
      })),
    ]);
  }
}

@Component({
  imports: [Moldura, Icone],
  template: `
    <app-moldura titulo="Salvar em lista">
      @for (l of loja.listas(); track $index) {
        <button class="nv" type="button" (click)="salvar($index)">
          <app-icone nome="list" /><span>{{ l.nome }}</span
          ><span class="s fim">{{ l.ids.length }}</span>
        </button>
      }
      <label class="f" style="margin-top: 14px">
        Ou crie uma nova
        <input #nova class="in" placeholder="Nome da lista" (keydown.enter)="criar(nova)" />
      </label>
      <button pe class="b p" type="button" (click)="criar(nova)">Criar e salvar</button>
    </app-moldura>
  `,
})
export class SalvarEmLista {
  protected readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  readonly ids = input.required<number[]>();

  protected salvar(indice: number) {
    this.loja.listas.update((listas) =>
      listas.map((l, i) =>
        i === indice ? { ...l, ids: [...new Set([...l.ids, ...this.ids()])] } : l,
      ),
    );
    this.camadas.fechar();
    this.loja.limparSelecao();
    this.camadas.avisar(`Salvo em ${this.loja.listas()[indice].nome}.`);
  }

  protected criar(campo: HTMLInputElement) {
    const nome = campo.value.trim();
    if (!nome) return campo.focus();
    this.loja.listas.update((listas) => [...listas, { nome, ids: [] }]);
    this.salvar(this.loja.listas().length - 1);
  }
}

@Component({
  imports: [Moldura, Icone],
  template: `
    <app-moldura [titulo]="'Exportar ' + ids().length + ' leads'">
      <p>O arquivo leva nome, cargo, empresa, cidade e os e-mails já liberados.</p>
      <p class="s">Se o navegador bloquear o download, use Copiar.</p>
      <button pe class="b" type="button" (click)="copiar()"><app-icone nome="copy" />Copiar</button>
      <button pe class="b p" type="button" (click)="baixar()">
        <app-icone nome="download" />Baixar CSV
      </button>
    </app-moldura>
  `,
})
export class Exportar {
  private readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  readonly ids = input.required<number[]>();
  private readonly conteudo = computed(() => csv(this.ids().map((id) => this.loja.lead(id))));

  protected baixar() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff' + this.conteudo()], { type: 'text/csv' }));
    link.download = 'leads-demonstracao.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    this.camadas.fechar();
    this.camadas.avisar('Arquivo gerado.');
  }

  protected async copiar() {
    try {
      await navigator.clipboard.writeText(this.conteudo());
      this.camadas.fechar();
      this.camadas.avisar('Dados copiados.');
    } catch {
      this.camadas.avisar('O navegador bloqueou a cópia.');
    }
  }
}
