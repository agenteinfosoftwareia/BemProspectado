// Portão "em construção" no ng serve: sem entrar, nem as telas nem os dados saem do servidor.
// Usuário e resumo scrypt da senha ficam em portao.local.json, fora do git.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { carimbar } from './carimbo.mjs';

const acesso = JSON.parse(
  readFileSync(process.env.PORTAO ?? new URL('portao.local.json', import.meta.url), 'utf8'),
);
const resumo = Buffer.from(acesso.resumo, 'hex');
const inicio = new Date();
const chave = randomBytes(16).toString('hex');
const livre = /^\/(favicon\.svg$|obra\/)/;

function confere(cabecalho = '') {
  const texto = Buffer.from(cabecalho.replace(/^Basic /, ''), 'base64').toString();
  const corte = texto.indexOf(':');
  const custo = { N: 131072, r: 8, p: 1, maxmem: 2 ** 28 };
  const calculado = scryptSync(texto.slice(corte + 1), Buffer.from(acesso.sal, 'hex'), 32, custo);
  return texto.slice(0, corte) === acesso.usuario && timingSafeEqual(calculado, resumo);
}

function bypass(req, res) {
  // O Angular troca req.url pelo caminho do arquivo no disco; originalUrl guarda o que foi pedido.
  const { pathname } = new URL(req.originalUrl, 'http://localhost');
  if (pathname === '/portao') {
    const certo = confere(req.headers.authorization);
    if (certo) res.setHeader('Set-Cookie', `obra_bp=${chave}; Path=/; HttpOnly; SameSite=Lax`);
    res.statusCode = certo ? 204 : 403;
    res.end();
    return req.url;
  }
  if (pathname === '/portao/sair') {
    res.writeHead(302, { Location: '/', 'Set-Cookie': 'obra_bp=; Path=/; Max-Age=0; HttpOnly' });
    res.end();
    return req.url;
  }
  const entrou = (req.headers.cookie ?? '').split('; ').includes(`obra_bp=${chave}`);
  if (!entrou && !livre.test(pathname)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    const tela = readFileSync(new URL('public/em-construcao.html', import.meta.url), 'utf8');
    res.end(carimbar(tela, inicio));
  }
  return req.url;
}

export default { '/': { target: 'http://localhost', bypass } };
