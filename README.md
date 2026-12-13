# IntelliBank AI Enterprise System

**Final Year Project:** Intelligent Banking Operations and Predictive Analytics System  
**Recommended repository:** `IntelliBank-AI-Enterprise-System`

A professional dark-theme academic prototype with an interactive banking dashboard, transaction explorer, fraud/AML review concepts, credit-risk demo, customer intelligence, AI banking copilot, specialist-agent architecture, workflow automation studio, reports, dataset upload/profile and optional Python ML/API backend.

## Included capabilities
- Operations dashboard with KPIs, charts, priority alerts and transaction activity.
- Customer/account operations blueprint: onboarding, KYC checklist, account servicing, deposits, payments, statements and customer support.
- Transaction processing concepts: ingestion, validation, monitoring, duplicate detection, settlement/reconciliation and exception queues.
- Fraud and AML: alert triage, risk indicators, case review, evidence checklist and escalation concepts.
- Credit and lending: application checklist, affordability, loan default research model, portfolio segmentation and delinquency monitoring.
- Customer intelligence: segmentation, churn prediction blueprint, complaints, service analytics and consent-aware suggestions.
- Treasury/finance: liquidity and cash demand forecasting blueprint, branch cash planning and financial summaries.
- Predictive analytics: fraud, default, churn, cash demand, complaint classification and operational forecasting model blueprints.
- Multi-agent design: orchestrator plus fraud, AML, credit, customer, operations, treasury, support, reporting and model-governance agents.
- Automation playbook with 12 workflows; backend catalogue and simulation run/audit endpoints.
- CSV report download, SQL schema blueprint, governance guide, FYP presentation walkthrough and Google AI Studio master prompt.

## Folder structure
- `index.html`, `styles.css`, `app.js`: frontend dashboard.
- `api/chat.js`: Vercel serverless Gemini proxy.
- `backend/app/main.py`: FastAPI dataset, chat, prediction and workflow APIs.
- `backend/ml/train_classifier.py`: baseline binary classifier training.
- `automation/workflows.json`: workflow recipes.
- `database/schema.sql`: illustrative relational schema.
- `OPERATIONS_CATALOG.md`: banking operations catalogue.
- `AUTOMATION_PLAYBOOK.md`: automation workflows and production design.
- `MODEL_GOVERNANCE.md`: model validation and risk controls.
- `PROJECT_IMPLEMENTATION_GUIDE.md`: FYP demo flow and deliverables.
- `ARCHITECTURE.md`: architecture overview.

## Deploy frontend to Vercel
1. Extract this ZIP on your computer.
2. Create GitHub repository `IntelliBank-AI-Enterprise-System`.
3. Upload the **contents** of the extracted project folder to the repository root (do not upload an extra parent folder).
4. In Vercel choose **Add New → Project**, import the repository, and deploy with the default settings.
5. Open Vercel **Project → Settings → Environment Variables** and add `GEMINI_API_KEY` with your own Gemini API key.
6. Redeploy. The `/api/chat` serverless function will use the key on the server. Never put the key in `app.js`, HTML, or GitHub.

## Optional Python backend
The Python API is separate from the Vercel static frontend. Deploy `backend/` as a Python web service (for example, a Render web service) with build command `pip install -r requirements.txt` and start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, using `backend` as the root directory. Set `GEMINI_API_KEY` and a specific `CORS_ORIGINS` value for your deployed frontend. Do not leave wildcard CORS in a public production service.

Available API endpoints:
- `GET /health`
- `POST /dataset/upload` and `GET /dataset/profile`
- `POST /chat`
- `POST /predict/score`
- `GET /workflows`
- `POST /workflows/run` (simulation only)
- `GET /workflows/runs`
- `GET /audit/events` (in-memory demo log)

## Local backend setup
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Run tests with `pip install pytest httpx` then `pytest` from `backend/`.

## Dataset and predictive models
Use your own approved academic workbook. Inspect its `Data_Dictionary` and `ML_Analytics_Guide` first. Confirm the exact target label, prediction horizon, permissible features and leakage columns with your supervisor. Replace `VERIFIED_TARGET_COLUMN` in the training command with the exact verified column:
```bash
cd backend
python ml/train_classifier.py --file ../data/your_anonymized_dataset.xlsx --target VERIFIED_TARGET_COLUMN --model fraud --drop Transaction_ID,Customer_ID
```
The target and dropped fields above are placeholders, not claims about your workbook. Do not report accuracy or other metrics until the model has actually been trained and evaluated. See `MODEL_GOVERNANCE.md`.

## GitHub Pages note
GitHub Pages can host the static frontend, but it cannot run the Vercel `/api/chat.js` function or the Python API. Use Vercel for the frontend/API proxy and a separate Python host for FastAPI.

## Critical academic and safety scope
This is an educational prototype, not a licensed production banking platform. Dashboard sample figures are illustrative until calculated from an uploaded dataset. The project does not connect to live core banking, execute money transfers, perform verified KYC/PEP/sanctions screening, freeze accounts, approve/decline real loans, contact real customers or submit regulatory reports. Automation workflows are simulation-only. Consequential actions require approved integrations, security/compliance review and authorized human approval. Do not upload real customer personal or financial data to a public demo.
