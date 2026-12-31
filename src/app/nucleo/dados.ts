import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, forkJoin, tap } from 'rxjs';
import {
  Admin,
  Busca,
  Campanha,
  Comentario,
  Conta,
  Convite,
  Dialogo,
  Email,
  Exemplo,
  ItemFila,
  Lead,
  Lista,
  Modelo,
  Planos,
  Tarefa,
} from './modelos';

export interface DadosDemonstracao {
  buscas: Busca[];
  leads: Lead[];
  exemplos: Exemplo[];
  listas: Lista[];
  tarefas: Tarefa[];
  emails: Email[];
  campanhas: Campanha[];
  conversas: { whatsapp: Dialogo[]; instagram: Dialogo[] };
  comentarios: Comentario[];
  linkedin: Convite[];
  fila: ItemFila[];
  modelos: Modelo[];
  conta: Conta;
  planos: Planos;
  admin: Admin;
}

/**
 * Única porta de entrada dos dados. Hoje lê os arquivos de public/dados.
 * Quando houver servidor, basta trocar os endereços aqui.
 */
@Injectable({ providedIn: 'root' })
export class Dados {
  private readonly http = inject(HttpClient);
  private conteudo?: DadosDemonstracao;

  /** Chamado uma vez, antes de a primeira tela aparecer. */
  carregar(): Promise<DadosDemonstracao> {
    const ler = <T>(arquivo: string) => this.http.get<T>(`dados/${arquivo}.json`);
    return firstValueFrom(
      forkJoin({
        buscas: ler<Busca[]>('buscas'),
        leads: ler<Lead[]>('leads'),
        exemplos: ler<Exemplo[]>('exemplos'),
        listas: ler<Lista[]>('listas'),
        tarefas: ler<Tarefa[]>('tarefas'),
        emails: ler<Email[]>('emails'),
        campanhas: ler<Campanha[]>('campanhas'),
        conversas: ler<DadosDemonstracao['conversas']>('conversas'),
        comentarios: ler<Comentario[]>('comentarios'),
        linkedin: ler<Convite[]>('linkedin'),
        fila: ler<ItemFila[]>('fila'),
        modelos: ler<Modelo[]>('modelos'),
        conta: ler<Conta>('conta'),
        planos: ler<Planos>('planos'),
        admin: ler<Admin>('admin'),
      }).pipe(tap((dados) => (this.conteudo = dados))),
    );
  }

  get tudo(): DadosDemonstracao {
    if (!this.conteudo) throw new Error('Os dados da demonstração ainda não foram carregados.');
    return this.conteudo;
  }
}
