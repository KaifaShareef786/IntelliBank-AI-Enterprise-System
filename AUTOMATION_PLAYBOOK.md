# Automation Studio — Workflow Playbook

The automation engine in this project is a **simulation**. It validates a workflow request, produces a run record and audit event, and never connects to a bank or executes a financial instruction.

## Included workflow recipes
| ID | Workflow | Trigger | Main steps | Output / approval |
|---|---|---|---|---|
| WF-001 | Daily transaction reconciliation | Scheduled daily | Load totals → validate schema → compare source totals → identify unmatched items → create exception summary | Reconciliation report; analyst reviews exceptions |
| WF-002 | Fraud alert triage | New alert batch | Deduplicate → calculate priority from supplied signals → group related alerts → create case summary | Analyst queue; no account action |
| WF-003 | AML pattern review | Monitoring batch | Identify configured pattern indicators → attach context → create evidence checklist | Compliance reviewer decision |
| WF-004 | Loan portfolio monitoring | Daily/weekly | Refresh permitted features → score validated model → segment portfolio → detect changes | Credit risk report; underwriter review |
| WF-005 | Delinquency early warning | Scheduled daily | Check verified arrears fields → age buckets → flag deterioration → prepare contact task | Collections team task draft; no customer contact |
| WF-006 | Customer churn watchlist | Weekly | Aggregate engagement → score validated churn model → segment → draft retention insight | Service team review; consent required |
| WF-007 | Customer complaint routing | New complaint | Classify category/urgency → route to queue → track SLA | Draft assignment; staff confirms |
| WF-008 | Cash demand forecast | Daily | Aggregate historical cash activity → forecast by branch/date → compare capacity | Planning report; treasury approval |
| WF-009 | Data quality monitoring | Dataset upload | Check missingness → duplicates → invalid ranges → schema drift | Data quality report; data steward review |
| WF-010 | Executive report pack | Month end | Aggregate approved KPIs → add caveats → produce summary | Draft report; manager signs off |
| WF-011 | Model drift watch | Scheduled weekly | Compare feature distributions → monitor prediction mix → compare labels when available | Model risk alert; model owner reviews |
| WF-012 | Access review reminder | Monthly | Export role assignments → identify stale access → create review tasks | Admin/auditor approval |

## Running the demo
1. Open Automation Studio in the dashboard.
2. Choose **Run demo workflow**.
3. The local UI writes a timestamped log entry. With the FastAPI backend running, `POST /workflows/run` returns a structured run record.
4. Review the output and approval note. No money moves and no customer account is changed.

## Production orchestration design
Use a durable queue/scheduler (e.g. Celery + Redis, Temporal, or a managed workflow engine), idempotency keys, retry/backoff, dead-letter queue, signed service identities, least-privilege service accounts, encrypted secrets, immutable audit storage, alerting, runbooks and a human approval task for consequential actions. Do not run financial actions from a browser click.
