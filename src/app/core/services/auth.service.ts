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
    localStorage.setItem('accessToken', loginResponse.data.accessToken);
    localStorage.setItem('refreshToken', loginResponse.data.refreshToken);
  }

  // Obtiene el accessToken
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  // Obtiene el refreshToken
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  // Elimina los tokens (cierra sesión)
  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  // Verifica si el usuario está autenticado
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}
