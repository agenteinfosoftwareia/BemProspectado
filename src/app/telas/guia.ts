import { Component, computed, inject } from '@angular/core';
import { ICONES } from '../compartilhado/icones';
import { Icone, Selo } from '../compartilhado/ui';
import { Camadas } from '../nucleo/camadas';
import { Logos } from '../nucleo/logos';
import { Tela } from '../nucleo/tela';

const CORES = [
  ['Fundo', 'fundo'],
  ['Superfície', 'sup'],
  ['Superfície 2', 'sup2'],
  ['Texto', 'texto'],
  ['Texto de apoio', 'texto2'],
  ['Destaque', 'dest'],
  ['Sucesso', 'ok'],
  ['Aviso', 'av'],
  ['Erro', 'er'],
  ['Informação', 'inf'],
];

@Component({
  imports: [Icone, Selo],
  template: `
    <div class="pg" style="max-width: 1000px">
      <h2>Cores</h2>
      <div class="sw" style="margin: 12px 0 32px">
        @for (c of cores(); track c.nome) {
          <div>
            <i [style.background]="c.valor"></i><b>{{ c.nome }}</b>
            <div class="s mono">{{ c.valor }}</div>
          </div>
        }
      </div>
      <h2>Fontes</h2>
      <div style="margin: 12px 0 32px">
        <div style="font: 600 32px/40px 'Bricolage Grotesque'">Quem você quer encontrar?</div>
        <div class="s">Bricolage Grotesque, títulos</div>
        <div style="font-size: 16px; margin-top: 14px">
          Encontramos 30 clínicas com todos os critérios.
        </div>
        <div class="s">IBM Plex Sans, textos</div>
        <div class="mono" style="margin-top: 14px">00.000.000/0000-00</div>
        <div class="s">IBM Plex Mono, CNPJ e códigos</div>
      </div>
      <h2>Botões</h2>
      <div class="row" style="margin: 12px 0 32px">
        <button class="b p" type="button" (click)="exemplo()">Liberar 10 e-mails</button>
        <button class="b" type="button" (click)="exemplo()">
          <app-icone nome="download" />Exportar
        </button>
        <button class="b d" type="button" (click)="exemplo()">Cancelar</button>
        <button class="b x" type="button" (click)="exemplo()">
          <app-icone nome="trash-2" />Excluir lista
        </button>
        <button class="b p" type="button" disabled>Desativado</button>
        <button class="ib" type="button" title="Copiar" aria-label="Copiar" (click)="exemplo()">
          <app-icone nome="copy" />
        </button>
      </div>
      <h2>Campos</h2>
      <div class="g2" style="margin: 12px 0 32px">
        <label class="f">Nome da lista<input class="in" value="Clínicas para março" /></label>
        <label class="f">
          E-mail
          <input class="in" style="border-color: var(--er)" value="ana@" aria-invalid="true" />
          <small style="color: var(--er)">
            <app-icone nome="circle-alert" /> Digite o e-mail completo
          </small>
        </label>
      </div>
      <h2>Estados</h2>
      <div class="row" style="margin: 12px 0 32px">
        <app-selo tom="ok" icone="circle-check">Atendido</app-selo>
        <app-selo tom="av" icone="circle-alert">Não confirmado</app-selo>
        <app-selo icone="circle-minus">Não atendido</app-selo>
        <app-selo tom="inf" icone="calendar">Agendada</app-selo>
        <app-selo tom="er" icone="circle-x">Falhou</app-selo>
      </div>
      <h2>Logotipos dos canais</h2>
      <p style="margin-top: 8px">
        Baixe o arquivo oficial de cada marca e escolha aqui. Ele passa a valer em todas as telas
        deste navegador.
      </p>
      <div
        class="g2"
        style="margin: 12px 0 32px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))"
      >
        @for (n of canais; track n) {
          <label class="f">
            <span class="row"><app-icone [nome]="'c-' + n.toLowerCase()" />{{ n }}</span>
            <input
              #a
              class="in"
              type="file"
              accept=".svg,.png"
              (change)="trocar(n.toLowerCase(), a.files?.[0])"
            />
          </label>
        }
      </div>
      @if (temLogo()) {
        <p>
          <button class="b m" type="button" (click)="logos.guardar({})">
            Voltar aos ícones padrão
          </button>
        </p>
      }
      <h2>Ícones</h2>
      <div class="sw" style="margin: 12px 0">
        @for (n of icones; track n) {
          <div style="display: grid; justify-items: center; gap: 6px; padding: 10px">
            <app-icone [nome]="n" /><span class="s">{{ n }}</span>
          </div>
        }
      </div>
    </div>
  `,
})
export class Guia {
  protected readonly logos = inject(Logos);
  private readonly camadas = inject(Camadas);
  private readonly tela = inject(Tela);
  protected readonly icones = ICONES;
  protected readonly canais = ['LinkedIn', 'WhatsApp', 'Instagram'];
  protected readonly temLogo = computed(() => Object.keys(this.logos.todos()).length > 0);
  protected readonly cores = computed(() => {
    this.tela.tema();
    const estilo = getComputedStyle(document.documentElement);
    return CORES.map(([nome, v]) => ({ nome, valor: estilo.getPropertyValue('--' + v).trim() }));
  });

  protected exemplo() {
    this.camadas.avisar('Exemplo de componente.');
  }

  protected trocar(canal: string, arquivo?: File) {
    if (!arquivo) return;
    if (arquivo.size > 300_000) return this.camadas.avisar('Escolha um arquivo de até 300 KB.');
    const leitor = new FileReader();
    leitor.onload = () => {
      this.logos.guardar({ ...this.logos.todos(), [canal]: leitor.result as string });
      this.camadas.avisar('Logotipo aplicado em todas as telas.');
    };
    leitor.readAsDataURL(arquivo);
  }
}
