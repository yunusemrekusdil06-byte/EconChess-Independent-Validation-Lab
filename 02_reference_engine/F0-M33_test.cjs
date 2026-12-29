/* F0-M33: original stepMacro, monetary stock/flow contract. Before execution:
 node m33/F0-M33_test.cjs m26/source/index.html m33/F0-M19_original.json m32/F0-M20_original.json recovered/results\(1\).json m27/F0-M27_original.json m32/F0-M32_original.json
 Acceptance: all input SHA256 hashes exact; nine isolated single-quarter calls,
 no path or post-terminal progression; paired full-output equality for synthetic
 unsupported stock/shock interventions; independent accounting identities tolerance 1e-8;
 reference fixed-ratio multiplier agreement <=.0051 (rounding);
 inspect actual returned state/equation keys; archive M19/M20/M25/M27/M32 without
 rerunning their experiments. Accounting examples are conditional monetary
 balance sheets in common hypothetical domestic units, NOT engine stocks.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const args=process.argv.slice(2),names=['source','M19','M20','M25','M27','M32'];
const bytes=args.map(a=>fs.readFileSync(a));
const hashes=Object.fromEntries(names.map((n,i)=>[n,crypto.createHash('sha256').update(bytes[i]).digest('hex')]));
assert.deepEqual(hashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M19:'cb71f112ac98a1b468df360b32b48feb3744983615d34e2f40f668ae72430bcb',M20:'f01fdaa9923eab1f94979d4de39d410103daa2bc16adf173e9455da553d18b90',M25:'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b',M27:'a5e231c36f27ab3fa12326ccd1c5eac01ef537abd57ca0767bdd14e4b86f76ca',M32:'d0ed832756a43c20203745b33a63f8b62afc98e9047180aeacdfec97cfb4383d'});
const [m19,m20,m25,m27,m32]=bytes.slice(1).map(b=>JSON.parse(b));
const l=bytes[0].toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const anchor=m32.rows[0],{s:base,p:policy,i:inst}=anchor.input;
const checks=[],rows=[],checksByLabel={};
function check(label,actual,expected,tolerance=1e-8){const c={label,actual,expected,tolerance,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance};checks.push(c);return c}
function equal(label,a,b){check(label,Number(JSON.stringify(a)===JSON.stringify(b)),1,0)}
function account(C,R,D,L,F,refi,bankSec,cbFx,cbSec,bEq=100,cbEq=10){
 return {currencyInCirculation:C,bankReserves:R,bankDeposits:D,grossLoans:L,bankFxAssets:F,bankRefinancing:refi,bankSecurities:bankSec,cbFxAssets:cbFx,cbDomesticSecurities:cbSec,bankEquity:bEq,cbEquity:cbEq,monetaryBase:C+R,moneySupply:C+D,requiredReserves:.18*D,excessReserves:R-.18*D,currencyDepositRatio:C/D,excessReserveRatio:(R-.18*D)/D}
}
const A=account(180,210,1000,690,100,100,200,100,200);
const B=account(120,270,600,130,100,100,300,100,200);
const loan=account(180,210,1050,740,100,100,200,100,200);
const refi=account(180,260,1000,690,100,150,200,100,200);
const cash=account(130,260,1050,690,100,100,200,100,200);
const fields=Object.keys(A);
function accounting(label,x,rrr){
 const C=x.currencyInCirculation,R=x.bankReserves,D=x.bankDeposits,req=rrr/100*D,free=R-req;
 const bankAssets=R+x.grossLoans+x.bankFxAssets+x.bankSecurities,bankLiab=D+x.bankRefinancing+x.bankEquity;
 const cbAssets=x.cbFxAssets+x.cbDomesticSecurities+x.bankRefinancing,cbLiab=C+R+x.cbEquity;
 const c=C/D,e=free/D,identityMultiplier=(C+D)/(C+R),decomp=(1+c)/(c+rrr/100+e);
 check(label+' bank balance',bankAssets,bankLiab);check(label+' CB balance',cbAssets,cbLiab);check(label+' money/base decomposition',identityMultiplier,decomp);
 return {bankAssets,bankLiab,cbAssets,cbLiab,required:req,free,c,e,identityMultiplier,M:C+D,H:C+R,fixedRatioMultiplier:1.18/(.21+rrr/100),reserveDeficit:Math.max(0,-free)};
}
function run(label,sheet,p=policy,shock={}){
 const r=accounting(label,sheet,p.tlReserveReq),rawState={...base,...sheet,requiredReserves:p.tlReserveReq/100*sheet.bankDeposits,excessReserves:r.free,excessReserveRatio:r.e};
 const s=ctx.sanitizeState(rawState),i={...inst,initialState:s,currentQuarter:1,politicalEconomyEnabled:false};
 const output=ctx.stepMacro(rawState,p,i,shock,null,'neutral');
 const out={label,rawState,input:{s,p,i,shock,householdSummary:null,prevGuidance:'neutral'},output,reference:r};
 rows.push(out);
 check(label+' absent stock keys in sanitized state and returned state/equations',fields.filter(k=>k in s||k in output.nextState||k in output.equations).length,0,0);
 check(label+' fixed-ratio multiplier',output.equations.creditMultiplier,r.fixedRatioMultiplier,.0051);
 check(label+' terminal absent',Number(!!output.terminalCollapse),0,0);
 return out;
}
const a=run('A baseline hypothetical stocks',A),b=run('B same base different money',B);
const c=run('loan creation 50 balance snapshot',loan),d=run('CB refinancing 50 balance snapshot',refi),e=run('cash converted to deposit 50 snapshot',cash);
equal('A equals original M32 anchor',a.output,anchor.output);
for(const y of [b,c,d,e])equal(y.label+' same full output as A',y.output,a.output);
check('same H A/B',a.reference.H,b.reference.H);check('A/B money difference',a.reference.M-b.reference.M,400);
check('loan creation delta H',c.reference.H-a.reference.H,0);check('loan creation delta M',c.reference.M-a.reference.M,50);
check('refinancing delta H',d.reference.H-a.reference.H,50);check('refinancing delta M',d.reference.M-a.reference.M,0);
check('cash conversion delta H',e.reference.H-a.reference.H,0);check('cash conversion delta M',e.reference.M-a.reference.M,0);
const p25={...policy,tlReserveReq:25},x=run('RRR25 shortage A',A,p25),y=run('RRR25 surplus B',B,p25);
equal('RRR25 different liquidity identical full output',x.output,y.output);check('A additional required reserves',x.reference.required-a.reference.required,70);check('A reserve shortage',x.reference.reserveDeficit,40);check('B free reserves',y.reference.free,120);
const pFx={...policy,fxIntervention:1},amount=base.fxRate;
const unster=run('FX buy1 synthetic no sterilization',A,pFx,{sterilizationShare:0,sterilizationAmount:0});
const ster=run('FX buy1 synthetic full sterilization',A,pFx,{sterilizationShare:1,sterilizationAmount:amount});
equal('FX same full output conditional on synthetic sterilization',unster.output,ster.output);
// Conditional central bank buys FX FROM BANK: convert at prior rate; no revaluation or other flows.
// Sterilization by domestic securities sale to bank. A holds sufficient securities on both books.
const u=account(180,210+amount,1000,690,100-amount,100,200,100+amount,200);
const v=account(180,210,1000,690,100-amount,100,200+amount,100+amount,200-amount);
const uref=accounting('FX unsterilized reference',u,18),vref=accounting('FX sterilized reference',v,18);
check('FX unsterilized delta H',uref.H-a.reference.H,amount);check('FX sterilized delta H',vref.H-a.reference.H,0);check('FX unsterilized delta M',uref.M-a.reference.M,0);check('FX sterilized delta M',vref.M-a.reference.M,0);
const archivedFX=m25.rows.filter(r=>r.label==='intervention').map(r=>({policy:r.p.fxIntervention,priorFX:r.s.fxRate,priorReserves:r.s.fxReserves,nextReserves:r.n.fxReserves,creditMultiplier:r.e.creditMultiplier,creditImpulse:r.e.creditImpulse,conditionalUnsterilizedBaseDelta:r.p.fxIntervention*r.s.fxRate,conditionalFullySterilizedBaseDelta:0,terminal:r.terminal}));
const archive={M19:{rows:m19.rows,paths:m19.paths.map(p=>({keys:Object.keys(p),length:(p.trace??p.rows??[]).length})),scope:'prior multiplier/credit impulse evidence only; not new checks'},M20:{rows:m20.rows.length,paths:m20.paths.map(p=>p.trace.length)},M25:{calls:m25.calls,checks:m25.checks,interventions:archivedFX},M27:{calls:m27.actualCalls,scope:'external reserve USD stock-flow and unit/timing preserved; no repeat'},M32:{calls:m32.actualCalls,checks:m32.all,scope:'bank balance-sheet stock absence prior evidence'}};
const all={checks:checks.length,failed:checks.filter(c=>!c.pass).length};
console.log(JSON.stringify({task:'F0-M33',sourceHashes:hashes,node:process.version,seed:null,deterministic:true,actualCalls:rows.length,all,rows,checks,fxConditional:{amount,unsterilized:u,sterilized:v,unsterilizedReference:uref,sterilizedReference:vref},archive,staticEvidence:{sanitizer:'4800–4843',multiplier:'5115–5118',credit:'5120–5125',fx:'5166–5174',output:'5271–5331',docs:'8040–8046,10825',fieldOccurrences:fields.concat(['sterilizationShare','sterilizationAmount']).map(k=>({k,lines:l.map((s,i)=>s.includes(k)?i+1:null).filter(x=>x!==null)}))},scope:'Hypothetical stock snapshots, not engine-produced balances. M=C+D narrow-money toy definition; H=C+R; common domestic units; RRR on all D; negative free reserves means illustrative shortage, not assumption of lawful compliance. Fixed ratio multiplier assumes exogenous stable c and e; finite changes under different ratios do not satisfy fixed k delta M. FX purchase from bank at prior exchange rate, no valuation/other flows; synthetic sterilization shocks not documented supported inputs. No new paths, household, browser, political layer or empirical calibration.'}));
