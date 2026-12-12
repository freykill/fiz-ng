import { DatePipe, JsonPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { DrawerModule } from 'primeng/drawer';

import { environment } from '../../../../../environments/environment';
import { AuthService } from '../../../../core/services/auth.service';
import { SessionEventKind, SessionMonitorService } from '../../../../core/services/session-monitor.service';

@Component({
  selector: 'app-session-indicator',
  imports: [DatePipe, JsonPipe, DrawerModule],
  templateUrl: './session-indicator.html',
})
export class SessionIndicatorComponent {
  private auth = inject(AuthService);
  private http = inject(HttpClient);
  readonly monitor = inject(SessionMonitorService);

  readonly open = signal(false);
  readonly busy = signal(false);
  private readonly now = signal(Date.now());
  private readonly token = signal(this.auth.getAccessToken());

  readonly payload = computed(() => decodeJwtPart(this.token(), 1));
  readonly header = computed(() => decodeJwtPart(this.token(), 0));

  readonly secondsLeft = computed(() => {
    const exp = this.payload()?.['exp'];
    return typeof exp === 'number' ? Math.max(0, Math.floor(exp - this.now() / 1000)) : 0;
  });

  readonly countdown = computed(() => {
    const total = this.secondsLeft();
    if (!total) return 'vencido';
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  });

  readonly tone = computed(() => {
    const seconds = this.secondsLeft();
    if (seconds > 120) return 'text-teal-600 dark:text-teal-400';
    return seconds > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400';
  });

  readonly dot: Record<SessionEventKind, string> = {
    ok: 'bg-teal-500',
    warn: 'bg-amber-500',
    error: 'bg-rose-500',
    info: 'bg-indigo-500',
  };

  constructor() {
    const timer = setInterval(() => {
      this.now.set(Date.now());
      this.token.set(this.auth.getAccessToken());
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  forceRenewal(): void {
    this.busy.set(true);
    this.auth.renewSession().subscribe({
      next: (token) => {
        this.token.set(token);
        this.now.set(Date.now());
        this.busy.set(false);
      },
      error: () => this.busy.set(false),
    });
  }

  /** Invalida el access token y hace una petición: se ve el 401, la renovación y el reintento. */
  simulateExpiredToken(): void {
    this.busy.set(true);
    this.auth.corruptAccessToken();
    this.monitor.log('info', 'Simulación: se alteró el access token');
    this.http.get(`${environment.apiBaseUrl}/categories`).subscribe({
      next: () => this.busy.set(false),
      error: () => this.busy.set(false),
    });
  }

  reuseOldToken(): void {
    const used = this.monitor.usedRefreshToken();
    if (!used) return;
    this.busy.set(true);
    this.monitor.log('info', 'Simulación: se reenvía un refresh token ya usado');
    this.auth.refreshToken(used).subscribe({
      next: () => {
        this.monitor.log('error', 'El servidor aceptó un token usado (no debería)');
        this.busy.set(false);
      },
      error: (error: HttpErrorResponse) => {
        const rejected = error.status === 401;
        this.monitor.log(
          rejected ? 'ok' : 'error',
          rejected ? 'Rechazado con 401: cada refresh token sirve una sola vez' : `Falló la prueba (${error.status})`,
        );
        this.busy.set(false);
      },
    });
  }
}

function decodeJwtPart(token: string | null, index: 0 | 1): Record<string, unknown> | null {
  const part = token?.split('.')[index];
  if (!part) return null;
  try {
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}
