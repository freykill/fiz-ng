export interface TransactionModel {
  idTransaction?: number;
  type: string;
  amount: number;
  description: string;
  transactionDate: string;
  createdAt?: string;
  idUser?: number;
  idAccount: number;
  idCategory: number;
}
