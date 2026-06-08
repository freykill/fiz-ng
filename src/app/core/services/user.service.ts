import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ResponseGeneric } from '../common/response.model';
import { UpdateUserRequest, UserModel } from '../../features/auth/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly baseUrl = environment.apiBaseUrl;
  private http = inject(HttpClient);

  /** GET /users/me — usuario autenticado. */
  getMe(): Observable<ResponseGeneric<UserModel>> {
    return this.http.get<ResponseGeneric<UserModel>>(`${this.baseUrl}/users/me`);
  }

  /** PUT /users/me — actualiza solo name y email. */
  updateMe(payload: UpdateUserRequest): Observable<ResponseGeneric<UserModel>> {
    return this.http.put<ResponseGeneric<UserModel>>(`${this.baseUrl}/users/me`, payload);
  }
}
