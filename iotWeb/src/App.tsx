import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Layouts
import { MainLayout } from "./components/layout/MainLayout";
import { AuthLayout } from "./components/layout/AuthLayout";

// Pages
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { AnalyticsPage } from "./features/analytics/AnalyticPage";
import { SettingsPage } from "./features/settings/SettingPage";
import { AccountPage } from "./features/account/AccountPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { ForgotPasswordPage } from "./features/auth/ForgotPasswordPage"; // Mới import
import { useSystemAlerts } from "./hooks/useSystemAlert";

// Hooks
import { useFirebaseSync } from "./hooks/useFirbaseSync"; // Dùng cái mới
// Component Wrapper để kích hoạt MQTT
const AppContent = () => {
  // Kích hoạt lắng nghe MQTT ngay khi App chạy
  useFirebaseSync(); // Kích hoạt lắng nghe Cloud
  useSystemAlerts(); // <--- Kích hoạt hệ thống cảnh báo
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Main App Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/account" element={<AccountPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} />
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
