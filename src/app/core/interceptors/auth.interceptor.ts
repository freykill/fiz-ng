import { HttpErrorResponse, HttpEvent, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, filter, switchMap, take, tap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { SessionMonitorService } from '../services/session-monitor.service';
import { environment } from '../../../environments/environment';

const urlPublic = ['/auth/login', '/auth/refresh'];

// 1. Candado para saber si ya hay una petición de refresh en curso
let isRefreshing = false;

// 2. La "Sala de espera" (Cola) para las peticiones que llegan
const refreshTokenSubject$ = new BehaviorSubject<string | null>(null);

export const authInterceptorFn: HttpInterceptorFn = (request, next) => {

  const authService = inject(AuthService);
  const router = inject(Router);
  const monitor = inject(SessionMonitorService);

  if (urlPublic.some(url => request.url.includes(url))) {
    return next(request);
  }

  const token = authService.getAccessToken();
  let authReq = request;
  if (token) {
    authReq = request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  const retry = (newToken: string) =>
    track(next(request.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } })), request, monitor, 'Reintento');

  return track(next(authReq), request, monitor).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status !== 401) {
        return throwError(() => error);
      }

      // CASO A: Somos la PRIMERA petición en recibir el 401
      if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject$.next(null); // Ponemos la sala de espera en "pausa"

        if (!authService.getRefreshToken()) {
          return logoutAndRedirect(authService, router, error);
        }

        return authService.renewSession().pipe(
          switchMap((newToken) => {
            isRefreshing = false;
            refreshTokenSubject$.next(newToken);
            return retry(newToken);
          }),
          catchError((refreshError) => {
            isRefreshing = false;
            refreshTokenSubject$.next('REFRESH_FAILED');
            return logoutAndRedirect(authService, router, refreshError);
          })
        );
      }

      return refreshTokenSubject$.pipe(
        filter(newToken => newToken !== null),
        take(1),
        switchMap((newToken) => {
          if (newToken === 'REFRESH_FAILED') {
            return throwError(() => new Error('Refresh token falló'));
          }
          return retry(newToken);
        })
      );
    })
  );
};

// Función auxiliar para centralizar el cierre de sesión
function logoutAndRedirect(authService: AuthService, router: Router, error: any) {
  authService.clearSession();
  router.navigate(['/auth/login']);
  return throwError(() => error);
}

/** Anota en la bitácora el resultado de cada petición. */
function track(
  response$: Observable<HttpEvent<unknown>>,
  request: HttpRequest<unknown>,
  monitor: SessionMonitorService,
  prefix = '',
): Observable<HttpEvent<unknown>> {
  const path = request.url.replace(environment.apiBaseUrl, '').split('?')[0];
  const label = `${prefix ? prefix + ': ' : ''}${request.method} ${path}`;

  return response$.pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) monitor.log('ok', `${label} → ${event.status}`);
      },
      error: (error: HttpErrorResponse) =>
        monitor.log(error.status === 401 ? 'warn' : 'error', `${label} → ${error.status}`),
    }),
  );
}
