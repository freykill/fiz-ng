import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../environments/environment';
import { SessionMonitorService } from '../services/session-monitor.service';
import { authInterceptorFn } from './auth.interceptor';

describe('authInterceptorFn', () => {
  const api = environment.apiBaseUrl;

  beforeEach(() => {
    localStorage.setItem('currentSession', JSON.stringify({ data: { accessToken: 'a1', refreshToken: 'r1' } }));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptorFn])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
  });

  afterEach(() => localStorage.clear());

  it('renueva una sola vez, guarda el refresh token rotado y reintenta las peticiones', () => {
    const http = TestBed.inject(HttpClient);
    const backend = TestBed.inject(HttpTestingController);
    const results: unknown[] = [];

    http.get(`${api}/accounts`).subscribe((r) => results.push(r));
    http.get(`${api}/categories`).subscribe((r) => results.push(r));
    for (const path of ['accounts', 'categories']) {
      backend.expectOne(`${api}/${path}`).flush(null, { status: 401, statusText: 'Unauthorized' });
    }

    const refresh = backend.expectOne(`${api}/auth/refresh`);
    expect(refresh.request.body).toEqual({ refreshToken: 'r1' });
    refresh.flush({ data: { accessToken: 'a2', refreshToken: 'r2' } });

    for (const path of ['accounts', 'categories']) {
      const retry = backend.expectOne(`${api}/${path}`);
      expect(retry.request.headers.get('Authorization')).toBe('Bearer a2');
      retry.flush({ ok: true });
    }

    expect(results.length).toBe(2);
    expect(JSON.parse(localStorage.getItem('currentSession')!).data.refreshToken).toBe('r2');
    expect(TestBed.inject(SessionMonitorService).usedRefreshToken()).toBe('r1');
    backend.verify();
  });
});
