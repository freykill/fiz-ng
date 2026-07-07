export interface LoginRequest {
  email: string;
  password: string;
}

export interface ResponseError {
  success: boolean;
  message: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    users: {
      idUser: number;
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
