import axios from "axios";
import { store } from "@/store/store"; // Import Redux Store để logout
import { logout } from "@/store/features/authSlice";

const apiPrivate = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// 1. REQUEST INTERCEPTOR: Tự động đính kèm Token
apiPrivate.interceptors.request.use(
  (config) => {
    // Ưu tiên lấy từ Redux Store (nếu dùng Redux Persist)
    // Hoặc lấy trực tiếp từ localStorage cho chắc chắn
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 2. RESPONSE INTERCEPTOR: Xử lý lỗi 401 (Unauthorized)
apiPrivate.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token hết hạn hoặc không hợp lệ
      if (typeof window !== "undefined") {
        // Xóa token
        localStorage.removeItem("token");

        // Dispatch action Logout của Redux để xóa state
        store.dispatch(logout());

        // Redirect về trang Login
        // Kiểm tra xem đang ở trang Admin hay User để redirect đúng chỗ
        if (window.location.pathname.startsWith("/admin")) {
          window.location.href = "/admin/login"; // Nếu tách riêng trang login admin
        } else {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

export default apiPrivate;
