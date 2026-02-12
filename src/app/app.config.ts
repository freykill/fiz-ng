import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import Aura from '@primeuix/themes/aura';

import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptors } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { definePreset, palette } from '@primeuix/themes';
import { colorScheme } from '@primeuix/themes/aura/autocomplete';
import { authInterceptorFn } from './core/interceptors/auth.interceptor';

const AuraSky = definePreset(Aura, {
  semantic: {
    primary: palette('{sky}'),
    colorScheme: {
      light: {
        surface: {
          0: '#f8fafc', // gris muy claro
          50: '#f1f5f9',
          100: '#e5e7eb',
          200: '#d1d5db',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      dark: {
        surface: {
          0: '#1e293b', // gris azulado oscuro
          50: '#334155',
          100: '#475569',
          200: '#64748b',
          300: '#94a3b8',
          400: '#cbd5e1',
          500: '#d1d5db',
          600: '#e5e7eb',
          700: '#f1f5f9',
          800: '#f8fafc',
          900: '#ffffff',
          950: '#ffffff',
        },
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptorFn])),
    MessageService,
    ConfirmationService,
    providePrimeNG({
      theme: {
        preset: AuraSky,
      },
    }),
  ],
};
