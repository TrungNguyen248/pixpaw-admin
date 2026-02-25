"use client";
import { useState } from "react";
import { Upload, Trash2, Plus } from "lucide-react";
import { adminService } from "@/services/admin.service";

export default function AssetsPage() {
  const [assets, setAssets] = useState<string[]>([
    "https://konvajs.org/assets/lion.png",
    "https://konvajs.org/assets/yoda.jpg",
  ]); // Mock

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Gọi API upload
      // const res = await adminService.uploadAsset(file, "sticker");
      alert("Upload feature would call API here");
      setAssets([...assets, URL.createObjectURL(file)]); // Mock UI update
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold uppercase tracking-widest">
          Assets Library
        </h1>
        <label className="bg-black text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-stone-800 flex items-center gap-2">
          <Plus size={16} /> Upload New
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleUpload}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {assets.map((src, idx) => (
          <div
            key={idx}
            className="group relative aspect-square bg-white border border-stone-200 rounded flex items-center justify-center p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <img src={src} className="max-w-full max-h-full object-contain" />

            {/* Overlay Action */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded">
              <button className="text-white hover:text-red-400 p-2">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
