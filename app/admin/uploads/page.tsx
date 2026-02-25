"use client";
import { useState, useEffect } from "react";
import { adminService } from "@/services/admin.service";
import { Trash2, RefreshCw } from "lucide-react";

export default function UploadsPage() {
  const [uploads, setUploads] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0 });
  const [cleaning, setCleaning] = useState(false);

  const fetchUploads = async () => {
    const res = await adminService.getUploads({ page: 1, limit: 20 });
    setUploads(res.data.data);
    setStats({ total: res.data.total });
  };

  useEffect(() => {
    fetchUploads();
  }, []);

  const handleCleanup = async () => {
    if (!confirm("Xóa vĩnh viễn các file rác (chưa dùng > 24h)?")) return;
    setCleaning(true);
    try {
      const res = await adminService.cleanupUploads();
      alert(`Đã dọn dẹp: ${res.data.deleted_files} files`);
      fetchUploads();
    } catch (e) {
      alert("Lỗi dọn dẹp");
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold uppercase tracking-widest">
            System Uploads
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Total stored files: {stats.total}
          </p>
        </div>
        <button
          onClick={handleCleanup}
          disabled={cleaning}
          className="bg-red-600 text-white px-4 py-2 text-xs font-bold uppercase flex items-center gap-2 hover:bg-red-700 disabled:opacity-50"
        >
          <Trash2 size={16} /> {cleaning ? "Cleaning..." : "Clean Unused Files"}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {uploads.map((file) => (
          <div
            key={file.id}
            className="relative aspect-square border border-stone-200 bg-stone-50 rounded overflow-hidden group"
          >
            <img src={file.url} className="w-full h-full object-contain p-2" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px]">
              <span>{file.is_used ? "✅ Used" : "⚠️ Unused"}</span>
              <span className="text-[9px] opacity-70">
                {new Date(file.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
