const express = require("express");
const mqtt = require("mqtt");
const cors = require("cors");
const { db } = require("./config/firebase");
const { handleSensorData } = require("./services/iotService");
const { sendCustomResetEmail } = require("./services/authService");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// --- 1. CẤU HÌNH MQTT (HIVEMQ CLOUD) ---
// Lấy thông tin từ file .env hoặc điền trực tiếp nếu test nhanh
const MQTT_HOST = "3da6ebc990734ce1abead8a9491f84c2.s1.eu.hivemq.cloud";
const MQTT_PORT = 8883;
const MQTT_USER = "group13";
const MQTT_PASS = "Abcxyz123!";

// --- 2. ĐỊNH NGHĨA TOPIC ---
const TOPIC_SENSORS = "aquacare/sensors";
const TOPIC_CONTROL_BASE = "aquacare/control";

// --- 3. KẾT NỐI MQTT ---
const connectUrl = `mqtts://${MQTT_HOST}:${MQTT_PORT}`;

const client = mqtt.connect(connectUrl, {
  username: MQTT_USER,
  password: MQTT_PASS,
  rejectUnauthorized: true,
});

client.on("connect", () => {
  console.log("✅ Backend đã kết nối thành công tới HiveMQ Cloud!");
  // Lắng nghe dữ liệu cảm biến
  client.subscribe(TOPIC_SENSORS, (err) => {
    if (!err) console.log(`📡 Đang lắng nghe: ${TOPIC_SENSORS}`);
  });
});

client.on("error", (err) => {
  console.error("❌ Lỗi kết nối HiveMQ:", err.message);
});

// --- 4. XỬ LÝ TIN NHẮN ĐẾN (Từ ESP32) ---
client.on("message", (topic, message) => {
  if (topic === TOPIC_SENSORS) {
    // Chuyển sang service xử lý (Lưu DB, Gửi Mail Cảnh báo)
    handleSensorData(topic, message);
  }
});

// =================================================
// CÁC API CHO FRONTEND GỌI
// =================================================

// 1. API ĐIỀU KHIỂN THIẾT BỊ
// Frontend gửi: { device: "fan", status: "ON" }
app.post("/api/control", async (req, res) => {
  const { device, status } = req.body;

  if (!device || !status) {
    return res
      .status(400)
      .json({ error: "Thiếu thông tin device hoặc status" });
  }

  try {
    // A. Ghép Topic riêng biệt (Khớp với code ESP32 mới)
    const specificTopic = `${TOPIC_CONTROL_BASE}/${device}`;

    // B. Gửi lệnh xuống ESP32
    client.publish(specificTopic, status);

    // C. Cập nhật trạng thái vào Firebase
    await db
      .collection("devices")
      .doc("control")
      .set(
        {
          [device]: status === "ON" || status === "IN" || status === "OUT",
        },
        { merge: true }
      );

    console.log(`📤 Điều khiển: Topic [${specificTopic}] -> Lệnh [${status}]`);
    res.json({ success: true, message: `Đã gửi lệnh ${status} tới ${device}` });
  } catch (error) {
    console.error("Lỗi API Control:", error);
    res.status(500).json({ error: "Lỗi server khi điều khiển" });
  }
});

// 2. API GỬI EMAIL QUÊN MẬT KHẨU (Custom HTML)
app.post("/api/auth/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send("Thiếu email");

  const success = await sendCustomResetEmail(email);
  if (success) {
    res.send("Đã gửi email thành công");
  } else {
    res.status(500).send("Gửi email thất bại");
  }
});

// 3. API LẤY LỊCH SỬ DỮ LIỆU
app.get("/api/history", async (req, res) => {
  try {
    const snapshot = await db
      .collection("sensor_logs")
      .orderBy("timestamp", "desc")
      .limit(20)
      .get();

    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- CHẠY SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server Backend đang chạy tại port ${PORT}`);
});
