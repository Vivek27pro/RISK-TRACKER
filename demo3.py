from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd

app = Flask(__name__)
CORS(app)

# Load the model once when the server starts
try:
    artifacts = joblib.load('grade_model.pkl')
    model = artifacts['model']
    sub_map = artifacts['sub_map']
    diff_map = artifacts['diff_map']
    grade_map_str = artifacts['grade_map_str']
    print("Model loaded successfully into Backend!")
except FileNotFoundError:
    print("Error: 'grade_model.pkl' not found. Run train_and_save.py first.")
    exit()

def encode_remid_logic(mid, remid):
    if mid >= 12: return -1
    elif remid == 12: return 1
    else: return 0

@app.route('/predict', methods=['POST'])
def predict():
    try:
        req_data = request.get_json()
        
        # Extract data from frontend request
        sub = req_data['subject']      # e.g., "DS"
        att = float(req_data['att'])   # 0-40
        mid = float(req_data['mid'])   # 0-30
        rem = float(req_data.get('rem', 0)) # 0-12
        
        # Feature Engineering
        s_code = sub_map[sub]
        d_level = diff_map[sub]
        rem_feat = encode_remid_logic(mid, rem)
        at_pct = (att / 40) * 100
        mid_pct = (mid / 30) * 100
        
        # Model Input
        input_df = pd.DataFrame([[at_pct, mid_pct, rem_feat, s_code, d_level]], 
                               columns=['AT_PCT', 'MID_PCT', 'REMID_FEAT', 'SUBJECT_CODE', 'DIFFICULTY_LEVEL'])
        
        # Prediction
        pred_idx = model.predict(input_df)[0]
        final_grade = grade_map_str[pred_idx]
        
        return jsonify({
            "subject": sub,
            "predicted_grade": final_grade,
            "status": "success"
        })
    except Exception as e:
        return jsonify({"error": str(e), "status": "failed"}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5002)