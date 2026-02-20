export interface AccountModel {
  idAccount?: number;
  name: string;
  type: string;
  balance: number;

  createdAt?: string;
  updatedAt?: string;
  idUser?: number;
}
