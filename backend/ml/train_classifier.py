"""Academic binary classifier baseline. Verify target semantics and leakage first."""
import argparse,json
from pathlib import Path
import pandas as pd,joblib
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder,StandardScaler,LabelEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report,confusion_matrix,roc_auc_score,average_precision_score
def main():
 p=argparse.ArgumentParser();p.add_argument('--file',required=True);p.add_argument('--target',required=True);p.add_argument('--sheet',default='Banking_Operations');p.add_argument('--model',choices=['fraud','loan'],default='fraud');p.add_argument('--drop',default='');a=p.parse_args();path=Path(a.file)
 df=pd.read_csv(path) if path.suffix.lower()=='.csv' else pd.read_excel(path,sheet_name=a.sheet)
 if a.target not in df: raise SystemExit(f"Target {a.target!r} not found; inspect Data_Dictionary first.")
 df=df.dropna(subset=[a.target]).copy();excluded={a.target}|{x.strip() for x in a.drop.split(',') if x.strip()};X=df.drop(columns=[c for c in excluded if c in df]);y=df[a.target]
 if y.nunique()!=2: raise SystemExit('This baseline expects a binary target.')
 id_like=[c for c in X if X[c].nunique(dropna=True)>.98*len(X)];X=X.drop(columns=id_like)
 if X.empty: raise SystemExit('No features remain after exclusions.')
 enc=LabelEncoder();y=enc.fit_transform(y.astype(str));nums=X.select_dtypes(include=['number','bool']).columns.tolist();cats=[c for c in X if c not in nums]
 prep=ColumnTransformer([('num',Pipeline([('impute',SimpleImputer(strategy='median')),('scale',StandardScaler())]),nums),('cat',Pipeline([('impute',SimpleImputer(strategy='most_frequent')),('onehot',OneHotEncoder(handle_unknown='ignore'))]),cats)])
 pipe=Pipeline([('prep',prep),('model',RandomForestClassifier(n_estimators=300,class_weight='balanced_subsample',random_state=42,min_samples_leaf=2,n_jobs=-1))]);strat=y if min(pd.Series(y).value_counts())>=2 else None
 Xtr,Xte,ytr,yte=train_test_split(X,y,test_size=.2,random_state=42,stratify=strat);pipe.fit(Xtr,ytr);pred=pipe.predict(Xte);prob=pipe.predict_proba(Xte)[:,1]
 metrics={'target':a.target,'positive_class':str(enc.classes_[1]),'rows':len(df),'features_used':list(X.columns),'excluded_unique_identifier_candidates':id_like,'classification_report':classification_report(yte,pred,output_dict=True,zero_division=0),'confusion_matrix':confusion_matrix(yte,pred).tolist(),'roc_auc':float(roc_auc_score(yte,prob)),'average_precision':float(average_precision_score(yte,prob)),'note':'Random holdout baseline only. Use time-aware/grouped validation and review leakage, fairness and calibration before reporting.'}
 out=Path(__file__).resolve().parents[1]/'models';out.mkdir(exist_ok=True);joblib.dump(pipe,out/f'{a.model}_pipeline.joblib');(out/f'{a.model}_metrics.json').write_text(json.dumps(metrics,indent=2));print(json.dumps(metrics,indent=2))
if __name__=='__main__':main()
