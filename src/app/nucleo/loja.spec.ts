import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dados } from './dados';
import { Loja } from './loja';
import { Lead } from './modelos';
import { buscaParecida, csv } from './textos';

const lead = (id: number, total: boolean) =>
  ({
    id,
    total,
    busca: 'clinicas',
    nome: `Pessoa "${id}"`,
    cargo: 'Sócia',
    emp: 'Empresa',
    email: `p${id}@x.example`,
    cid: 'Campinas',
    uf: 'SP',
    lib: id === 1,
    etapa: null,
    crit: [],
  }) as unknown as Lead;

function criar(saldo = 100) {
  const busca = {
    id: 'clinicas',
    nome: 'Clínicas',
    pedido: 'Encontre clínicas',
    tot: 7,
    par: 2,
    criterios: ['É clínica'],
  };
  const tudo = {
    buscas: [busca],
    leads: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => lead(id, id <= 7)),
    conversas: { whatsapp: [], instagram: [] },
    conta: { saldo, ciclo: 200, extrato: [] },
  };
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), { provide: Dados, useValue: { tudo } }],
  });
  return TestBed.inject(Loja);
}

describe('Loja', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('desconta do saldo e lança no extrato', () => {
    const loja = criar();
    expect(loja.gastar(30, 'Teste')).toBe(true);
    expect(loja.saldo()).toBe(70);
    expect(loja.extrato()).toEqual([{ data: 'Hoje', texto: 'Teste', valor: -30 }]);
  });

  it('sem saldo, não cobra e avisa', () => {
    const loja = criar(10);
    const aviso = vi.fn();
    loja.avisoSemCredito = aviso;
    expect(loja.gastar(11, 'Teste')).toBe(false);
    expect(loja.saldo()).toBe(10);
    expect(aviso).toHaveBeenCalledWith(11);
  });

  it('a busca termina na meta e cobra 2 créditos por lead completo', () => {
    const loja = criar();
    const id = loja.criarConversa('Encontre clínicas');
    loja.mudarConversa(id, { meta: 5 });
    loja.iniciarBusca(id);
    vi.advanceTimersByTime(60_000);
    const c = loja.conversa(id)!;
    expect(c.fase).toBe(4);
    expect(loja.visiveis(c).filter((l) => l.total)).toHaveLength(5);
    expect(loja.saldo()).toBe(90);
  });

  it('parar cobra só o que já foi encontrado, uma única vez', () => {
    const loja = criar();
    const id = loja.criarConversa('Encontre clínicas');
    loja.iniciarBusca(id);
    vi.advanceTimersByTime(3_600);
    const { nt } = loja.conversa(id)!;
    expect(nt).toBeGreaterThan(0);
    loja.concluirBusca(id, true);
    vi.advanceTimersByTime(60_000);
    expect(loja.saldo()).toBe(100 - nt * 2);
  });

  it('lead descartado sai dos resultados e volta ao restaurar', () => {
    const loja = criar();
    const c = loja.conversa('clinicas')!;
    loja.descartados.set(new Set([1]));
    expect(loja.visiveis(c)).toHaveLength(8);
    loja.descartados.set(new Set());
    expect(loja.visiveis(c)).toHaveLength(9);
  });
});

describe('textos', () => {
  it('pedido livre usa a busca mais parecida', () => {
    expect(buscaParecida('dentistas em Recife')).toBe('clinicas');
    expect(buscaParecida('qualquer coisa')).toBe('sites');
  });

  it('o CSV só leva e-mail liberado e protege as aspas', () => {
    const linhas = csv([lead(1, true), lead(2, false)]).split('\r\n');
    expect(linhas[1]).toContain('"Pessoa ""1"""');
    expect(linhas[1]).toContain('p1@x.example');
    expect(linhas[2]).not.toContain('@');
  });
});
