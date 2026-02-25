"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { adminService, Product, PagingData } from "@/services/admin.service";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Box,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // State quản lý bộ lọc
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10, // Mặc định 10 item/trang
    search: "",
  });

  // State lưu metadata phân trang từ server
  const [paging, setPaging] = useState<PagingData>({
    page: 1,
    limit: 10,
    total: 0,
    total_page: 1,
  });

  // Debounce search state (để input mượt hơn)
  const [searchInput, setSearchInput] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Gọi API với các tham số hiện tại
      const res = await adminService.getProducts({
        page: filters.page,
        limit: filters.limit,
        search: filters.search,
      });

      // Cấu trúc response: { code: 200, message: "...", data: { items: [], paging: {} } }
      const responseData = res.data.data;

      if (responseData) {
        setProducts(responseData.items || []);
        setPaging(
          responseData.paging || {
            page: 1,
            limit: 10,
            total: 0,
            total_page: 1,
          },
        );
      }
    } catch (error) {
      console.error("Lỗi tải sản phẩm:", error);
    } finally {
      setLoading(false);
    }
  };

  // Gọi API khi filters thay đổi
  useEffect(() => {
    fetchProducts();
  }, [filters]);

  // Xử lý tìm kiếm (Enter hoặc bấm nút)
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, page: 1, search: searchInput })); // Reset về trang 1 khi tìm kiếm
  };

  // Xử lý chuyển trang
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= paging.total_page) {
      setFilters((prev) => ({ ...prev, page: newPage }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-xl font-bold uppercase tracking-widest text-stone-800">
          Products ({paging.total})
        </h1>

        <div className="flex gap-3 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              className="w-full border border-stone-200 pl-3 pr-10 py-2 text-sm focus:outline-none focus:border-black transition-colors"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-0 top-0 h-full px-3 text-stone-400 hover:text-black"
            >
              <Search size={16} />
            </button>
          </form>

          <Link
            href="/admin/products/create"
            className="bg-[#111] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-stone-800 transition-colors"
          >
            <Plus size={16} /> Thêm mới
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 rounded-sm overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 w-16">
                Image
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500">
                Name
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500">
                Category
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500">
                Price
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500">
                Tags
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-stone-400"
                >
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-stone-400"
                >
                  Không tìm thấy sản phẩm nào.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-stone-50 transition-colors group"
                >
                  {/* Cột hình ảnh */}
                  <td className="px-6 py-4">
                    <div className="w-10 h-10 bg-stone-100 rounded border border-stone-200 overflow-hidden flex items-center justify-center">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Box size={16} className="text-stone-300" />
                      )}
                    </div>
                  </td>

                  {/* Cột tên & slug */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-stone-800 line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-[10px] text-stone-400 font-mono">
                      {product.slug}
                    </p>
                  </td>

                  {/* Cột danh mục */}
                  <td className="px-6 py-4 text-xs font-medium text-stone-600">
                    {product.category_name || "N/A"}
                  </td>

                  {/* Cột giá */}
                  <td className="px-6 py-4 text-sm font-bold text-stone-500">
                    {product.base_price.toLocaleString()} đ
                  </td>

                  {/* Cột Tags (New / Best Seller) */}
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {product.is_new && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-bold uppercase rounded">
                          New
                        </span>
                      )}
                      {product.is_best_seller && (
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[9px] font-bold uppercase rounded">
                          Hot
                        </span>
                      )}
                      {!product.is_new && !product.is_best_seller && (
                        <span className="text-stone-400 text-[10px]">-</span>
                      )}
                    </div>
                  </td>

                  {/* Cột hành động */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="p-2 text-stone-400 hover:text-black transition-colors"
                      >
                        <Edit size={16} />
                      </Link>
                      <button className="p-2 text-stone-400 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center pt-2">
        <span className="text-xs text-stone-500">
          Hiển thị trang {paging.page} / {paging.total_page}
        </span>

        <div className="flex gap-2">
          <button
            onClick={() => handlePageChange(paging.page - 1)}
            disabled={paging.page === 1}
            className="flex items-center justify-center w-8 h-8 border border-stone-200 rounded hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Hiển thị số trang đơn giản */}
          {Array.from({ length: paging.total_page }, (_, i) => i + 1).map(
            (p) => {
              // Logic ẩn bớt trang nếu quá nhiều (optional visual improvement)
              if (
                paging.total_page > 7 &&
                Math.abs(p - paging.page) > 2 &&
                p !== 1 &&
                p !== paging.total_page
              ) {
                if (Math.abs(p - paging.page) === 3)
                  return (
                    <span key={p} className="px-1 text-xs self-center">
                      ...
                    </span>
                  );
                return null;
              }

              return (
                <button
                  key={p}
                  onClick={() => handlePageChange(p)}
                  className={`w-8 h-8 text-xs font-bold rounded border transition-colors
                            ${
                              p === paging.page
                                ? "bg-black text-white border-black"
                                : "bg-white text-stone-600 border-stone-200 hover:border-black"
                            }
                        `}
                >
                  {p}
                </button>
              );
            },
          )}

          <button
            onClick={() => handlePageChange(paging.page + 1)}
            disabled={paging.page === paging.total_page}
            className="flex items-center justify-center w-8 h-8 border border-stone-200 rounded hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
