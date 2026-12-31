import { Lead } from './modelos';

export const primeiroNome = (l: Lead) => l.nome.split(' ')[0];
export const numero = (n: number) => n.toLocaleString('pt-BR');
export const reais = (n: number) => 'R$ ' + numero(n);
export const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);
export const fatoConfirmado = (l: Lead) => l.crit.find((c) => c.st === 'ok')?.v ?? '';

/** Só a primeira letra, e sem mexer em siglas como CNAE. */
const minuscula = (t: string) => (/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

/** As duas variações de mensagem mostradas em Redigir. */
export function mensagens(l: Lead): string[] {
  const p = primeiroNome(l);
  return [
    `Olá, ${p}. Encontrei a ${l.emp} e notei um ponto: ${minuscula(fatoConfirmado(l))}. Tenho uma ideia simples para ajudar. Posso enviar um exemplo?`,
    `Oi, ${p}. Sou a Ana, do Estúdio Horizonte. Trabalho com sites e sistemas para empresas como a ${l.emp}. Faz sentido conversarmos por 15 minutos nesta semana?`,
  ];
}

export const primeiroEmail = (l: Lead) =>
  `Olá, ${primeiroNome(l)}. Procurei a ${l.emp} e não encontrei um site no ar. Faço páginas simples com botão de WhatsApp e formulário de contato. Posso enviar um exemplo pensado para o seu negócio?`;

export const SUGESTAO =
  'Obrigada pelo retorno! Posso enviar dois exemplos e uma proposta curta ainda hoje. Você prefere receber por e-mail ou conversar por 15 minutos?';

export function csv(leads: Lead[]): string {
  const linhas = [
    ['Nome', 'Cargo', 'Empresa', 'E-mail', 'Cidade', 'UF', 'Correspondência'],
    ...leads.map((l) => [
      l.nome,
      l.cargo,
      l.emp,
      l.lib === true ? l.email : '',
      l.cid,
      l.uf,
      l.total ? 'Total' : 'Parcial',
    ]),
  ];
  return linhas.map((r) => r.map((x) => `"${x.replaceAll('"', '""')}"`).join(';')).join('\r\n');
}

const MAPA: [RegExp, string][] = [
  [/escola|col[ée]gio|curso/i, 'escolas'],
  [/computador|notebook|inform[áa]tica|escrit[óo]rio|contratando/i, 'computadores'],
  [/cl[ií]nic|dent|odonto/i, 'clinicas'],
  [/restaurante|seguro|bar\b|cozinha/i, 'restaurantes'],
  [/revend|parceir|distribu|ag[êe]ncia|consultoria/i, 'revendas'],
  [/tecnologia|startup|suporte|infraestrutura|ind[úu]stria/i, 'startups'],
  [/software|automa|sistema|manual|diretor/i, 'lideres'],
];

/** Na demonstração, um pedido livre usa a busca pronta mais parecida. */
export const buscaParecida = (texto: string) => MAPA.find((m) => m[0].test(texto))?.[1] ?? 'sites';
