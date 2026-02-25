"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { adminService } from "@/services/admin.service";
import {
  Eye,
  ChevronLeft,
  ChevronRight,
  Search,
  PauseCircle,
  PlayCircle,
  RefreshCw,
} from "lucide-react";
import { format } from "date-fns"; // Cần cài date-fns hoặc dùng hàm format tay

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [activeStatus, setActiveStatus] = useState("ALL");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });

  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Debounce search (Optional, ở đây làm đơn giản)
  const fetchOrders = useCallback(
    async (isBackground = false) => {
      if (!isBackground) setLoading(true);
      try {
        const res = await adminService.getOrders({
          page,
          limit: 10,
          status: activeStatus === "ALL" ? "" : activeStatus,
          keyword: keyword,
        });

        // Backend trả về: { data: { items: [], paging: {} } } hoặc { data: [] } tùy cấu trúc
        // Giả sử cấu trúc chuẩn bạn đang dùng là res.data.data.items
        const data = res.data.data || res.data;
        setOrders(res.data.data.data);

        if (data.paging) {
          setPagination({
            total: res.data.data.total,
            total_pages: res.data.data.total_pages,
          });
        }
        setLastUpdated(new Date());
      } catch (error) {
        console.error(error);
      } finally {
        if (!isBackground) setLoading(false);
      }
    },
    [page, activeStatus, keyword],
  );

  useEffect(() => {
    fetchOrders(false);
  }, [fetchOrders]); // Khi page hoặc status đổi thì fetch lại

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isAutoRefresh) {
      interval = setInterval(() => {
        // Chỉ auto refresh khi đang ở trang 1 và không có search keyword (để tránh làm phiền lúc đang tìm kiếm)
        if (page === 1 && !keyword) {
          fetchOrders(true); // true = silent refresh
        }
      }, 15000); // 15 giây
    }

    return () => clearInterval(interval);
  }, [isAutoRefresh, fetchOrders, page, keyword]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset về trang 1 khi search
    fetchOrders();
  };

  const statusColors: any = {
    pending: "bg-yellow-100 text-yellow-800",
    paid: "bg-blue-50 text-blue-600",
    confirmed: "bg-blue-100 text-blue-800",
    shipping: "bg-purple-100 text-purple-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between gap-4 items-end md:items-center">
        <h1 className="text-xl font-bold uppercase tracking-widest text-stone-600">
          Order Management
        </h1>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-[10px] text-stone-400">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
          {/* Nút bật/tắt Auto Refresh */}
          <button
            onClick={() => setIsAutoRefresh(!isAutoRefresh)}
            className={`flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded border transition-colors ${
              isAutoRefresh
                ? "bg-green-50 text-green-600 border-green-200"
                : "bg-stone-100 text-stone-500 border-stone-200"
            }`}
          >
            {isAutoRefresh ? (
              <PauseCircle size={10} />
            ) : (
              <PlayCircle size={10} />
            )}
            {isAutoRefresh ? "Auto: ON (15s)" : "Auto: PAUSED"}
          </button>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => fetchOrders(false)}
            className="p-2 bg-white border border-stone-200 text-stone-500 hover:text-black hover:border-black transition-colors"
            title="Refresh List"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            className="flex w-full md:w-auto text-stone-600"
          >
            <input
              type="text"
              placeholder="Search ID or Phone..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-black w-full md:w-64"
            />
            <button
              type="submit"
              className="bg-black text-white px-3 py-2 hover:bg-stone-800"
            >
              <Search size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-stone-100">
        {[
          "ALL",
          "pending",
          "confirmed",
          "shipping",
          "completed",
          "cancelled",
        ].map((status) => (
          <button
            key={status}
            onClick={() => {
              setActiveStatus(status);
              setPage(1);
            }}
            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider transition-all relative
            ${activeStatus === status ? "text-black" : "text-stone-600 hover:text-stone-600"}
            `}
          >
            {status}
            {activeStatus === status && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-black"></span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded border border-stone-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 tracking-wider">
                Customer
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 tracking-wider">
                Items
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 tracking-wider">
                Total
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-500 tracking-wider text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-sm text-stone-600"
                >
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-sm text-stone-600"
                >
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-stone-50 transition-colors group"
                >
                  <td className="px-6 py-4 font-mono text-xs text-stone-500">
                    #{order.id.slice(0, 8)}...
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-stone-600">
                    {order.user_id ? order.user.full_name : order.shipping_name}
                    <div className="text-xs font-normal text-stone-600">
                      {order.shipping_phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-stone-600">
                    {order.items?.length || 0} items
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-stone-600">
                    {order.final_amount?.toLocaleString()} đ
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider ${statusColors[order.status] || "bg-gray-100"}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="inline-flex items-center gap-2 text-stone-600 hover:text-[#111] transition-colors"
                    >
                      <Eye size={16} />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center pt-4">
        <span className="text-xs text-stone-500">
          Page {page} of {pagination.total_pages}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 border border-stone-200 bg-stone-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} className="text-black" />
          </button>
          <button
            onClick={() =>
              setPage((p) => Math.min(pagination.total_pages, p + 1))
            }
            disabled={page === pagination.total_pages}
            className="p-2 border border-stone-200 bg-stone-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} className="text-black" />
          </button>
        </div>
      </div>
    </div>
  );
}
