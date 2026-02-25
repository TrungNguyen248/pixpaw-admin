"use client";
import { useState } from "react";
import { adminService } from "@/services/admin.service";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await adminService.login({ email, password });
      // Lưu token
      localStorage.setItem("admin_token", res.data.data.token);
      // Chuyển hướng
      window.location.href = "/admin";
    } catch (err: any) {
      setError("Đăng nhập thất bại. Vui lòng kiểm tra lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
      <div className="bg-white p-10 rounded-xl shadow-2xl w-full max-w-sm border border-stone-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tighter mb-1">PIXPAW</h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">
            Administration
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-md focus:outline-none focus:border-black transition-colors"
              placeholder="admin@pixpaw.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-md focus:outline-none focus:border-black transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="text-red-500 text-xs font-bold">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111] text-white py-3 rounded-md font-bold uppercase tracking-wider text-xs hover:bg-black transition-all flex justify-center items-center gap-2"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
