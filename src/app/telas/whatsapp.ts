import { Component, computed, inject, input } from '@angular/core';
import { AbasCanal, ContaCanal, ConversasCanal, FilaCanal } from '../compartilhado/canais';
import { Icone, Selo } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Loja } from '../nucleo/loja';
import { Tom } from '../nucleo/modelos';

@Component({
  imports: [AbasCanal, ContaCanal, ConversasCanal, FilaCanal, Icone, Selo],
  host: { style: 'display: contents' },
  template: `
    <app-abas-canal canal="whatsapp" [abas]="abas()">
      @switch (aba()) {
        @case ('fila') {
          <app-fila-canal canal="whatsapp" />
        }
        @case ('modelos') {
          <div class="pg">
            <div class="row" style="margin-bottom: 14px">
              <p class="sp" style="margin: 0">
                Modelos servem para iniciar conversa com quem autorizou.
              </p>
              <button class="b p" type="button" (click)="novoModelo()">
                <app-icone nome="plus" />Novo modelo
              </button>
            </div>
            <div class="tw">
              @for (m of loja.modelos(); track $index) {
                <div class="li">
                  <div class="sp">
                    <b>{{ m.nome }}</b>
                    <div class="s" style="white-space: normal">{{ m.texto }}</div>
                  </div>
                  <span class="s so-d">{{ m.tipo }}</span>
                  <app-selo [tom]="estados[m.st].tom" [icone]="estados[m.st].icone">{{
                    m.st
                  }}</app-selo>
                </div>
              }
            </div>
          </div>
        }
        @case ('contas') {
          <app-conta-canal
            nome="WhatsApp"
            conta="(00) 00000-0000"
            detalhe="Qualidade alta. Limite de 250 contatos por dia."
          />
        }
        @default {
          <app-conversas-canal canal="whatsapp" />
        }
      }
    </app-abas-canal>
  `,
})
export class TelaWhatsapp {
  protected readonly loja = inject(Loja);
  private readonly acoes = inject(Acoes);
  readonly aba = input('mensagens');
  protected readonly estados: Record<string, { tom: Tom; icone: string }> = {
    Aprovado: { tom: 'ok', icone: 'check' },
    'Em análise': { tom: 'av', icone: 'clock' },
    Recusado: { tom: 'er', icone: 'circle-x' },
  };
  protected readonly abas = computed(() => [
    { id: 'mensagens', nome: 'Mensagens', total: this.loja.whatsapp().length },
    {
      id: 'fila',
      nome: 'Fila de envio',
      total: this.loja.fila().filter((f) => f.canal === 'whatsapp').length,
    },
    { id: 'modelos', nome: 'Modelos', total: this.loja.modelos().length },
    { id: 'contas', nome: 'Contas', total: 1 },
  ]);

  protected novoModelo() {
    this.acoes.perguntar(
      'Novo modelo',
      [
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'tipo', rotulo: 'Tipo', tipo: 'escolha', opcoes: ['Marketing', 'Utilidade'] },
        { nome: 'texto', rotulo: 'Texto', tipo: 'area', dica: 'Olá, {nome}.' },
      ],
      'Enviar para análise',
      (v) =>
        this.loja.modelos.update((ms) => [
          ...ms,
          { nome: v['nome'], st: 'Em análise', texto: v['texto'], tipo: v['tipo'] },
        ]),
    );
  }
}
