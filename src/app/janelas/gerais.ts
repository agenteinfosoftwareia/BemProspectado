import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { ETAPAS } from '../nucleo/modelos';
import { numero } from '../nucleo/textos';
import { Moldura } from './base';

@Component({
  imports: [Moldura, RouterLink],
  template: `
    <app-moldura titulo="Créditos insuficientes">
      <p>Esta ação usa {{ creditos() }} créditos. Você tem {{ saldo() }}.</p>
      <a pe class="b p" routerLink="/planos">Ver planos</a>
    </app-moldura>
  `,
})
export class SemCredito {
  private readonly loja = inject(Loja);
  readonly creditos = input.required<number>();
  protected readonly saldo = computed(() => numero(this.loja.saldo()));
}

@Component({
  imports: [Icone, RouterLink],
  host: { style: 'display: contents' },
  template: `
    <div class="of1">
      <span class="of-s">Plano Max</span>
      <div>
        <div class="of-n">5.000</div>
        <p>créditos todo mês para encontrar e contatar leads</p>
      </div>
      <div>
        <button class="b of-b" type="button" (click)="mudar()">Mudar por R$ 899 ao mês</button>
        <p class="of-p">Preço de exemplo. Cancele quando quiser.</p>
      </div>
    </div>
    <div class="of2">
      <div class="row semquebra" style="margin-bottom: 12px">
        <h2 class="sp">Encontre mais leads</h2>
        <button
          class="ib"
          type="button"
          title="Fechar e ir para Novo chat"
          aria-label="Fechar e ir para Novo chat"
          (click)="camadas.fechar()"
        >
          <app-icone nome="x" />
        </button>
      </div>
      <div
        class="nums"
        style="grid-template-columns: repeat(2, minmax(0, 1fr)); margin-bottom: 14px"
      >
        <div><b>até 2.500</b>pessoas por mês</div>
        <div><b>5</b>tarefas simultâneas</div>
      </div>
      <ul class="of-l">
        @for (x of itens; track x) {
          <li>
            <app-icone nome="circle-check" /><span>{{ x }}</span>
          </li>
        }
      </ul>
      <div class="s" style="margin: 16px 0 8px">Fale com o lead por</div>
      <div class="row">
        <app-icone nome="c-linkedin" /><app-icone nome="c-whatsapp" /><app-icone
          nome="c-instagram"
        />
        <span class="row" style="gap: 6px"><app-icone nome="mail" /> e-mail</span>
      </div>
      <div style="margin-top: 18px; text-align: right">
        <a class="b d" routerLink="/planos">Comparar planos</a>
      </div>
    </div>
  `,
})
export class Oferta {
  protected readonly camadas = inject(Camadas);
  private readonly acoes = inject(Acoes);
  protected readonly itens = [
    'Telefone e e-mail verificados',
    'Exportação pronta para CRM',
    'API e linha de comando',
    'Prova com fonte em cada critério',
  ];

  protected mudar() {
    this.acoes.confirmar(
      'Mudar para Max',
      'Nenhuma cobrança acontece na demonstração.',
      'Simular mudança',
      () => this.camadas.avisar('Mudança simulada.'),
    );
  }
}

const GUIADOS = ['clinicas', 'computadores', 'restaurantes', 'lideres'];

@Component({
  imports: [Moldura, Icone],
  template: `
    <app-moldura titulo="Quer ver um exemplo pronto?">
      <p style="font-size: 18px; line-height: 27px">{{ busca().pedido }}</p>
      <p class="s">Leva cerca de 10 segundos e usa até {{ busca().tot * 2 }} créditos fictícios.</p>
      <button pe class="b" type="button" (click)="posicao.set(posicao() + 1)">
        Ver outro exemplo
      </button>
      <button pe class="b p" type="button" (click)="comecar()">
        <app-icone nome="play" />Começar exemplo
      </button>
    </app-moldura>
  `,
})
export class ExemploGuiado {
  private readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);
  protected readonly posicao = signal(0);
  protected readonly busca = computed(() =>
    this.loja.busca(GUIADOS[this.posicao() % GUIADOS.length]),
  );

  protected comecar() {
    this.camadas.fechar();
    const id = this.acoes.buscar(this.busca().pedido)!;
    setTimeout(() => {
      if (this.loja.conversa(id)?.fase === 0) this.loja.iniciarBusca(id);
    }, 1200);
  }
}

const NOVIDADES = [
  {
    data: '29 dez',
    nome: 'Funil de vendas',
    titulo: 'Acompanhe cada lead até a venda',
    botao: 'Ver o funil',
    rota: '/funil',
  },
  {
    data: '20 dez',
    nome: 'Mensagens no LinkedIn',
    titulo: 'Fale com leads também pelo LinkedIn',
    botao: 'Experimentar',
    rota: '/mensagens/linkedin/fila',
  },
  {
    data: '12 dez',
    nome: 'Sequência de e-mails',
    titulo: 'Lembretes que param quando a pessoa responde',
    botao: 'Criar campanha',
    rota: '/mensagens/email/campanha',
  },
  {
    data: '20 nov',
    nome: 'Lista e tabela',
    titulo: 'Duas formas de ver os resultados',
    botao: 'Ver um resultado',
    rota: '/conversa/clinicas',
  },
];

@Component({
  imports: [Moldura, Icone, Selo, RouterLink],
  template: `
    <app-moldura titulo="Novidades">
      <div class="atu">
        <nav aria-label="Novidades">
          @for (x of novidades; track x.nome) {
            <button
              class="it"
              type="button"
              [class.on]="$index === atual()"
              (click)="atual.set($index)"
            >
              <span class="s">{{ x.data }}</span><br /><b>{{ x.nome }}</b>
            </button>
          }
        </nav>
        <div>
          <h3 style="font-size: 18px; margin-bottom: 8px">{{ novidades[atual()].titulo }}</h3>
          @switch (atual()) {
            @case (0) {
              <p>Arraste os cartões entre as etapas e veja a taxa de resposta por segmento.</p>
              @for (e of etapas(); track e.nome) {
                <div class="hb">
                  <span>{{ e.nome }}</span>
                  <div class="barra"><i [style.width.%]="e.largura"></i></div>
                  <span class="n">{{ e.total }}</span>
                </div>
              }
            }
            @case (1) {
              <p>
                O Bem Prospectado escreve um convite para cada pessoa. Você revisa e envia no
                próprio LinkedIn.
              </p>
              <div class="crits" style="margin: 0">
                <div class="row">
                  <span class="ava" aria-hidden="true">{{ lead().ini }}</span>
                  <div class="sp">
                    <b>{{ lead().nome }}</b>
                    <div class="s">{{ lead().cargo }}, {{ lead().emp }}</div>
                  </div>
                  <app-icone nome="c-linkedin" />
                </div>
                <label class="f" style="margin-top: 12px">
                  <span class="row">
                    <span class="sp">Mensagem personalizada</span>
                    <app-selo tom="ok" icone="sparkles">Escrita pela IA</app-selo>
                  </span>
                  <textarea class="in" rows="5" [value]="convite.texto"></textarea>
                  <small>Você pode editar antes de enviar.</small>
                </label>
              </div>
            }
            @case (2) {
              <p>Escreva uma vez e escolha o intervalo entre as mensagens.</p>
              @for (x of sequencia; track x[0]) {
                <div class="row linha">
                  <app-icone nome="mail" /><b class="sp">{{ x[0] }}</b
                  ><span class="s">{{ x[1] }}</span>
                </div>
              }
            }
            @case (3) {
              <p>
                Use a tabela para comparar critérios e a lista para ler com calma. Os botões ficam
                no canto da barra de resultados.
              </p>
              <div class="row">
                <app-selo tom="inf" icone="table">Tabela</app-selo>
                <app-selo tom="inf" icone="rows-3">Lista</app-selo>
              </div>
            }
          }
        </div>
      </div>
      <button pe class="b" type="button" (click)="camadas.fechar()">Entendi</button>
      <a pe class="b p" [routerLink]="novidades[atual()].rota">{{ novidades[atual()].botao }}</a>
    </app-moldura>
  `,
})
export class Novidades {
  protected readonly camadas = inject(Camadas);
  private readonly loja = inject(Loja);
  protected readonly novidades = NOVIDADES;
  protected readonly atual = signal(0);
  protected readonly convite = this.loja.linkedin()[0];
  protected readonly lead = computed(() => this.loja.lead(this.convite.lead));
  protected readonly sequencia = [
    ['Primeira mensagem', 'Dia 1'],
    ['Lembrete', '3 dias depois'],
    ['Última tentativa', '7 dias depois'],
  ];
  protected readonly etapas = computed(() =>
    ETAPAS.slice(0, 5).map((nome) => {
      const total = this.loja.noFunil().filter((l) => l.etapa === nome).length;
      return { nome, total, largura: Math.min(100, (total / 18) * 100) };
    }),
  );
}

@Component({
  imports: [Moldura],
  template: `
    <app-moldura titulo="Ajuda">
      @for (x of perguntas; track x[0]) {
        <details class="linha">
          <summary>{{ x[0] }}</summary>
          <p>{{ x[1] }}</p>
        </details>
      }
    </app-moldura>
  `,
})
export class Ajuda {
  protected readonly perguntas = [
    [
      'Como escrever um bom pedido',
      'Diga o que você vende, quem compra, onde, qual sinal procurar e a quantidade.',
    ],
    [
      'Por que um critério ficou não confirmado?',
      'Porque não encontramos uma fonte. O Bem Prospectado não marca sem prova.',
    ],
    [
      'Quando gasto créditos?',
      'Ao receber um lead com todos os critérios ou um contato encontrado.',
    ],
  ];
}

@Component({
  imports: [Moldura, Icone],
  template: `
    <app-moldura titulo="Conectar e-mail">
      <div class="col">
        <button class="b" type="button" (click)="acoes.simular('Conexão com Gmail')">
          <app-icone nome="mail" />Gmail
        </button>
        <button class="b" type="button" (click)="acoes.simular('Conexão com Outlook')">
          <app-icone nome="mail" />Outlook ou Microsoft 365
        </button>
        <h3>Outro e-mail</h3>
        <label class="f">
          Provedor
          <select class="in">
            <option>Hostinger</option>
            <option>Locaweb</option>
            <option>Personalizado</option>
          </select>
        </label>
        <label class="f">Endereço<input class="in" type="email" autocomplete="off" /></label>
        <p class="s">No sistema real, aqui entra a senha de aplicativo, nunca a senha normal.</p>
      </div>
      <button pe class="b p" type="button" (click)="acoes.simular('Conexão de e-mail')">
        Testar e conectar
      </button>
    </app-moldura>
  `,
})
export class ConectarEmail {
  protected readonly acoes = inject(Acoes);
}

const CANAIS: Record<string, { texto: string; itens: string[]; botao: string }> = {
  LinkedIn: {
    texto:
      'O LinkedIn funciona em modo assistido: o Bem Prospectado prepara o texto e você envia no site. Não pedimos sua senha.',
    itens: ['Organizar convites e conexões', 'Copiar mensagens prontas', 'Receber lembretes'],
    botao: 'Usar modo assistido',
  },
  WhatsApp: {
    texto: 'Conecte um número pela API oficial da Meta.',
    itens: [
      'Enviar modelos para quem autorizou',
      'Responder por 24 horas',
      'Acompanhar a fila de envio',
    ],
    botao: 'Continuar (simulado)',
  },
  Instagram: {
    texto: 'Conecte uma conta profissional pela autorização oficial.',
    itens: [
      'Responder mensagens recebidas',
      'Responder comentários em particular',
      'Acompanhar a fila de envio',
    ],
    botao: 'Continuar (simulado)',
  },
};

@Component({
  imports: [Moldura],
  template: `
    <app-moldura [titulo]="'Conectar ' + canal()">
      <p>{{ info().texto }}</p>
      <p><b>O que você poderá fazer</b></p>
      <ul>
        @for (x of info().itens; track x) {
          <li>{{ x }}</li>
        }
      </ul>
      <p class="s">
        1 conta incluída no plano Pro. Preço de conta extra definido na administração.
      </p>
      <button pe class="b" type="button" (click)="camadas.fechar()">Cancelar</button>
      <button pe class="b p" type="button" (click)="acoes.simular('Conexão com ' + canal())">
        {{ info().botao }}
      </button>
    </app-moldura>
  `,
})
export class ConectarCanal {
  protected readonly acoes = inject(Acoes);
  protected readonly camadas = inject(Camadas);
  readonly canal = input.required<string>();
  protected readonly info = computed(() => CANAIS[this.canal()]);
}
