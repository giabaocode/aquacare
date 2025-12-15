import { useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { useSensorStore } from "../store/useSensorStore";

export const useFirebaseSync = () => {
  const { setSensors, setSettings } = useSensorStore();

  useEffect(() => {
    // 1. Lắng nghe dữ liệu cảm biến (Realtime từ Cloud)
    const unsubSensors = onSnapshot(doc(db, "devices", "monitor"), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setSensors({
          temp: data.temp,
          turbidity: data.turbidity,
          waterLevel: data.waterLevel,
        });
      }
    });

    // 2. Lắng nghe Cài đặt (Để lấy email người dùng về Store)
    const unsubSettings = onSnapshot(doc(db, "settings", "config"), (doc) => {
      if (doc.exists()) {
        setSettings(doc.data());
      } else {
        // Nếu chưa có config, lấy email của user đang đăng nhập làm mặc định
        if (auth.currentUser?.email) {
          setSettings({ alertEmail: auth.currentUser.email });
        }
      }
    });

    return () => {
      unsubSensors();
      unsubSettings();
    };
  }, []);
};
