# Predictive Analytics and Model Governance

## Model inventory
| Model | Target (must be verified) | Candidate features (must be approved) | Suggested evaluation |
|---|---|---|---|
| Fraud risk | Verified fraud label | Transaction amount, time, channel, velocity and permitted history | PR-AUC, recall at review capacity, precision, false-positive workload |
| Loan default | Verified default within a defined horizon | Affordability, repayment history and permitted application attributes | ROC-AUC, PR-AUC, calibration, subgroup review |
| Customer churn | Verified churn within a defined horizon | Product usage, service interactions and tenure | PR-AUC/F1, calibration, temporal validation |
| Cash demand | Daily cash demand | Historical cash activity, calendar and branch context | MAE/RMSE, rolling backtest |
| Complaint category | Approved complaint taxonomy | Redacted complaint text and metadata | Macro-F1, per-class recall, human review |

## Mandatory safeguards
1. Verify label, prediction horizon and data provenance with the project supervisor/domain expert.
2. Prevent target leakage and post-outcome fields from entering features.
3. Split by time and/or customer/entity where appropriate; avoid random row splits that leak customer history.
4. Compare a simple baseline with candidate models; retain a reproducible pipeline and version.
5. Review precision/recall trade-offs and analyst workload; calibrate probabilities if probabilities are shown.
6. Evaluate performance across appropriate groups and investigate unjustified disparities.
7. Explain influential features without implying causation.
8. Monitor missingness, drift, performance, overrides and feedback; define rollback conditions.
9. Keep a human decision-maker accountable for all consequential actions.
10. Never report made-up metrics or treat demo/sample dashboard figures as measured results.
