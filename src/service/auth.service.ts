import { api, TOKEN_KEY } from "@/lib/axios";
import {
  ApiResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/type/auth.type";

export const authService = {
  async register(payload: RegisterPayload) {
    const { data } = await api.post<ApiResponse<User>>(
      "/auth/register",
      payload
    );
    return data;
  },

  async login(payload: LoginPayload) {
    const { data } = await api.post<ApiResponse<{ token: string }>>(
      "/auth/login",
      payload
    );
    localStorage.setItem(TOKEN_KEY, data.data.token);
    return data;
  },

  async getMe() {
    const { data } = await api.get<ApiResponse<User>>("/auth/me");
    return data;
  },

  async logout() {
    try {
      await api.delete("/auth/logout");
    } finally {
      localStorage.removeItem(TOKEN_KEY);
    }
  },
};
