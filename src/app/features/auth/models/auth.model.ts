export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface ResponseError {
  success: boolean;
  message: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    id_user: number;
    name: string;
    email: string;
  };
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    users: {
      userId: number;
      name: string;
      email: string;
    };
  };
}

export interface Response<T> {
  success: boolean;
  message: string;
  data: T;
}
