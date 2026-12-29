/* F0-M27, original deterministic stepMacro, no production writes.
   Predeclared acceptance: conditional reserve/coverage rounding residual <= 0.06;
   paired reserve delta <= 0.11 $bn, flow <= 0.021 $bn, level FX tolerance <= .03.
   Every actual single-step/path gets two numeric checks. Paths stop at terminal.
   Bookkeeping alternatives are explicitly conditional (assume Y annual nominal USD,
   CA percentage annualized, capital flow full and contemporaneous); they are diagnostics,
   not validated BOP identities: source labels Y real GDP, CF only portfolio & direct.
   Command: node F0-M27_test.cjs <original index.html> <F0-M26_original.json>
   <F0-M25_original.json>. Archived diagnostic rows are never re-executed.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync(process.argv[2]),m26=fs.readFileSync(process.argv[3]),m25=fs.readFileSync(process.argv[4]);
assert.equal(sha(html),'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e');
assert.equal(sha(m26),'cb00a397a4528308a7d316a72794332615ee09ea83191091816c27a6f20426ca');
assert.equal(sha(m25),'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b');
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const countries=vm.runInContext('G20_COUNTRIES',ctx),b=countries[0],base=ctx.sanitizeState(b.state);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rows=[],pairs=[],paths=[],archived=[];
const common={...b.policy,guidance:'neutral',fxIntervention:0};
function diagnostic(s,p,h,n){
 const intervention=p.fxIntervention,shock=h.reserveShock||0,flow=n.capitalFlow;
 const raw=s.fxReserves+intervention+shock+.8*flow+.42*s.currentAccount;
 const model=clamp(raw,3,5000),denom=Math.max(4,.02*s.gdp),coverage=clamp(model/denom,.2,24);
 const altPrevCA=s.currentAccount*s.gdp/400,altCurrentCA=n.currentAccount*n.gdp/400;
 const actualDelta=n.fxReserves-s.fxReserves;
 return {refs:{reserves:[n.fxReserves,model,.06],coverage:[n.reserveMonths,coverage,.06]},
  raw,clippingResidual:model-raw,actualDelta,intervention,shock,flow,lagCA:s.currentAccount,modelCAContribution:.42*s.currentAccount,
  assumedAnnualNominalGDP:{lagConvertedCA:altPrevCA,currentConvertedCA:altCurrentCA,lagCAResidual:actualDelta-(intervention+shock+flow+altPrevCA),currentCAResidual:actualDelta-(intervention+shock+flow+altCurrentCA)},
  denominators:{prior:denom,current:Math.max(4,.02*n.gdp),coverageUsingCurrentGDP:clamp(n.fxReserves/Math.max(4,.02*n.gdp),.2,24)},
  coverageUnclipped:model/denom,rawReserveAfter:model};
}
function run(label,state,pol={},shock={},q=1,initial=null){
 const s=ctx.sanitizeState(state),p={...common,...pol},i={...b.institutional,currentQuarter:q,politicalEconomyEnabled:false,initialState:initial||s};
 const o=ctx.stepMacro(s,p,i,shock,null,'neutral'),r={label,q,input:{s,p,i,shock,householdSummary:null,prevGuidance:'neutral'},output:o,diagnostic:diagnostic(s,p,shock,o.nextState)};
 rows.push(r);return r;
}
const n=(r,k)=>r.output.nextState[k];
function compare(label,field,actual,expected,tol){pairs.push({label,field,actual,expected,tol,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tol});}
// Fixed scale, fixed prior reserve coverage and capital-flow determinants.
// CA = 0 vs +4 percentage points; no new stock/flow baseline calibration.
const scale=[];
for(const gdp of [500,1320,4000,10000]){
 const s={...base,gdp,currentAccount:0},a=run('GDP '+gdp+' CA0',s),z=run('GDP '+gdp+' CA4',{...s,currentAccount:4});
 compare('GDP '+gdp,'reserveDelta',n(z,'fxReserves')-n(a,'fxReserves'),.42*4,.11);
 compare('GDP '+gdp,'capitalFlowDelta',n(z,'capitalFlow')-n(a,'capitalFlow'),0,.021);
 scale.push({gdp,controlIndex:rows.indexOf(a),caIndex:rows.indexOf(z),actualMarginalReserve:n(z,'fxReserves')-n(a,'fxReserves'),conditionalConvertedCA:gdp*4/400});
}
const anchor=rows[2],s0=anchor.input.s;
// Previous capital flow independent from current endogenous flow.
for(const v of [-12,12]){
 const r=run('lagged capitalFlow '+v,{...s0,capitalFlow:v});
 compare('lagged flow '+v,'current flow',n(r,'capitalFlow')-n(anchor,'capitalFlow'),0,.021);
 compare('lagged flow '+v,'reserves',n(r,'fxReserves')-n(anchor,'fxReserves'),0,.11);
}
// Foreign USD stock should not mechanically depend on the domestic currency denomination.
for(const factor of [.1,2]){
 const r=run('FX denomination '+factor,{...s0,fxRate:s0.fxRate*factor});
 compare('FX denomination '+factor,'USD reserves',n(r,'fxReserves')-n(anchor,'fxReserves'),0,.11);
 compare('FX denomination '+factor,'USD capital flow',n(r,'capitalFlow')-n(anchor,'capitalFlow'),0,.021);
 compare('FX denomination '+factor,'nominal FX scale',n(r,'fxRate'),n(anchor,'fxRate')*factor,.03);
}
// Import-cover denominator and floor, with fixed reserve balance; synthetic small GDP.
for(const gdp of [100,200,201])run('import floor '+gdp,{...s0,gdp,fxReserves:14,reserveMonths:3.5});
// Use stored M26 demand-only cases, not another Q1 run; isolate Q2 carry of CA only.
const prev=JSON.parse(m26).rows;
const pick=lab=>prev.find(r=>r.label===lab);
const lo=pick('growth -5'),hi=pick('growth 5');
assert.ok(lo&&hi);
const alo=lo.output.nextState,ahi=hi.output.nextState;
const lagA=run('Q2 CA carry from growth -5',{...alo,currentAccount:alo.currentAccount},{},{},2,lo.input.i.initialState);
const lagB=run('Q2 CA carry from growth +5',{...alo,currentAccount:ahi.currentAccount},{},{},2,lo.input.i.initialState);
compare('CA-only Q2 carry','reserves',n(lagB,'fxReserves')-n(lagA,'fxReserves'),.42*(ahi.currentAccount-alo.currentAccount),.11);
compare('CA-only Q2 carry','capital flow',n(lagB,'capitalFlow')-n(lagA,'capitalFlow'),0,.021);
// Stress paths new initial reserve stress, no rate sweep; no post-terminal step.
for(const intervention of [0,-3]){
 const start=ctx.sanitizeState({...base,fxReserves:40,reserveMonths:1.5,cds:620,currentAccount:-4});
 let s=start;const trace=[];
 for(let q=1;q<=12;q++){const r=run('reserve stress '+intervention,s,{fxIntervention:intervention},{},q,start);trace.push(rows.length-1);s=r.output.nextState;if(r.output.terminalCollapse)break;}
 paths.push({intervention,trace});
}
// Newly evaluated bookkeeping diagnostics on prior evidence, with zero economic reruns.
for(const r of prev.filter(r=>['anchor','growth -5','growth 5','fx -5','fx 5','state currentAccount'].includes(r.label))){
 archived.push({source:'F0-M26',label:r.label,q:r.q,diagnostic:diagnostic(r.input.s,r.input.p,r.input.shock,r.output.nextState),observed:{ca:r.output.nextState.currentAccount,reserves:r.output.nextState.fxReserves,capitalFlow:r.output.nextState.capitalFlow,fx:r.output.nextState.fxRate}});
}
for(const r of JSON.parse(m25).rows.filter(r=>r.label.startsWith('path '))){
 archived.push({source:'F0-M25',label:r.label,q:r.q,terminal:r.terminal,diagnostic:diagnostic(r.s,r.p,r.h,r.n)});
}
const pass=v=>Number.isFinite(v[0])&&Number.isFinite(v[1])&&Math.abs(v[0]-v[1])<=v[2];
const count=arr=>{const all=arr.flatMap(r=>Object.values(r.diagnostic.refs));return {checks:all.length,failed:all.filter(v=>!pass(v)).length}};
const out={task:'F0-M27',sourceSha256:sha(html),m26Sha256:sha(m26),m25Sha256:sha(m25),node:process.version,seed:null,deterministic:true,acceptance:{reserve:.06,coverage:.06,pairedReserve:.11,pairedFlow:.021,pairedFX:.03,terminalStop:true},actualCalls:rows.length,actual:count(rows),paired:{checks:pairs.length,failed:pairs.filter(p=>!p.pass).length},archived:count(archived),scale,rows,pairs,paths,archivedRows:archived};
console.log(JSON.stringify(out));
