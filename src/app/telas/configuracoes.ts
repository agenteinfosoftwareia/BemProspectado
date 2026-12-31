import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icone, Selo } from '../compartilhado/ui';
import { ConectarCanal, ConectarEmail } from '../janelas/gerais';
import { Acoes } from '../nucleo/acoes';
import { Camadas } from '../nucleo/camadas';
import { Loja } from '../nucleo/loja';
import { Tela } from '../nucleo/tela';
import { numero } from '../nucleo/textos';

@Component({
  imports: [Icone, Selo, RouterLink, RouterLinkActive],
  templateUrl: './configuracoes.html',
})
export class Configuracoes {
  protected readonly loja = inject(Loja);
  protected readonly acoes = inject(Acoes);
  protected readonly tela = inject(Tela);
  private readonly camadas = inject(Camadas);
  protected readonly numero = numero;
  readonly aba = input('conta');
  protected readonly perfil = signal('Perfil');

  protected readonly abas = [
    { id: 'conta', icone: 'user', nome: 'Conta' },
    { id: 'plano', icone: 'coins', nome: 'Plano e créditos' },
    { id: 'geral', icone: 'settings', nome: 'Geral' },
    { id: 'personalizacao', icone: 'sparkles', nome: 'Personalização' },
    { id: 'contas', icone: 'link-2', nome: 'Contas conectadas' },
    { id: 'equipe', icone: 'users', nome: 'Equipe' },
    { id: 'api', icone: 'key', nome: 'API' },
  ];
  protected readonly temas = [
    { id: 'light', icone: 'sun', nome: 'Claro' },
    { id: 'dark', icone: 'moon', nome: 'Escuro' },
    { id: 'auto', icone: 'settings', nome: 'Do sistema' },
  ];
  protected readonly notificacoes = [
    'Busca concluída',
    'Nova resposta',
    'Tarefa aguardando aprovação',
    'Saldo baixo',
  ];
  protected readonly avisosApi = [
    'Busca concluída',
    'Lead criado',
    'Mensagem respondida',
    'Erro em tarefa',
  ];
  protected readonly contas = [
    { icone: 'mail', nome: 'E-mail', texto: 'ana@estudio-horizonte.example', conectada: true },
    {
      icone: 'c-linkedin',
      nome: 'LinkedIn',
      texto: 'Modo assistido, sem conexão',
      conectada: false,
    },
    { icone: 'c-whatsapp', nome: 'WhatsApp', texto: '(00) 00000-0000', conectada: true },
    { icone: 'c-instagram', nome: 'Instagram', texto: '@estudio.horizonte.demo', conectada: true },
  ];
  protected readonly canais = ['LinkedIn', 'WhatsApp', 'Instagram'];

  protected readonly extrato = computed(() => [...this.loja.extrato()].reverse());
  protected readonly usados = computed(() => this.loja.ciclo - this.loja.saldo());

  protected salvar() {
    this.camadas.avisar('Alterações salvas na demonstração.');
  }

  protected sair() {
    location.assign('/portao/sair');
  }

  protected excluirConta() {
    this.acoes.confirmar(
      'Excluir conta',
      'No sistema real, seus dados seriam apagados. Aqui, a demonstração apenas reinicia.',
      'Reiniciar demonstração',
      () => this.loja.reiniciar(),
      true,
    );
  }

  protected adicionarPreferencia(campo: HTMLInputElement) {
    const texto = campo.value.trim();
    if (!texto) return;
    if (this.loja.preferencias().length >= 20) {
      return this.camadas.avisar('Você atingiu o limite de 20 preferências.');
    }
    this.loja.preferencias.update((p) => [...p, texto]);
    campo.value = '';
  }

  protected apagar(lista: 'preferencias' | 'memoria', posicao: number) {
    this.loja[lista].update((itens) => itens.filter((_, i) => i !== posicao));
  }

  protected conectarCanal(canal: string) {
    this.camadas.abrir(ConectarCanal, { canal });
  }

  protected conectarEmail() {
    this.camadas.abrir(ConectarEmail);
  }

  protected convidar() {
    this.acoes.perguntar(
      'Convidar pessoa',
      [
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'papel', rotulo: 'Papel', tipo: 'escolha', opcoes: ['Membro', 'Administrador'] },
      ],
      'Convidar',
      (v) => {
        this.loja.equipe.update((e) => [
          ...e,
          { nome: v['nome'], papel: v['papel'], creditos: '300 por mês' },
        ]);
        this.camadas.avisar('Convite simulado.');
      },
    );
  }

  protected criarChave() {
    const chave = 'bp_demo_••••' + Math.random().toString(16).slice(2, 6);
    this.loja.chaves.update((c) => [...c, { nome: 'Nova chave', chave, data: 'Hoje' }]);
    this.acoes.explicar('Chave criada', 'No sistema real, a chave completa aparece uma única vez.');
  }

  protected revogar(posicao: number) {
    this.acoes.confirmar(
      'Revogar chave',
      'Sistemas que usam esta chave param de funcionar.',
      'Revogar chave',
      () => this.loja.chaves.update((c) => c.filter((_, i) => i !== posicao)),
      true,
    );
  }
}
