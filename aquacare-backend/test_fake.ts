// // test_fake.js

// require("dotenv").config();
// const { handleSensorData } = require("./src/services/iotService");
// // ⚠️ Lưu ý: Sửa đường dẫn "./controllers/..." cho đúng nơi bạn để file mqttController

// // Giả lập dữ liệu JSON giống hệt ESP32 gửi
// const fakeMessageStress = JSON.stringify({
//   temp: 35, // Nóng quá
//   turbidity: 90, // Đục quá
//   wl: 80,
// });

// const fakeMessageGood = JSON.stringify({
//   temp: 24, // Mát mẻ
//   turbidity: 10, // Trong veo
//   wl: 80,
// });

// console.log("--- BẮT ĐẦU TEST GIẢ LẬP ---");

// // Test trường hợp STRESS
// console.log("\n1. Gửi dữ liệu STRESS...");
// handleSensorData("aquacare/data", fakeMessageStress);

// // Đợi 5 giây rồi test trường hợp GOOD
// setTimeout(() => {
//   console.log("\n2. Gửi dữ liệu GOOD...");
//   handleSensorData("aquacare/data", fakeMessageGood);
// }, 5000);
