import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import {
  CreateWalletPayload,
  UpdateWalletPayload,
  Wallet,
} from "@/type/wallet.type";

export const walletService = {
  async list() {
    const { data } = await api.get<ApiResponse<Wallet[]>>("/wallets");
    return data.data;
  },

  async create(payload: CreateWalletPayload) {
    const { data } = await api.post<ApiResponse<Wallet>>("/wallets", payload);
    return data.data;
  },

  async update(id: number, payload: UpdateWalletPayload) {
    const { data } = await api.patch<ApiResponse<Wallet>>(
      `/wallets/${id}`,
      payload
    );
    return data.data;
  },

  async remove(id: number) {
    await api.delete(`/wallets/${id}`);
  },
};
