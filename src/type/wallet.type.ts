export type WalletType = "CASH" | "BANK" | "EWALLET" | "SAVINGS";

export interface Wallet {
  id: number;
  name: string;
  type: WalletType;
  balance: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateWalletPayload {
  name: string;
  type: WalletType;
  balance: number;
}

export interface UpdateWalletPayload {
  name: string;
  type: WalletType;
}
