"use client";
import { useEffect, useState } from "react";
import { adminService } from "@/services/admin.service";
import {
  ArrowUpRight,
  DollarSign,
  Package,
  Users,
  HardDrive,
} from "lucide-react";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    adminService.getDashboardStats().then((res) => setStats(res.data));
    adminService.getRevenueChart().then((res) => setChartData(res.data));
  }, []);

  return (
    <div className="space-y-8">
      {/* 1. Header Section */}
      <div>
        <h2 className="text-2xl font-bold text-[#111]">Performance Overview</h2>
        <p className="text-stone-500 text-sm">
          Welcome back, here's what's happening today.
        </p>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          label="Total Revenue"
          value={stats?.revenue?.toLocaleString() + " đ"}
          trend="+12.5%"
          icon={DollarSign}
        />
        <StatCard
          label="Total Orders"
          value={stats?.orders}
          trend="+5.2%"
          icon={Package}
        />
        <StatCard
          label="New Customers"
          value={stats?.users}
          trend="+8.1%"
          icon={Users}
        />
        <StatCard
          label="Storage Used"
          value={stats?.total_files + " Files"}
          trend="Cloudinary"
          icon={HardDrive}
        />
      </div>

      {/* 3. Charts & Activity */}
      <div className="grid grid-cols-3 gap-6 h-[400px]">
        {/* Revenue Chart */}
        <div className="col-span-2 bg-white p-6 rounded-lg border border-stone-100 shadow-sm">
          <h3 className="font-bold text-sm uppercase tracking-wide mb-6">
            Revenue Analytics
          </h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={chartData}>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: "#999" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#f5f5f4" }}
                contentStyle={{
                  background: "#111",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Bar
                dataKey="total"
                fill="#111"
                radius={[4, 4, 0, 0]}
                barSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity (Mockup) */}
        <div className="bg-[#111] text-white p-6 rounded-lg shadow-lg">
          <h3 className="font-bold text-sm uppercase tracking-wide mb-6 text-stone-400">
            System Status
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm border-b border-white/10 pb-3">
              <span>Server Status</span>
              <span className="text-green-400 font-bold flex items-center gap-2">
                ● Online
              </span>
            </div>
            <div className="flex justify-between items-center text-sm border-b border-white/10 pb-3">
              <span>Pending Orders</span>
              <span className="text-yellow-400 font-bold">24 Orders</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b border-white/10 pb-3">
              <span>Disk Usage</span>
              <span>45%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, trend, icon: Icon }: any) {
  return (
    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-stone-50 rounded-md text-[#111]">
          <Icon size={20} />
        </div>
        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded flex items-center gap-1">
          {trend} <ArrowUpRight size={12} />
        </span>
      </div>
      <div>
        <p className="text-stone-500 text-xs font-medium uppercase tracking-wide">
          {label}
        </p>
        <h3 className="text-2xl font-black text-[#111] mt-1">
          {value || "..."}
        </h3>
      </div>
    </div>
  );
}
