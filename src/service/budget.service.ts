import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import {
  Budget,
  CreateBudgetPayload,
  UpdateBudgetPayload,
} from "@/type/budget.type";

export const budgetService = {
  async list() {
    const { data } = await api.get<ApiResponse<Budget[]>>("/budgets");
    return data.data;
  },

  async create(payload: CreateBudgetPayload) {
    const { data } = await api.post<ApiResponse<Budget>>("/budgets", payload);
    return data.data;
  },

  async update(id: number, payload: UpdateBudgetPayload) {
    const { data } = await api.patch<ApiResponse<Budget>>(
      `/budgets/${id}`,
      payload
    );
    return data.data;
  },

  async remove(id: number) {
    await api.delete(`/budgets/${id}`);
  },
};
