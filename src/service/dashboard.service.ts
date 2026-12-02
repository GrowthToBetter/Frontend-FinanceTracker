import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import { CashflowItem, DashboardSummary } from "@/type/dashboard.type";

export const dashboardService = {
  async getSummary() {
    const { data } = await api.get<ApiResponse<DashboardSummary>>(
      "/dashboard/summary"
    );
    return data.data;
  },

  async getCashflow() {
    const { data } = await api.get<ApiResponse<CashflowItem[]>>(
      "/dashboard/cashflow"
    );
    return data.data;
  },
};
