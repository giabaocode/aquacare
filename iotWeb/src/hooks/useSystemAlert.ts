import { useEffect, useRef } from "react";
import { useSensorStore } from "../store/useSensorStore";
import { toast } from "react-toastify";

export const useSystemAlerts = () => {
  const { sensors, settings } = useSensorStore();

  // Dùng biến này để chống Spam (không thông báo liên tục mỗi giây)
  const lastAlertTime = useRef<number>(0);
  const COOLDOWN = 60 * 1000; // 60 giây mới được báo 1 lần

  // 1. Xin quyền thông báo khi mới vào web
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // 2. Theo dõi chỉ số và cảnh báo
  useEffect(() => {
    // Nếu chưa bật tính năng Browser Alert trong cài đặt -> Bỏ qua
    if (!settings.browserAlert) return;

    const now = Date.now();
    // Nếu chưa hết thời gian chờ (Cooldown) -> Bỏ qua
    if (now - lastAlertTime.current < COOLDOWN) return;

    let alertMessage = "";

    // Logic so sánh
    if (sensors.temp > settings.tempThreshold) {
      alertMessage = `⚠️ BÁO ĐỘNG: Nhiệt độ quá cao (${sensors.temp}°C)!`;
    } else if (sensors.turbidity > settings.turbidityThreshold) {
      alertMessage = `⚠️ BÁO ĐỘNG: Nước quá bẩn (${sensors.turbidity} %)!`;
    }

    // Nếu có vấn đề -> Bắn thông báo
    if (alertMessage) {
      triggerBrowserNotification(alertMessage);
      lastAlertTime.current = now; // Reset đồng hồ
    }
  }, [sensors, settings]); // Chạy lại mỗi khi sensors hoặc settings thay đổi
};

// Hàm gọi API trình duyệt
const triggerBrowserNotification = (message: string) => {
  // Cách 1: Dùng Toast trong App (Dễ thấy nhất)
  toast.error(message, { autoClose: 5000 });

  // Cách 2: Dùng Native Browser Notification (Hiện cả khi ẩn tab)
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Hệ thống AquaCare", {
      body: message,
      icon: "/vite.svg", // Thay bằng link icon của bạn
      silent: false,
    });
  }
};
