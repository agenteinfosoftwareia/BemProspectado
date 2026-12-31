import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import pt from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { Dados } from './nucleo/dados';
import { Titulo } from './nucleo/titulo';

registerLocaleData(pt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideAppInitializer(() => inject(Dados).carregar()),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useExisting: Titulo },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ],
};
