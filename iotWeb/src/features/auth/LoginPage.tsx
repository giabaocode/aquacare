import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { auth } from "../../lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState(""); // Firebase cần Email, ko phải username
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.warning("Vui lòng nhập email và mật khẩu!");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Đăng nhập thành công!");
      navigate("/"); // Chuyển về Dashboard
    } catch (error: any) {
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found"
      ) {
        toast.error("Sai email hoặc mật khẩu!");
      } else {
        toast.error("Lỗi đăng nhập: " + error.message);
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
        <p className="text-gray-600 font-medium">Đăng nhập hệ thống</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5 text-left">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
            Email
          </label>
          <input
            type="email"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-transparent focus:border-blue-500 outline-none shadow-sm"
            placeholder="Nhập email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
            Mật khẩu
          </label>
          <input
            type="password"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-transparent focus:border-blue-500 outline-none shadow-sm"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="text-right">
          <Link
            to="/forgot-password"
            className="text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg transition-all shadow-blue-500/30 disabled:opacity-70"
        >
          {loading ? "Đang kiểm tra..." : "Đăng Nhập"}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-200/50">
        <p className="text-gray-600 text-sm">
          Bạn chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-bold text-blue-600 hover:underline"
          >
            Tạo tài khoản mới
          </Link>
        </p>
      </div>
    </>
  );
};
