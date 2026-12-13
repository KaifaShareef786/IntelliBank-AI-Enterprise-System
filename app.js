const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
let uploadedRows = [];
let uploadedHeaders = [];
let charts = {};
const sampleTransactions = [
 ["TX-90821","CUS-2048","Card payment","$2,450","92","Flagged"],
 ["TX-90820","CUS-1021","Funds transfer","$850","18","Cleared"],
 ["TX-90819","CUS-3017","ATM withdrawal","$400","34","Cleared"],
 ["TX-90818","CUS-1188","Online payment","$6,200","78","Review"],
 ["TX-90817","CUS-2084","Bill payment","$125","12","Cleared"],
 ["TX-90816","CUS-4102","Funds transfer","$9,800","88","Flagged"],
 ["TX-90815","CUS-1844","Card payment","$72","9","Cleared"]
];
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function navigate(page){$$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${page}`));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#pageCrumb").textContent=page.replace(/^\w/,c=>c.toUpperCase()).replace("-"," ");$("#sidebar").classList.remove("open");window.scrollTo(0,0)}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.goto)));
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#dismissNotice").addEventListener("click",()=>$(".notice").remove());
function drawCharts(){
 if(!window.Chart)return;
 Chart.defaults.color="#8192a9";Chart.defaults.font.family="DM Sans";Chart.defaults.font.size=10;
 const ctx=$("#transactionChart"); if(ctx) charts.tx=new Chart(ctx,{type:"line",data:{labels:["Nov 14","Nov 17","Nov 20","Nov 23","Nov 26","Nov 29","Dec 02","Dec 05","Dec 08","Dec 11","Dec 13"],datasets:[{label:"Transactions",data:[420,510,480,620,590,710,680,760,720,850,890],borderColor:"#50d9e8",backgroundColor:"#50d9e81a",fill:true,tension:.4,pointRadius:0,borderWidth:2},{label:"Flagged",data:[28,35,31,42,37,48,41,55,46,59,52],borderColor:"#ff7185",tension:.4,pointRadius:0,borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom",labels:{usePointStyle:true,boxWidth:6,padding:18}}},scales:{x:{grid:{display:false},border:{display:false}},y:{grid:{color:"#1e2b3d"},border:{display:false},ticks:{maxTicksLimit:5}}}}});
 const risk=$("#riskChart");if(risk)charts.risk=new Chart(risk,{type:"doughnut",data:{labels:["Low","Medium","High"],datasets:[{data:[64,25,11],backgroundColor:["#47d6a0","#f6bd60","#ff7185"],borderWidth:0,hoverOffset:3}]},options:{cutout:"77%",responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}}});
}
function renderTransactions(rows=sampleTransactions){$("#txTable").innerHTML=rows.map(r=>`<tr>${r.slice(0,5).map((v,i)=>`<td>${escapeHtml(String(v))}</td>`).join("")}<td><span class="severity ${String(r[5]).toLowerCase()==="flagged"?"high":String(r[5]).toLowerCase()==="review"?"medium":"low"}">${escapeHtml(String(r[5]))}</span></td></tr>`).join("");$("#txCount").textContent=rows.length.toLocaleString()}
function escapeHtml(v){return v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
renderTransactions();drawCharts();
$("#txSearch").addEventListener("input",e=>{const q=e.target.value.toLowerCase();renderTransactions((uploadedRows.length?uploadedRows.slice(0,200):sampleTransactions).filter(r=>r.join(" ").toLowerCase().includes(q)))});
async function loadDataset(file){
 if(!file)return;
 try{
  let rows=[];
  if(file.name.toLowerCase().endsWith(".csv")){const txt=await file.text();const lines=txt.split(/\r?\n/).filter(Boolean);rows=lines.map(line=>line.split(",").map(x=>x.trim().replace(/^"|"$/g,"")))}
  else{const buf=await file.arrayBuffer();const wb=XLSX.read(buf,{type:"array"});const sheet=wb.Sheets["Banking_Operations"]||wb.Sheets[wb.SheetNames[0]];rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:""});}
  if(rows.length<2)throw new Error("No data rows found");
  uploadedHeaders=rows[0].map(String);uploadedRows=rows.slice(1).filter(r=>r.some(v=>v!==""));
  $("#datasetStatus").textContent=`Loaded ${uploadedRows.length.toLocaleString()} rows and ${uploadedHeaders.length} columns from ${file.name}. Sheet selected: Banking_Operations when available.`;
  $("#kpiTransactions").textContent=uploadedRows.length.toLocaleString();
  const txIndex=uploadedHeaders.findIndex(h=>/transaction.?id|transaction.?reference/i.test(h));
  const customerIndex=uploadedHeaders.findIndex(h=>/customer.?id|client.?id/i.test(h));
  const typeIndex=uploadedHeaders.findIndex(h=>/transaction.?type|channel|payment.?type/i.test(h));
  const amountIndex=uploadedHeaders.findIndex(h=>/amount|transaction.?value/i.test(h));
  const riskIndex=uploadedHeaders.findIndex(h=>/fraud.?score|risk.?score|anomaly.?score/i.test(h));
  const statusIndex=uploadedHeaders.findIndex(h=>/fraud.?flag|transaction.?status|alert.?status/i.test(h));
  const data=uploadedRows.slice(0,250).map((r,i)=>[txIndex>=0?r[txIndex]||`ROW-${i+1}`:`ROW-${i+1}`,customerIndex>=0?r[customerIndex]||"—":"—",typeIndex>=0?r[typeIndex]||"Transaction":"Transaction",amountIndex>=0?String(r[amountIndex]):"—",riskIndex>=0?String(r[riskIndex]):"—",statusIndex>=0?String(r[statusIndex]):"Imported"]);
  renderTransactions(data);toast(`Dataset loaded: ${uploadedRows.length.toLocaleString()} records`);
 }catch(err){toast("Could not read dataset: "+err.message)}
}
$("#dataUpload").addEventListener("change",e=>loadDataset(e.target.files[0]));
$("#dataUpload2").addEventListener("change",e=>loadDataset(e.target.files[0]));
function reportCSV(){const rows=[["Metric","Value"],["Dataset records",uploadedRows.length||"Sample demo"],["Dataset columns",uploadedHeaders.length||"Not uploaded"],["Fraud alerts","342 (illustrative)"],["Loan default risk","4.82% (illustrative)"],["Environment","Academic demo"]];const blob=new Blob([rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="intellibank_project_summary.csv";a.click();URL.revokeObjectURL(a.href)}
$("#downloadReport").addEventListener("click",reportCSV);$("#reportBtn").addEventListener("click",()=>{reportCSV();toast("Summary report downloaded")});$$(".report-download").forEach(b=>b.addEventListener("click",reportCSV));
$("#newCaseBtn").addEventListener("click",()=>toast("Demo case FR-"+Math.floor(1000+Math.random()*9000)+" added to local review queue"));
$("#runAutomation").addEventListener("click",()=>{const log=$("#automationLog");const e=document.createElement("div");e.className="log-entry";e.innerHTML='<span class="green-dot"></span> Demo reconciliation workflow completed <small>'+new Date().toLocaleTimeString()+'</small>';log.prepend(e);toast("Demo workflow executed — no external banking action performed")});
$("#assessLoan").addEventListener("click",()=>{const income=Number($("#income").value),score=Number($("#creditScore").value),dti=Number($("#dti").value);if(!income||score<300||score>850||dti<0){$("#loanResult").textContent="Please enter valid illustrative values.";return}let risk=35+(650-score)*.12+dti*.55-(income/10000)*1.2;risk=Math.max(2,Math.min(95,risk));const band=risk>60?"Elevated":risk>35?"Moderate":"Lower";$("#loanResult").innerHTML=`<b>${band} illustrative risk · ${risk.toFixed(1)} / 100</b><br><span style="color:#91a5ba">Indicative feature signals only. This is not a validated model or a credit decision. Human review and a properly trained, tested model are required.</span>`});
function addMessage(text,type){const el=document.createElement("div");el.className="chat-bubble "+type;const b=document.createElement("b");b.textContent=type==="user"?"You":"IntelliBank AI";const p=document.createElement("p");p.textContent=text;el.append(b,p);$("#chatMessages").append(el);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight}
async function askAI(question){
 const dataContext=uploadedRows.length?`Uploaded dataset: ${uploadedRows.length} records, ${uploadedHeaders.length} columns. Columns: ${uploadedHeaders.slice(0,116).join(", ")}. Sample rows: ${JSON.stringify(uploadedRows.slice(0,3))}`:"No dataset uploaded. Use general academic banking knowledge and clearly label demo figures.";
 addMessage(question,"user");const loading=document.createElement("div");loading.className="chat-bubble bot";loading.textContent="Analyzing your request…";$("#chatMessages").append(loading);
 try{
  const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:question,context:dataContext})});
  const payload=await res.json();loading.remove();if(!res.ok)throw new Error(payload.error||"AI endpoint unavailable");addMessage(payload.reply||"No response received.","bot");
 }catch(err){loading.remove();addMessage(localAnswer(question), "bot");toast("Using local assistant mode. Configure Gemini API on Vercel for AI responses.")}
}
function localAnswer(q){const s=q.toLowerCase();if(s.includes("fraud"))return "Fraud monitoring can combine transaction velocity, unusual amount, device or channel changes, geolocation deviation, and historical behaviour. Treat model scores as triage signals, investigate context, document evidence, and require an authorized analyst for any action.";if(s.includes("loan")||s.includes("credit"))return "Credit-risk analytics can estimate default propensity using permitted features such as income, repayment history, debt-to-income ratio, credit history, and loan characteristics. Validate calibration, fairness, explainability, and drift. Never use this demo estimate to approve or reject a real applicant.";if(s.includes("aml"))return "AML monitoring looks for unusual patterns that may require investigation, such as transaction structuring, unexpected flows, or activity inconsistent with a customer's known profile. An alert is not proof of wrongdoing. A qualified compliance professional must review the case.";if(s.includes("dataset")||s.includes("column"))return uploadedRows.length?`Your workbook currently has ${uploadedRows.length.toLocaleString()} data rows and ${uploadedHeaders.length} detected columns. Available fields include: ${uploadedHeaders.slice(0,30).join(", ")}. Upload the workbook to refresh the analysis.`:"Upload IntelliBank_Advanced_Banking_Dataset_116_Columns.xlsx. The app will read the Banking_Operations sheet (or the first available sheet) and show its detected row and column counts.";return "I can help with transaction monitoring, fraud and AML triage, loan-risk analytics, customer intelligence, operational automation, report drafting, and dataset exploration. Ask a specific question or configure GEMINI_API_KEY in Vercel to enable the connected Gemini assistant."}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const q=$("#chatInput").value.trim();if(!q)return;$("#chatInput").value="";askAI(q)});
$$(".suggestions button").forEach(b=>b.addEventListener("click",()=>askAI(b.textContent)));
$("#clearChat").addEventListener("click",()=>{$("#chatMessages").innerHTML="";addMessage("Conversation cleared. How can I help with your banking project?","bot")});
