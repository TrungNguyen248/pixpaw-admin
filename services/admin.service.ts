import api from "@/utils/axios";

export interface ProductVariant {
  id?: string;
  sku_code: string;
  size: string;
  color: string;
  image?: string;
  stock_quantity: number;
  price_adjustment: number; // Backend lưu phần chênh lệch
  // UI helper (không gửi lên server)
  ui_price?: number; // Giá cuối = BasePrice + Adjustment
}

export interface Product {
  id?: string;
  name: string;
  slug: string;
  description: string;
  category_id: number;
  base_price: number;
  images: string[]; // JSON array
  is_active: boolean;
  is_customizable: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  variants: ProductVariant[];
}

export interface ProductParams {
  page?: number;
  limit?: number;
  search?: string; // Backend dùng 'search'
  category_id?: number;
  min_price?: number;
  max_price?: number;
  color?: string;
  is_best_seller?: boolean;
  is_new?: boolean;
  sort?: string; // price_asc, price_desc, newest...
}

export interface PagingData {
  page: number;
  limit: number;
  total: number;
  total_page: number;
}

export interface ProductListResponse {
  items: Product[];
  paging: PagingData;
}

export const adminService = {
  // --- AUTH ---
  login: (data: any) => api.post("/auth/login", data),

  // --- STATS ---
  getDashboardStats: () => api.get("/admin/stats/dashboard"),
  getRevenueChart: () => api.get("/admin/stats/revenue"),

  // --- ORDERS ---
  getOrders: (params: any) => api.get("/admin/orders", { params }),
  getOrderDetail: (id: string) => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id: string, status: string) =>
    api.put(`/admin/orders/${id}/status`, { status }),

  // --- PRODUCTS ---
  getProducts: async (params: ProductParams) => {
    return api.get<any>("/products", { params });
  },
  getCategories: async () => api.get("/categories"),
  getProductById: async (id: string) => api.get(`/admin/products/${id}`),
  createProduct: (data: any) => api.post("/admin/products", data),
  updateProduct: (id: string, data: any) =>
    api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),

  // --- USERS ---
  // Lưu ý: Router Go của bạn định nghĩa group /users lồng trong admin -> /api/v1/admin/users/users
  getUsers: (params: any) => api.get("/admin/users", { params }),
  getUserDetail: (id: string) => api.get(`/admin/users/${id}`),
  updateUserStatus: async (id: string, status: "active" | "disabled") => {
    // Gọi API POST /api/v1/admin/users/:id như đã cấu hình ở Backend
    return api.put(`/admin/users/${id}`, { status });
  },
  // --- UPLOADS ---
  getUploads: (params: any) => api.get("/admin/uploads", { params }),
  cleanupUploads: () => api.post("/admin/uploads/cleanup"),

  // --- VOUCHERS ---
  getVouchers: () => api.get("/admin/vouchers"),
  createVoucher: (data: any) => api.post("/admin/vouchers", data),
  updateVoucher: (id: string, data: any) =>
    api.put(`/admin/vouchers/${id}`, data),
  deleteVoucher: (id: string) => api.delete(`/admin/vouchers/${id}`),
};
