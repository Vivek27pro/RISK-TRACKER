import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier

# 1. LOAD DATA
file_name = "student_dataset_52000_all_realistic.xlsx"
try:
    data = pd.read_excel(file_name)
    data.columns = data.columns.str.strip()
except Exception as e:
    print(f"Error: {e}")
    exit()

# 2. PREPARE DATA
subjects = ['DS', 'DF', 'OS', 'PS', 'IC', 'DBMS']
sub_map = {'DS': 0, 'DF': 1, 'OS': 2, 'PS': 3, 'IC': 4, 'DBMS': 5}
diff_map = {'DS': 2, 'OS': 2, 'DBMS': 1, 'DF': 1, 'PS': 1, 'IC': 0}
grade_map_num = {"AA": 0, "AB": 1, "BB": 2, "BC": 3, "CC": 4, "CD": 5, "DD": 6, "FF": 7}
grade_map_str = {v: k for k, v in grade_map_num.items()}

def encode_remid_logic(mid, remid):
    if mid >= 12: return -1
    elif remid == 12: return 1
    else: return 0

all_rows = []
for sub in subjects:
    at_col, mid_col, rem_col, gr_col = f'AT_{sub}', f'MID_{sub}', f'REMID_{sub}', f'GRADE_{sub}'
    if at_col in data.columns:
        sub_df = data[[at_col, mid_col, rem_col, gr_col]].copy()
        sub_df.columns = ['AT', 'MID', 'REMID', 'GRADE']
        sub_df['SUBJECT_CODE'] = sub_map[sub]
        sub_df['DIFFICULTY_LEVEL'] = diff_map[sub]
        sub_df['AT'] = pd.to_numeric(sub_df['AT'], errors='coerce').fillna(0)
        sub_df['MID'] = pd.to_numeric(sub_df['MID'], errors='coerce').fillna(0)
        sub_df['REMID'] = pd.to_numeric(sub_df['REMID'], errors='coerce').fillna(0)
        sub_df['REMID_FEAT'] = sub_df.apply(lambda r: encode_remid_logic(r['MID'], r['REMID']), axis=1)
        sub_df['AT_PCT'] = (sub_df['AT'] / 40) * 100
        sub_df['MID_PCT'] = (sub_df['MID'] / 30) * 100
        all_rows.append(sub_df)

master_df = pd.concat(all_rows, ignore_index=True)
master_df['GRADE_NUM'] = master_df['GRADE'].map(grade_map_num)
master_df = master_df.dropna(subset=['GRADE_NUM'])

# 3. TRAIN MODEL
X = master_df[['AT_PCT', 'MID_PCT', 'REMID_FEAT', 'SUBJECT_CODE', 'DIFFICULTY_LEVEL']]
y = master_df['GRADE_NUM']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

model = RandomForestClassifier(n_estimators=100, max_depth=20, class_weight="balanced", random_state=42)
model.fit(X_train, y_train)

# 4. SAVE EVERYTHING
model_data = {
    "model": model,
    "sub_map": sub_map,
    "diff_map": diff_map,
    "grade_map_str": grade_map_str
}
joblib.dump(model_data, 'grade_model.pkl')
print("Model trained and saved as 'grade_model.pkl'!")