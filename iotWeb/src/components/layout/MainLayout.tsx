import React from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  LineChart,
  Settings,
  User,
  LogOut,
} from "lucide-react";
import clsx from "clsx";

export const MainLayout = () => {
  // Danh sách menu
  const navItems = [
    { label: "Bảng điều khiển", path: "/", icon: LayoutDashboard },
    { label: "Lịch sử & Phân tích", path: "/analytics", icon: LineChart },
    { label: "Cài đặt hệ thống", path: "/settings", icon: Settings },
    { label: "Tài khoản", path: "/account", icon: User },
  ];

  return (
    <div className="flex w-full min-h-screen bg-bg font-sans text-gray-800">
      {/* SIDEBAR CỐ ĐỊNH */}
      <aside className="w-[260px] fixed h-screen bg-white border-r border-gray-200 flex flex-col p-5 shadow-sm z-50">
        {/* Logo AquaCare */}
        <div className="text-3xl font-extrabold mb-10 text-center bg-gradient-to-r from-primary-light to-primary bg-clip-text text-transparent">
          AquaCare
        </div>

        {/* Menu Items */}
        <ul className="flex-grow space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center gap-3 px-5 py-3 rounded-xl font-medium transition-all duration-300",
                    isActive
                      ? "bg-gradient-to-r from-primary-light to-primary text-white shadow-lg shadow-primary/40 translate-x-1"
                      : "text-gray-500 hover:bg-blue-50 hover:text-primary hover:translate-x-1"
                  )
                }
              >
                <item.icon size={20} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Nút Đăng xuất */}
        <div className="pt-5 border-t border-gray-100 mt-5">
          {/* Đổi thẻ a href="#" thành Link to="/login" */}
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-danger font-bold py-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            Đăng xuất
          </Link>
        </div>
      </aside>

      {/* KHUNG NỘI DUNG CHÍNH (Bên phải) */}
      <main className="ml-[260px] w-[calc(100%-260px)] p-8">
        <Outlet /> {/* Nơi nội dung các trang con sẽ hiện ra */}
      </main>
    </div>
  );
};
