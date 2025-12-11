import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// 1. Import Firebase
import { auth } from "../../lib/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.username) {
      toast.warning("Vui lòng điền đủ thông tin!");
      return;
    }

    setLoading(true);
    try {
      // 2. Gọi hàm tạo tài khoản của Firebase
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      // 3. Cập nhật tên hiển thị (username) cho user
      await updateProfile(userCredential.user, {
        displayName: formData.username,
      });

      toast.success("Đăng ký thành công! Đang chuyển hướng...");
      setTimeout(() => navigate("/"), 1500); // Vào thẳng Dashboard
    } catch (error: any) {
      // Xử lý lỗi thường gặp
      if (error.code === "auth/email-already-in-use") {
        toast.error("Email này đã được sử dụng!");
      } else if (error.code === "auth/weak-password") {
        toast.error("Mật khẩu phải có ít nhất 6 ký tự!");
      } else {
        toast.error("Lỗi đăng ký: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-6">
        <h2 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
          AquaCare
        </h2>
        <p className="text-gray-600 font-medium">Tạo tài khoản mới</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4 text-left">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1 ml-1 uppercase">
            Tên hiển thị
          </label>
          <input
            type="text"
            name="username"
            placeholder="Ví dụ: Admin User"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-transparent focus:border-blue-500 outline-none shadow-sm"
            value={formData.username}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1 ml-1 uppercase">
            Email
          </label>
          <input
            type="email"
            name="email"
            placeholder="name@example.com"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-transparent focus:border-blue-500 outline-none shadow-sm"
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1 ml-1 uppercase">
            Mật khẩu
          </label>
          <input
            type="password"
            name="password"
            placeholder="******"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-transparent focus:border-blue-500 outline-none shadow-sm"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg transition-all shadow-blue-500/30 mt-2 disabled:opacity-70"
        >
          {loading ? "Đang xử lý..." : "Đăng Ký"}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-gray-200/50">
        <p className="text-gray-600 text-sm">
          Đã có tài khoản?{" "}
          <Link to="/login" className="font-bold text-blue-600 hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </>
  );
};
