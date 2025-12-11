const { db } = require("../config/firebase");
const { sendAlertEmail } = require("./emailService");

// Biến chống spam email
let lastEmailSentTime = 0;
const EMAIL_COOLDOWN = 5 * 60 * 1000; // 5 phút

const handleSensorData = async (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    console.log(`📥 [MQTT] Nhận dữ liệu:`, data);

    // 1. CẬP NHẬT TRẠNG THÁI HIỆN TẠI (Để Frontend hiển thị Realtime)
    // Dùng .set() để ghi đè, giúp Frontend lắng nghe dễ dàng
    await db.collection("devices").doc("monitor").set(
      {
        temp: data.temp,
        tds: data.tds,
        waterLevel: data.wl,
        lastUpdated: new Date().toISOString(),
      },
      { merge: true }
    );

    // 2. LƯU LỊCH SỬ (Để vẽ biểu đồ)
    await db.collection("sensor_logs").add({
      temp: data.temp,
      tds: data.tds,
      waterLevel: data.wl,
      timestamp: new Date().toISOString(),
    });

    // 3. LOGIC CẢNH BÁO (ĐỌC EMAIL TỪ DB)
    await checkAndSendAlert(data);
  } catch (error) {
    console.error("❌ Lỗi xử lý IoT:", error.message);
  }
};

// Hàm tách riêng để xử lý cảnh báo
const checkAndSendAlert = async (data) => {
  const now = Date.now();
  if (now - lastEmailSentTime < EMAIL_COOLDOWN) return;

  try {
    // A. Lấy Cấu hình (Ngưỡng + Email) từ Firebase
    const settingsDoc = await db.collection("settings").doc("config").get();

    // Nếu chưa có cài đặt thì dùng mặc định
    const settings = settingsDoc.exists
      ? settingsDoc.data()
      : {
          tempThreshold: 30,
          tdsThreshold: 800,
          alertEmail: process.env.EMAIL_USER, // Fallback nếu không có
        };

    let alertTriggered = false;

    // B. So sánh ngưỡng
    if (data.temp > settings.tempThreshold) {
      await sendAlertEmail(
        settings.alertEmail, // Gửi tới email lấy từ DB
        "NHIỆT ĐỘ QUÁ CAO",
        `Nhiệt độ hiện tại: ${data.temp}°C (Ngưỡng: ${settings.tempThreshold}°C)`,
        data.temp,
        "°C"
      );
      alertTriggered = true;
    } else if (data.tds > settings.tdsThreshold) {
      await sendAlertEmail(
        settings.alertEmail,
        "CHẤT LƯỢNG NƯỚC KÉM",
        `Chỉ số TDS: ${data.tds} PPM (Ngưỡng: ${settings.tdsThreshold})`,
        data.tds,
        "PPM"
      );
      alertTriggered = true;
    }

    if (alertTriggered) lastEmailSentTime = now;
  } catch (error) {
    console.error("Lỗi logic cảnh báo:", error);
  }
};

module.exports = { handleSensorData };
