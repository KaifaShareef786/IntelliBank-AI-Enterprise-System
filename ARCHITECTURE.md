# System Architecture

```mermaid
flowchart TD
  U[Analyst / Supervisor] --> UI[Responsive IntelliBank Dashboard]
  UI --> DS[Dataset Explorer]
  UI --> CHAT[AI Banking Copilot]
  UI --> AUTO[Automation Studio]
  UI --> API[FastAPI Backend]
  CHAT --> ORCH[Agent Orchestrator]
  ORCH --> F[Fraud Agent]
  ORCH --> AML[AML Review Agent]
  ORCH --> CR[Credit Risk Agent]
  ORCH --> CI[Customer Intelligence Agent]
  ORCH --> OPS[Operations Agent]
  ORCH --> REP[Reporting Agent]
  ORCH --> GOV[Model Governance Agent]
  API --> ML[Validated ML Pipelines]
  API --> WF[Workflow Simulation + Audit Events]
  API --> DB[(Future secured relational database)]
  WF --> HUMAN[Human approval queue]
  HUMAN --> AUDIT[Audit trail]
```

## Components
- Frontend: HTML/CSS/JavaScript dashboard, Chart.js visualizations and Excel/CSV reader.
- Vercel function: server-side Gemini proxy; API key stays in deployment environment variables.
- Python API: FastAPI dataset profiling, Gemini endpoint, trained-model scoring, workflow catalogue, simulation run records and demo audit events.
- ML: scikit-learn baseline pipeline. Target column and features must be confirmed from the real data dictionary.
- Data: demo/in-memory only by default. SQL schema is an implementation blueprint, not an active database connection.
