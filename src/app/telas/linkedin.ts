import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AbasCanal, ContaCanal } from '../compartilhado/canais';
import { ProvaLead } from '../compartilhado/lead';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Convite, Tom } from '../nucleo/modelos';
import { Tela } from '../nucleo/tela';

/** Modo assistido: o sistema prepara o texto e a pessoa envia no LinkedIn. */
@Component({
  imports: [AbasCanal, ContaCanal, ProvaLead, Icone, Selo, RouterLink],
  host: { style: 'display: contents' },
  template: `
    <app-abas-canal canal="linkedin" [abas]="abas()">
      @switch (aba()) {
        @case ('conexoes') {
          <div class="pg">
            <div class="tw">
              @for (c of loja.linkedin(); track c.lead) {
                @let l = loja.lead(c.lead);
                <div class="li">
                  <span class="ava" aria-hidden="true">{{ l.ini }}</span>
                  <div class="sp">
                    <button class="lk" type="button" (click)="acoes.ficha(l.id)">
                      {{ l.nome }}
                    </button>
                    <div class="s">{{ l.emp }}</div>
                  </div>
                  <app-selo [tom]="estados[c.st].tom" [icone]="estados[c.st].icone">{{
                    c.st
                  }}</app-selo>
                </div>
              }
            </div>
          </div>
        }
        @case ('mensagens') {
          <div class="pg">
            <div class="tw">
              @for (c of enviados(); track c.lead) {
                @let l = loja.lead(c.lead);
                <div class="li">
                  <span class="ava" aria-hidden="true">{{ l.ini }}</span>
                  <div class="sp">
                    <b>{{ l.nome }}</b>
                    <div class="s" style="white-space: normal">{{ c.texto }}</div>
                    @if (c.resposta) {
                      <div>Resposta: {{ c.resposta }}</div>
                    }
                  </div>
                  <button class="b m" type="button" (click)="registrar(c.lead)">
                    Registrar resposta
                  </button>
                </div>
              }
            </div>
          </div>
        }
        @case ('contas') {
          <app-conta-canal
            nome="LinkedIn"
            conta="Modo assistido"
            detalhe="Sem senha e sem robô. Você envia, o Bem Prospectado organiza."
          />
        }
        @default {
          @if (atual(); as c) {
            @let l = loja.lead(c.lead);
            <div
              class="duo"
              [style]="
                tela.celular() ? 'height: auto' : 'grid-template-columns: 300px minmax(0, 1fr)'
              "
            >
              <div class="so-d">
                @for (x of fila(); track x.lead) {
                  @let p = loja.lead(x.lead);
                  <button
                    class="it"
                    type="button"
                    [class.on]="x === c"
                    (click)="aberto.set(x.lead)"
                  >
                    <b>{{ p.nome }}</b>
                    <div class="s">{{ p.cargo }}, {{ p.emp }}</div>
                  </button>
                }
              </div>
              <div class="pg" style="display: block !important">
                <div class="row">
                  <span class="ava" aria-hidden="true">{{ l.ini }}</span>
                  <div class="sp">
                    <h2>{{ l.nome }}</h2>
                    <div class="s">{{ l.cargo }}, {{ l.emp }}</div>
                  </div>
                </div>
                <p style="margin: 14px 0"><app-prova [lead]="l" [indice]="1" /></p>
                <label class="f" style="max-width: 640px">
                  Convite
                  <textarea
                    #t
                    class="in"
                    rows="6"
                    [value]="c.texto"
                    (input)="mudar(c.lead, { texto: t.value })"
                  ></textarea>
                  <small>
                    Você envia no próprio LinkedIn. O Bem Prospectado só prepara o texto.
                  </small>
                </label>
                <div class="row" style="margin-top: 16px">
                  <button class="b p" type="button" (click)="copiar(t)">
                    <app-icone nome="copy" />Copiar e abrir perfil
                  </button>
                  <button class="b" type="button" (click)="enviado(c.lead)">
                    <app-icone nome="check" />Marcar como enviado
                  </button>
                  <button class="b d" type="button" (click)="pular(c)">Pular</button>
                </div>
              </div>
            </div>
          } @else {
            <div class="vz">
              <h2>Fila concluída</h2>
              <p>Selecione novos leads em uma busca.</p>
              <a class="b p" routerLink="/buscar">Novo chat</a>
            </div>
          }
        }
      }
    </app-abas-canal>
  `,
})
export class TelaLinkedin {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly tela = inject(Tela);
  private readonly camadas = inject(Camadas);
  readonly aba = input('fila');
  protected readonly aberto = signal<number | null>(null);
  protected readonly estados: Record<string, { tom: Tom; icone: string }> = {
    'A convidar': { tom: '', icone: 'user' },
    Convidado: { tom: 'inf', icone: 'send' },
    Aceitou: { tom: 'ok', icone: 'check' },
    'Sem resposta': { tom: 'av', icone: 'clock' },
  };
  protected readonly fila = computed(() =>
    this.loja.linkedin().filter((c) => c.st === 'A convidar'),
  );
  protected readonly enviados = computed(() =>
    this.loja.linkedin().filter((c) => c.st !== 'A convidar'),
  );
  protected readonly atual = computed(
    () => this.fila().find((c) => c.lead === this.aberto()) ?? this.fila()[0],
  );
  protected readonly abas = computed(() => [
    { id: 'fila', nome: 'Fila', total: this.fila().length },
    { id: 'conexoes', nome: 'Conexões', total: this.loja.linkedin().length },
    { id: 'mensagens', nome: 'Mensagens', total: this.enviados().length },
    { id: 'contas', nome: 'Contas', total: 1 },
  ]);

  protected mudar(lead: number, mudanca: Partial<Convite>) {
    this.loja.linkedin.update((cs) => cs.map((c) => (c.lead === lead ? { ...c, ...mudanca } : c)));
  }

  protected async copiar(campo: HTMLTextAreaElement) {
    try {
      await navigator.clipboard.writeText(campo.value);
      this.camadas.avisar('Texto copiado. No sistema real, o perfil abre em outra aba.');
    } catch {
      campo.select();
      this.camadas.avisar('Texto selecionado. Use Ctrl+C.');
    }
  }

  protected enviado(lead: number) {
    this.mudar(lead, { st: 'Convidado' });
    this.camadas.avisar('Marcado como enviado. Lembrete em 5 dias.');
  }

  protected pular(convite: Convite) {
    this.loja.linkedin.update((cs) => [...cs.filter((c) => c !== convite), convite]);
    this.aberto.set(null);
  }

  protected registrar(lead: number) {
    this.acoes.perguntar(
      'Registrar resposta',
      [{ nome: 'texto', rotulo: 'Resposta recebida', tipo: 'area' }],
      'Salvar',
      (v) => this.mudar(lead, { resposta: v['texto'], st: 'Aceitou' }),
    );
  }
}
