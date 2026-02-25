import api from "@/utils/axios"; // Instance axios thường (cho public)
import apiPrivate from "@/utils/axiosPrivate"; // Instance axios có đính kèm Bearer Token

export const authService = {
  // 1. API Login
  login: async (data: any) => {
    // Backend trả về: { code: 200, message: "...", data: { token: "..." } }
    return api.post("/auth/login", data);
  },

  // 2. API Đăng ký
  register: async (data: any) => {
    return api.post("/auth/register", data);
  },

  // 3. API Lấy thông tin User (Cần Token)
  getProfile: async () => {
    // Backend trả về thông tin user
    return apiPrivate.get("/user/profile");
  },
};
