export type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";

export type TransactionStatus = "POSTED" | "VOIDED";

export interface Transaction {
  id: number;
  fromWalletId: number;
  toWalletId: number | null;
  categoryId: number | null;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  note: string | null;
  date: string;
}

export interface TransactionPaging {
  page: number;
  size: number;
  total_page: number;
  total_items: number;
}

export interface TransactionListResponse {
  status: number;
  data: Transaction[];
  paging: TransactionPaging;
  message: string;
}

export interface TransactionQuery {
  page?: number;
  size?: number;
  type?: TransactionType;
  status?: TransactionStatus;
  walletId?: number;
}

export interface CreateTransactionPayload {
  fromWalletId: number;
  categoryId?: number;
  type: "INCOME" | "EXPENSE";
  amount: number;
  note?: string;
  date?: string;
}

export interface CreateTransferPayload {
  fromWalletId: number;
  toWalletId: number;
  amount: number;
  note?: string;
  date?: string;
}
