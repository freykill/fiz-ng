export interface UserModel {
  idUser: number;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string | null;
  status?: string;
}

/** Campos editables vía `PUT /users/me`. */
export interface UpdateUserRequest {
  name: string;
  email: string;
}
