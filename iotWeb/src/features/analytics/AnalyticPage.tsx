import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from "recharts";
import { Calendar, Filter, Download } from "lucide-react";
import clsx from "clsx";
import { toast } from "react-toastify";

export const AnalyticsPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Hàm lấy dữ liệu từ Backend (Backend lấy từ Firebase)
  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/history");
      const rawData = await res.json();

      // Chế biến dữ liệu cho đẹp để vẽ biểu đồ
      // Giả sử timestamp là ISO string, ta chỉ lấy Giờ:Phút
      const chartData = rawData
        .map((item: any) => ({
          name: new Date(item.timestamp).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          fullDate: new Date(item.timestamp).toLocaleString(),
          temp: Number(item.temp),
          tds: Number(item.tds),
        }))
        .reverse(); // Đảo ngược để cái mới nhất nằm bên phải

      setData(chartData);
    } catch (error) {
      toast.error("Không tải được lịch sử dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Có thể set interval để tự refresh mỗi 30s nếu muốn
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex justify-between items-center border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-blue-800 flex items-center gap-2">
          <Calendar className="text-primary" /> Lịch sử & Phân tích
        </h2>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
        >
          Làm mới dữ liệu
        </button>
      </header>

      {/* BIỂU ĐỒ */}
      <div className="bg-white rounded-xl shadow-sm p-6 h-[400px]">
        <h3 className="text-lg font-bold text-gray-700 mb-4">
          Biến động môi trường (20 điểm gần nhất)
        </h3>

        {loading ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            Đang tải dữ liệu...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0072ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0072ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eee"
              />
              <XAxis dataKey="name" style={{ fontSize: 12 }} />
              <YAxis
                yAxisId="left"
                domain={["auto", "auto"]}
                style={{ fontSize: 12 }}
                unit="°C"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 1000]}
                style={{ fontSize: 12 }}
                unit=" ppm"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "none",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                labelStyle={{ fontWeight: "bold", color: "#333" }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="temp"
                stroke="#0072ff"
                fillOpacity={1}
                fill="url(#colorTemp)"
                name="Nhiệt độ"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tds"
                stroke="#e74c3c"
                strokeWidth={2}
                dot={false}
                name="TDS"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* BẢNG CHI TIẾT */}
      <div className="bg-white rounded-xl shadow-sm p-6 overflow-hidden">
        <h3 className="text-lg font-bold text-gray-700 mb-4">
          Nhật ký dữ liệu chi tiết
        </h3>
        <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-white z-10 shadow-sm">
              <tr className="bg-gray-50 text-blue-700 border-b border-gray-200">
                <th className="p-4 text-sm">Thời gian</th>
                <th className="p-4 text-sm">Nhiệt độ (°C)</th>
                <th className="p-4 text-sm">Độ sạch (PPM)</th>
                <th className="p-4 text-sm">Mực nước (%)</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-600">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center">
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                // Đảo ngược lại lần nữa để cái mới nhất nằm trên cùng của bảng
                [...data].reverse().map((item: any, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4 font-medium">{item.fullDate}</td>
                    <td className="p-4 text-blue-600 font-bold">{item.temp}</td>
                    <td
                      className={clsx(
                        "p-4 font-bold",
                        item.tds > 800 ? "text-red-500" : "text-green-600"
                      )}
                    >
                      {item.tds}
                    </td>
                    <td className="p-4">--</td>{" "}
                    {/* Mực nước nếu backend có gửi thì điền vào */}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
