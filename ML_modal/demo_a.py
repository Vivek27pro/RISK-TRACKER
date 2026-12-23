import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# ======================
# 1. LOAD DATA 
# ======================
file_name = "student_dataset_52000_all_realistic.xlsx"

try:
    print(f"Loading {file_name}... Please wait.")
    data = pd.read_excel(file_name)
    print(f"File loaded successfully! Total rows: {len(data)}")
    data.columns = data.columns.str.strip()
except FileNotFoundError:
    print(f"Error: '{file_name}' FILE NOT FOUND.")
    exit()
except Exception as e:
    print(f"Error loading file: {e}")
    exit()

# ======================
# 2. PREPARE MASTER DATA
# ======================
subjects = ['DS', 'DF', 'OS', 'PS', 'IC', 'DBMS']

# સબ્જેક્ટ કોડ મેપિંગ
sub_map = {'DS': 0, 'DF': 1, 'OS': 2, 'PS': 3, 'IC': 4, 'DBMS': 5}

# અઘરાઈનું મેપિંગ (2: High, 1: Moderate, 0: Low)
diff_map = {
    'DS': 2, 'OS': 2,         
    'DBMS': 1, 'DF': 1, 'PS': 1, 
    'IC': 0                  
}

grade_map_num = {"AA": 0, "AB": 1, "BB": 2, "BC": 3, "CC": 4, "CD": 5, "DD": 6, "FF": 7}
grade_map_str = {v: k for k, v in grade_map_num.items()}

def encode_remid_logic(mid, remid):
    if mid >= 12: return -1
    elif remid == 12: return 1
    else: return 0

all_rows = []

print("Analyzing subjects, adding Subject Codes and Difficulty Levels...")
for sub in subjects:
    at_col, mid_col, rem_col, gr_col = f'AT_{sub}', f'MID_{sub}', f'REMID_{sub}', f'GRADE_{sub}'
    
    if at_col in data.columns:
        sub_df = data[[at_col, mid_col, rem_col, gr_col]].copy()
        sub_df.columns = ['AT', 'MID', 'REMID', 'GRADE']
        
        # બંને ફીચર્સ ઉમેર્યા
        sub_df['SUBJECT_CODE'] = sub_map[sub]
        sub_df['DIFFICULTY_LEVEL'] = diff_map[sub]
        
        sub_df['AT'] = pd.to_numeric(sub_df['AT'], errors='coerce').fillna(0)
        sub_df['MID'] = pd.to_numeric(sub_df['MID'], errors='coerce').fillna(0)
        sub_df['REMID'] = pd.to_numeric(sub_df['REMID'], errors='coerce').fillna(0)
        
        # Feature Engineering 
        sub_df['REMID_FEAT'] = sub_df.apply(lambda r: encode_remid_logic(r['MID'], r['REMID']), axis=1)
        sub_df['AT_PCT'] = (sub_df['AT'] / 40) * 100
        sub_df['MID_PCT'] = (sub_df['MID'] / 30) * 100
        
        all_rows.append(sub_df)

master_df = pd.concat(all_rows, ignore_index=True)
master_df['GRADE_NUM'] = master_df['GRADE'].map(grade_map_num)
master_df = master_df.dropna(subset=['GRADE_NUM'])

# ======================
# 3. TRAIN UNIVERSAL MODEL
# ======================
# હવે કુલ 5 ફીચર્સ છે: AT, MID, REMID_FEAT, SUBJECT_CODE, DIFFICULTY_LEVEL
X = master_df[['AT_PCT', 'MID_PCT', 'REMID_FEAT', 'SUBJECT_CODE', 'DIFFICULTY_LEVEL']]
y = master_df['GRADE_NUM']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

model = RandomForestClassifier(n_estimators=100, max_depth=20, class_weight="balanced", random_state=42)
print("Training Master Model with all features...")
model.fit(X_train, y_train)

acc = accuracy_score(y_test, model.predict(X_test))
print(f"Model Training Done! Accuracy: {acc*100:.2f}%")

# ======================
# 4. MANUAL TESTING
# ======================
while True:
    print("\n" + "="*40)
    print(" STUDENT GRADE PREDICTOR (DUAL FEATURE)")
    print("="*40)
    
    results = []
    for sub in subjects:
        try:
            print(f"\n>>> Input for {sub}:")
            att = float(input(f"    Attendance (0-40): "))
            mid = float(input(f"    Mid Marks (0-30): "))
            s_code = sub_map[sub]
            d_level = diff_map[sub]
            
            rem = 0
            if mid < 12:
                rem = float(input(f"    Remedial Marks (0-12): "))
            
            # Predict Logic
            rem_feat = encode_remid_logic(mid, rem)
            at_pct = (att / 40) * 100
            mid_pct = (mid / 30) * 100
            
            # DataFrame format pass (5 features)
            test_input = pd.DataFrame([[at_pct, mid_pct, rem_feat, s_code, d_level]], 
                                     columns=['AT_PCT', 'MID_PCT', 'REMID_FEAT', 'SUBJECT_CODE', 'DIFFICULTY_LEVEL'])
            
            pred = model.predict(test_input)[0]
            results.append((sub, grade_map_str[pred]))
            
        except ValueError:
            print("PLEASE ENTER A VALID NUMBER")
            continue

    print("\n--- GTU PREDICTION REPORT ---")
    for s, g in results:
        print(f" {s.ljust(6)} : {g}")
    print("-" * 30)
    
    if input("\nCheck another student? (y/n): ").lower() != 'y':
        break