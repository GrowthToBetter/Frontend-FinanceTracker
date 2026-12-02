import { WalletType } from "@/type/wallet.type";

export interface DashboardWallet {
  id: number;
  name: string;
  type: WalletType;
  balance: number;
}

export interface DashboardSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  walletsCount: number;
  activeBudgetsCount: number;
  wallets: DashboardWallet[];
}

export interface CashflowItem {
  date: string;
  income: number;
  expense: number;
  net: number;
}
