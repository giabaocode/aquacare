# setup_ai.py
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import joblib
import os

# --- CẤU HÌNH ---
INPUT_FILE = 'fish_health_data.csv'   # File gốc bạn đang có
OUTPUT_CSV = 'fish_health_simple.csv' # File CSV mới (sẽ được tạo ra)
MODEL_FILE = 'fish_health_model.pkl'  # File AI Model (sẽ được tạo ra)

def main():
    # 1. KIỂM TRA FILE GỐC
    if not os.path.exists(INPUT_FILE):
        print(f"❌ LỖI: Không tìm thấy file '{INPUT_FILE}'")
        print("👉 Vui lòng copy file fish_health_data.csv vào cùng thư mục với file này!")
        return

    print("🔄 Đang xử lý dữ liệu...")
    
    # 2. ĐỌC VÀ CHỈNH SỬA DỮ LIỆU
    df = pd.read_csv(INPUT_FILE)
    
    # Đổi tên cột: PPM -> Turbidity
    # (Nếu file gốc của bạn cột là 'PPM' thì code này sẽ đổi nó thành 'Turbidity')
    if 'PPM' in df.columns:
        df = df.rename(columns={'PPM': 'Turbidity'})
    
    # Chỉ giữ lại 3 cột quan trọng
    wanted_cols = ['temperature_C', 'Turbidity', 'health']
    
    # Kiểm tra xem đủ cột chưa
    if not all(col in df.columns for col in wanted_cols):
        print(f"❌ LỖI: File gốc thiếu cột dữ liệu. Các cột hiện có: {list(df.columns)}")
        return

    # Lọc lấy đúng 3 cột và xóa dòng trống
    df_clean = df[wanted_cols].dropna()

    # 3. LƯU RA FILE CSV MỚI (Theo yêu cầu của bạn)
    df_clean.to_csv(OUTPUT_CSV, index=False)
    print(f"✅ Đã tạo file CSV mới: {OUTPUT_CSV}")
    print(f"   (Gồm {len(df_clean)} dòng dữ liệu sạch)")

    # 4. TRAIN MODEL AI
    print("🧠 Đang huấn luyện AI...")
    X = df_clean[['temperature_C', 'Turbidity']]
    y = df_clean['health']

    model = DecisionTreeClassifier(random_state=123, max_depth=5)
    model.fit(X, y)

    # 5. LƯU FILE MODEL
    joblib.dump(model, MODEL_FILE)
    print(f"🎉 Đã tạo xong file Model: {MODEL_FILE}")
    print("-" * 30)
    print("SẴN SÀNG SỬ DỤNG CHO NODE.JS!")

    # Test thử một trường hợp
    print("\nKiểm tra nhanh:")
    print(f"- Nước đục (100%), Nhiệt độ 28°C -> AI đoán: {model.predict([[28, 100]])[0]}")

if __name__ == "__main__":
    main()