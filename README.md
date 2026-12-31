# Bem Prospectado

Protótipo navegável em Angular, com dados fictícios em JSON. Não há servidor de aplicação: buscas, envios e créditos são simulados no navegador.

## Rodar

Dê dois cliques em `Rodar Bem Prospectado.bat`, ou:

```powershell
$env:PATH = "$PWD\.node;$env:PATH"; npm start
```

O endereço é http://localhost:4203.

O Angular 22 pede um Node mais novo que o instalado no Windows. Por isso há um Node portátil em `.node/`, que fica fora do Git. Em outra máquina, instale o Node 24 e rode `npm install`.

## Tela "Em construção"

Sem entrar, todo endereço mostra `public/em-construcao.html`. O login é conferido em `proxy.conf.mjs`, que vale para o `ng serve`. No site publicado, quem confere é o `k8s/nginx.conf`. Veja o `DEPLOY.md`.

O usuário e o resumo da senha (scrypt) ficam em `portao.local.json`, fora do Git. A senha em texto nunca é gravada. O formato é `{ "usuario": "", "sal": "", "resumo": "" }`.

"Sair", dentro do sistema, volta para essa tela.

## Dados

Os arquivos ficam em `public/dados/*.json`. O que é alterado durante o uso fica na memória e volta ao início ao recarregar a página ou clicar em "Reiniciar".

## Estrutura

- `src/app/nucleo`: modelos, leitura dos dados, estado e textos
- `src/app/telas`: uma pasta ou arquivo por tela
- `src/app/janelas`: janelas e confirmações
- `src/app/compartilhado`: componentes reutilizados
- `src/styles`: estilos e temas claro e escuro

## Conferir

```powershell
npm run build
npm test -- --watch=false
```
