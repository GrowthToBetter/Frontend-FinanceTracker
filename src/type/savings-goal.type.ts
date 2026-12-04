export interface SavingsGoal {
  id: number;
  walletId: number | null;
  name: string;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  percentageAchieved: number;
  isAchieved: boolean;
  deadline: string | null;
  createdAt?: string;
}

export interface CreateSavingsGoalPayload {
  name: string;
  targetAmount: number;
  currentAmount?: number;
  walletId?: number;
  deadline?: string;
}

export interface UpdateSavingsGoalPayload {
  name?: string;
  targetAmount?: number;
  currentAmount?: number;
  walletId?: number | null;
  deadline?: string | null;
}
