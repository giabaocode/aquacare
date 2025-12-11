export const useMqttPublish = () => {
  const publishControl = async (device: string, status: string) => {
    try {
      await fetch("http://localhost:5000/api/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device, status }),
      });
    } catch (error) {
      console.error("Lỗi gọi API điều khiển:", error);
    }
  };
  return { publishControl };
};
