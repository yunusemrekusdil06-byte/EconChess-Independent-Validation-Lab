/* F0-M29, stepMacro original source. Independent conditional mathematical references.
   Command: node F0-M29_test.cjs <index.html> <M24 raw> <M26 raw> <M27 raw> <M28 raw>
   Prespecified: growth <= .009pp (reported output-gap rounding); unemployment <= .009pp
   (rounding of growth, credit impulse and unemployment); if a reported growth equals
   a branch boundary, both feasible underlying branches checked conservatively.
   Conditional level-gap comparison assumes potentialGrowth is simple-annualized,
   analogous to actual GDP roll-forward. This is diagnostic, not an implemented identity.
   Prior archives are read only. New interventions are independent one-step cases.
   No new multi-quarter path; archived M26/M27/M28 paths provide dynamics.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const [html,a24,a26,a27,a28]=process.argv.slice(2).map(f=>fs.readFileSync(f));
const sourceSha256=sha(html),sourceHashes={source:sourceSha256,M24:sha(a24),M26:sha(a26),M27:sha(a27),M28:sha(a28)};
assert.deepEqual(sourceHashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M24:'3bc56e9fa3cc3ca03d8f421cab76aef4512e5994690fe00d7d8d0ccb4692f99f',M26:'cb00a397a4528308a7d316a72794332615ee09ea83191091816c27a6f20426ca',M27:'a5e231c36f27ab3fa12326ccd1c5eac01ef537abd57ca0767bdd14e4b86f76ca',M28:'ed86d5034059e5d633e507edd3afde2acfdac9af081c54ca7d5dc4d01a03a27f'});
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rows=[],pairs=[],archivedRows=[];
const data24=JSON.parse(a24),data26=JSON.parse(a26),data27=JSON.parse(a27),data28=JSON.parse(a28);
const anchor=data26.rows.find(r=>r.label==='anchor'),creditAnchor=data26.rows.find(r=>r.label==='credit ltv 95');
const {s:base,p:policy,i:institution}=anchor.input;
function check(actual,expected,tolerance){return {actual,expected,tolerance,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance}}
function reference(input,output){
 const {s,p,i,shock}=input,n=output.nextState,d=output.equations.structuralDividend,c=output.equations.creditImpulse;
 const potential=2.3+1.3*clamp(i.ruleOfLaw/100,.15,.98)-.012*Math.max(s.debtGdp-80,0)+.38*d;
 const gRef=clamp(potential+.62*(n.outputGap-.35*s.outputGap)-.0126*(p.taxWedge-30)+.55*(shock.growthShock||0),-12,11);
 const g=n.gdpGrowth,nairu=clamp(6+.08*(p.taxWedge-30)+.05*(p.corpTaxRate-22),3.5,11.5);
 const laborBranches=g===1.2?[.05,.16]:[g>1.2?.16:.05],creditBranches=g===1?[false,true]:[g>1];
 const okun=-.42*(g-potential),structural=-.18*d,alternatives=[];
 for(const beta of laborBranches)for(const enabled of creditBranches){
  const labor=-beta*(s.unemployment-nairu),jobs=enabled?-.18*Math.max(c,0):0,raw=s.unemployment+okun+labor+jobs+structural;
  alternatives.push({beta,enabled,okun,labor,jobs,structural,raw,reference:clamp(raw,1.8,35)});
 }
 const best=alternatives.reduce((a,b)=>Math.abs(n.unemployment-a.reference)<=Math.abs(n.unemployment-b.reference)?a:b);
 const p0=s.gdp/(1+s.outputGap/100),p1=p0*(1+potential/400),gapIdentity=100*(n.gdp/p1-1),implied=n.gdp/(1+n.outputGap/100);
 return {potential,gRef,nairu,alternatives,best,checks:{growth:check(g,gRef,.009),unemployment:check(n.unemployment,best.reference,.009)},gapDiagnostic:{previousPotential:p0,projectedPotential:p1,impliedPotential:implied,expectedGap:gapIdentity,actualGap:n.outputGap,residual:n.outputGap-gapIdentity,impliedAnnualPotentialGrowth:400*(implied/p0-1),potentialGrowth:potential,gdpLevelClipped:n.gdp===80||n.gdp===25000}};
}
function run(label,rawState,pol=policy,inst=institution,shock={}){
 const s=ctx.sanitizeState(rawState),input={s,p:pol,i:inst,shock,householdSummary:null,prevGuidance:'neutral'},output=ctx.stepMacro(rawState,pol,inst,shock,null,'neutral');
 const r={label,rawState,input,output,reference:reference(input,output)}; rows.push(r);return r;
}
const n=(r,k)=>r.output.nextState[k],pair=(label,actual,expected,tolerance)=>pairs.push({label,...check(actual,expected,tolerance)});
const p0=base.gdp/(1+base.outputGap/100);
const a=run('initialized potential GDP',{...base,potentialGdp:p0});
const b=run('injected potential GDP +20%',{...base,potentialGdp:1.2*p0});
pair('potentialGdp field removed by sanitizer',Number(!('potentialGdp' in a.input.s)),1,0);
pair('potentialGdp field absent next state',Number(!('potentialGdp' in a.output.nextState)),1,0);
pair('injected potential level full output equality',Number(JSON.stringify(a.output)===JSON.stringify(b.output)),1,0);
pair('prior M26 anchor full output equality',Number(JSON.stringify(a.output)===JSON.stringify(anchor.output)),1,0);
// Debt and institutions: potential growth changes, gap and Okun residual should not.
const d=run('debt160',{...base,debtGdp:160});const inst=run('rule of law +20',base,policy,{...institution,ruleOfLaw:institution.ruleOfLaw+20});
pair('debt160 growth difference',n(d,'gdpGrowth')-n(a,'gdpGrowth'),-.96,.011);
pair('debt160 unemployment difference',n(d,'unemployment')-n(a,'unemployment'),0,.011);
pair('rule of law +20 growth difference',n(inst,'gdpGrowth')-n(a,'gdpGrowth'),.26,.011);
pair('rule of law +20 unemployment difference',n(inst,'unemployment')-n(a,'unemployment'),0,.011);
// Use known M26 baseline growth and exact unsaturated slope 1.17 to target threshold pairs.
function target(label,prior,u,targetG){
 const sh=(targetG-prior.output.nextState.gdpGrowth)/1.17;
 const r=run(label,{...prior.input.s,unemployment:u},prior.input.p,prior.input.i,{growthShock:sh});
 pair(label+' attained target',n(r,'gdpGrowth'),targetG,.011);return r;
}
for(const u of [8.3,3.5]){
 const low=target('labor threshold low u='+u,anchor,u,1.18),high=target('labor threshold high u='+u,anchor,u,1.22);
 const na=low.reference.nairu,actual=n(high,'unemployment')-n(low,'unemployment');
 pair('labor threshold delta u='+u,actual,-.42*(n(high,'gdpGrowth')-n(low,'gdpGrowth'))-.11*(u-na),.015);
}
const c0=target('credit threshold low',creditAnchor,8.3,.98),c1=target('credit threshold high',creditAnchor,8.3,1.02);
pair('credit threshold delta',n(c1,'unemployment')-n(c0,'unemployment'),-.42*(n(c1,'gdpGrowth')-n(c0,'gdpGrowth'))-.18*Math.max(c1.output.equations.creditImpulse,0),.015);
const lo=run('unemployment lower bound',{...base,unemployment:1.5},policy,institution,{growthShock:8});
const hi=run('unemployment upper bound',{...base,unemployment:36},policy,institution,{growthShock:-30});
pair('lower bound',n(lo,'unemployment'),1.8,0);pair('upper bound',n(hi,'unemployment'),35,0);
run('NAIRU low legal tax corner',base,{...policy,taxWedge:10,corpTaxRate:10});
run('NAIRU high legal tax corner',base,{...policy,taxWedge:55,corpTaxRate:40});
// M24 compact rows do not include unemployment, GDP, or complete inputs.
// Preserve reference to old gap/growth bounds without re-running old experiments.
const m24={rows:data24.rows.length,checks:data24.checks,gapMin:Math.min(...data24.rows.map(r=>r[4])),gapMax:Math.max(...data24.rows.map(r=>r[4])),growthMin:Math.min(...data24.rows.map(r=>r[5])),growthMax:Math.max(...data24.rows.map(r=>r[5])),scope:'Compact archive; not used for unemployment/level numeric checks.'};
for(const [task,data] of [['F0-M26',data26],['F0-M27',data27],['F0-M28',data28]])data.rows.forEach((r,index)=>archivedRows.push({task,index,label:r.label,q:r.q,reference:reference(r.input,r.output)}));
const counts=collection=>{const c=collection.flatMap(r=>Object.values(r.reference.checks));return {checks:c.length,failed:c.filter(x=>!x.pass).length}};
const archivedPaths=[...data26.paths.map(p=>({task:'F0-M26',...p})),...data27.paths.map(p=>({task:'F0-M27',...p})),...data28.paths.map(p=>({task:'F0-M28',...p}))];
const summary={task:'F0-M29',sourceHashes,node:process.version,deterministic:true,seed:null,acceptance:{growth:.009,unemployment:.009,target:.011,pairThreshold:.015,terminalStop:true},actualCalls:rows.length,actual:counts(rows),paired:{checks:pairs.length,failed:pairs.filter(x=>!x.pass).length},archived:counts(archivedRows),m24,archivedPaths,rows,pairs,archivedRows,
 staticEvidence:{potentialInit:18608,sanitizer:'4800–4843',gapAndGrowth:'5145–5148',okunNairu:'5197–5203',stateResult:'5271–5302',uiGap:'7936–7942 and 10821',uiUnemployment:'7976–7982 and 10820',taxPolicyBounds:'8671,8675',potentialGdpOccurrences: l.map((line,index)=>line.includes('potentialGdp')?index+1:null).filter(x=>x!==null),scope:'conditional reference on rounded actual gap and credit impulse; potential level growth diagnostic assumes common simple annualization. No independent labor-force or Cobb-Douglas level variables returned by stepMacro. No browser or empirical calibration.'}};
console.log(JSON.stringify(summary));
