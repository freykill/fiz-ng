import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import Aura from '@primeuix/themes/aura';

import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { definePreset } from '@primeuix/themes';
import { authInterceptorFn } from './core/interceptors/auth.interceptor';

// FIZ Brand Preset — basado en el brand guide oficial
const FizPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#7B5BFF', // Purple — color primario FIZ
      600: '#6869FF', // Indigo FIZ
      700: '#5046e5',
      800: '#3b32c4',
      900: '#2d26a6',
      950: '#1a1560',
    },
    colorScheme: {
      light: {
        surface: {
          0:   '#ffffff',
          50:  '#F5F7FA',
          100: '#EDF0F5',
          200: '#e2e8f0',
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
          // ── Escala 0 (más claro) → 950 (más oscuro) ──────────
          // En dark mode: 0=texto blanco, 950=fondo más profundo
          0:   '#ffffff',     // texto principal
          50:  '#e2e8f0',     // texto secundario fuerte
          100: '#A0AEC0',     // texto secundario  — FIZ text-2
          200: '#718096',     // texto muted
          300: '#4A5568',     // texto muy muted   — FIZ text-3
          400: 'oklch(70.7% 0.022 261.325)',  // text    // separadores sutiles
          500: '#252D3D',     // bordes principales — FIZ border
          600: '#1C222E',     // superficies elevadas (popovers) — FIZ elevated
          700: '#151B2B', // tabla     // fondo de tarjetas — FIZ card
          800: '#0F1420', //    // fondo principal   — FIZ surface
          900: '#0D1219',     // fondo alternativo
          950: 'oklch(27.8% 0.033 256.848)',     // fondo más profundo — FIZ bg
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
        preset: FizPreset,
        options: {
          // La app detecta dark mode por prefers-color-scheme (igual que Tailwind v4)
          darkModeSelector: 'system',
          // PrimeNG se inyecta en su propia capa CSS para que las
          // utilities de Tailwind siempre tengan mayor prioridad
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng, utilities',
          },
        },
      },
    }),
  ],
};
