/* F0-M30: original macro and household functions; input price-level/nominal-field
   interventions, independent nominal-real diagnostics and archived cumulative paths.
   node F0-M30_test.cjs <index.html> <M21B raw> <M25 raw> <M26 raw> <M27 raw> <M28 raw>
   Acceptance: exact JSON equality/field absence for same supported inputs;
   household liquid wealth conditional linear formula <=.051 units; archived
   real interest ex-ante/ex-post <=.011 pp using rounded expected inflation;
   independent cumulative product vs log calculation <=1e-8 index points;
   no archived continuation after terminal. Effective/simple annualization and
   Fisher comparisons are conditional alternative conventions, not required engine
   output or empirical validity. CPI proxy for GDP deflator is illustrative only.
   No new path or Phillips/Markov rerun. Five one-step household interventions,
   three fixed synthetic agents each, seed2026, same random draws within pairs.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const [html,a21,a25,a26,a27,a28]=process.argv.slice(2).map(f=>fs.readFileSync(f));
const sourceHashes={source:sha(html),M21B:sha(a21),M25:sha(a25),M26:sha(a26),M27:sha(a27),M28:sha(a28)};
assert.deepEqual(sourceHashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M21B:'ea5c6c682d649116908f5dcfab054e864b3d8868f5287e4160fa4eafdf935cca',M25:'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b',M26:'cb00a397a4528308a7d316a72794332615ee09ea83191091816c27a6f20426ca',M27:'a5e231c36f27ab3fa12326ccd1c5eac01ef537abd57ca0767bdd14e4b86f76ca',M28:'ed86d5034059e5d633e507edd3afde2acfdac9af081c54ca7d5dc4d01a03a27f'});
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
vm.runInContext(slice(7017,7359),ctx);
const d21=JSON.parse(a21),d25=JSON.parse(a25),d26=JSON.parse(a26),d27=JSON.parse(a27),d28=JSON.parse(a28);
const anchor=d26.rows.find(r=>r.label==='anchor'),{s:base,p:policy,i:inst}=anchor.input;
const macroRows=[],householdRows=[],paths=[],checks=[];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function check(group,label,actual,expected,tolerance=0){
 const pass=Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance;
 checks.push({group,label,actual,expected,tolerance,pass});return pass;
}
const equal=(group,label,x,y)=>check(group,label,Number(JSON.stringify(x)===JSON.stringify(y)),1);
const priceFields=['priceLevel','priceIndex','gdpDeflator','nominalGdp','nominalIncome','cpiHistory'];
for(const P of [100,200]){
 const raw={...base,priceLevel:P,priceIndex:P,gdpDeflator:P,nominalGdp:base.gdp*P/100,nominalIncome:100*P/100,cpiHistory:[P*.88,P*.91,P*.96,P]};
 const sanitized=ctx.sanitizeState(raw),output=ctx.stepMacro(raw,policy,inst,{},null,'neutral');
 macroRows.push({label:'price level '+P,raw,sanitized,p:policy,i:inst,shock:{},output});
 check('macro','all injected fields discarded, P='+P,priceFields.filter(k=>k in sanitized).length,0);
 check('macro','no injected price/nominal fields returned, P='+P,priceFields.filter(k=>k in output.nextState).length,0);
 equal('macro','same full output as verified M26 anchor, P='+P,output,anchor.output);
}
equal('macro','full macro output equality P100/200',macroRows[0].output,macroRows[1].output);
const seed=2026;
const agents=[['low',.6],['mid',.4],['high',.2]].map(([tier,foodEnergyShare],idx)=>({id:idx+1,tier,emp:1,baseIncome:1000,realIncome:1000,prevRealIncome:1000,liquidWealth:1000,debtStock:100,foodEnergyShare,stress:30,mpc:.6,dsti:10,mutfakEnflasyonu:0,def:0,hs:0,tr:66}));
const householdPolicy={...policy,taxWedge:30,govSpending:26,dstiLimit:50};
function household(label,pi,P=100){
 const prev={...base,inflation:pi,gdpGrowth:0,unemployment:8,fxRate:30,depositRate:10,priceLevel:P,gdpDeflator:P,nominalGdp:base.gdp*P/100};
 const next={...prev,priceLevel:P*Math.pow(1+pi/100,.25),gdpDeflator:P*Math.pow(1+pi/100,.25),nominalGdp:base.gdp*P*Math.pow(1+pi/100,.25)/100};
 const pop={agents:JSON.parse(JSON.stringify(agents)),seed},input={pop:JSON.parse(JSON.stringify(pop)),prev,next,policy:householdPolicy,quarter:1};
 const output=ctx.stepHouseholds(pop,prev,next,householdPolicy,1),diagnostics=[];
 for(const [idx,a] of output.agents.entries()){
  const before=input.pop.agents[idx],i=next.depositRate;
  const linear=before.liquidWealth*(1+(i-pi)/400),simpleRatio=before.liquidWealth*(1+i/400)/(1+pi/400),effectiveRatio=before.liquidWealth*Math.pow((1+i/100)/(1+pi/100),.25);
  const assumedNominalService=before.debtStock*(Math.max(1.5,i+3.2)/100+.08);
  diagnostics.push({id:a.id,tier:a.tier,linear,simpleRatio,effectiveRatio,actual:a.liquidWealth,nominalDebtServiceIfDebtNominal:assumedNominalService,
   actualDsti:a.dsti,nominalDebtServiceDeflatedByPriceIndex:assumedNominalService/(next.priceLevel/100),
   conditionalDstiIfNominalDebtAndPrice100Base:100*(assumedNominalService/(next.priceLevel/100))/a.realIncome,
   actualIncome:a.realIncome,actualDebt:a.debtStock,actualKitchenRate:a.mutfakEnflasyonu});
  check('household',label+' '+a.tier+' linear wealth',a.liquidWealth,Math.max(1,linear),.051);
 }
 const row={label,input,output,diagnostics};householdRows.push(row);return row;
}
const h0=household('zero annual inflation',0),h30=household('annual inflation30',30),h80=household('annual inflation80',80),hneg=household('annual deflation -1.5',-1.5),hP=household('annual inflation30 prior price200',30,200);
equal('household','output equality price100/200 given same rates and agent balances',h30.output,hP.output);
function archivePath(task,label,trace){
 let P=100,S=100,rawQuarter=100,prevPotential=100,yoyP={0:100},terminated=false;
 const rows=[];
 for(const r of trace){
  const {q,s,p,n,e,terminal}=r,pi=n.inflation;
  check('archivedTerminal',task+':'+label+':Q'+q+' not after terminal',Number(terminated),0);
  const effectiveQuarter=Math.pow(1+pi/100,.25)-1,simpleQuarter=pi/400;
  P*=1+effectiveQuarter;S*=1+simpleQuarter;rawQuarter*=1+pi/100;
  if(q%4===0)yoyP[q]=yoyP[q-4]*(1+pi/100);
  const rate=clamp(p.policyRate+((p.corridorUpper||3)-3)*.35+((p.corridorLower||-3)+3)*.15,0,75);
  check('archivedInterest',task+':'+label+':Q'+q+' ex ante',e.realRateExAnte,rate-e.expectedInflation,.011);
  check('archivedInterest',task+':'+label+':Q'+q+' ex post',e.realRateExPost,rate-s.inflation,.011);
  rows.push({q,priorInflation:s.inflation,annualRate:pi,effectiveQuarterPct:effectiveQuarter*100,simpleQuarterPct:simpleQuarter*100,
   priceEffective:P,priceSimple:S,priceIfMisreadAsQuarterly:rawQuarter,cumulativeEffective:P-100,cumulativeSimple:S-100,
   yoyPriceIfQMultiple4:yoyP[q]??null,
   constantNominalIncomePurchasingPower:10000/P,actualRealGDP:n.gdp,illustrativeNominalGDPUsingCpiProxy:n.gdp*P/100,
   effectiveRate:rate,expectedInflation:e.expectedInflation,realRateExAnte:e.realRateExAnte,exactFisherExAnte:100*((1+rate/100)/(1+e.expectedInflation/100)-1),
   realRateExPost:e.realRateExPost,exactFisherExPost:100*((1+rate/100)/(1+s.inflation/100)-1),terminal});
  if(terminal)terminated=true;
 }
 const E=100*Math.exp(trace.reduce((sum,r)=>sum+Math.log1p(r.n.inflation/100)/4,0));
 const L=100*Math.exp(trace.reduce((sum,r)=>sum+Math.log1p(r.n.inflation/400),0));
 check('archiveMath',task+':'+label+' effective independent log sum',P,E,1e-8);
 check('archiveMath',task+':'+label+' simple independent log sum',S,L,1e-8);
 paths.push({task,label,quarters:trace.length,terminal:terminated,rows,final:{P,S,rawQuarter,yoyPriceAtFullYears:yoyP,lastInflation:rows.at(-1).annualRate}});
}
for(const label of ['path 0','path 36','path 65'])archivePath('F0-M25',label,d25.rows.filter(r=>r.label===label));
for(const [task,data] of [['F0-M26',d26],['F0-M27',d27],['F0-M28',d28]])for(const p of data.paths){
 archivePath(task,p.label??('intervention '+p.intervention),p.trace.map(idx=>{const r=data.rows[idx];return {q:r.q,s:r.input.s,p:r.input.p,n:r.output.nextState,e:r.output.equations,terminal:r.output.terminalCollapse}}));
}
const count=group=>{const c=checks.filter(x=>x.group===group);return {checks:c.length,failed:c.filter(x=>!x.pass).length}};
const counts=Object.fromEntries([...new Set(checks.map(c=>c.group))].map(k=>[k,count(k)]));
const stat={task:'F0-M30',sourceHashes,node:process.version,seed,actualMacroCalls:macroRows.length,actualHouseholdCalls:householdRows.length,agentTransitions:agents.length*householdRows.length,archivedPathTransitions:paths.reduce((s,p)=>s+p.quarters,0),
 previousM21B:{priorRows:d21.rows.length,recordedChecks:d21.checks,prng:d21.prng,scope:'verified exact source archive; prior income/Markov/debt tests not re-executed or recounted'},
 counts,all:{checks:checks.length,failed:checks.filter(x=>!x.pass).length},macroRows,householdRows,paths,checks,
 staticEvidence:{macroSanitizer:'4800–4843',inflationTransition:'5176–5195',stateResult:'5271–5302',household:'7260–7308',headlineDefinition:'7913–7916,10817',depositDefinition:'8008–8013',fisherDefinition:10856,nominalDebtRatioDefinition:'7955–7956',reerTransition:'5169–5171',priceFieldOccurrences:priceFields.map(k=>({k,lines:l.map((line,idx)=>line.includes(k)?idx+1:null).filter(x=>x!==null)})),scope:'rate-only model; no independent consumer price level, quarterly observed CPI chain, nominal GDP or GDP deflator in tested macro state; alternative diagnostics are assumptions, not engine outputs. Household real-income and liquid-wealth reduced forms are not explicit nominal-to-real accounting; debt denomination not documented by tested interface.'}};
console.log(JSON.stringify(stat));
