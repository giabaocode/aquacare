// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // Import Auth
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyATXmUgprfhcn8dljW0wgMONyVS9DLq6qM",
  authDomain: "aquacare-iot-1362a.firebaseapp.com",
  projectId: "aquacare-iot-1362a",
  storageBucket: "aquacare-iot-1362a.firebasestorage.app",
  messagingSenderId: "320364627170",
  appId: "1:320364627170:web:a74b67cd6d2a6e72ba0abb",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Xuất các công cụ ra để dùng
export const auth = getAuth(app); // Dùng cho Đăng nhập/Đăng ký
export const db = getFirestore(app); // Dùng cho Database
