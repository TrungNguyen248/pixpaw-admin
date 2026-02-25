"use client";
import { useState, useEffect } from "react";
import { adminService } from "@/services/admin.service";
import {
  Search,
  User,
  ShieldCheck,
  ShieldBan,
  MoreHorizontal,
  Loader2,
} from "lucide-react";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loadingId, setLoadingId] = useState<string | null>(null); // Để hiện loading trên nút đang bấm

  const fetchUsers = async () => {
    try {
      const res = await adminService.getUsers({ page, limit: 10, keyword });
      // Kiểm tra cấu trúc data trả về từ API của bạn
      setUsers(res.data.data.data || res.data.data || []);
      setPagination({
        total: res.data.data.total || 0,
        total_pages: res.data.data.total_pages || 1,
      });
    } catch (error) {
      console.error("Lỗi tải danh sách user", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  // Hàm xử lý đổi trạng thái
  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    const confirmMessage =
      newStatus === "disabled"
        ? "Bạn có chắc muốn KHÓA tài khoản này?"
        : "Bạn có chắc muốn MỞ KHÓA tài khoản này?";

    if (!confirm(confirmMessage)) return;

    setLoadingId(id);
    try {
      await adminService.updateUserStatus(id, newStatus);
      // Cập nhật UI ngay lập tức mà không cần fetch lại (Optimistic update)
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: newStatus } : u)),
      );
    } catch (error) {
      alert("Cập nhật thất bại");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-black uppercase tracking-widest text-stone-900">
          Customer Database
        </h1>
        <form onSubmit={handleSearch} className="flex relative">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search name, email..."
            className="border border-stone-300 p-2 pl-3 pr-10 text-sm w-64 focus:outline-none focus:border-black rounded-sm text-stone-900 placeholder:text-stone-400"
          />
          <button className="absolute right-0 top-0 h-full px-3 text-stone-500 hover:text-black">
            <Search size={16} />
          </button>
        </form>
      </div>

      <div className="bg-white border border-stone-200 rounded-sm overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-stone-100 border-b border-stone-200">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-600 tracking-wider">
                User Profile
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-600 tracking-wider">
                Contact Info
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-600 tracking-wider">
                Loyalty Tier
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-600 tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-stone-600 tracking-wider text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => (
              <tr
                key={u.id}
                className="hover:bg-stone-50 transition-colors group"
              >
                {/* User Profile */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-stone-200 rounded-full flex items-center justify-center border border-stone-300">
                      {u.avatar_url ? (
                        <img
                          src={u.avatar_url}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <User size={16} className="text-stone-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-stone-900">
                        {u.full_name || "No Name"}
                      </p>
                      <p className="text-[10px] text-stone-500 font-mono">
                        ID: {u.id.slice(0, 8)}...
                      </p>
                    </div>
                  </div>
                </td>

                {/* Contact Info - Màu đậm hơn */}
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-stone-800">
                    {u.email}
                  </p>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {u.phone || "No phone"}
                  </p>
                  <p className="text-[10px] text-stone-400 mt-1">
                    Joined: {new Date(u.created_at).toLocaleDateString("vi-VN")}
                  </p>
                </td>

                {/* Loyalty */}
                <td className="px-6 py-4">
                  <span className="font-bold text-sm text-stone-900">
                    {u.loyalty_points.toLocaleString()}{" "}
                    <span className="text-[10px] font-normal text-stone-500">
                      pts
                    </span>
                  </span>
                  <span
                    className={`block text-[10px] font-bold uppercase mt-1 w-fit px-2 py-0.5 rounded ${
                      u.current_tier === "gold"
                        ? "bg-yellow-100 text-yellow-700"
                        : u.current_tier === "silver"
                          ? "bg-gray-100 text-gray-700"
                          : "text-stone-400 border border-stone-200"
                    }`}
                  >
                    {u.current_tier}
                  </span>
                </td>

                {/* Status Badge */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                      u.status === "active"
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${u.status === "active" ? "bg-green-600" : "bg-red-600"}`}
                    ></span>
                    {u.status}
                  </span>
                </td>

                {/* Actions Button */}
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleToggleStatus(u.id, u.status)}
                    disabled={loadingId === u.id}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase rounded border transition-all ${
                      u.status === "active"
                        ? "border-red-200 text-red-600 hover:bg-red-50"
                        : "border-green-200 text-green-600 hover:bg-green-50"
                    } disabled:opacity-50`}
                  >
                    {loadingId === u.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : u.status === "active" ? (
                      <ShieldBan size={14} />
                    ) : (
                      <ShieldCheck size={14} />
                    )}
                    {u.status === "active" ? "Block" : "Unlock"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination (Giữ nguyên hoặc thêm UI) */}
      <div className="flex justify-center text-xs text-stone-400">
        Page {page} of {pagination.total_pages}
      </div>
    </div>
  );
}
