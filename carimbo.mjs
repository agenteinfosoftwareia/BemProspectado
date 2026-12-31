// Põe a data e a hora da última atualização na tela de construção.
export const carimbar = (html, quando = new Date()) =>
  html.replace(
    '__ATUALIZADO__',
    quando
      .toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo',
      })
      .replace(',', ' às'),
  );
