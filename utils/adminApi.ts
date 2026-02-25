import axios from "axios";

const adminApi = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1/admin", // Endpoint riêng cho admin
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor: Tự động đính kèm Token Admin vào mỗi request
adminApi.interceptors.request.use(
  (config) => {
    // Giả sử bạn lưu token admin ở localStorage 'admin_token'
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("admin_token")
        : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor: Xử lý lỗi (VD: 401 -> Đá về trang login admin)
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default adminApi;
