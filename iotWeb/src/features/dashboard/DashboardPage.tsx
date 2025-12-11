import React, { useState, useEffect } from "react";
import { useSensorStore } from "../../store/useSensorStore";
import { useMqttPublish } from "../../hooks/useMqttPublish";
import { Droplets, Fan, Thermometer, Waves, ScrollText } from "lucide-react";
import clsx from "clsx";
import { toast } from "react-toastify"; // Thêm toast nếu muốn thông báo popup

export const DashboardPage = () => {
  // 👇 THÊM: Lấy 'settings' từ store để so sánh ngưỡng nhiệt độ
  const { sensors, devices, setDevices, settings } = useSensorStore();
  const { publishControl } = useMqttPublish();

  // --- STATE CHO NHẬT KÝ ---
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLogs((prev) => [`[${time}] ${msg}`, ...prev].slice(0, 50));
  };

  useEffect(() => {
    if (logs.length === 0) addLog("Hệ thống đã sẵn sàng.");
  }, []);

  // 👇 THÊM: LOGIC TỰ ĐỘNG HÓA (AUTOMATION)
  // Tự động bật quạt khi nhiệt độ > ngưỡng cài đặt
  useEffect(() => {
    if (devices.isAutoMode) {
      if (sensors.temp > settings.tempThreshold && !devices.fan) {
        setDevices({ fan: true });
        publishControl("fan", "ON");
        addLog(`🔥 TỰ ĐỘNG: Nhiệt độ cao (${sensors.temp}°C) -> Bật quạt`);

        // Thông báo popup (nếu cài đặt bật)
        if (settings.browserAlert) {
          toast.warning(`Cảnh báo: Nhiệt độ nước cao ${sensors.temp}°C!`);
        }
      }
    }
  }, [sensors.temp, settings.tempThreshold, devices.isAutoMode, devices.fan]);

  // --- LOGIC TÍNH TOÁN ---
  const tempPercent = Math.min(
    100,
    Math.max(0, ((sensors.temp - 20) / (35 - 20)) * 100)
  );

  const isCold = sensors.temp < 25;

  // 👇 THÊM: Biến kiểm tra nhiệt độ cao
  const isTempHigh = sensors.temp > settings.tempThreshold;

  // Sửa lại logic nước bẩn theo settings
  const isWaterBad = sensors.tds > settings.tdsThreshold;

  // --- XỬ LÝ SỰ KIỆN ---

  const handleFanToggle = () => {
    // Logic chặn bật quạt khi lạnh (giữ nguyên)
    if (isCold && !devices.fan) return;

    const newState = !devices.fan;
    setDevices({ fan: newState });
    publishControl("fan", newState ? "ON" : "OFF");
    addLog(newState ? "Người dùng bật quạt" : "Người dùng tắt quạt");
  };

  const handlePump = (action: "IN" | "OUT") => {
    if (devices.pumpIn || devices.pumpOut) return;

    if (action === "IN") {
      setDevices({ pumpIn: true });
      publishControl("pump", "IN");
      addLog("Bắt đầu BƠM nước vào hồ");

      setTimeout(() => {
        setDevices({ pumpIn: false });
        addLog("Đã bơm xong");
      }, 3000);
    } else {
      setDevices({ pumpOut: true });
      publishControl("pump", "OUT");
      addLog("Bắt đầu XẢ nước ra ngoài");

      setTimeout(() => {
        setDevices({ pumpOut: false });
        addLog("Đã xả xong");
      }, 3000);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-blue-800">
          Bảng điều khiển Trung tâm
        </h2>
      </header>

      {/* --- BANNER CẢNH BÁO (Group lại cho gọn) --- */}
      <div className="space-y-3">
        {/* Cảnh báo Nước bẩn (Giữ nguyên) */}
        {isWaterBad && (
          <div className="bg-danger text-white p-4 rounded-xl font-bold text-center shadow-lg animate-pulse flex items-center justify-center gap-2">
            ⚠️ CẢNH BÁO: Chất lượng nước kém ({sensors.tds} PPM)! Vui lòng thay
            nước ngay.
          </div>
        )}

        {/* 👇 THÊM: Cảnh báo Nhiệt độ cao (Màu Cam) */}
        {isTempHigh && (
          <div className="bg-orange-500 text-white p-4 rounded-xl font-bold text-center shadow-lg animate-pulse flex items-center justify-center gap-2">
            🌡️ CẢNH BÁO: Nhiệt độ nước quá cao ({sensors.temp}°C)! Hệ thống đang
            xử lý.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* --- CỘT TRÁI --- */}
        <div className="space-y-6">
          {/* 1. Card Nhiệt độ */}
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="flex items-center gap-2 text-xl font-bold text-blue-700 mb-4">
              <Thermometer className="text-orange-500" /> Nhiệt độ
            </h3>
            <div className="text-4xl font-bold text-gray-800 mb-4">
              {sensors.temp} °C
            </div>

            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden mb-6 relative border border-gray-200">
              <div
                className="h-full transition-all duration-700 ease-out bg-gradient-to-r from-blue-400 via-yellow-400 to-red-500"
                style={{ width: `${tempPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <span
                className={clsx(
                  "font-bold flex items-center gap-2",
                  devices.fan ? "text-danger" : "text-gray-500"
                )}
              >
                <Fan size={20} className={devices.fan ? "animate-spin" : ""} />
                {isCold && !devices.fan
                  ? "Quạt: Bị khóa (Lạnh)"
                  : `Quạt: ${devices.fan ? "Đang Bật" : "Đang Tắt"}`}
              </span>

              <label
                className={clsx(
                  "relative inline-flex items-center cursor-pointer",
                  isCold && !devices.fan && "opacity-50 cursor-not-allowed"
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={devices.fan}
                  disabled={isCold && !devices.fan}
                  onChange={handleFanToggle}
                />
                <div className="w-12 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>

          {/* 2. Card Chất lượng nước */}
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="flex items-center gap-2 text-xl font-bold text-blue-700 mb-2">
              <Droplets className="text-blue-500" /> Chất lượng nước
            </h3>
            <div className="text-4xl font-bold text-gray-800 mb-3">
              {sensors.tds} PPM
            </div>
            <div
              className={clsx(
                "inline-flex items-center px-4 py-1.5 rounded-full text-white font-bold text-sm shadow-sm",
                isWaterBad
                  ? "bg-danger"
                  : sensors.tds > 500
                  ? "bg-warning"
                  : "bg-success"
              )}
            >
              Trạng thái:{" "}
              {isWaterBad ? "Kém" : sensors.tds > 500 ? "Trung bình" : "Tốt"}
            </div>
          </div>

          {/* 3. Card Nhật ký hoạt động */}
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="flex items-center gap-2 text-xl font-bold text-blue-700 mb-4">
              <ScrollText className="text-gray-500" /> Nhật ký Hoạt động
            </h3>
            <ul className="space-y-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
              {logs.length === 0 ? (
                <li className="text-gray-400 italic">Chưa có hoạt động...</li>
              ) : (
                logs.map((log, index) => (
                  <li
                    key={index}
                    className="text-sm text-gray-600 border-l-2 border-primary pl-3 py-1 bg-gray-50 rounded-r-md animate-fade-in"
                  >
                    {log}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        {/* --- CỘT PHẢI --- */}
        <div className="space-y-6">
          {/* 4. Card Mực nước */}
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="flex items-center gap-2 text-xl font-bold text-blue-700 mb-4">
              <Waves className="text-blue-400" /> Mực nước
            </h3>

            <div className="w-[120px] h-[160px] border-4 border-gray-300 rounded-xl mx-auto relative overflow-hidden bg-gray-50 shadow-inner">
              <div
                className="absolute bottom-0 w-full bg-blue-500/80 transition-all duration-1000 ease-in-out border-t-2 border-blue-400"
                style={{ height: `${sensors.waterLevel}%` }}
              >
                <div className="absolute top-0 w-full h-2 bg-blue-300/50 animate-pulse" />
              </div>
            </div>

            <div className="text-center text-3xl font-bold mt-4 text-blue-900">
              {sensors.waterLevel} %
            </div>
          </div>

          {/* 5. Card Điều khiển */}
          <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-blue-700 mb-2">
              🛠️ Điều khiển Thủ công
            </h3>
            <p className="mb-4 text-gray-600">
              Trạng thái:
              <strong
                className={clsx(
                  "ml-2",
                  devices.pumpOut || devices.pumpIn
                    ? "text-primary animate-pulse"
                    : "text-gray-500"
                )}
              >
                {devices.pumpOut
                  ? "Đang xả nước..."
                  : devices.pumpIn
                  ? "Đang bơm nước..."
                  : "Chờ lệnh"}
              </strong>
            </p>

            <div className="space-y-3">
              <button
                onClick={() => handlePump("OUT")}
                disabled={devices.pumpIn || devices.pumpOut}
                className="w-full py-3 rounded-lg font-bold text-white bg-warning hover:bg-orange-600 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
              >
                Xả Nước (OUT)
              </button>
              <button
                onClick={() => handlePump("IN")}
                disabled={devices.pumpIn || devices.pumpOut}
                className="w-full py-3 rounded-lg font-bold text-white bg-primary hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
              >
                Bơm Nước (IN)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
