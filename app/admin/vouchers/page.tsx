"use client";
import { useState, useEffect } from "react";
import { adminService } from "@/services/admin.service";
import { Trash2, Plus, Tag } from "lucide-react";

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    code: "",
    value: 0,
    type: "percentage",
    usage_limit: 100,
    min_order: 0,
    end_date: "",
  });

  const loadVouchers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getVouchers();
      setVouchers(res.data.data); // Backend trả về array []
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await adminService.deleteVoucher(id);
      loadVouchers(); // Reload list
    } catch (e) {
      alert("Failed to delete");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.createVoucher(formData);
      setShowCreate(false);
      loadVouchers();
      alert("Voucher created!");
    } catch (e) {
      alert("Error creating voucher");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold uppercase tracking-widest">
          Voucher Campaigns
        </h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-black text-white px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-stone-800"
        >
          <Plus size={16} /> Create New
        </button>
      </div>

      {/* CREATE FORM (Simple Toggle) */}
      {showCreate && (
        <div className="bg-stone-50 p-6 border border-stone-200 rounded-sm mb-6 animate-in slide-in-from-top-2">
          <h3 className="font-bold mb-4 text-sm">New Campaign</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Code (e.g., SUMMER20)"
              className="p-2 border"
              required
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
            />
            <select
              className="p-2 border"
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value })
              }
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed_amount">Fixed Amount (VND)</option>
            </select>
            <input
              type="number"
              placeholder="Value (e.g., 10 or 50000)"
              className="p-2 border"
              required
              onChange={(e) =>
                setFormData({ ...formData, value: parseFloat(e.target.value) })
              }
            />
            <input
              type="number"
              placeholder="Usage Limit"
              className="p-2 border"
              required
              onChange={(e) =>
                setFormData({
                  ...formData,
                  usage_limit: parseInt(e.target.value),
                })
              }
            />
            <input
              type="number"
              placeholder="Min Order Value"
              className="p-2 border"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  min_order: parseFloat(e.target.value),
                })
              }
            />
            <input
              type="date"
              className="p-2 border"
              required
              onChange={(e) =>
                setFormData({ ...formData, end_date: e.target.value })
              }
            />
            <div className="col-span-2 flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-black text-white px-6 py-2 text-xs font-bold uppercase"
              >
                Save Campaign
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p>Loading...</p>
        ) : (
          vouchers.map((v) => (
            <div
              key={v.id}
              className="bg-white border border-stone-200 p-5 rounded-sm shadow-sm relative group hover:border-black transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="bg-stone-100 text-stone-600 px-2 py-1 text-[10px] font-bold uppercase rounded flex items-center gap-1">
                  <Tag size={12} /> {v.type}
                </span>
                <button
                  onClick={() => handleDelete(v.id)}
                  className="text-stone-300 hover:text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <h3 className="text-2xl font-black tracking-tight">{v.code}</h3>
              <p className="text-sm text-stone-500 mt-1">
                Giảm{" "}
                <span className="font-bold text-black">
                  {v.value.toLocaleString()}{" "}
                  {v.type === "percentage" ? "%" : "đ"}
                </span>
                {v.min_order > 0 &&
                  ` cho đơn từ ${v.min_order.toLocaleString()}đ`}
              </p>
              <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between text-xs text-stone-400">
                <span>
                  Used: {v.used_count} / {v.usage_limit}
                </span>
                <span>Exp: {new Date(v.end_date).toLocaleDateString()}</span>
              </div>
              {/* Progress Bar */}
              <div className="absolute bottom-0 left-0 h-1 bg-stone-100 w-full">
                <div
                  className="h-full bg-black"
                  style={{
                    width: `${Math.min(100, (v.used_count / v.usage_limit) * 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
