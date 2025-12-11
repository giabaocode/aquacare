import React, { useState, useEffect } from "react";
import { User, Lock, Save, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import { auth } from "../../lib/firebase";
import {
  updatePassword,
  updateProfile,
  onAuthStateChanged,
} from "firebase/auth";

export const AccountPage = () => {
  // Lấy user hiện tại
  const [currentUser, setCurrentUser] = useState(auth.currentUser);

  // Theo dõi trạng thái đăng nhập để lấy info mới nhất
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const [formData, setFormData] = useState({ newPass: "", confirmPass: "" });

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (formData.newPass !== formData.confirmPass) {
      toast.error("Mật khẩu xác nhận không khớp!");
      return;
    }
    if (formData.newPass.length < 6) {
      toast.warning("Mật khẩu phải từ 6 ký tự trở lên.");
      return;
    }

    try {
      await updatePassword(currentUser, formData.newPass);
      toast.success("Đổi mật khẩu thành công!");
      setFormData({ newPass: "", confirmPass: "" });
    } catch (error: any) {
      // Lưu ý: Firebase yêu cầu user phải vừa đăng nhập gần đây mới cho đổi pass
      // Nếu lâu quá nó sẽ báo lỗi 'auth/requires-recent-login'
      if (error.code === "auth/requires-recent-login") {
        toast.error("Vui lòng đăng xuất và đăng nhập lại để đổi mật khẩu!");
      } else {
        toast.error("Lỗi: " + error.message);
      }
    }
  };

  if (!currentUser) return <div className="p-8">Đang tải thông tin...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-blue-800 flex items-center gap-2">
          <User className="text-primary" /> Thông tin tài khoản
        </h2>
      </header>

      {/* THẺ THÔNG TIN NGƯỜI DÙNG TỪ FIREBASE */}
      <div className="bg-white rounded-xl shadow-sm p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="w-24 h-24 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 flex items-center justify-center text-4xl text-white font-bold shadow-lg shadow-blue-200 uppercase">
          {currentUser.displayName ? currentUser.displayName.charAt(0) : "U"}
        </div>

        <div className="text-center md:text-left space-y-2">
          <h3 className="text-2xl font-bold text-gray-800">
            {currentUser.displayName || "Người dùng"}
          </h3>
          <p className="text-gray-500 font-medium">{currentUser.email}</p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold mt-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Đang hoạt động
          </div>
        </div>
      </div>

      {/* FORM ĐỔI MẬT KHẨU */}
      <div className="bg-white rounded-xl shadow-sm p-8">
        <h3 className="text-xl font-bold text-gray-700 mb-6 flex items-center gap-2 border-b border-gray-100 pb-2">
          <Lock size={20} className="text-orange-500" /> Đổi mật khẩu
        </h3>

        <form onSubmit={handleUpdatePassword} className="max-w-lg space-y-5">
          <p className="text-sm text-gray-500 italic">
            Lưu ý: Bạn cần đăng nhập gần đây mới có thể đổi mật khẩu.
          </p>

          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Mật khẩu mới
            </label>
            <input
              type="password"
              name="newPass"
              value={formData.newPass}
              onChange={(e) =>
                setFormData({ ...formData, newPass: e.target.value })
              }
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              placeholder="Nhập mật khẩu mới"
            />
          </div>

          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Xác nhận mật khẩu mới
            </label>
            <input
              type="password"
              name="confirmPass"
              value={formData.confirmPass}
              onChange={(e) =>
                setFormData({ ...formData, confirmPass: e.target.value })
              }
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              placeholder="Nhập lại mật khẩu mới"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md mt-4"
          >
            <Save size={18} /> Cập nhật Mật khẩu
          </button>
        </form>
      </div>
    </div>
  );
};
