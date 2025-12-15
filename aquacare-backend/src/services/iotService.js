const { db } = require("../config/firebase");
const { sendAlertEmail } = require("./emailService");
const { spawn } = require("child_process");
const path = require("path");

let lastEmailSentTime = 0;
const EMAIL_COOLDOWN = 5 * 60 * 1000;

// --- 1. HÀM GỌI AI ---
const getAIPrediction = (temp, turbidity) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, "predict.py");
    const pythonProcess = spawn("py", [scriptPath, temp, turbidity]);

    pythonProcess.stdout.on("data", (data) => {
      resolve(data.toString().trim());
    });

    pythonProcess.stderr.on("data", (data) => {
      console.error(`[AI Error]: ${data}`);
      resolve("Error");
    });
  });
};

const handleSensorData = async (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    console.log(`📥 [MQTT] Data:`, data);

    // --- 2. LẤY DỮ LIỆU ---
    const tempValue = data.currentTemp ?? data.temp ?? 0;
    const turbidityValue = data.turbidity ?? data.currentTurbidity ?? 0;
    const wlValue = data.currentLevelPercent ?? data.wl ?? 0;

    // --- 3. LƯU DỮ LIỆU CẢM BIẾN (Vẫn cần lưu cái này để vẽ biểu đồ) ---
    // (Lưu ý: Không lưu field ai_status nữa)
    await db.collection("devices").doc("monitor").set(
      {
        temp: tempValue,
        turbidity: turbidityValue,
        waterLevel: wlValue,
        lastUpdated: new Date().toISOString(),
      },
      { merge: true }
    );

    await db.collection("sensor_logs").add({
      temp: tempValue,
      turbidity: turbidityValue,
      // Không lưu ai_status vào log nữa
      timestamp: new Date().toISOString(),
    });

    // --- 4. GỌI AI & CẢNH BÁO (Chỉ làm việc này để gửi mail) ---
    console.log(`⏳ Check AI...`);
    const aiStatus = await getAIPrediction(tempValue, turbidityValue);
    console.log(`🤖 AI Status: ${aiStatus}`);

    const normalizedData = {
      temp: tempValue,
      turbidity: turbidityValue,
      ai_status: aiStatus,
    };

    // Gọi hàm kiểm tra để gửi mail
    await checkAndSendAlert(normalizedData);
  } catch (error) {
    console.error("❌ Lỗi hệ thống:", error.message);
  }
};

const checkAndSendAlert = async (data) => {
  const now = Date.now();
  if (now - lastEmailSentTime < EMAIL_COOLDOWN) return;

  try {
    const settingsDoc = await db.collection("settings").doc("config").get();
    const settings = settingsDoc.exists
      ? settingsDoc.data()
      : {
          tempThreshold: 30,
          turbidityThreshold: 50,
          alertEmail: process.env.EMAIL_USER,
        };

    if (settings.emailAlert === false) return;

    let alertTriggered = false;
    let emailSubject = "";
    let emailBody = "";

    // --- LOGIC CẢNH BÁO ---
    if (data.ai_status === "Stress") {
      emailSubject = "🚨 CẢNH BÁO: CÁ ĐANG BỊ STRESS (AI)";
      emailBody = `AI phát hiện môi trường xấu!\nĐộ đục: ${data.turbidity}%\nNhiệt độ: ${data.temp}°C`;
      alertTriggered = true;
    } else if (Number(data.turbidity) > Number(settings.turbidityThreshold)) {
      emailSubject = "⚠️ CẢNH BÁO: NƯỚC ĐỤC";
      emailBody = `Độ đục: ${data.turbidity}%`;
      alertTriggered = true;
    } else if (Number(data.temp) > Number(settings.tempThreshold)) {
      emailSubject = "⚠️ CẢNH BÁO: NHIỆT ĐỘ CAO";
      emailBody = `Nhiệt độ: ${data.temp}°C`;
      alertTriggered = true;
    }

    if (alertTriggered) {
      await sendAlertEmail(
        settings.alertEmail,
        emailSubject,
        emailBody,
        data.temp,
        ""
      );
      lastEmailSentTime = now;
      console.log("✅ Đã gửi email cảnh báo.");
    }
  } catch (error) {
    console.error("Lỗi logic cảnh báo:", error);
  }
};

module.exports = { handleSensorData };
