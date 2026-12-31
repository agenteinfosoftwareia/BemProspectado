import { Injectable, Type, signal } from '@angular/core';

export interface ItemMenu {
  texto: string;
  icone: string;
  acao: () => void;
  /** Abre outro menu no lugar deste. */
  sub?: boolean;
}

interface JanelaAberta {
  componente: Type<unknown>;
  entradas: Record<string, unknown>;
  classe: string;
  aoFechar?: () => void;
}

/** Avisos rápidos, menu suspenso e janela. Só existe um menu e uma janela por vez. */
@Injectable({ providedIn: 'root' })
export class Camadas {
  readonly avisos = signal<{ id: number; texto: string }[]>([]);
  readonly menu = signal<{ alvo: HTMLElement; itens: (ItemMenu | '-')[] } | null>(null);
  readonly janela = signal<JanelaAberta | null>(null);
  private contador = 0;

  avisar(texto: string) {
    const id = ++this.contador;
    this.avisos.update((lista) => [...lista, { id, texto }].slice(-3));
    setTimeout(() => this.avisos.update((lista) => lista.filter((a) => a.id !== id)), 5000);
  }

  /** Aceita o clique que abriu o menu ou o próprio botão. */
  abrirMenu(alvo: Event | HTMLElement, itens: (ItemMenu | '-')[]) {
    const botao = alvo instanceof Event ? (alvo.currentTarget as HTMLElement) : alvo;
    if (alvo instanceof Event) alvo.stopPropagation();
    this.menu.set({ alvo: botao, itens });
  }

  fecharMenu() {
    this.menu.set(null);
  }

  abrir(
    componente: Type<unknown>,
    entradas: Record<string, unknown> = {},
    classe = '',
    aoFechar?: () => void,
  ) {
    this.fecharMenu();
    this.janela.set({ componente, entradas, classe, aoFechar });
  }

  fechar() {
    const atual = this.janela();
    if (!atual) return;
    this.janela.set(null);
    atual.aoFechar?.();
  }
}
