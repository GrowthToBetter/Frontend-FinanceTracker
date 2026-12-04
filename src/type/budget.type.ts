export interface Budget {
  id: number;
  categoryId: number;
  categoryName: string;
  amount: number;
  usedAmount: number;
  percentageUsed: number;
  month: number;
  year: number;
}

export interface CreateBudgetPayload {
  categoryId: number;
  amount: number;
  month: number;
  year: number;
}

export interface UpdateBudgetPayload {
  amount: number;
}
