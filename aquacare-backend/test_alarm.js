// File: test_high_temp.js
const mqtt = require("mqtt");

// 1. Cấu hình HiveMQ Cloud (Copy y hệt từ server.js qua)
const MQTT_HOST = "3da6ebc990734ce1abead8a9491f84c2.s1.eu.hivemq.cloud";
const MQTT_PORT = 8883;
const MQTT_USER = "group13";
const MQTT_PASS = "Abcxyz123!";

const connectUrl = `mqtts://${MQTT_HOST}:${MQTT_PORT}`;

const client = mqtt.connect(connectUrl, {
  username: MQTT_USER,
  password: MQTT_PASS,
  rejectUnauthorized: true,
});

const TOPIC_SENSORS = "aquacare/sensors";

client.on("connect", () => {
  console.log("🔥 Đang giả lập nhiệt độ cao...");

  // 2. Gửi dữ liệu NHIỆT ĐỘ 35 ĐỘ (Vượt ngưỡng 30 độ)
  const data = JSON.stringify({
    temp: 35, // <--- Nhiệt độ cao để kích hoạt quạt
    turbidity: 60,
    wl: 80,
  });

  // Gửi liên tục 3 lần để chắc chắn hệ thống nhận được
  let count = 0;
  const interval = setInterval(() => {
    client.publish(TOPIC_SENSORS, data);
    console.log(`📤 Đã gửi lần ${count + 1}:`, data);

    count++;
    if (count >= 3) {
      clearInterval(interval);
      client.end();
      console.log("✅ Đã gửi xong. Hãy kiểm tra quạt!");
    }
  }, 2000);
});
