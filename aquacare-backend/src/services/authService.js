const { admin } = require("../config/firebase");
const { sendAlertEmail } = require("./emailService"); // Tận dụng hàm gửi mail cũ

const sendCustomResetEmail = async (email) => {
  try {
    // 1.  Firebase tạo link reset
    const link = await admin.auth().generatePasswordResetLink(email);

    // 2. Thiết kế giao diện Email HTML
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #0072ff; text-align: center;">AquaCare IoT</h2>
        <p>Xin chào,</p>
        <p>Chúng tôi nhận được yêu cầu khôi phục mật khẩu cho tài khoản <b>${email}</b>.</p>
        <p>Vui lòng nhấn vào nút bên dưới để đặt lại mật khẩu:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${link}" style="background: linear-gradient(to right, #00c6ff, #0072ff); color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Đặt Lại Mật Khẩu
          </a>
        </div>
        <p style="color: #666; font-size: 12px;">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
        <hr style="border: 0; border-top: 1px solid #eee;" />
        <p style="text-align: center; color: #999; font-size: 12px;">© 2025 AquaCare System</p>
      </div>
    `;

    // 3. Gửi mail bằng Nodemailer
    const nodemailer = require("nodemailer");
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await transporter.sendMail({
      from: '"AquaCare Support" <no-reply@aquacare.com>',
      to: email,
      subject: "🔐 Khôi phục mật khẩu AquaCare",
      html: htmlContent, // Gửi nội dung HTML
    });

    console.log("📧 Đã gửi email reset password đẹp cho:", email);
    return true;
  } catch (error) {
    console.error("Lỗi gửi mail reset:", error);
    return false;
  }
};

module.exports = { sendCustomResetEmail };
