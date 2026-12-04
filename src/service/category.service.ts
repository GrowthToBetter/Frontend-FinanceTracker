import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import { Category, CategoryPayload } from "@/type/category.type";

export const categoryService = {
  async list() {
    const { data } = await api.get<ApiResponse<Category[]>>("/categories");
    return data.data;
  },

  async create(payload: CategoryPayload) {
    const { data } = await api.post<ApiResponse<Category>>(
      "/categories",
      payload
    );
    return data.data;
  },

  async update(id: number, payload: CategoryPayload) {
    const { data } = await api.patch<ApiResponse<Category>>(
      `/categories/${id}`,
      payload
    );
    return data.data;
  },

  async remove(id: number) {
    await api.delete(`/categories/${id}`);
  },
};
