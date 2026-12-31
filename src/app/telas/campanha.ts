import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { mensagens } from '../nucleo/textos';

@Component({
  imports: [RouterLink],
  template: `
    <div class="pg e">
      <div class="tabs" style="margin-bottom: 22px">
        @for (t of passos; track t) {
          <button type="button" [class.on]="passo() === $index" (click)="passo.set($index)">
            {{ t }}
          </button>
        }
      </div>
      <!-- Os passos ficam na página, escondidos, para não perder o que foi digitado. -->
      <div class="col" [style.display]="passo() === 0 ? null : 'none'">
        <label class="f">
          Nome da campanha
          <input #n class="in" [value]="nome()" (input)="nome.set(n.value)" />
        </label>
        <label class="f">
          Lista
          <select #l class="in" (change)="lista.set(+l.value)">
            @for (x of loja.listas(); track $index) {
              <option [value]="$index" [disabled]="!x.ids.length">
                {{ x.nome }} ({{ x.ids.length }})
              </option>
            }
          </select>
        </label>
        <p class="s">Quem está na lista de bloqueio não recebe.</p>
      </div>
      <div class="col" [style.display]="passo() === 1 ? null : 'none'">
        @for (m of modelos; track m.nome) {
          <label class="f">{{ m.nome }}<textarea class="in" [value]="m.texto"></textarea></label>
        }
      </div>
      <div class="g2" [style.display]="passo() === 2 ? null : 'none'">
        <label class="f">
          Dias
          <select class="in">
            <option>Segunda a sexta</option>
            <option>Todos os dias</option>
          </select>
        </label>
        <label class="f">Limite por dia<input class="in" type="number" value="30" /></label>
        <label class="f">Das<input class="in" type="time" value="09:00" /></label>
        <label class="f">Até<input class="in" type="time" value="17:00" /></label>
      </div>
      @if (passo() === 3) {
        <p>
          <b>{{ nome() }}</b>
        </p>
        <p>{{ destinatarios() }} destinatários, 3 mensagens, segunda a sexta, das 9h às 17h.</p>
        @if (previa(); as p) {
          <h3>Prévia para {{ p.nome }}</h3>
          <div class="bal" style="margin-top: 10px">{{ p.texto }}</div>
        }
      }
      <div class="row" style="margin-top: 24px">
        @if (passo()) {
          <button class="b" type="button" (click)="passo.set(passo() - 1)">Voltar</button>
        } @else {
          <a class="b d" routerLink="/mensagens/email" [queryParams]="{ pasta: 'campanhas' }"
            >Cancelar</a
          >
        }
        @if (passo() < 3) {
          <button class="b p" type="button" (click)="passo.set(passo() + 1)">Continuar</button>
        } @else {
          <button class="b p" type="button" (click)="criar()">Enviar para aprovação</button>
        }
      </div>
    </div>
  `,
})
export class NovaCampanha {
  protected readonly loja = inject(Loja);
  private readonly camadas = inject(Camadas);
  private readonly router = inject(Router);
  protected readonly passos = ['Público', 'Mensagens', 'Horário', 'Revisão'];
  protected readonly modelos = [
    {
      nome: 'Primeira mensagem',
      texto: 'Olá, {nome}. Notei um ponto na {empresa}: {prova}. Posso enviar uma ideia?',
    },
    {
      nome: 'Lembrete após 3 dias',
      texto: '{nome}, conseguiu ver minha mensagem? Posso resumir em um exemplo.',
    },
    {
      nome: 'Última tentativa após 7 dias',
      texto: 'Vou encerrar por aqui, {nome}. Se fizer sentido depois, é só responder.',
    },
  ];
  protected readonly passo = signal(0);
  protected readonly nome = signal('Revendas de janeiro');
  protected readonly lista = signal(0);
  protected readonly destinatarios = computed(() => this.loja.listas()[this.lista()].ids.length);
  protected readonly previa = computed(() => {
    const id = this.loja.listas()[this.lista()].ids[0];
    if (!id) return null;
    const lead = this.loja.lead(id);
    return { nome: lead.nome, texto: mensagens(lead)[0] };
  });

  protected async criar() {
    this.loja.campanhas.update((cs) => [
      ...cs,
      {
        nome: this.nome().trim() || 'Nova campanha',
        st: 'Aguardando aprovação',
        pub: this.destinatarios(),
        env: 0,
        ent: 0,
        resp: 0,
        ret: 0,
        des: 0,
      },
    ]);
    await this.router.navigateByUrl('/mensagens/email?pasta=campanhas');
    this.camadas.avisar('Campanha criada. Falta aprovar.');
  }
}
