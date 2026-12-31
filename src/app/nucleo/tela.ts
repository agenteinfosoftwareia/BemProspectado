import { Injectable, signal } from '@angular/core';

/** Tamanho da tela e tema. */
@Injectable({ providedIn: 'root' })
export class Tela {
  private readonly estreita = matchMedia('(max-width: 767px)');
  private readonly escuro = matchMedia('(prefers-color-scheme: dark)');
  readonly celular = signal(this.estreita.matches);
  readonly tema = signal(this.lerTema());

  constructor() {
    this.estreita.addEventListener('change', (e) => this.celular.set(e.matches));
    this.escuro.addEventListener('change', () => this.aplicar());
    this.aplicar();
  }

  mudarTema(tema: string) {
    this.tema.set(tema);
    this.aplicar();
    try {
      localStorage.setItem('bp-tema', tema);
    } catch {
      // Navegador sem armazenamento: o tema vale até recarregar.
    }
  }

  private lerTema() {
    try {
      return localStorage.getItem('bp-tema') ?? 'dark';
    } catch {
      return 'dark';
    }
  }

  private aplicar() {
    const tema = this.tema();
    document.documentElement.dataset['theme'] =
      tema === 'auto' ? (this.escuro.matches ? 'dark' : 'light') : tema;
  }
}
