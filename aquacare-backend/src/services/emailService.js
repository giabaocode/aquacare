require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// Thêm tham số receiverEmail vào đầu
const sendAlertEmail = async (receiverEmail, title, message, value, unit) => {
  try {
    const htmlContent = `
      <div style="border: 2px solid #e74c3c; padding: 20px; font-family: Arial;">
        <h2 style="color: #c0392b;">⚠️ ${title}</h2>
        <p>Giá trị đo được: <b>${value} ${unit}</b></p>
        <p>${message}</p>
        <hr>
        <small>Hệ thống AquaCare IoT</small>
      </div>
    `;

    await transporter.sendMail({
      from: '"AquaCare System" <no-reply@aquacare.com>',
      to: receiverEmail, // Gửi tới email động
      subject: `[BÁO ĐỘNG] ${title}`,
      html: htmlContent,
    });
    console.log(`📧 Đã gửi email tới: ${receiverEmail}`);
  } catch (error) {
    console.error("❌ Lỗi gửi mail:", error.message);
  }
};

module.exports = { sendAlertEmail };
