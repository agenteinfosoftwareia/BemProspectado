import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { Loja } from './nucleo/loja';
import { Painel } from './telas/painel';

const nomeDaConversa = (rota: ActivatedRouteSnapshot) =>
  inject(Loja).conversa(rota.params['id'])?.nome ?? 'Conversa';

export const routes: Routes = [
  {
    path: 'entrar',
    title: 'Entrar',
    loadComponent: () => import('./telas/entrada').then((m) => m.Entrar),
  },
  {
    path: 'cadastro',
    title: 'Criar conta',
    loadComponent: () => import('./telas/entrada').then((m) => m.Cadastro),
  },
  {
    path: 'compartilhado/:id',
    title: 'Resultados compartilhados',
    loadComponent: () => import('./telas/compartilhado').then((m) => m.Compartilhado),
  },
  {
    path: '',
    component: Painel,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'buscar' },
      {
        path: 'buscar',
        title: 'Novo chat',
        loadComponent: () => import('./telas/buscar').then((m) => m.Buscar),
      },
      {
        path: 'conversa/:id',
        title: nomeDaConversa,
        loadComponent: () => import('./telas/conversa').then((m) => m.TelaConversa),
      },
      {
        path: 'tarefas',
        title: 'Tarefas',
        loadComponent: () => import('./telas/tarefas').then((m) => m.Tarefas),
      },
      {
        path: 'tarefas/nova',
        title: 'Nova tarefa',
        loadComponent: () => import('./telas/tarefas').then((m) => m.NovaTarefa),
      },
      {
        path: 'historico',
        title: 'Histórico',
        loadComponent: () => import('./telas/historico').then((m) => m.Historico),
      },
      {
        path: 'mensagens/email',
        title: 'E-mails',
        loadComponent: () => import('./telas/email').then((m) => m.TelaEmail),
      },
      {
        path: 'mensagens/email/campanha',
        title: 'Nova campanha',
        loadComponent: () => import('./telas/campanha').then((m) => m.NovaCampanha),
      },
      { path: 'mensagens/linkedin', pathMatch: 'full', redirectTo: 'mensagens/linkedin/fila' },
      {
        path: 'mensagens/linkedin/:aba',
        title: 'LinkedIn',
        loadComponent: () => import('./telas/linkedin').then((m) => m.TelaLinkedin),
      },
      { path: 'mensagens/whatsapp', pathMatch: 'full', redirectTo: 'mensagens/whatsapp/mensagens' },
      {
        path: 'mensagens/whatsapp/:aba',
        title: 'WhatsApp',
        loadComponent: () => import('./telas/whatsapp').then((m) => m.TelaWhatsapp),
      },
      {
        path: 'mensagens/instagram',
        pathMatch: 'full',
        redirectTo: 'mensagens/instagram/mensagens',
      },
      {
        path: 'mensagens/instagram/:aba',
        title: 'Instagram',
        loadComponent: () => import('./telas/instagram').then((m) => m.TelaInstagram),
      },
      {
        path: 'listas',
        title: 'Minha lista',
        loadComponent: () => import('./telas/listas').then((m) => m.TelaListas),
      },
      {
        path: 'funil',
        title: 'Funil',
        loadComponent: () => import('./telas/funil').then((m) => m.Funil),
      },
      {
        path: 'planos',
        title: 'Planos',
        loadComponent: () => import('./telas/planos').then((m) => m.TelaPlanos),
      },
      { path: 'configuracoes', pathMatch: 'full', redirectTo: 'configuracoes/conta' },
      {
        path: 'configuracoes/:aba',
        title: 'Configurações',
        loadComponent: () => import('./telas/configuracoes').then((m) => m.Configuracoes),
      },
      {
        path: 'admin',
        title: 'Administração',
        loadComponent: () => import('./telas/admin').then((m) => m.TelaAdmin),
      },
      {
        path: 'guia-visual',
        title: 'Guia visual',
        loadComponent: () => import('./telas/guia').then((m) => m.Guia),
      },
    ],
  },
  { path: '**', redirectTo: 'buscar' },
];
