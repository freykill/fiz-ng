import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, LoginResponse } from '../../features/auth/models/auth.model';
import { Observable, finalize, map, shareReplay, tap, throwError } from 'rxjs';
import { SessionMonitorService } from './session-monitor.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly baseUrl = environment.apiBaseUrl;
  private http = inject(HttpClient);
  private monitor = inject(SessionMonitorService);
  private renewal$: Observable<string> | null = null;

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, payload);
  }

  // Guarda los tokens en localStorage
  setSession(loginResponse: LoginResponse): void {
    localStorage.setItem('currentSession', JSON.stringify(loginResponse));
  }

  /** Guarda el par nuevo. El backend rota el refresh token: el anterior deja de servir. */
  private setTokens(accessToken: string, refreshToken: string): void {
    const session = localStorage.getItem('currentSession');
    if (session) {
      const parsedSession = JSON.parse(session);
      parsedSession.data.accessToken = accessToken;
      parsedSession.data.refreshToken = refreshToken;
      localStorage.setItem('currentSession', JSON.stringify(parsedSession));
    }
  }

  refreshToken(refreshToken: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/refresh`, { refreshToken });
  }

  /**
   * Renueva la sesión y devuelve el access token nuevo. Si ya hay una renovación en curso
   * la comparte, porque el refresh token solo puede usarse una vez.
   */
  renewSession(): Observable<string> {
    if (this.renewal$) return this.renewal$;

    const current = this.getRefreshToken();
    if (!current) return throwError(() => new Error('No hay refresh token'));

    this.monitor.log('info', 'POST /auth/refresh: pidiendo un par de tokens nuevo');
    this.renewal$ = this.refreshToken(current).pipe(
      map(({ data }) => {
        if (!data?.accessToken || !data?.refreshToken) throw new Error('No se recibió un token nuevo');
        return data;
      }),
      tap({
        next: ({ accessToken, refreshToken }) => {
          this.setTokens(accessToken, refreshToken);
          this.monitor.usedRefreshToken.set(current);
          this.monitor.accessToken.set(accessToken);
          this.monitor.renewals.update((n) => n + 1);
          this.monitor.log('ok', 'Token renovado y refresh token rotado');
        },
        error: () => this.monitor.log('error', 'El servidor rechazó el refresh token'),
      }),
      map(({ accessToken }) => accessToken),
      finalize(() => (this.renewal$ = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.renewal$;
  }

  /** Altera la firma del access token para que la próxima petición reciba 401. Solo demostrativo. */
  corruptAccessToken(): void {
    const session = localStorage.getItem('currentSession');
    if (session) {
      const parsedSession = JSON.parse(session);
      parsedSession.data.accessToken += 'x';
      localStorage.setItem('currentSession', JSON.stringify(parsedSession));
    }
  }

  // Obtiene el accessToken
  getAccessToken(): string | null {
    const session = localStorage.getItem('currentSession');
    if (session) {
      const parsedToken = JSON.parse(session);
      return parsedToken.data.accessToken;
    }
    return null;
  }

  getUser(): { name: string; email: string } | null {
    const session = localStorage.getItem('currentSession');
    if (session) {
      const parsedToken = JSON.parse(session);
      return parsedToken.data.users;
    }
    return null;
  }

  // Obtiene el refreshToken
  getRefreshToken(): string | null {
    const session = localStorage.getItem('currentSession');
    if (session) {
      const parsedSession = JSON.parse(session);
      return parsedSession.data.refreshToken;
    }
    return null;
  }

  // Revoca el refresh token en el backend (cierra sesión)
  logout(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    return this.http.post(`${this.baseUrl}/auth/logout`, { refreshToken });
  }

  clearSession(): void {
    localStorage.removeItem('currentSession');
    this.monitor.reset();
  }

  // Verifica si el usuario está autenticado
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}
