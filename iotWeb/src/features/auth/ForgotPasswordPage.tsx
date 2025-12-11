import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { auth } from "../../lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return toast.warning("Vui lòng nhập email!");

    setLoading(true);
    try {
      // Firebase tự động gửi email chứa link reset password
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      if (response.ok) {
        toast.success("Đã gửi email khôi phục xịn xò!");
        setTimeout(() => navigate("/login"), 3000);
      } else {
        toast.error("Gửi thất bại, vui lòng thử lại.");
      }
    } catch (error: any) {
      if (error.code === "auth/user-not-found") {
        toast.error("Email này chưa được đăng ký!");
      } else {
        toast.error("Lỗi: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-8">
        <h2 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
          AquaCare
        </h2>
        <p className="text-gray-600 font-medium">Khôi phục mật khẩu</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-left">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
            Nhập Email đăng ký
          </label>
          <input
            type="email"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-transparent focus:border-blue-500 outline-none shadow-sm"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg transition-all shadow-blue-500/30 disabled:opacity-70"
        >
          {loading ? "Đang gửi..." : "Lấy Mật Khẩu"}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-200/50">
        <Link
          to="/login"
          className="font-bold text-blue-600 hover:underline flex items-center justify-center gap-2"
        >
          ← Quay lại Đăng nhập
        </Link>
      </div>
    </>
  );
};
