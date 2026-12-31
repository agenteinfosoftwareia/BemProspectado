export type Situacao = 'ok' | 'av' | 'nt';
export type Canal = 'linkedin' | 'whatsapp' | 'instagram';
export type Tom = '' | 'ok' | 'av' | 'er' | 'inf';

export interface Prova {
  st: Situacao;
  v: string;
  conf: number;
  dias?: number;
}

export interface Lead {
  id: number;
  busca: string;
  nome: string;
  ini: string;
  emp: string;
  cargo: string;
  cid: string;
  uf: string;
  /** Atende a todos os critérios. */
  total: boolean;
  dom: string;
  email: string;
  /** E-mail: ainda não liberado, liberado ou não encontrado. */
  lib: boolean | 'nao';
  tel: boolean;
  crit: Prova[];
  ext: string[];
  nota: string;
  etapa: string | null;
  marca: string | null;
  valor?: number;
  prox?: string;
  prazo?: number;
  perda?: string;
}

export interface Busca {
  id: string;
  cat: string;
  nome: string;
  pedido: string;
  resp: string;
  tot: number;
  par: number;
  meta?: number;
  criterios: string[];
  extras: string[];
  fontes: string;
}

export interface CriterioEditavel {
  t: string;
  o: boolean;
}

export interface Fala {
  minha: boolean;
  texto: string;
}

export interface Conversa {
  id: string;
  busca: string;
  nome: string;
  quando: string;
  /** Já veio concluída nos dados da demonstração. */
  pronta: boolean;
  /** 0 confirmar, 1 planejar, 2 pesquisar, 3 conferir, 4 concluída. */
  fase: number;
  pedido?: string;
  meta: number;
  crit: CriterioEditavel[];
  outro?: boolean;
  parada?: boolean;
  nt: number;
  np: number;
  msgs: Fala[];
}

export interface Exemplo {
  cat: string;
  pedido: string;
  busca: string;
}

export interface Lista {
  nome: string;
  ids: number[];
}

export interface Tarefa {
  id: number;
  nome: string;
  st: string;
  prox: string;
  leads: number;
  usado: number;
  teto: number;
  modo: string;
}

export interface Email {
  id: number;
  pasta: string;
  lead: number;
  assunto: string;
  texto: string;
  quando: string;
  novo?: boolean;
  resposta?: string;
}

export interface Campanha {
  nome: string;
  st: string;
  pub: number;
  env: number;
  ent: number;
  resp: number;
  ret: number;
  des: number;
}

export interface Dialogo {
  lead: number;
  horas: number;
  etiqueta: string;
  mensagens: Fala[];
}

export interface Comentario {
  lead: number;
  texto: string;
  pub: string;
  dias: number;
  feito: boolean;
}

export interface Convite {
  lead: number;
  st: string;
  texto: string;
  resposta?: string;
}

export interface ItemFila {
  id: number;
  canal: Canal;
  lead: number;
  /** Posição em SITUACOES_FILA. */
  st: number;
  quando: string;
  erro: string;
  custo: number;
  texto?: string;
}

export interface Modelo {
  nome: string;
  st: string;
  texto: string;
  tipo: string;
}

export interface Lancamento {
  data: string;
  texto: string;
  valor: number;
}

export interface Bloqueio {
  contato: string;
  motivo: string;
  data: string;
}

export interface Pessoa {
  nome: string;
  papel: string;
  creditos: string;
}

export interface Chave {
  nome: string;
  chave: string;
  data: string;
}

export interface Conta {
  saldo: number;
  ciclo: number;
  extrato: Lancamento[];
  bloqueio: Bloqueio[];
  preferencias: string[];
  memoria: string[];
  equipe: Pessoa[];
  chaves: Chave[];
}

export interface Planos {
  planos: { nome: string; preco: number; creditos: number; emails: number; tarefas: number }[];
  custos: { acao: string; creditos: string }[];
  perguntas: { p: string; r: string }[];
}

export interface Admin {
  numeros: { valor: string; nome: string }[];
  filas: { nome: string; esperando: number; falhas: number }[];
  custos: { nome: string; valor: number }[];
  fontes: { nome: string; ok: boolean; texto: string }[];
}

export const ETAPAS = ['Novo', 'Contatado', 'Respondeu', 'Reunião', 'Proposta', 'Ganho', 'Perdido'];

export const SITUACOES_FILA: { nome: string; tom: Tom; icone: string }[] = [
  { nome: 'Aguardando aprovação', tom: 'av', icone: 'clock' },
  { nome: 'Agendada', tom: 'inf', icone: 'calendar' },
  { nome: 'Enviada', tom: 'ok', icone: 'send' },
  { nome: 'Respondida', tom: 'ok', icone: 'reply' },
  { nome: 'Falhou', tom: 'er', icone: 'circle-x' },
  { nome: 'Cancelada', tom: '', icone: 'ban' },
];
