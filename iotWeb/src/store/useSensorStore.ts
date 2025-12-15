import { create } from "zustand";

interface IotState {
  sensors: { temp: number; turbidity: number; waterLevel: number };
  devices: {
    fan: boolean;
    pumpIn: boolean;
    pumpOut: boolean;
    isAutoMode: boolean;
  };

  // 👇 SỬA ĐOẠN NÀY: Thêm emailAlert và browserAlert
  settings: {
    tempThreshold: number;
    turbidityThreshold: number;
    alertEmail: string;
    emailAlert: boolean; // <--- Mới thêm
    browserAlert: boolean; // <--- Mới thêm
  };

  setSensors: (data: any) => void;
  setDevices: (data: any) => void;
  setSettings: (data: any) => void;
}

export const useSensorStore = create<IotState>((set) => ({
  sensors: { temp: 0, turbidity: 0, waterLevel: 0 },
  devices: { fan: false, pumpIn: false, pumpOut: false, isAutoMode: true },

  // 👇 SỬA ĐOẠN NÀY: Thêm giá trị mặc định
  settings: {
    tempThreshold: 30,
    turbidityThreshold: 50,
    alertEmail: "",
    emailAlert: true, // Mặc định bật
    browserAlert: false, // Mặc định tắt
  },

  setSensors: (data) =>
    set((state) => ({ sensors: { ...state.sensors, ...data } })),
  setDevices: (data) =>
    set((state) => ({ devices: { ...state.devices, ...data } })),
  setSettings: (data) =>
    set((state) => ({ settings: { ...state.settings, ...data } })),
}));
