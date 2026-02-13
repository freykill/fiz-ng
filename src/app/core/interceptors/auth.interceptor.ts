import { HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import {
  BehaviorSubject,
  Observable,
  throwError,
} from 'rxjs';
import {
  catchError,
  filter,
  switchMap,
  take,
  finalize,
  delay,
} from 'rxjs/operators';


let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export function authInterceptorFn(request: HttpRequest<any>, next: HttpHandlerFn): Observable<any> {
  const authService = inject(AuthService);

  const publicRoutes = ['/auth/login', '/auth/register', '/auth/forgot', '/auth/reset', '/auth/refresh'];
  const isPublic = publicRoutes.some((route) => request.url.includes(route));
  if (isPublic) return next(request);

  const token = authService.getAccessToken();

  if (!token) return next(request);

  const authReq = request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  return next(authReq).pipe(
    delay(1500),
    catchError((err) => {

      if (err?.status !== 401) return throwError(() => err);

      const refreshToken = authService.getRefreshToken();
      if (!refreshToken) {
        authService.logout();
        return throwError(() => err);
      }

      if (isRefreshing) {
        return refreshTokenSubject.pipe(
          filter((t): t is string => t !== null),
          take(1),
          switchMap((newToken) => {
            const retryReq = request.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` },
            });
            return next(retryReq);
          })
        );0
      }

      isRefreshing = true;
      refreshTokenSubject.next(null);

      return authService.refreshToken(refreshToken).pipe(
        switchMap((resp: any) => {

          authService.setNewAccessToken(resp.data.accessToken);

          const newToken = authService.getAccessToken();
          if (!newToken) {
            authService.logout();
            return throwError(() => err);
          }

          refreshTokenSubject.next(newToken);

          const retryReq = request.clone({
            setHeaders: { Authorization: `Bearer ${newToken}` },
          });

          return next(retryReq);
        }),
        catchError((refreshErr) => {
          authService.logout();
          return throwError(() => refreshErr);
        }),
        finalize(() => {
          isRefreshing = false;
        })
      );
    })
  );
}
