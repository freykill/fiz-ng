export interface ResponseGeneric<T> {
  success: boolean;
  message: string;
  data?: T;
}
