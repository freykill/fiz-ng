import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const urlPublic = ['/auth/login', '/auth/register', '/auth/refresh'];

// 1. Candado para saber si ya hay una petición de refresh en curso
let isRefreshing = false;

// 2. La "Sala de espera" (Cola) para las peticiones que llegan
const refreshTokenSubject$ = new BehaviorSubject<string | null>(null);

export const authInterceptorFn: HttpInterceptorFn = (request, next) => {

  const authService = inject(AuthService);
  const router = inject(Router);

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

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status !== 401) {
        return throwError(() => error);
      }

      // CASO A: Somos la PRIMERA petición en recibir el 401
      if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject$.next(null); // Ponemos la sala de espera en "pausa"

        const refreshToken = authService.getRefreshToken();

        if (!refreshToken) {
          return logoutAndRedirect(authService, router, error);
        }

        return authService.refreshToken(refreshToken).pipe(
          switchMap((resp: any) => {
            isRefreshing = false;
            const newToken = resp?.data?.accessToken;

            if (!newToken) throw new Error('No se recibió nuevo token');

            authService.setNewAccessToken(newToken);
            refreshTokenSubject$.next(newToken);

            return next(request.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` },
            }));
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
          return next(request.clone({
            setHeaders: { Authorization: `Bearer ${newToken}` },
          }));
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
