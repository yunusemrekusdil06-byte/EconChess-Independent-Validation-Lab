/* F0-M31: original stepMacro fiscal stock-flow, nominal/real and FX valuation.
 Command: node F0-M31_test.cjs <index.html> <M11 raw> <M25 raw> <M26 raw>
 <M27 raw> <M28 raw> <M29 raw> <M30 raw>
 Prespecified: conditional implemented debt reference <=.065 pp, budget <=.02 pp
 (rounded CDS, inflation, GDP growth, primary balance, UIP and debt level);
 pair budget .021 pp, debt .11 pp, targeted UIP .011 pp. No new multi-step runs.
 Independent nominal accounting is conditional: CPI as GDP deflator proxy,
 simple quarterly rates, annualized primary/overall flow ratios to current GDP,
 no unreported stock-flow adjustments except same implemented FX add-on.
 These alternatives are diagnostics, not proven economic specifications.
 M11 compact traces stop at first terminal in either variant for admissible
 comparison; historical post-terminal evidence preserved, not re-executed.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const [html,a11,a25,a26,a27,a28,a29,a30]=process.argv.slice(2).map(f=>fs.readFileSync(f));
const sourceHashes={source:sha(html),M11:sha(a11),M25:sha(a25),M26:sha(a26),M27:sha(a27),M28:sha(a28),M29:sha(a29),M30:sha(a30)};
assert.deepEqual(sourceHashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M11:'d47880999e65feb340cb227bb58b5ce89dc80f1fe4b18b07da893133d7436012',M25:'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b',M26:'cb00a397a4528308a7d316a72794332615ee09ea83191091816c27a6f20426ca',M27:'a5e231c36f27ab3fa12326ccd1c5eac01ef537abd57ca0767bdd14e4b86f76ca',M28:'ed86d5034059e5d633e507edd3afde2acfdac9af081c54ca7d5dc4d01a03a27f',M29:'3c86a5ff2ae782c71f3d277d108c58575fb916f13f1bbb2d92dcc75243858447',M30:'dea4b5a4aae8c655432f17be8d399be4e232b944428ed2a7e5ebdf1afb1cc939'});
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const d11=JSON.parse(a11),d25=JSON.parse(a25),d26=JSON.parse(a26),d27=JSON.parse(a27),d28=JSON.parse(a28),d29=JSON.parse(a29),d30=JSON.parse(a30);
const anchor=d26.rows.find(r=>r.label==='anchor'),{s:base,p:policy,i:inst}=anchor.input;
const rows=[],archivedRows=[],pairs=[],clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function check(actual,expected,tolerance=0){return {actual,expected,tolerance,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance}}
const pair=(label,a,e,t=0)=>pairs.push({label,...check(a,e,t)});
function reference(s,p,n,e){
 const eff=clamp(p.policyRate+((p.corridorUpper||3)-3)*.35+((p.corridorLower||-3)+3)*.15,0,75);
 const d=s.debtGdp,rate=.45*eff+n.cds/100,interest=d*Math.max(1,rate)/100*.22;
 const rQ=(rate-.65*n.inflation)/400,gQ=n.gdpGrowth/400,pbQ=n.primaryBalance/4;
 const noFx=d*(1+rQ)/(1+gQ)-pbQ,fx=Math.max(0,e.uipDepreciation)*.06,raw=noFx+fx;
 const budgetRaw=n.primaryBalance-interest;
 // Illustrative common price basis, not available as actual nominal GDP.
 const qInfl=n.inflation/400,realFactor=n.gdp/s.gdp,nominalFactor=realFactor*(1+qInfl);
 const conditionalNominalInterest=d*rate/400,conditionalInterestCurrentGdp=conditionalNominalInterest/nominalFactor;
 const conditionalBudgetInterest=interest/4;
 const nominalStockBeforeFx=d*(1+rate/400)/nominalFactor-pbQ;
 const budgetBasedBeforeFx=d/nominalFactor-n.budgetBalance/4;
 const fxActualPct=100*(n.fxRate/s.fxRate-1),fxShare60=0.6;
 const valDependency={uip:e.uipDepreciation,actualFxPct:fxActualPct,implementedFxAddon:fx,
   impliedForeignShareIfPositiveAndNominalGrowthIgnored:e.uipDepreciation>0?.06*100/d:null,
   conditional60pctFxValuation:d*fxShare60*fxActualPct/100/nominalFactor,
   conditionalZeroFxValuation:0};
 return {eff,rate,interest,rQ,gQ,pbQ,noFx,fx,raw,budgetRaw,debtClipResidual:clamp(raw,6,265)-raw,
  budgetClipResidual:clamp(budgetRaw,-18,10)-budgetRaw,
  checks:{debt:check(n.debtGdp,clamp(raw,6,265),.065),budget:check(n.budgetBalance,clamp(budgetRaw,-18,10),.02)},
  conditionalAccounting:{assumptions:'CPI used as GDP deflator proxy; simple annualization; observed real GDP ratio; flow ratios annualized to current nominal GDP; no other adjustments; same implemented FX add-on for comparability',
   realFactor,nominalFactor,conditionalNominalInterest,conditionalInterestCurrentGdp,conditionalBudgetInterest,
   nominalStockBased:nominalStockBeforeFx+fx,budgetBased:budgetBasedBeforeFx+fx,
   interestGap:conditionalInterestCurrentGdp-conditionalBudgetInterest,stockBudgetGap:nominalStockBeforeFx-budgetBasedBeforeFx,
   actualMinusBudgetBased:n.debtGdp-(budgetBasedBeforeFx+fx),actualMinusNominalStock:n.debtGdp-(nominalStockBeforeFx+fx)},
  valDependency};
}
function run(label,rawState,shock={},p=policy){
 const s=ctx.sanitizeState(rawState),i={...inst,initialState:s,politicalEconomyEnabled:false,currentQuarter:1};
 const input={s,p,i,shock,householdSummary:null,prevGuidance:'neutral'},output=ctx.stepMacro(rawState,p,i,shock,null,'neutral');
 const row={label,rawState,input,output,reference:reference(s,p,output.nextState,output.equations)};rows.push(row);return row;
}
const n=(r,k)=>r.output.nextState[k];
const b50=run('debt50 control',{...base,debtGdp:50}),b150=run('debt150 control',{...base,debtGdp:150});
const bp=run('debt150 primary surplus shock +4',{...base,debtGdp:150},{budgetShock:4});
pair('primary balance shock +4',n(bp,'primaryBalance')-n(b150,'primaryBalance'),4,.021);
pair('budget balance shock +4',n(bp,'budgetBalance')-n(b150,'budgetBalance'),4,.021);
pair('debt response to annualized primary +4',n(bp,'debtGdp')-n(b150,'debtGdp'),-1,.11);
const im=run('debt150 inflation shock -10',{...base,debtGdp:150},{inflationShock:-10}),ip=run('debt150 inflation shock +10',{...base,debtGdp:150},{inflationShock:10});
pair('inflation shock leaves current primary balance',n(ip,'primaryBalance')-n(im,'primaryBalance'),0,.021);
pair('inflation shock leaves current budget balance',n(ip,'budgetBalance')-n(im,'budgetBalance'),0,.021);
pair('inflation shock debt difference',n(ip,'debtGdp')-n(im,'debtGdp'),-.65*(n(ip,'inflation')-n(im,'inflation'))/400*150/(1+n(ip,'gdpGrowth')/400),.11);
for(const [debt,ctrl] of [[50,b50],[150,b150]])for(const target of [-5,5]){
 const shock=target-ctrl.output.equations.uipDepreciation;
 const r=run('debt'+debt+' UIP target '+target,{...base,debtGdp:debt},{fxShockPct:shock});
 pair(r.label+' attainment',r.output.equations.uipDepreciation,target,.011);
 pair(r.label+' residual after non-FX reference',n(r,'debtGdp')-r.reference.noFx,Math.max(0,target)*.06,.065);
}
const fxFields=['fxDebtShare','foreignCurrencyDebt','domesticCurrencyDebt','nominalDebtStock'];
const fx0=run('debt150 FX share zero',{...base,debtGdp:150,fxDebtShare:0,foreignCurrencyDebt:0,domesticCurrencyDebt:150,nominalDebtStock:150});
const fx1=run('debt150 FX share one',{...base,debtGdp:150,fxDebtShare:1,foreignCurrencyDebt:150,domesticCurrencyDebt:0,nominalDebtStock:150});
pair('FX composition full output equality',Number(JSON.stringify(fx0.output)===JSON.stringify(fx1.output)),1);
pair('FX composition full output equal uninjected control',Number(JSON.stringify(fx0.output)===JSON.stringify(b150.output)),1);
pair('FX composition omitted from sanitized and next state',fxFields.filter(k=>k in fx1.input.s||k in fx1.output.nextState).length,0);
const low=run('debt floor strong surplus',{...base,debtGdp:5},{budgetShock:100});
const high=run('debt cap strong deficit',{...base,debtGdp:280},{budgetShock:-100});
pair('debt floor',n(low,'debtGdp'),6,0);
pair('debt ceiling',n(high,'debtGdp'),265,0);
// Prior archive evidence M11 compact fiscal cases and truncated paths.
const m11={primaryCases:d11.tests.length,recordedPass:d11.tests.filter(r=>r.pass).length,paths:d11.runs.map(run=>{
 const first=run.trace.findIndex(x=>x.terminal||x.correctedPreAdjustmentTerminal);
 const admissible=first<0?run.trace:run.trace.slice(0,first+1);
 return {rate:run.rate,archiveQuarters:run.trace.length,admissibleQuarters:admissible.length,firstTerminal:first<0?null:admissible.at(-1),excludedPostTerminal:run.trace.length-admissible.length,lastAdmissible:admissible.at(-1)};
})};
function addArchive(task,index,label,q,s,p,n,e,terminal){
 archivedRows.push({task,index,label,q,terminal,reference:reference(s,p,n,e)});
}
d25.rows.forEach((r,i)=>addArchive('F0-M25',i,r.label,r.q,r.s,r.p,r.n,r.e,r.terminal));
for(const [task,data] of [['F0-M26',d26],['F0-M27',d27],['F0-M28',d28],['F0-M29',d29]])data.rows.forEach((r,i)=>addArchive(task,i,r.label,r.q,r.input.s,r.input.p,r.output.nextState,r.output.equations,r.output.terminalCollapse));
// M30 repeated M26 macro anchor; read prior evidence, no duplicate archive checks.
const counts=rs=>{const c=rs.flatMap(r=>Object.values(r.reference.checks));return {checks:c.length,failed:c.filter(x=>!x.pass).length}};
const actual=counts(rows),archived=counts(archivedRows),paired={checks:pairs.length,failed:pairs.filter(p=>!p.pass).length};
console.log(JSON.stringify({task:'F0-M31',sourceHashes,node:process.version,deterministic:true,seed:null,actualCalls:rows.length,actual,archived,paired,all:{checks:actual.checks+archived.checks+paired.checks,failed:actual.failed+archived.failed+paired.failed},m11,m30:{actualMacroCalls:d30.actualMacroCalls,scope:'price state absence verified previously; repeated M26 anchor not recounted'},rows,archivedRows,pairs,
 staticEvidence:{fiscalEquations:'5205–5218',sanitizer:'4800–4843',nextState:'5271–5302',politicalLayer:'5241–5268',debtDefinition:'7952–7958,10832',budgetDefinition:'7983–7990',fxFields:fxFields.map(k=>({k,lines:l.map((line,i)=>line.includes(k)?i+1:null).filter(x=>x!==null)})),scope:'Conditional mathematical implementation audit; no separately calculated nominal debt stock or GDP deflator in stepMacro. No political-layer repetition, no empirical validation or browser. Debt valuation cannot be reconciled to debt currency share absent an explicit stock.'}}));
