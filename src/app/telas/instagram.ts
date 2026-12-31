import { Component, computed, inject, input } from '@angular/core';
import { AbasCanal, ContaCanal, ConversasCanal, FilaCanal } from '../compartilhado/canais';
import { Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';

@Component({
  imports: [AbasCanal, ContaCanal, ConversasCanal, FilaCanal, Selo],
  host: { style: 'display: contents' },
  template: `
    <app-abas-canal canal="instagram" [abas]="abas()">
      @switch (aba()) {
        @case ('fila') {
          <app-fila-canal canal="instagram" />
        }
        @case ('comentarios') {
          <div class="pg e" style="max-width: 920px">
            <p>Você pode enviar uma resposta particular em até 7 dias.</p>
            <div class="tw">
              @for (c of loja.comentarios(); track c.lead) {
                @let l = loja.lead(c.lead);
                <div class="li">
                  <span class="ava" aria-hidden="true">{{ l.ini }}</span>
                  <div class="sp">
                    <b>{{ l.nome }}</b>
                    <div>{{ c.texto }}</div>
                    <div class="s">Em “{{ c.pub }}”</div>
                  </div>
                  @if (c.feito) {
                    <app-selo tom="ok" icone="reply">Respondido</app-selo>
                  } @else {
                    <div class="row">
                      <app-selo [tom]="c.dias < 4 ? 'av' : 'inf'" icone="clock"
                        >{{ c.dias }} dias</app-selo
                      >
                      <button class="b m" type="button" (click)="responder(c.lead)">
                        Responder
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }
        @case ('contas') {
          <app-conta-canal
            nome="Instagram"
            conta="@estudio.horizonte.demo"
            detalhe="Conta profissional."
          />
        }
        @default {
          <app-conversas-canal canal="instagram" />
        }
      }
    </app-abas-canal>
  `,
})
export class TelaInstagram {
  protected readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  readonly aba = input('mensagens');
  protected readonly abas = computed(() => [
    { id: 'mensagens', nome: 'Mensagens', total: this.loja.instagram().length },
    { id: 'comentarios', nome: 'Comentários', total: this.loja.comentarios().length },
    {
      id: 'fila',
      nome: 'Fila de envio',
      total: this.loja.fila().filter((f) => f.canal === 'instagram').length,
    },
    { id: 'contas', nome: 'Contas', total: 1 },
  ]);

  protected responder(lead: number) {
    const c = this.loja.comentarios().find((x) => x.lead === lead)!;
    this.acoes.perguntar(
      'Resposta particular',
      [
        {
          nome: 'texto',
          rotulo: 'Resposta',
          tipo: 'area',
          valor: 'Olá! Obrigada pelo comentário. Pode me contar um pouco do que você precisa?',
        },
      ],
      'Enviar resposta',
      () => {
        this.loja.comentarios.update((cs) =>
          cs.map((x) => (x.lead === lead ? { ...x, feito: true } : x)),
        );
        this.camadas.avisar('Resposta enviada (simulada).');
      },
      {
        texto: `${this.loja.lead(lead).nome}: “${c.texto}”`,
        rodape: 'Só é possível enviar uma. A conversa continua se a pessoa responder.',
      },
    );
  }
}
