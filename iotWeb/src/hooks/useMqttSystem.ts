import { useEffect } from "react";
import { client, TOPICS } from "../lib/mqttClient";
import { useSensorStore } from "../store/useSensorStore";
import { toast } from "react-toastify";

export const useMqttSystem = () => {
  const { setSensors, setDevices } = useSensorStore();

  useEffect(() => {
    // 1. Khi kết nối thành công
    client.on("connect", () => {
      console.log("✅ Connected to MQTT Broker");
      // Đăng ký nhận tin nhắn từ cảm biến
      client.subscribe(TOPICS.SENSORS, (err) => {
        if (!err) console.log(`📡 Subscribed to ${TOPICS.SENSORS}`);
      });
    });

    // 2. Khi nhận được tin nhắn từ ESP32
    client.on("message", (topic, message) => {
      if (topic === TOPICS.SENSORS) {
        try {
          // Giả sử ESP32 gửi JSON: { "temp": 30, "tds": 400, "wl": 80 }
          const data = JSON.parse(message.toString());

          setSensors({
            temp: data.temp,
            turbidity: data.turbidity,
            waterLevel: data.wl, // wl là water level
          });

          console.log("📥 Nhận dữ liệu:", data);
        } catch (error) {
          console.error("Lỗi parse JSON MQTT:", error);
        }
      }
    });

    // Cleanup khi tắt web
    return () => {
      // client.end(); // Thường giữ kết nối nên không cần end ngay
    };
  }, []);
};
