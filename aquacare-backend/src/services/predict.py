import sys
import joblib
import pandas as pd
import warnings
import os

# Tắt cảnh báo
warnings.filterwarnings("ignore")

try:
    # --- ĐOẠN CODE SỬA LỖI ĐƯỜNG DẪN ---
    # Lấy đường dẫn của chính file predict.py này
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # Ghép với tên file model để ra đường dẫn tuyệt đối
    model_path = os.path.join(current_dir, 'fish_health_model.pkl')
    # -------------------------------------

    # Load model từ đường dẫn tuyệt đối
    if not os.path.exists(model_path):
        print(f"Error: Model not found at {model_path}")
        sys.exit()

    model = joblib.load(model_path)

    # Nhận tham số
    if len(sys.argv) < 3:
        print("Error: Missing arguments")
        sys.exit()

    temp = float(sys.argv[1])
    turbidity = float(sys.argv[2])

    # Tạo input
    input_df = pd.DataFrame([[temp, turbidity]], columns=['temperature_C', 'Turbidity'])

    # Dự đoán
    prediction = model.predict(input_df)[0]
    
    # Trả kết quả
    print(prediction)

except Exception as e:
    # In chi tiết lỗi để debug (Thay vì chỉ in mỗi chữ Error)
    print(f"Error: {str(e)}")