/* F0-M34 original distribution, household, macro and scorecard functions.
Command: node F0-M34_test.cjs <index.html> <M21> <M21B> <M22> <M23B> <M32>
Before execution: verify original SHA256 inputs, seed191052, synthetic equal,
 moderate, extreme, zero, small-n, weighted and wealth-only distributions.
 Independent pairwise absolute differences vs exact piecewise-linear Lorenz area
 tolerance 1e-9; implementation Gini on floored incomes with documented-in-source
 clipping <=.00051; grid Lorenz and fractional Palma diagnostic comparisons
 tolerance .051 percentage points/.0051 when n divisible20 and incomes >=1.
 Preserve deviations from standard metrics separately, not as passed theory.
 Three 1000-agent initializations; at most two consecutive macro/household
 transitions on middle initialization, stop on terminal. Two isolated macro
 perturbations of Gini/summary at fixed other state. Scorecard independent
 rounding of equity component; no full browser, no empirical validity.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const bytes=process.argv.slice(2).map(p=>fs.readFileSync(p)),names=['source','M21','M21B','M22','M23B','M32'];
const hashes=Object.fromEntries(names.map((n,i)=>[n,crypto.createHash('sha256').update(bytes[i]).digest('hex')]));
assert.deepEqual(hashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M21:'0e31ed2df82100b77430edd2dab75662493c5ee86ef31ab6e776b10b6697ea11',M21B:'ea5c6c682d649116908f5dcfab054e864b3d8868f5287e4160fa4eafdf935cca',M22:'25c9f15bee83f74c3b06acf60906e536a28757197b50b0cd072433e3235d47ad',M23B:'15b20150eb37b3652ad9adb5898c62ff5f97111e7419fa0b6636f555759bdb58',M32:'d0ed832756a43c20203745b33a63f8b62afc98e9047180aeacdfec97cfb4383d'});
const l=bytes[0].toString().split(/\r?\n/),slice=(a,b)=>l.slice(a-1,b).join('\n'),ctx=vm.createContext({});
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331),slice(5504,5683),slice(7017,7359),slice(9352,9418)].join('\n'),ctx);
vm.runInContext('function handoffGini(res,nextPop){'+slice(18794,18794)+'; return res;} function initGini(initState,pop){'+slice(18620,18620)+';return initState;}',ctx);
const [m21,m21b,m22,m23,m32]=bytes.slice(1).map(b=>JSON.parse(b)),{s:base,p:policy,i:inst}=m32.rows[0].input;
const checks=[],diagnostics=[],rows=[],initializations=[],path=[],macroPairs=[],scores=[],seed=191052;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sum=a=>a.reduce((x,y)=>x+y,0),copy=x=>JSON.parse(JSON.stringify(x));
function ck(group,label,actual,expected,tolerance=0){checks.push({group,label,actual,expected,tolerance,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance})}
function eq(g,label,a,b){ck(g,label,Number(JSON.stringify(a)===JSON.stringify(b)),1)}
// Independent weighted pairwise Gini and fractionally interpolated cumulative income.
function reference(values,weights=values.map(()=>1)){
 const n=values.length,W=sum(weights),Y=sum(values.map((x,i)=>x*weights[i])); if(!n||Y<=0||W<=0)return null;
 let d=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)d+=weights[i]*weights[j]*Math.abs(values[i]-values[j]);
 const a=values.map((v,i)=>({v,w:weights[i]})).sort((x,y)=>x.v-y.v);
 let cp=0,cy=0,area=0;const vertices=[{x:0,y:0}];
 for(const {v,w} of a){const x=cp+w/W,y=cy+w*v/Y;area+=(x-cp)*(cy+y)/2;cp=x;cy=y;vertices.push({x,y})}
 const L=p=>{let pop=0,inc=0;for(const {v,w} of a){let take=Math.min(w,Math.max(0,p*W-pop));inc+=take*v;pop+=w;if(pop>=p*W-1e-10)break}return inc/Y};
 return {gini:d/(2*W*Y),areaGini:1-2*area,mean:Y/W,senWelfare:Y/W*(1-d/(2*W*Y)),palma:L(.4)>0?(1-L(.9))/L(.4):null,points:Array.from({length:21},(_,i)=>({x:i*5,y:100*L(i/20)})),quintileShares:Array.from({length:5},(_,i)=>100*(L((i+1)/5)-L(i/5)))};
}
function publishedArea(points){let a=0;for(let i=1;i<points.length;i++)a+=(points[i].x-points[i-1].x)*(points[i].y+points[i-1].y)/20000;return 1-2*a}
function distribution(label,agents,actual=null,saveAgents=true){
 const inc=agents.map(a=>a.realIncome),floor=inc.map(x=>Math.max(1,x)),wealth=agents.map(a=>a.liquidWealth),weights=agents.map(a=>a.populationWeight??1);
 const raw=reference(inc),ref=reference(floor),w=reference(wealth),weighted=reference(inc,weights),result=actual??ctx.computeLorenzAndGini(agents);
 ck('reference',label+' pairwise equals area',ref.gini,ref.areaGini,1e-9);
 if(raw)ck('reference',label+' raw pairwise equals area',raw.gini,raw.areaGini,1e-9);
 if(w)ck('reference',label+' wealth pairwise equals area',w.gini,w.areaGini,1e-9);
 ck('implementation',label+' floor/clip gini',result.gini,clamp(ref.gini,.18,.72),.00051);
 if(agents.length%20===0){for(let i=0;i<21;i++)ck('implementation',label+' point '+i,result.points[i].y,ref.points[i].y,.051);
 ck('implementation',label+' Palma when bottom positive',result.palmaRatio,ref.palma,.0051);}
 const dg={label,rawGini:raw?.gini??null,floorGini:ref.gini,actualGini:result.gini,theoryResidual:raw?result.gini-raw.gini:null,areaOfPublishedCurve:publishedArea(result.points),wealthGini:w?.gini??null,weightedGini:weighted?.gini??null,rawPalma:raw?.palma??null,actualPalma:result.palmaRatio,lorenzMaxErrorRaw:raw?Math.max(...result.points.map((p,i)=>Math.abs(p.y-raw.points[i].y))):null,senWelfare:raw?.senWelfare??null};
 diagnostics.push(dg);
 const row={label,agents:saveAgents?agents:undefined,actual:result,reference:{raw,floored:ref,wealth:w,weighted},diagnostic:dg};rows.push(row);return row;
}
const make=(vals,wealth=vals,weights=vals.map(()=>1))=>vals.map((v,i)=>({id:i+1,realIncome:v,baseIncome:v,liquidWealth:wealth[i],populationWeight:weights[i],mutfakEnflasyonu:0,stress:30,consumptionIdx:1,dsti:10,emp:1,def:0}));
const equal=distribution('equal 20',make(Array(20).fill(100)));
const moderate=Array.from({length:20},(_,i)=>(i+1)*10);
const med=distribution('ordered 20',make(moderate));
const reversed=distribution('reversed order 20',make(moderate.slice().reverse()));
const scaled=distribution('income doubled 20',make(moderate.map(x=>2*x)));
eq('invariants','ordering invariant',med.actual,reversed.actual);eq('invariants','income scale invariant above floor',med.actual,scaled.actual);
const extreme=distribution('extreme 20',make([...Array(19).fill(1),1000]));
const zero=distribution('ten zero incomes 20',make([...Array(10).fill(0),...Array(10).fill(100)]));
const small=distribution('three positive households',make([10,20,30]));
const wt=distribution('two records weights9/1',make([10,100],[10,100],[9,1]));
const wtSwap=distribution('two records weights1/9',make([10,100],[10,100],[1,9]));
eq('invariants','unsupported population weights do not change output',wt.actual,wtSwap.actual);
const wealth=distribution('equal incomes unequal wealth',make(Array(20).fill(100),[...Array(19).fill(1),1000]));
eq('invariants','wealth-only difference not in income Gini',equal.actual,wealth.actual);
const sumEqual=ctx.summarizePopulation(equal.agents,{},seed),sumWealth=ctx.summarizePopulation(wealth.agents,{},seed);
ck('interface','wealth-only summary Gini equal',sumEqual.gini,sumWealth.gini);
ck('interface','no separate wealthGini field',Number('wealthGini' in sumWealth),0);
// Empty input contract and all-zero floor case; true Gini undefined for zero total.
const empty=ctx.computeLorenzAndGini([]);ck('implementation','empty fallback',empty.gini,.34);
const allZero=distribution('all zero incomes 20',make(Array(20).fill(0)));
// Actual quintile renderer with minimal DOM stub. Not a browser/UI reachability test.
function panel(label,row){
 const box={innerHTML:''};ctx.document={getElementById:()=>box};
 ctx.renderQuintilePanel({lang:'en',households:{agents:row.agents,gini:row.actual.gini}});
 const shares=[...box.innerHTML.matchAll(/Share <b>%([0-9.]+)<\/b>/g)].map(m=>Number(m[1]));
 ck('renderer',label+' five displayed shares',shares.length,5);
 return {label,shares,shareTotal:sum(shares),expected:row.reference.raw?.quintileShares,html:box.innerHTML};
}
const panels=[panel('normal 20',med),panel('small n3',small)];
for(let i=0;i<5;i++)ck('renderer','normal quintile '+i,panels[0].shares[i],med.reference.raw.quintileShares[i],.051);
function snapshot(pop){return pop.agents.map(a=>[a.realIncome,a.liquidWealth,a.debtStock,a.tier,a.emp])}
let midPop;
for(const g of [.24,.415,.60]){
 const pop=ctx.createHouseholdPopulation(g,base,seed);
 const d=distribution('initialized '+g,pop.agents,{gini:pop.gini,palmaRatio:pop.palmaRatio,points:pop.lorenzPoints},false);
 ck('initialization','count '+g,pop.agents.length,1000);ck('initialization','seed '+g,pop.seed,seed);
 initializations.push({target:g,seed,agentColumns:['realIncome','liquidWealth','debtStock','tier','emp'],agents:snapshot(pop),summary:{gini:pop.gini,palmaRatio:pop.palmaRatio,avgConsumptionIdx:pop.avgConsumptionIdx,avgStress:pop.avgStress},diagnostic:d.diagnostic});
 if(g===.415)midPop=pop;
}
const initial=ctx.initGini({...base},midPop),p={...policy,govSpending:28,taxWedge:30};
let state=copy(initial),pop=midPop;
for(let q=1;q<=2;q++){
 const before=copy(state),prevSummary={gini:pop.gini,avgConsumptionIdx:pop.avgConsumptionIdx};
 const i={...inst,initialState:initial,currentQuarter:q,politicalEconomyEnabled:false};
 const res=ctx.stepMacro(state,p,i,{},pop,'neutral'),preOverwrite=copy(res),nextPop=ctx.stepHouseholds(pop,state,res.nextState,p,q);
 const d=distribution('path Q'+q,nextPop.agents,{gini:nextPop.gini,palmaRatio:nextPop.palmaRatio,points:nextPop.lorenzPoints},false);
 ck('timing','macro carries previous sanitized Gini Q'+q,preOverwrite.nextState.gini,ctx.sanitizeState(before).gini);
 ctx.handoffGini(res,nextPop);ck('timing','controller assignment Q'+q,res.nextState.gini,nextPop.gini);
 path.push({q,before,policy:p,institutional:i,priorSummary:prevSummary,macroBeforeOverwrite:preOverwrite,after:res.nextState,agentColumns:['realIncome','liquidWealth','debtStock','tier','emp'],agents:snapshot(nextPop),diagnostic:d.diagnostic,terminal:res.terminalCollapse});
 state=res.nextState;pop=nextPop;if(res.terminalCollapse)break;
}
const nativeSummary={avgConsumptionIdx:1,gini:.415,avgStress:30};
const ov=[.18,.72].map(g=>{const s={...base,gini:g},summary={...nativeSummary,gini:g};const i={...inst,currentQuarter:1,initialState:base,politicalEconomyEnabled:false};const o=ctx.stepMacro(s,policy,i,{},summary,'neutral');macroPairs.push({g,s,p:policy,i,summary,output:o});ck('timing','macro clip '+g,o.nextState.gini,clamp(g,.20,.70));return o});
const strip=o=>{o=copy(o);delete o.nextState.gini;return o};eq('timing','other macro outputs equal for different Gini at same consumption',strip(ov[0]),strip(ov[1]));
for(const g of [.18,.415,.72]){
 const fin={...base,gini:g},history=[{quarter:1,state:fin}],actual=ctx.computeScorecard(history,base,fin);
 const npl=clamp((fin.npl-3)/14,0,1),ref=Math.round(clamp(86-210*(g-base.gini)-35*Math.max(0,g-.44)-28*npl,8,100)),doc=Math.max(0,100*(1-g)-30*npl);
 ck('score','equity component '+g,actual.incomeEquity,ref);
 scores.push({g,initial:base,final:fin,history,actual,reference:ref,docFormula:doc,implementedWeight:.15,documentedEq18Weight:.20});
}
const archive={M21:{rows:m21.rows.length,feedback:m21.feedback},M21B:{checks:m21b.checks,rows:m21b.rows.length},M22:{paths:m22.paths.map(p=>({rate:p.rate,fixed:p.fixed,length:p.trace.length,last:p.trace.at(-1)}))},M23B:{calls:m23.calls,checks:m23.checks,paths:m23.paths.map(p=>({rate:p.rate,length:p.trace.length,last:p.trace.at(-1)}))},M32:{anchor:'used only as starting state and policy'}};
const counts=Object.fromEntries([...new Set(checks.map(c=>c.group))].map(g=>[g,{checks:checks.filter(c=>c.group===g).length,failed:checks.filter(c=>c.group===g&&!c.pass).length}]));
console.log(JSON.stringify({task:'F0-M34',sourceHashes:hashes,node:process.version,seed,all:{checks:checks.length,failed:checks.filter(c=>!c.pass).length},counts,actualCalls:{directLorenz:rows.length-initializations.length-path.length,empty:1,summarize:2,initializations:initializations.length,macro:path.length+macroPairs.length,household:path.length,score:scores.length,renderer:panels.length},rows,diagnostics,initializations,path,macroPairs,scores,panels,empty,checks,archive,sourceLines:{gini:'7184–7223',summary:'7226–7257',household:'7260–7351',init:'7113–7182;18619–18620',macro:'4808,5273',handoff:'18789–18797',quintile:'9352–9418',score:'5554–5567',docs:'7960–7967,10792–10797,10818'},scope:'Equal-household-weight primary model; unequal survey weights conditional only; liquid wealth not comprehensive net wealth. Synthetic small n not normal 1000-agent reachability. Source Gini handoff assignment executed, no whole controller/browser. Score alternative Eq18 not proposed normative welfare function. No prior economic experiments rerun, no empirical validity.'}));
