from __future__ import annotations
import os, io, uuid, json
from datetime import datetime, timezone
from typing import Any
import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
app = FastAPI(title="IntelliBank AI Enterprise API", version="2.0.0")
origins=[v.strip() for v in os.getenv("CORS_ORIGINS","*").split(",") if v.strip()]
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=False,allow_methods=["GET","POST"],allow_headers=["Content-Type","Authorization"])
DATA: pd.DataFrame|None=None
META: dict[str,Any]={}
WORKFLOW_RUNS: list[dict[str,Any]]=[]
AUDIT_EVENTS: list[dict[str,Any]]=[]
WORKFLOWS_PATH=__import__("pathlib").Path(__file__).resolve().parents[2]/"automation"/"workflows.json"
class ChatRequest(BaseModel):
 message:str=Field(min_length=1,max_length=5000)
 context:str=Field(default="",max_length=12000)
class ScoreRequest(BaseModel):
 features:dict[str,Any]
 model_name:str=Field(default="fraud",pattern="^(fraud|loan)$")
@app.get("/health")
def health(): return {"status":"ok","service":"IntelliBank AI Enterprise API","timestamp":datetime.now(timezone.utc).isoformat()}
@app.get("/dataset/profile")
def profile(): return {"loaded":DATA is not None,**META} if DATA is not None else {"loaded":False,"message":"Upload an academic workbook first."}
@app.post("/dataset/upload")
async def upload(file:UploadFile=File(...)):
 global DATA,META
 name=(file.filename or "").lower()
 if not name.endswith((".xlsx",".xls",".csv")): raise HTTPException(415,"Upload Excel or CSV.")
 raw=await file.read()
 if len(raw)>20*1024*1024: raise HTTPException(413,"Maximum upload size is 20 MB.")
 try:
  if name.endswith(".csv"): frame,sheet=pd.read_csv(io.BytesIO(raw)),"CSV"
  else:
   book=pd.ExcelFile(io.BytesIO(raw)); sheet="Banking_Operations" if "Banking_Operations" in book.sheet_names else book.sheet_names[0]; frame=pd.read_excel(io.BytesIO(raw),sheet_name=sheet)
 except Exception as exc: raise HTTPException(400,f"Workbook parse failed: {exc}")
 if frame.empty: raise HTTPException(400,"Selected sheet has no rows.")
 DATA=frame; META={"dataset_id":str(uuid.uuid4()),"filename":file.filename,"sheet":sheet,"rows":int(frame.shape[0]),"columns":int(frame.shape[1]),"column_names":[str(c) for c in frame.columns],"missing_values":{str(k):int(v) for k,v in frame.isna().sum().items()},"duplicate_rows":int(frame.duplicated().sum()),"preview":frame.head(5).astype(object).where(pd.notna(frame.head(5)),None).to_dict(orient="records")}
 return {"loaded":True,**META}
@app.post("/chat")
def chat(req:ChatRequest):
 key=os.getenv("GEMINI_API_KEY")
 if not key: raise HTTPException(503,"Set GEMINI_API_KEY on the backend host.")
 try:
  from google import genai
  client=genai.Client(api_key=key)
  instruction=("You are IntelliBank AI Enterprise, an academic banking operations copilot. Explain banking, fraud/AML triage, credit risk, customer intelligence, data quality and model governance. Never claim live bank connectivity or execute transfers, freeze accounts, approve loans or file reports. Alerts are leads, not proof. Require qualified human review. Never request passwords, PINs, OTPs, CVVs, full card numbers or unnecessary personal data. Label illustrative values and uncertainty. Dataset context: "+req.context[:12000])
  result=client.models.generate_content(model="gemini-2.5-flash",contents=instruction+"\nUser: "+req.message)
  return {"reply":result.text or "No response generated."}
 except Exception as exc: raise HTTPException(502,f"AI provider request failed: {type(exc).__name__}")
@app.post("/predict/score")
def score(req:ScoreRequest):
 from pathlib import Path
 import joblib
 path=Path(__file__).resolve().parents[1]/"models"/f"{req.model_name}_pipeline.joblib"
 if not path.exists(): raise HTTPException(409,f"No trained {req.model_name} model installed. Train and validate first.")
 try:
  model=joblib.load(path); prob=float(model.predict_proba(pd.DataFrame([req.features]))[0][1])
  return {"model":req.model_name,"positive_class_probability":prob,"risk_band":"high" if prob>=.7 else "medium" if prob>=.3 else "low","disclaimer":"Prototype estimate only; not a banking or lending decision. Human review required."}
 except Exception as exc: raise HTTPException(422,f"Feature schema mismatch: {exc}")


@app.get("/workflows")
def list_workflows():
    """Return the available simulation-only workflow catalogue."""
    try:
        return json.loads(WORKFLOWS_PATH.read_text(encoding="utf-8"))
    except Exception:
        raise HTTPException(500, "Workflow catalogue could not be loaded.")

class WorkflowRunRequest(BaseModel):
    workflow_id: str = Field(min_length=3, max_length=40, pattern=r"^WF-[0-9]{3}$")
    requested_by: str = Field(default="demo-user", min_length=1, max_length=80)
    notes: str = Field(default="", max_length=1000)

@app.post("/workflows/run")
def run_workflow(req: WorkflowRunRequest):
    """Simulate a workflow run. No external banking action is performed."""
    catalogue = list_workflows()["workflows"]
    workflow = next((w for w in catalogue if w["id"] == req.workflow_id), None)
    if workflow is None:
        raise HTTPException(404, "Unknown workflow_id.")
    now = datetime.now(timezone.utc).isoformat()
    record = {
        "run_id": str(uuid.uuid4()), "workflow_id": workflow["id"],
        "workflow_name": workflow["name"], "status": "simulated_completed",
        "started_at": now, "completed_at": now, "steps": workflow["steps"],
        "approval_required": True, "approval_role": workflow["approval"],
        "requested_by": req.requested_by, "notes": req.notes,
        "external_side_effects": False,
        "message": "Simulation only. No money moved, account changed, customer contacted or external system called."
    }
    WORKFLOW_RUNS.insert(0, record)
    AUDIT_EVENTS.insert(0, {"timestamp": now, "action": "workflow.simulate", "workflow_id": workflow["id"], "run_id": record["run_id"], "actor": req.requested_by, "outcome": "simulated_completed"})
    del WORKFLOW_RUNS[100:]; del AUDIT_EVENTS[500:]
    return record

@app.get("/workflows/runs")
def workflow_runs():
    return {"count": len(WORKFLOW_RUNS), "runs": WORKFLOW_RUNS}

@app.get("/audit/events")
def audit_events():
    return {"count": len(AUDIT_EVENTS), "events": AUDIT_EVENTS, "storage": "in-memory demo; cleared on restart"}
