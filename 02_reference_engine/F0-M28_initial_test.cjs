/* F0-M28: real original stepMacro, independent conditional GDP references.
   Prespecified criteria: growth residual <= .009 pp (gap rounded .005, growth .005);
   level residual <= .051 + Y*.0031/400 for growth formula using rounded gap;
   separately use reported growth with level tolerance .051+Y*.005/400.
   Bounds, scale/fiscal pairs, path terminal stop. Compound annualization is a
   convention diagnostic, not a failure of the simple annualization formula.
   No independent expenditure components in stepMacro; identity not testable as
   a numerical equality, distinguish documentation from reduced-form operation.
   node F0-M28_test.cjs <index.html> <M26 raw> <M27 raw>
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const [html,a26,a27]=process.argv.slice(2).map(p=>fs.readFileSync(p));
const sourceSha256=sha(html),m26Sha256=sha(a26),m27Sha256=sha(a27);
assert.equal(sourceSha256,'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e');
assert.equal(m26Sha256,'cb00a397a4528308a7d316a72794332615ee09ea83191091816c27a6f20426ca');
assert.equal(m27Sha256,'a5e231c36f27ab3fa12326ccd1c5eac01ef537abd57ca0767bdd14e4b86f76ca');
const l=html.toString().split(/\r?\n/),ctx=vm.createContext({}),slice=(a,b)=>l.slice(a-1,b).join('\n');
vm.runInContext([slice(4284,4658),slice(4680,4687),slice(4800,5331)].join('\n'),ctx);
const countries=vm.runInContext('G20_COUNTRIES',ctx),b=countries[0],base=ctx.sanitizeState(b.state);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rows=[],pairs=[],archived=[],paths=[];
const check=(actual,expected,tolerance)=>({actual,expected,tolerance,pass:Number.isFinite(actual)&&Number.isFinite(expected)&&Math.abs(actual-expected)<=tolerance});
function reference(input,o){
 const {s,p,i,shock}=input,n=o.nextState,dividend=o.equations.structuralDividend;
 const potential=2.3+1.3*clamp(i.ruleOfLaw/100,.15,.98)-.012*Math.max(s.debtGdp-80,0)+.38*dividend;
 const unclippedGrowth=potential+.62*(n.outputGap-.35*s.outputGap)-.28*.045*(p.taxWedge-30)+.55*(shock.growthShock||0);
 const g=clamp(unclippedGrowth,-12,11),linear=s.gdp*(1+g/400),reportedLinear=s.gdp*(1+n.gdpGrowth/400);
 const compound=s.gdp*Math.pow(1+n.gdpGrowth/100,.25);
 return {potential,unclippedGrowth,g,linear,reportedLinear,compound,levelClampResidual:clamp(linear,80,25000)-linear,
  actualQuarterlyPct:100*(n.gdp/s.gdp-1),actualSimpleAnnualPct:400*(n.gdp/s.gdp-1),actualCompoundAnnualPct:100*(Math.pow(n.gdp/s.gdp,4)-1),
  formulaCompoundAnnualPct:100*(Math.pow(1+n.gdpGrowth/400,4)-1),compoundQuarterlyPct:100*(compound/s.gdp-1),
  checks:{growth:check(n.gdpGrowth,g,.009),level:check(n.gdp,clamp(linear,80,25000),.051+s.gdp*.0031/400+1e-9),reportedLevel:check(n.gdp,clamp(reportedLinear,80,25000),.051+s.gdp*.005/400+1e-9)}};
}
function run(label,state,pol={},shock={},q=1,initial=null,country=b){
 const s=ctx.sanitizeState(state),p={...country.policy,guidance:'neutral',fxIntervention:0,...pol},i={...country.institutional,currentQuarter:q,politicalEconomyEnabled:false,initialState:initial||s};
 const input={s,p,i,shock,householdSummary:null,prevGuidance:'neutral'},output=ctx.stepMacro(state,p,i,shock,null,'neutral');
 const r={label,q,input,rawState:state,output,reference:reference(input,output)};rows.push(r);return r;
}
const n=(r,k)=>r.output.nextState[k],pair=(label,a,e,t)=>pairs.push({label,...check(a,e,t)});
const us=countries.find(c=>c.state.gdp===29400);
assert.ok(us,'US 29400 preset missing');
const usSanitized=ctx.sanitizeState(us.state);
const preset={name:us.name||us.id||us.code||'USA',raw:us.state,sanitized:usSanitized,loss:us.state.gdp-usSanitized.gdp,lossPct:100*(1-usSanitized.gdp/us.state.gdp)};
pair('USA input cap',usSanitized.gdp,25000,0);
run('USA preset unmodified input',us.state,{}, {},1,usSanitized,us);
const hi=run('growth upper boundary',base,{}, {growthShock:40}),lo=run('growth lower boundary',base,{}, {growthShock:-40});
pair('upper growth bound',n(hi,'gdpGrowth'),11,0);pair('lower growth bound',n(lo,'gdpGrowth'),-12,0);
const floor=run('GDP floor negative growth',{...base,gdp:80},{},{growthShock:-40});
const top=run('GDP ceiling positive growth',{...base,gdp:25000},{},{growthShock:40});
pair('GDP floor',n(floor,'gdp'),80,0);pair('GDP ceiling',n(top,'gdp'),25000,0);
for(const gdp of [500,4000]){
 const a=run('fiscal baseline Y='+gdp,{...base,gdp},{govSpending:25.5});
 const z=run('fiscal +5 pp Y='+gdp,{...base,gdp},{govSpending:30.5});
 // 5*.085 IS impulse times .62, no saturation in the pair.
 pair('fiscal growth difference Y='+gdp,n(z,'gdpGrowth')-n(a,'gdpGrowth'),5*.085*.62,.011);
 pair('fiscal stock delta Y='+gdp,n(z,'gdp')-n(a,'gdp'),gdp*5*.085*.62/400,.101);
}
const init=ctx.sanitizeState({...base,gdp:24900});let s=init;
const trace=[];
for(let q=1;q<=4;q++){
 const r=run('near GDP ceiling path',s,{}, {growthShock:8},q,init);trace.push(rows.length-1);s=r.output.nextState;
 if(r.output.terminalCollapse&&r.output.terminalCollapse.collapsed)break;
}
paths.push({label:'near GDP ceiling path',trace,terminal:rows[trace.at(-1)].output.terminalCollapse});
for(const [task,buf] of [['F0-M26',a26],['F0-M27',a27]]){
 const d=JSON.parse(buf);
 d.rows.forEach((r,index)=>archived.push({task,index,label:r.label,q:r.q,reference:reference(r.input,r.output)}));
}
const prev=JSON.parse(a26).rows;const tb=prev.filter(r=>/anchor|state tradeBalance/i.test(r.label)).map(r=>({label:r.label,previousTB:r.input.s.tradeBalance,nextTB:r.output.nextState.tradeBalance,nextGDP:r.output.nextState.gdp,nextGrowth:r.output.nextState.gdpGrowth}));
const counts=collection=>{const c=collection.flatMap(r=>Object.values(r.reference.checks));return {checks:c.length,failed:c.filter(x=>!x.pass).length}};
const stat={task:'F0-M28',sourceSha256,m26Sha256,m27Sha256,node:process.version,deterministic:true,seed:null,acceptance:{growth:.009,level:'.051+Y*.0031/400',reportedLevel:'.051+Y*.005/400',terminalStop:true},actualCalls:rows.length,actual:counts(rows),archived:counts(archived),paired:{checks:pairs.length,failed:pairs.filter(x=>!x.pass).length},preset,rows,pairs,archived,paths,tbArchive:tb,
 staticEvidence:{sanitizer:'4800–4804',preset:'4305',uiInitialization:'18607',growthAndLevel:'5145–5148',outputState:'5271–5302',gdpDefinition:'7920–7927',growthDefinition:'7928–7935',fiscalAndConsumption:'5127–5133',tradePolicy:'5138–5145',tradeBalances:'5220–5222',scope:'No numerical expenditure level identity in stepMacro; reduced-form growth-to-level transition. No independent C,I,G,NX levels supplied by this interface. Fiscal ratio and consumption index are IS drivers; net trade ratio not a direct GDP level component. Source only, not proof of other modules.'}};
console.log(JSON.stringify(stat));
