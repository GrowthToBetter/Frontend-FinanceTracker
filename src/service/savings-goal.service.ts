import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import {
  CreateSavingsGoalPayload,
  SavingsGoal,
  UpdateSavingsGoalPayload,
} from "@/type/savings-goal.type";

export const savingsGoalService = {
  async list() {
    const { data } = await api.get<ApiResponse<SavingsGoal[]>>("/savings-goals");
    return data.data;
  },

  async create(payload: CreateSavingsGoalPayload) {
    const { data } = await api.post<ApiResponse<SavingsGoal>>(
      "/savings-goals",
      payload
    );
    return data.data;
  },

  async update(id: number, payload: UpdateSavingsGoalPayload) {
    const { data } = await api.patch<ApiResponse<SavingsGoal>>(
      `/savings-goals/${id}`,
      payload
    );
    return data.data;
  },

  async remove(id: number) {
    await api.delete(`/savings-goals/${id}`);
  },
};
