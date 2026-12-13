# FYP Implementation and Demonstration Guide

## Project title
**Intelligent Banking Operations and Predictive Analytics System**

## Demonstration flow (8–12 minutes)
1. Overview: explain the KPI cards and label sample values as illustrative.
2. Upload the approved academic Excel/CSV dataset. Confirm selected sheet, row count, columns and missing values.
3. Transactions: search/filter records and explain how transaction monitoring works.
4. Fraud & AML: demonstrate a flagged record, explain why an alert is only a signal, and show analyst review.
5. Credit & loans: enter sample values to show the illustrative risk calculator. Explain that a validated trained model is needed for real estimates.
6. Customer intelligence: explain segmentation, churn and service use cases.
7. Automation Studio: run the reconciliation demo and inspect the execution log.
8. AI Agent Network: introduce the orchestrator and specialist agents.
9. Reports & audit: download the CSV summary and discuss governance controls.
10. Close with limitations, model validation plan and future integration roadmap.

## Multi-agent design
- Orchestrator Agent: intent classification and safe routing.
- Transaction Operations Agent: transaction summaries, reconciliation and exception explanation.
- Fraud Intelligence Agent: anomaly indicators and alert prioritization.
- AML Review Agent: pattern triage and evidence checklist.
- Credit Risk Agent: validated-model scoring and explanation.
- Customer Intelligence Agent: segmentation/churn/service analysis.
- Treasury & Forecasting Agent: liquidity/cash demand research.
- Customer Support Agent: general information and draft responses.
- Reporting Agent: management summaries and report drafts.
- Model Governance Agent: data quality, drift, fairness and model documentation.

## Data handling
- Keep raw files in a protected environment; do not upload real customer data to a public demo.
- Use synthetic or anonymized academic data. Remove names, account/card numbers, phone numbers, addresses, national IDs and free-text personal information.
- Inspect `Data_Dictionary`, `ML_Analytics_Guide` and target definitions before modelling.
- Confirm the correct sheet and target. Do not assume a column name from this starter project.
- Browser dataset preview is local to the session; FastAPI in-memory upload is lost when the service restarts and is not multi-user storage.

## Machine-learning experiment checklist
For every model record: business question, label definition, prediction horizon, eligible population, feature cut-off time, excluded/leakage columns, class balance, split method, baseline, selected algorithm, metrics, calibration, threshold, error analysis, subgroup/fairness checks, explainability, limitations and model owner.

Recommended evaluation:
- Classification: precision, recall, F1, ROC-AUC, PR-AUC, confusion matrix, calibration and cost-sensitive threshold analysis.
- Regression/forecasting: MAE, RMSE, MAPE where valid, residual analysis and backtesting.
- Fraud/rare events: emphasize PR-AUC, recall at review capacity and false-positive workload; accuracy alone is misleading.

## Recommended academic deliverables
- Problem statement, objectives, scope and requirements.
- System architecture and use-case diagrams.
- Data dictionary and preprocessing report.
- EDA charts and feature engineering rationale.
- Model comparison and validation report.
- Workflow automation test cases and run logs.
- Security, privacy, fairness and limitations section.
- User manual, screenshots and deployment guide.

## Known scope boundary
This is a functional academic prototype, not a licensed banking platform. It does not provide live core banking, payment rails, verified KYC/AML/sanctions screening, regulatory reporting, production identity management or legally compliant lending decisions.
