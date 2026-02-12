import { inject, Injectable } from '@angular/core';
import { HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { Observable, switchMap, catchError, of, throwError } from 'rxjs';

export function authInterceptorFn(request: HttpRequest<any>, next: HttpHandlerFn) {
  const authService = inject(AuthService);
  const publicRoutes = ['/auth/login', '/auth/register', '/auth/forgot', '/auth/reset', '/auth/refresh'];
  const isPublic = publicRoutes.some((route) => request.url.includes(route));
  if (isPublic) {
    return next(request);
  }
  const token = authService.getAccessToken();
  if (token) {
    const authReq = request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
    return next(authReq).pipe(
      catchError((err) => {
        // Si es 401, intenta refresh
        if (err.status === 401) {
          debugger;
          const refreshToken = authService.getRefreshToken();
          if (refreshToken) {
            return authService.refreshToken(refreshToken).pipe(
              switchMap((resp: any) => {
                authService.setSession(resp);
                const newToken = authService.getAccessToken();
                const retryReq = request.clone({
                  setHeaders: { Authorization: `Bearer ${newToken}` },
                });
                return next(retryReq);
              }),
              catchError(() => {
                authService.logout();
                return throwError(() => err); // 👈 error real
              }),
            );
          }
        }
        return throwError(() => err); // 👈 error real
      }),
    );
  }
  return next(request);
}
