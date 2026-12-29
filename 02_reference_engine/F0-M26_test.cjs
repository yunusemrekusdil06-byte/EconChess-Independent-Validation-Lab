/* F0-M26: deterministic, original stepMacro; no production writes.
   Acceptance declared before execution: each TB/CA residual <= .012 pp,
   ToT <= .06 index, intermediate rounded outputs <= .011, paired changes
   <= .021 pp (ToT <= .11); all finite; no post-terminal transitions.
   Independent conditional reference: uses reported rounded UIP and output gap,
   plus policy/state-derived trade and credit channels; not empirical validation.
   Archived M25 paths are read-only; not counted as new calls.
   Command: node F0-M26_test.cjs <original index.html> <F0-M25_original.json>
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync(process.argv[2]),prior=fs.readFileSync(process.argv[3]);
assert.equal(sha(html),'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e');
assert.equal(sha(prior),'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b');
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const countries=vm.runInContext('G20_COUNTRIES',ctx),b=countries[0],base=ctx.sanitizeState(b.state);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pos=x=>Math.max(0,x);
const rows=[],pairs=[],archived=[],paths=[];
function ref(s,p,n,e){
  const t=clamp(Number(p.tariffRate??6),0,35),sub=clamp(Number(p.exportSubsidy??2),0,15);
  const ret=.14*pos((s.lagTariff1||t)-12),imp=.14*(t-6)-.85*ret+.18*(sub-2);
  const rb=((p.rediscountQuota||50)-50)/250;
  let credit=.52*(p.ltvLimit-70)/25+.42*(p.dstiLimit-42)/20-.48*(p.tlReserveReq-12)/15+.35*rb;
  if(e.transmissionBroken&&credit>0)credit*=.45;
  const u=e.uipDepreciation,g=n.outputGap;
  const dtb=.034*u-.068*g+.34*imp+.238*rb;
  const dca=.0352*u-.0704*g-.0384*credit+.288*imp+.256*rb;
  const dtot=.18*(t-6)-1.4*ret-.12*u+.10*(sub-2);
  const raw={tb:s.tradeBalance+dtb,ca:s.currentAccount+dca,tot:s.termsOfTrade+dtot};
  const refs={retaliation:[e.retaliationDrag,ret,.011],tradeImpulse:[e.tradePolicyImpulse,imp,.011],credit:[e.creditImpulse,credit,.011],
    tb:[n.tradeBalance,clamp(raw.tb,-15,15),.012],ca:[n.currentAccount,clamp(raw.ca,-14,14),.012],tot:[n.termsOfTrade,clamp(raw.tot,78,128),.06]};
  return {raw,refs,increments:{dtb,dca,dtot},residualCAminusTB:n.currentAccount-n.tradeBalance};
}
function run(label,state,pol={},shock={},q=1,country=b,initial=base){
  const s=ctx.sanitizeState(state),p={...country.policy,guidance:'neutral',...pol},i={...country.institutional,currentQuarter:q,politicalEconomyEnabled:false,initialState:initial};
  const o=ctx.stepMacro(s,p,i,shock,null,'neutral');
  const r={label,q,input:{s,p,i,shock,householdSummary:null,prevGuidance:'neutral'},output:o,reference:ref(s,p,o.nextState,o.equations)};
  rows.push(r);return r;
}
function n(r,k){return r.output.nextState[k];}
const mid={...base,tradeBalance:0,currentAccount:0,termsOfTrade:100,lagTariff1:6};
const neutral={tariffRate:6,exportSubsidy:2,rediscountQuota:50};
const anchor=run('anchor',mid,neutral);
function compare(label,a,b,k,expected,tol=.021){const actual=n(b,k)-n(a,k);pairs.push({label,field:k,actual,expected,tol,pass:Number.isFinite(actual)&&Math.abs(actual-expected)<=tol});}
// One-at-a-time initial stock/flow interventions, no clipping.
for(const [field,delta] of [['tradeBalance',5],['currentAccount',5],['termsOfTrade',10]]){
  const r=run('state '+field,{...mid,[field]:mid[field]+delta},neutral);
  for(const k of ['tradeBalance','currentAccount','termsOfTrade'])compare('state '+field,anchor,r,k,k===field?delta:0,k==='termsOfTrade'?.11:.021);
}
// FX shock slopes; check actual reported UIP delta, not assume unclipped shock.
for(const z of [-5,5]){
 const r=run('fx '+z,mid,neutral,{fxShockPct:z}),du=r.output.equations.uipDepreciation-anchor.output.equations.uipDepreciation,dg=n(r,'outputGap')-n(anchor,'outputGap');
 compare('fx '+z,anchor,r,'tradeBalance',.034*du-.068*dg);
 compare('fx '+z,anchor,r,'currentAccount',.0352*du-.0704*dg);
 compare('fx '+z,anchor,r,'termsOfTrade',-.12*du,.11);
}
// Demand and credit channels; credit may also move the gap.
for(const z of [-5,5]){
 const r=run('growth '+z,mid,neutral,{growthShock:z}),dg=n(r,'outputGap')-n(anchor,'outputGap');
 compare('growth '+z,anchor,r,'tradeBalance',-.068*dg);
 compare('growth '+z,anchor,r,'currentAccount',-.0704*dg);
 compare('growth '+z,anchor,r,'termsOfTrade',0,.11);
}
for(const z of [45,95]){
 const r=run('credit ltv '+z,mid,{...neutral,ltvLimit:z}),dg=n(r,'outputGap')-n(anchor,'outputGap'),dc=r.output.equations.creditImpulse-anchor.output.equations.creditImpulse;
 compare('credit ltv '+z,anchor,r,'tradeBalance',-.068*dg);
 compare('credit ltv '+z,anchor,r,'currentAccount',-.0704*dg-.0384*dc);
 compare('credit ltv '+z,anchor,r,'termsOfTrade',0,.11);
}
// Injected near/at bounds, independently of live UI.
for(const dir of [-1,1])for(const near of [false,true]){
 const s={...mid,tradeBalance:dir*(near?14.9:15),currentAccount:dir*(near?13.9:14),termsOfTrade:dir>0?(near?127.9:128):(near?78.1:78),lagTariff1:dir>0?6:35};
 const p={...neutral,tariffRate:dir>0?35:0,exportSubsidy:dir>0?15:0};
 run('joint bound '+dir+' '+near,s,p,{fxShockPct:dir*30,growthShock:-dir*10});
}
// Two alternative presets, their normal input with distinct moderate demand/FX shocks.
for(const ix of [1,2]){
 const c=countries[ix],s=ctx.sanitizeState(c.state);
 run('country '+ix,s,{}, {growthShock:2,fxShockPct:-3},1,c,s);
}
// New persistent-policy paths, not the M18 alternating/pulse or M25 rate sweeps.
// Terminal observed after each transition; stop immediately.
for(const cfg of [{label:'persistent export support',policy:{tariffRate:6,exportSubsidy:15},start:base},{label:'persistent import protection',policy:{tariffRate:35,exportSubsidy:2},start:base}]){
 let s=cfg.start;const trace=[];
 for(let q=1;q<=16;q++){const r=run(cfg.label,s,{...neutral,...cfg.policy}, {},q,b,cfg.start);trace.push(rows.length-1);s=r.output.nextState;if(r.output.terminalCollapse)break;}
 paths.push({label:cfg.label,trace});
}
// Recheck archived terminal-stopped paths without executing engine.
for(const r of JSON.parse(prior).rows.filter(r=>r.label.startsWith('path '))){
 archived.push({label:r.label,q:r.q,terminal:r.terminal,ref:ref(r.s,r.p,r.n,r.e)});
}
const passRef=v=>Number.isFinite(v[0])&&Number.isFinite(v[1])&&Math.abs(v[0]-v[1])<=v[2];
const count=arr=>{const all=arr.flatMap(r=>Object.values((r.reference||r.ref).refs));return {checks:all.length,failed:all.filter(v=>!passRef(v)).length}};
const out={task:'F0-M26',sourceSha256:sha(html),priorSha256:sha(prior),node:process.version,seed:null,deterministic:true,acceptance:{tbCA:.012,tot:.06,intermediate:.011,pairs:.021,pairToT:.11,stopAtTerminal:true},calls:rows.length,actual:count(rows),paired:{checks:pairs.length,failed:pairs.filter(p=>!p.pass).length},archived:count(archived),rows,pairs,archivedRows:archived,paths};
console.log(JSON.stringify(out));
