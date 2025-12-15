// 1. NẠP BIẾN MÔI TRƯỜNG ĐẦU TIÊN (Bắt buộc)
require("dotenv").config();

// 2. Import Controller
const { handleSensorData } = require("./src/services/iotService");

const turbidityAlertData = JSON.stringify({
  temp: 25,
  turbidity: 95, // <--- Chỉ số này cao sẽ kích hoạt cảnh báo
  wl: 80,
});

console.log("\n--- 🚀 BẮT ĐẦU TEST CẢNH BÁO ĐỘ ĐỤC ---");
console.log("Đang gửi dữ liệu giả lập...");

// Gọi hàm xử lý như thể ESP32 vừa gửi tin
handleSensorData("aquacare/data", turbidityAlertData);
