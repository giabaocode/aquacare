import mqtt from "mqtt";

// Kết nối tới HiveMQ Public Broker qua WebSockets (Port 8000 hoặc 8884)
// Lưu ý: Trên trình duyệt bắt buộc phải dùng giao thức ws:// hoặc wss://
const BROKER_URL = "wss://broker.hivemq.com:8884/mqtt";

export const client = mqtt.connect(BROKER_URL, {
  clientId: `aquacare_web_${Math.random().toString(16).slice(2, 8)}`,
  keepalive: 60,
  clean: true,
  reconnectPeriod: 1000,
  connectTimeout: 30 * 1000,
});

// Định nghĩa Topic (Bạn và ESP32 phải thống nhất cái này)
export const TOPICS = {
  SENSORS: "aquacare/23127027/sensors", // Nhận dữ liệu
  CONTROL: "aquacare/23127027/control", // Gửi lệnh
};
