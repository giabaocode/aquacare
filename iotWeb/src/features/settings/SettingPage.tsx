import React, { useState, useEffect } from "react";
import { useSensorStore } from "../../store/useSensorStore";
import { Save, Bell, Sliders, Mail, Globe } from "lucide-react";
import { toast } from "react-toastify";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

export const SettingsPage = () => {
  const { settings, setSettings } = useSensorStore();

  // 1. KHỞI TẠO STATE (Có fallback để tránh lỗi undefined khi Store chưa tải xong)
  const [localSettings, setLocalSettings] = useState(settings);

  // Cập nhật local state khi store thay đổi (ví dụ khi mới load trang xong)
  useEffect(() => {
    setLocalSettings((prev) => ({ ...prev, ...settings }));
  }, [settings]);

  // 2. HÀM LƯU CẤU HÌNH LÊN FIREBASE
  const handleSave = async () => {
    try {
      // Lưu tất cả các trường lên Firestore
      await setDoc(doc(db, "settings", "config"), {
        tempThreshold: Number(localSettings.tempThreshold),
        turbitiyThreshold: Number(localSettings.turbidityThreshold),
        alertEmail: localSettings.alertEmail,
        emailAlert: localSettings.emailAlert, // Lưu trạng thái bật/tắt Email
        browserAlert: localSettings.browserAlert, // Lưu trạng thái bật/tắt Popup
      });

      // Cập nhật lại Store Global để Dashboard nhận ngay
      setSettings(localSettings);

      toast.success("✅ Đã lưu cấu hình lên hệ thống!");
    } catch (error) {
      console.error("Lỗi lưu setting:", error);
      toast.error("❌ Lỗi khi lưu cấu hình!");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <header className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-blue-800 flex items-center gap-2">
          <Sliders className="text-primary" /> Cài đặt hệ thống
        </h2>
      </header>

      {/* --- PHẦN 1: CẤU HÌNH NGƯỠNG CẢM BIẾN --- */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-700 mb-6 border-b border-gray-100 pb-2">
          Ngưỡng Cảm biến (Tự động hóa)
        </h3>

        <div className="space-y-5">
          {/* Input Nhiệt độ */}
          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nhiệt độ cảnh báo cao (°C)
            </label>
            <input
              type="number"
              value={localSettings.tempThreshold}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  tempThreshold: Number(e.target.value),
                })
              }
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="VD: 30"
            />
            <p className="text-xs text-gray-500 mt-1">
              *Khi vượt quá ngưỡng này, quạt sẽ tự động bật và gửi cảnh báo.
            </p>
          </div>

          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Ngưỡng Độ đục cảnh báo (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={localSettings.turbidityThreshold} // Dùng biến mới
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  turbidityThreshold: Number(e.target.value),
                })
              }
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="VD: 50"
            />
            <p className="text-xs text-gray-500 mt-1">
              *Nếu độ đục vượt quá mức này (VD: 50%), hệ thống sẽ cảnh báo.
            </p>
          </div>
          {/* Input Email nhận tin */}
          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email nhận cảnh báo
            </label>
            <input
              type="email"
              value={localSettings.alertEmail}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  alertEmail: e.target.value,
                })
              }
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="nhap_email_cua_ban@gmail.com"
            />
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-blue-700 transition-all active:scale-95 shadow-md shadow-blue-200 mt-2"
          >
            <Save size={18} /> Lưu Cấu Hình
          </button>
        </div>
      </div>

      {/* --- PHẦN 2: CẤU HÌNH THÔNG BÁO (ON/OFF) --- */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
          <Bell size={20} className="text-orange-500" /> Quản lý Thông báo
        </h3>

        {/* Toggle 1: Email Alert */}
        <div className="flex justify-between items-center py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors px-2 rounded-lg">
          <div className="flex gap-4 items-center">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Mail size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-800">Gửi Email cảnh báo</h4>
              <p className="text-sm text-gray-500">
                Nhận email khi nước bẩn hoặc nhiệt độ quá cao.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={localSettings.emailAlert}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  emailAlert: e.target.checked,
                })
              }
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>

        {/* Toggle 2: Browser Alert */}
        <div className="flex justify-between items-center py-4 hover:bg-gray-50 transition-colors px-2 rounded-lg">
          <div className="flex gap-4 items-center">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
              <Globe size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-800">
                Thông báo đẩy (Browser)
              </h4>
              <p className="text-sm text-gray-500">
                Hiển thị popup cảnh báo ngay trên trình duyệt web.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={localSettings.browserAlert}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  browserAlert: e.target.checked,
                })
              }
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>
      </div>
    </div>
  );
};
