import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icone } from '../compartilhado/ui';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';

/** Tabela de exemplo ao lado do formulário. */
@Component({
  selector: 'app-vitrine',
  imports: [Icone],
  template: `
    <h2 style="font-size: 24px; margin-bottom: 16px">Cada lead vem com a prova</h2>
    <div class="tw" style="border-radius: 8px 0 0 0">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Sem site ou fora do ar</th>
          </tr>
        </thead>
        <tbody>
          @for (l of leads(); track l.id) {
            <tr>
              <td>
                <b>{{ l.nome }}</b>
                <div class="s">{{ l.emp }}</div>
              </td>
              <td>
                <span class="pv ok"
                  ><app-icone nome="circle-check" /><span>{{ l.crit[1].v }}</span></span
                >
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class Vitrine {
  private readonly loja = inject(Loja);
  protected readonly leads = computed(() =>
    this.loja
      .leads()
      .filter((l) => l.busca === 'clinicas')
      .slice(0, 9),
  );
}

@Component({
  imports: [RouterLink, Vitrine],
  host: { style: 'display: contents' },
  template: `
    <div class="ent">
      <div>
        <div class="marca grande">Bem Prospectado</div>
        <h2 style="font-size: 24px; margin-bottom: 20px">Entrar</h2>
        <form class="col" (submit)="$event.preventDefault(); entrar()">
          <label class="f">
            E-mail<input
              class="in"
              type="email"
              autocomplete="off"
              placeholder="voce@empresa.example"
            />
          </label>
          <label class="f">
            Senha
            <input class="in" type="password" autocomplete="off" />
            <small>Demonstração: não use uma senha real. Qualquer campo pode ficar vazio.</small>
          </label>
          <button class="b p">Entrar</button>
          <button class="b" type="button" (click)="entrar()">Continuar com Google</button>
        </form>
        <div class="row" style="margin: 14px 0 30px">
          <button class="b d" type="button" (click)="recuperar()">Esqueci a senha</button>
          <span class="sp"></span><a class="b d" routerLink="/cadastro">Criar conta</a>
        </div>
        <div style="border-top: 1px solid var(--linha); padding-top: 20px">
          <p class="s">Quer conhecer antes? Não precisa de cadastro.</p>
          <button class="b" type="button" (click)="entrar()">Explorar demonstração</button>
        </div>
      </div>
      <div><app-vitrine /></div>
    </div>
  `,
})
export class Entrar {
  private readonly router = inject(Router);
  private readonly acoes = inject(Acoes);
  private readonly camadas = inject(Camadas);

  protected entrar() {
    void this.router.navigateByUrl('/buscar');
  }

  protected recuperar() {
    this.acoes.perguntar(
      'Recuperar senha',
      [{ nome: 'email', rotulo: 'E-mail', tipo: 'email' }],
      'Enviar link',
      () => this.camadas.avisar('Se o e-mail existir, o link será enviado.'),
    );
  }
}

const PERGUNTAS = [
  { titulo: 'O que você vende?', dica: 'Sites e aplicativos' },
  { titulo: 'Quem você quer encontrar?', dica: 'Clínicas e pequenos comércios' },
  { titulo: 'Em qual região?', dica: 'Campinas e região' },
];

@Component({
  imports: [RouterLink, Vitrine],
  host: { style: 'display: contents' },
  template: `
    <div class="ent">
      <div>
        <div class="marca grande">Bem Prospectado</div>
        @if (passo(); as n) {
          <h2 style="font-size: 24px; margin-bottom: 6px">{{ perguntas[n - 1].titulo }}</h2>
          <p class="s">Pergunta {{ n }} de 3</p>
          <form class="col" (submit)="$event.preventDefault(); resposta.value = ''; avancar()">
            <input
              #resposta
              class="in"
              aria-label="Resposta"
              [placeholder]="perguntas[n - 1].dica"
            />
            <div class="row">
              <button class="b p">Continuar</button>
              <button class="b d" type="button" (click)="avancar()">Pular</button>
            </div>
          </form>
        } @else {
          <h2 style="font-size: 24px; margin-bottom: 20px">Criar conta</h2>
          <form class="col" (submit)="$event.preventDefault(); passo.set(1)">
            <label class="f">Nome<input class="in" autocomplete="off" /></label>
            <label class="f">E-mail<input class="in" type="email" autocomplete="off" /></label>
            <label class="f">
              Senha
              <input class="in" type="password" autocomplete="off" />
              <small>Demonstração: não use uma senha real.</small>
            </label>
            <label class="ck">
              <input type="checkbox" /> Aceito os termos e a política de privacidade
            </label>
            <button class="b p">Criar conta</button>
          </form>
          <div style="margin-top: 14px"><a class="b d" routerLink="/entrar">Já tenho conta</a></div>
        }
      </div>
      <div><app-vitrine /></div>
    </div>
  `,
})
export class Cadastro {
  private readonly router = inject(Router);
  protected readonly perguntas = PERGUNTAS;
  protected readonly passo = signal(0);

  protected avancar() {
    if (this.passo() < 3) this.passo.update((n) => n + 1);
    else void this.router.navigateByUrl('/buscar');
  }
}
