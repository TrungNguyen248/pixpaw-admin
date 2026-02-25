import Sidebar from "@/components/admin/Sidebar";
import "@/app/globals.css"; // Đảm bảo import tailwind css

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-stone-50 pl-64">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Topbar đơn giản */}
        <header className="h-16 bg-white border-b border-stone-200 flex items-center justify-between px-8 sticky top-0 z-20">
          <div className="text-xs font-bold uppercase tracking-widest text-stone-400">
            Dashboard / Overview
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-[#111] text-white flex items-center justify-center text-xs font-bold">
              AD
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
