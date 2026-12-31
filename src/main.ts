import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, appConfig).catch((erro) => {
  console.error(erro);
  const aviso = document.createElement('p');
  aviso.style.padding = '24px';
  aviso.textContent = 'Não foi possível carregar os dados da demonstração. Recarregue a página.';
  document.body.append(aviso);
});
