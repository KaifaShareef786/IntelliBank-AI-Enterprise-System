# FastAPI backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs. Upload workbook using POST `/dataset/upload` with multipart field `file`. The API selects `Banking_Operations` if present, otherwise the first sheet. Uploaded data is held in process memory and lost on restart; this is not multi-user production storage.

Train only after checking Data_Dictionary and ML_Analytics_Guide:
```bash
python ml/train_classifier.py --file ../data/banking.xlsx --target VERIFIED_TARGET_COLUMN --model fraud --drop Transaction_ID,Customer_ID
```
Replace target/exclusions with verified workbook fields. This is a baseline, not a validated production model. Prefer time-aware/grouped validation and review leakage, class imbalance, fairness, calibration and explainability.

Deploy separately as a Python web service. Set GEMINI_API_KEY and strict CORS_ORIGINS in host environment variables. Never commit `.env`.
