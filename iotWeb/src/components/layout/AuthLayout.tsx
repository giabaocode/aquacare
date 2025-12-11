import React from "react";
import { Outlet } from "react-router-dom";

export const AuthLayout = () => {
  return (
    // Thay 'auth-bg.jpg' bằng tên file ảnh bạn đã copy vào folder public
    <div
      className="min-h-screen w-full flex items-center justify-center bg-cover bg-center bg-no-repeat relative font-sans"
      style={{ backgroundImage: "url('/auth-bg.jpg')" }}
    >
      {/* Lớp phủ đen mờ để text dễ đọc hơn */}
      <div className="absolute inset-0 bg-black/40 z-0" />

      {/* Card kính mờ (Glassmorphism) */}
      <div className="relative z-10 w-full max-w-[420px] mx-4">
        <div className="bg-white/80 backdrop-blur-md rounded-[20px] shadow-2xl border border-white/60 p-8 md:p-10 text-center animate-fade-in">
          <Outlet /> {/* Nơi nội dung Login/Register sẽ hiện ra */}
        </div>
      </div>
    </div>
  );
};
