/* F0-M32: original stepMacro; bank accounting, NPL/credit channel, clip impacts.
 Command: node F0-M32_test.cjs <index.html> <M06 raw> <M20 raw> <M23B raw>
 <M25 raw> <M26 raw> <M27 raw> <M28 raw> <M29 raw> <M31 raw>
 Prespecified: actual deposit, loan, NIM, NPL, CAR reference <=.021 pp
 using rounded actual intermediates; equality of ignored field intervention
 full JSON; same-state credit/loan/growth pairs exact reported values; NPL clip
 contribution <=.021 pp. Archive review of loan/spread formulas only (not
 rerun M20/M23 bank equations); documentation loan formula and balance sheet
 scenarios are conditional diagnostics, not model outputs or validated calibration.
 Each new input independent single transition; no new paths.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const [html,a06,a20,a23,a25,a26,a27,a28,a29,a31]=process.argv.slice(2).map(p=>fs.readFileSync(p));
const sourceHashes={source:sha(html),M06:sha(a06),M20:sha(a20),M23B:sha(a23),M25:sha(a25),M26:sha(a26),M27:sha(a27),M28:sha(a28),M29:sha(a29),M31:sha(a31)};
assert.deepEqual(sourceHashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M06:'f2cbf5bbb6480072e14fcf43f976e92d8487a4c7118b5f67ec30e88b134d5132',M20:'f01fdaa9923eab1f94979d4de39d410103daa2bc16adf173e9455da553d18b90',M23B:'15b20150eb37b3652ad9adb5898c62ff5f97111e7419fa0b6636f555759bdb58',M25:'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b',M26:'cb00a397a4528308a7d316a72794332615ee09ea83191091816c27a6f20426ca',M27:'a5e231c36f27ab3fa12326ccd1c5eac01ef537abd57ca0767bdd14e4b86f76ca',M28:'ed86d5034059e5d633e507edd3afde2acfdac9af081c54ca7d5dc4d01a03a27f',M29:'3c86a5ff2ae782c71f3d277d108c58575fb916f13f1bbb2d92dcc75243858447',M31:'99692518cff9de212eb0db079b623b8e8d3638e2413f8258730826397f68c98d'});
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const [d06,d20,d23,d25,d26,d27,d28,d29,d31]=[a06,a20,a23,a25,a26,a27,a28,a29,a31].map(b=>JSON.parse(b));
const anchor=d26.rows.find(r=>r.label==='anchor'),{s:base,p:policy,i:inst}=anchor.input;
const rows=[],pairs=[],archivedRows=[],clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function check(actual,expected,tolerance=0){return {actual,expected,tolerance,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance}}
const pair=(label,a,e,t=0)=>pairs.push({label,...check(a,e,t)});
function reference(s,p,n,e){
 const eff=clamp(p.policyRate+((p.corridorUpper||3)-3)*.35+((p.corridorLower||-3)+3)*.15,0,75);
 const deposit=clamp(eff*.94+p.tlReserveReq*.08+n.cds/450,.1,75);
 const wedge=e.transmissionBroken?(45-e.trustIndex)*.22:0;
 const loanBase=deposit+2.6+n.cds/220+p.tlReserveReq*.06+wedge;
 const loan=e.transmissionBroken&&p.policyRate<s.policyRate&&s.commercialLoanRate?Math.max(loanBase,s.commercialLoanRate-.35):loanBase;
 const spread=e.loanRate-n.depositRate;
 const nimRaw=spread-p.tlReserveReq*.04-Math.max(0,s.npl-4)*.12,nim=clamp(nimRaw,.6,11);
 const nplDrift=.18*(n.unemployment-s.unemployment)+.045*Math.max(0,e.realRate-4)+.025*Math.max(0,p.dstiLimit-45)-.07*Math.max(0,n.gdpGrowth-2),nplRaw=s.npl+nplDrift,npl=clamp(nplRaw,.6,32);
 const carRaw=s.car+(nim-2.5)*.12-(npl-s.npl)*.36,car=clamp(carRaw,7,25);
 const carIfNplNotClipped=s.car+(nim-2.5)*.12-nplDrift*.36;
 const docLoan=n.depositRate+3.2+.14*p.tlReserveReq+.45*n.npl+n.cds/260;
 return {deposit,loan,spread,nimRaw,nim,nplDrift,nplRaw,npl,carRaw,car,carIfNplNotClipped,
  nplClipResidual:npl-nplRaw,carContributionFromNplClipping:(nplRaw-npl)*.36,
  docs:{loanRate:docLoan,actualLoanRate:n.commercialLoanRate,loanGap:n.commercialLoanRate-docLoan,rawSpread:spread,actualNim:n.nim,spreadGap:n.nim-spread},
  checks:{deposit:check(n.depositRate,deposit,.021),loan:check(e.loanRate,loan,.021),nim:check(n.nim,nim,.021),npl:check(n.npl,npl,.021),car:check(n.car,car,.021)}};
}
function run(label,rawState,shock={},p=policy){
 const s=ctx.sanitizeState(rawState),i={...inst,initialState:s,currentQuarter:1,politicalEconomyEnabled:false};
 const input={s,p,i,shock,householdSummary:null,prevGuidance:'neutral'},output=ctx.stepMacro(rawState,p,i,shock,null,'neutral');
 const row={label,rawState,input,output,reference:reference(s,p,output.nextState,output.equations)};rows.push(row);return row;
}
function balanceSheet(loans,reserves,deposits){
 const rwa=loans,capital=rwa*base.car/100,wholesale=loans+reserves-deposits-capital;
 return {grossLoans:loans,bankReserves:reserves,earningAssets:loans,bankAssets:loans+reserves,bankDeposits:deposits,wholesaleFunding:wholesale,regulatoryCapital:capital,riskWeightedAssets:rwa,nonPerformingLoans:loans*base.npl/100,loanLossProvisions:0};
}
const sheetA=balanceSheet(900,100,800),sheetB=balanceSheet(600,400,500),fields=Object.keys(sheetA);
const A=run('balanced bank A',{...base,...sheetA}),B=run('balanced bank B',{...base,...sheetB}),P=run('bank A prospective provision expense20',{...base,...sheetA},{provisionShock:20});
const n=(r,k)=>r.output.nextState[k],e=(r,k)=>r.output.equations[k];
for(const [label,sheet] of [['A',sheetA],['B',sheetB]]){
 pair('balanced assets=liabilities+capital '+label,sheet.bankAssets,sheet.bankDeposits+sheet.wholesaleFunding+sheet.regulatoryCapital,1e-9);
 pair('initial CAR identity '+label,100*sheet.regulatoryCapital/sheet.riskWeightedAssets,base.car,1e-9);
 pair('initial NPL identity '+label,100*sheet.nonPerformingLoans/sheet.grossLoans,base.npl,1e-9);
}
pair('bank A and B identical full output',Number(JSON.stringify(A.output)===JSON.stringify(B.output)),1);
pair('bank A and stored anchor identical full output',Number(JSON.stringify(A.output)===JSON.stringify(anchor.output)),1);
pair('provision expense injection identical full output',Number(JSON.stringify(A.output)===JSON.stringify(P.output)),1);
pair('all balance fields absent sanitized and returned',fields.filter(k=>k in A.input.s||k in A.output.nextState).length,0);
function accounting(sheet,r,provision=0){
 const d=n(r,'depositRate'),lo=n(r,'commercialLoanRate'),wholesaleRate=d+2;
 // annual flows, performing loans earn, reserves earn zero, constant earning assets,
 // wholesale funding premium 2pp; quarterly income=annual /4; no taxes/distributions.
 const interestIncome=(sheet.grossLoans-sheet.nonPerformingLoans)*lo/100;
 const interestExpense=sheet.bankDeposits*d/100+sheet.wholesaleFunding*wholesaleRate/100;
 const annualNet=interestIncome-interestExpense;
 const nim=100*annualNet/sheet.earningAssets;
 const netQ=annualNet/4,capital=sheet.regulatoryCapital+netQ-provision;
 return {assumptions:'performing loans accrue at actual model loan rate, reserves earn zero, wholesale funding costs actual deposit rate +2pp; initial gross loan balance as constant earning-assets denominator, rates simple annual, all quarterly net interest retained; no taxes or other expenses, constant RWA; prospective provisions as additional expense',
  interestIncome,interestExpense,annualNet,nim,netQ,provision,capital,car:100*capital/sheet.riskWeightedAssets,
  impliedNewNplStockIfGrossLoansFixed:sheet.grossLoans*n(r,'npl')/100,actualNim:n(r,'nim'),actualCar:n(r,'car')};
}
const balanceDiagnostics=[{label:'A',sheet:sheetA,reference:accounting(sheetA,A)},{label:'B',sheet:sheetB,reference:accounting(sheetB,B)},{label:'A with expense20',sheet:sheetA,reference:accounting(sheetA,P,20)}];
// Direct risk ratio channels, no previous household feedback repetition.
const riskRows=[];
for(const v of [6,12,24]){
 const r=run('prior NPL '+v,{...base,npl:v});riskRows.push(r);
 for(const k of ['commercialLoanRate','gdpGrowth','outputGap'])pair(r.label+' same '+k,n(r,k),n(A,k));
 for(const k of ['creditImpulse','creditMultiplier'])pair(r.label+' same '+k,e(r,k),e(A,k));
}
const lowCar=run('prior NPL12 CAR11',{...base,npl:12,car:11});
for(const k of ['commercialLoanRate','gdpGrowth','outputGap'])pair('CAR11 same '+k,n(lowCar,k),n(riskRows[1],k));
for(const k of ['creditImpulse','creditMultiplier'])pair('CAR11 same '+k,e(lowCar,k),e(riskRows[1],k));
const pStress={...policy,policyRate:65,dstiLimit:65};
const cap=run('NPL32 positive drift',{...base,npl:32},{},pStress),over=run('NPL35 positive drift',{...base,npl:35},{},pStress);
pair('NPL32 cap',n(cap,'npl'),32);pair('NPL35 cap',n(over,'npl'),32);
pair('NPL cap CAR difference',n(over,'car')-n(cap,'car'),.36*3+(.12*(n(over,'nim')-n(cap,'nim'))),.021);
pair('NPL35 actual CAR vs no-clipping counterfactual',n(over,'car')-over.reference.carIfNplNotClipped,over.reference.carContributionFromNplClipping,.021);
function addArchive(task,index,label,s,p,n,e,terminal){
 const r=reference(s,p,n,e);
 // Document-rate residual and model reference for loan/deposit. NIM/NPL/CAR were previously audited.
 archivedRows.push({task,index,label,terminal:terminal?.code??terminal??null,priorNpl:s.npl,actualNpl:n.npl,actualCar:n.car,
  docs:r.docs,checks:{loan:r.checks.loan,deposit:r.checks.deposit}});
}
d25.rows.forEach((r,i)=>addArchive('F0-M25',i,r.label,r.s,r.p,r.n,r.e,r.terminal));
for(const [task,d] of [['F0-M26',d26],['F0-M27',d27],['F0-M28',d28],['F0-M29',d29],['F0-M31',d31]])d.rows.forEach((r,i)=>addArchive(task,i,r.label,r.input.s,r.input.p,r.output.nextState,r.output.equations,r.output.terminalCollapse));
const actualChecks=rows.flatMap(r=>Object.values(r.reference.checks)),archiveChecks=archivedRows.flatMap(r=>Object.values(r.checks));
const total=[...actualChecks,...archiveChecks,...pairs],counts=a=>({checks:a.length,failed:a.filter(r=>!r.pass).length});
const priorEvidence={M06:{scope:d06.scope,crisisCases:d06.crisis.length,crisisPass:d06.crisis.filter(r=>r.pass).length,transitionCases:d06.transition.length,transitionPass:d06.transition.filter(r=>r.pass).length},M20:{isolatedCases:d20.rows.length,paths:d20.paths.map(p=>({rate:p.rate,quarters:p.trace.length,terminal:p.trace.at(-1).at(-1)}))},M23B:{actualCalls:d23.calls,recordedChecks:d23.checks,paths:d23.paths.map(p=>({rate:p.rate,quarters:p.trace.length,terminal:p.trace.at(-1).at(-1)}))}};
console.log(JSON.stringify({task:'F0-M32',sourceHashes,node:process.version,deterministic:true,seed:null,actualCalls:rows.length,actual:counts(actualChecks),archived:counts(archiveChecks),paired:counts(pairs),all:counts(total),priorEvidence,balanceDiagnostics,rows,pairs,archivedRows,
 staticEvidence:{sanitizer:'4800–4843',credit:'5115–5148',bank:'5226–5234',loanDoc:'7843–7847',nimDoc:'7849–7854 and 10840',nplDoc:'7889–7894,10839',carDoc:'7897–7902,10809,10871',fields:fields.map(k=>({k,lines:l.map((line,i)=>line.includes(k)?i+1:null).filter(x=>x!==null)})),scope:'conditional model references on rounded intermediates; synthetic balance sheets and provision expenses are illustrative only, not actual source balances or empirical calibration. No full game/browse, political layer or household run; no new path.'}}));
