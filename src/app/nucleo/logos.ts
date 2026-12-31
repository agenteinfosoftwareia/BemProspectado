import { Injectable, signal } from '@angular/core';

/** Logotipos oficiais escolhidos no Guia visual. Ficam só neste navegador. */
@Injectable({ providedIn: 'root' })
export class Logos {
  readonly todos = signal<Record<string, string>>(this.ler());

  guardar(logos: Record<string, string>) {
    this.todos.set(logos);
    try {
      localStorage.setItem('bp-logos', JSON.stringify(logos));
    } catch {
      // Sem armazenamento: vale até recarregar.
    }
  }

  private ler() {
    try {
      return JSON.parse(localStorage.getItem('bp-logos') ?? '{}');
    } catch {
      return {};
    }
  }
}
