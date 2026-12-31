import { Injectable, signal } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** Título da rota, usado na aba do navegador e no topo da página. */
@Injectable({ providedIn: 'root' })
export class Titulo extends TitleStrategy {
  readonly atual = signal('');

  override updateTitle(estado: RouterStateSnapshot) {
    const titulo = this.buildTitle(estado) ?? '';
    this.atual.set(titulo);
    document.title = titulo ? `${titulo} · Bem Prospectado` : 'Bem Prospectado';
  }
}
