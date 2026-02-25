"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Package,
  Image as ImageIcon,
  Ticket,
  LogOut,
  Settings,
} from "lucide-react";

const menuItems = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Customers", href: "/admin/users", icon: Users },
  { name: "Uploads", href: "/admin/uploads", icon: ImageIcon },
  { name: "Vouchers", href: "/admin/vouchers", icon: Ticket },
];

export default function Sidebar() {
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    window.location.href = "/login";
  };

  return (
    <aside className="w-64 bg-[#0a0a0a] text-stone-400 flex flex-col h-screen fixed left-0 top-0 border-r border-white/10">
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <h1 className="text-white text-xl font-black tracking-tighter">
          PIXPAW <span className="text-stone-600 text-xs">ADMIN</span>
        </h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 py-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all duration-200
                ${
                  isActive
                    ? "bg-white text-black font-bold shadow-lg shadow-white/5"
                    : "hover:bg-white/5 hover:text-white"
                }`}
            >
              <item.icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer Sidebar */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <button className="flex items-center gap-3 w-full px-4 py-2 text-sm font-medium hover:text-white transition-colors">
          <Settings size={18} /> Settings
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}
