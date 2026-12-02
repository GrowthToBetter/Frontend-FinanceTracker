import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import {
  CreateTransactionPayload,
  CreateTransferPayload,
  Transaction,
  TransactionListResponse,
  TransactionQuery,
} from "@/type/transaction.type";

function generateIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const transactionService = {
  async list(params: TransactionQuery = {}) {
    const { data } = await api.get<TransactionListResponse>("/transactions", {
      params,
    });
    return data;
  },

  async create(payload: CreateTransactionPayload) {
    const { data } = await api.post<ApiResponse<Transaction>>(
      "/transactions",
      payload,
      {
        headers: { "Idempotency-Key": generateIdempotencyKey() },
      }
    );
    return data.data;
  },

  async transfer(payload: CreateTransferPayload) {
    const { data } = await api.post<ApiResponse<Transaction>>(
      "/transactions/transfer",
      payload,
      {
        headers: { "Idempotency-Key": generateIdempotencyKey() },
      }
    );
    return data.data;
  },

  async voidTransaction(id: number) {
    const { data } = await api.post<ApiResponse<{ id: number; status: string }>>(
      `/transactions/${id}/void`
    );
    return data.data;
  },
};
