import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import { Category } from "@/type/category.type";

export const categoryService = {
  async list() {
    const { data } = await api.get<ApiResponse<Category[]>>("/categories");
    return data.data;
  },
};
