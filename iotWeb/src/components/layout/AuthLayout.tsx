import React from "react";
import { Outlet } from "react-router-dom";

export const AuthLayout = () => {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center bg-cover bg-center bg-no-repeat relative font-sans"
      style={{ backgroundImage: "url('/auth-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/40 z-0" />

      <div className="relative z-10 w-full max-w-[420px] mx-4">
        <div className="bg-white/80 backdrop-blur-md rounded-[20px] shadow-2xl border border-white/60 p-8 md:p-10 text-center animate-fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
