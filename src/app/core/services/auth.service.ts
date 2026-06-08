import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '../../features/auth/models/auth.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly baseUrl = environment.apiBaseUrl;
  private http = inject(HttpClient);

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, payload);
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/auth/register`, payload);
  }

  // Guarda los tokens en localStorage
  setSession(loginResponse: LoginResponse): void {
    localStorage.setItem('currentSession', JSON.stringify(loginResponse));
  }

  setNewAccessToken(accessToken: string): void {
    const session = localStorage.getItem('currentSession');
    if (session) {
      const parsedSession = JSON.parse(session);
      parsedSession.data.accessToken = accessToken;
      localStorage.setItem('currentSession', JSON.stringify(parsedSession));
    }
  }

  refreshToken(refreshToken: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/refresh`, { refreshToken });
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
  }

  // Verifica si el usuario está autenticado
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}
