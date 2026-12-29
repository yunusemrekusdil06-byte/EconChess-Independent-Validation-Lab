/* F0-M35 original computeScorecard and letter/press score functions.
Command: node F0-M35_test.cjs <index.html> <M06 raw> <M34 raw> <M25 raw>
Prespecified: verify all SHA256, independently compute five axes, round only
 at public outputs, sum penalties and minimum cap; exact displayed integer,
 tenth-point score, grade, penalty code/points and compliance comparisons.
 Boundary probes at reserve/debt/deflation/unemployment/stagnation thresholds,
 empty history, Q0 exclusion, grade thresholds; reuse three archived M25 paths
 through first terminal (no macro/household rerun), M06/M34 prior evidence.
 Press score is separate original function with DOM stub; compare documented
 implementation and separately report breach of core cap. No browser or empirical claim.
*/
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const bs=process.argv.slice(2).map(p=>fs.readFileSync(p)),names=['source','M06','M34','M25'];
const hashes=Object.fromEntries(names.map((n,i)=>[n,crypto.createHash('sha256').update(bs[i]).digest('hex')]));
assert.deepEqual(hashes,{source:'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e',M06:'f2cbf5bbb6480072e14fcf43f976e92d8487a4c7118b5f67ec30e88b134d5132',M34:'22239a6f5c42e33f0d33ec4337d349541fe895846b14b6a1438d22374cfefad8',M25:'17047b9e23147aeed17b5a5b32549f0376a65e875dc476fe68242a08f9135b3b'});
const [m06,m34,m25]=bs.slice(1).map(b=>JSON.parse(b)),l=bs[0].toString().split(/\r?\n/),sl=(a,b)=>l.slice(a-1,b).join('\n'),ctx=vm.createContext({document:{getElementById:()=>null}});
vm.runInContext([sl(4680,4687),sl(5504,5683),sl(12849,12895)].join('\n'),ctx);
const rows=[],checks=[],pressRows=[],gradeRows=[],weights=[.30,.25,.15,.15,.15],docWeights=[.35,.25,.20,.20];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),positive=x=>Math.max(0,x),sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length,r1=x=>Math.round(x*10)/10,copy=x=>JSON.parse(JSON.stringify(x));
const thresholds=[[90,'A+'],[80,'A'],[70,'B'],[55,'C'],[40,'D'],[-Infinity,'F']];
const grade=x=>thresholds.find(([v])=>x>=v)[1];
function ck(g,label,a,e){checks.push({g,label,actual:a,expected:e,pass:JSON.stringify(a)===JSON.stringify(e)})}
function ref(history,initial,final){
 const h=history.length?history:[{state:final}],s=h.map(r=>r.state??final),T=h.length;
 const target=initial.inflation<2?2:5,dev=s.map(t=>Math.abs((t.inflation||0)-target)),gbar=avg(s.map(t=>t.gdpGrowth||0)),ubar=avg(s.map(t=>t.unemployment||0));
 const fg=h.map(t=>Boolean(t.guidanceBreach||((t.guidanceDelta||0)<0))),mand=h.map(t=>Boolean(t.equations?.mandateBreach||t.mandateBreach)),F=fg.filter(Boolean).length,M=mand.filter(Boolean).length,compliant=h.filter((_,i)=>!fg[i]&&!mand[i]).length,compliance=Math.round(100*compliant/T);
 const d0=Math.max(1,Math.abs(initial.inflation-target)),df=Math.abs(final.inflation-target),progress=clamp(1-df/d0,-.5,1);
 let price=.62*clamp(100-3.8*df,0,100)+.23*clamp(100-1.15*avg(dev),0,100)+.15*(50+50*progress);
 price=clamp(price,0,final.inflation<0?55:100);
 const du=final.unemployment-initial.unemployment;
 const growth=clamp(62+8.5*gbar-2.4*positive(ubar-5.5)-3*positive(du)+2.5*positive(-du),0,100);
 const debt=final.debtGdp-initial.debtGdp,finRes=final.reserveMonths??6,minRes=Math.min(finRes,...s.map(t=>t.reserveMonths??finRes));
 const cds=clamp(.08*((initial.cds||200)-(final.cds||200)),-15,15);
 const fiscal=clamp(92-1.1*positive(debt)-Math.min(25,.35*positive(final.debtGdp-60))-Math.min(35,14*positive(3.5-finRes))+cds,0,100);
 const crisis=clamp((final.npl-3)/14,0,1);
 const equity=clamp(86-210*(final.gini-initial.gini)-35*positive(final.gini-.44)-28*crisis,8,100);
 const trust=clamp(final.trustIndex??(final.credibility||65),5,98);
 const credibility=clamp(.68*trust+.32*compliance-4*(F+M),5,100);
 const axes=[price,growth,fiscal,equity,credibility],raw=r1(sum(axes.map((a,i)=>a*weights[i])));
 const schedule=[
 [finRes<2||minRes<1.8,'RESERVE_DEPLETION',22,58,'C'],
 [!(finRes<2||minRes<1.8)&&finRes<3,'LOW_RESERVES',10,74,'B'],
 [debt>25||(final.debtGdp>160&&debt>12),'DEBT_SURGE',14,68,'C'],
 [final.inflation<-.2,'DEFLATION_TRAP',8,74,'B'],
 [final.unemployment>=16,'MASS_UNEMPLOYMENT',10,68,'C'],
 [growth<45&&final.unemployment>=10.5,'STAGNATION_TRAP',8,76,'B'],
 [Boolean(final.terminalCollapse),'TERMINAL_COLLAPSE',25,39,'F']];
 const active=schedule.filter(x=>x[0]),penalty=sum(active.map(x=>x[2])),cap=Math.min(100,...active.map(x=>x[3])),gradeCap=active.find(x=>x[3]===cap)?.[4]??null,total=r1(clamp(raw-penalty,0,cap));
 const docPrice=positive(100-1.5*avg(dev)),docGrowth=clamp(50+10*gbar-2*ubar,0,100),docFiscal=final.debtGdp<=60?positive(100-1.2*debt):null;
 return {axes,displayed:axes.map(Math.round),raw,penalty,cap,gradeCap,total,grade:grade(total),penalties:active.map(x=>[x[1],-x[2],x[4]]),target,avgG:gbar,avgU:ubar,avgDeviation:avg(dev),minRes,finRes,T,F,M,compliant,compliance,trust:Math.round(trust),docs:{price:docPrice,growth:docGrowth,fiscalIfNoMaastrichtPenalty:docFiscal,weights:docWeights},roundedAxesRecompute:r1(sum(axes.map((v,i)=>Math.round(v)*weights[i])))};
}
function compare(label,h,i,f,actual,group){
 const e=ref(h,i,f);const keys=['priceStability','growthJobs','fiscalDiscipline','incomeEquity','policyCredibility'];keys.forEach((k,n)=>ck(group,label+' '+k,actual[k],e.displayed[n]));
 for(const [a,b] of [['rawScore','raw'],['totalPenalty','penalty'],['totalScore','total'],['letterGrade','grade'],['gradeCap','gradeCap']])ck(group,label+' '+a,actual[a],e[b]);
 ck(group,label+' ordered penalty list',actual.penalties.map(p=>[p.code,p.points,p.gradeCap]),e.penalties);
 for(const [a,b] of [['totalQuarters','T'],['guidanceBreaches','F'],['mandateBreaches','M'],['compliantQuarters','compliant'],['compliancePct','compliance'],['finalTrustIndex','trust']])ck(group,label+' '+a,actual.credibilityAudit[a],e[b]);
 return e;
}
function run(label,initial,final,history=[{quarter:1,state:final}],group='new'){
 const actual=ctx.computeScorecard(history,initial,final),reference=compare(label,history,initial,final,actual,group),row={label,initial,final,history,actual,reference};rows.push(row);return row;
}
const b={...m34.scores[0].initial,inflation:5,gdpGrowth:5,unemployment:5,debtGdp:50,cds:100,reserveMonths:6,car:17,npl:2,gini:.35,trustIndex:90,credibility:90,terminalCollapse:null};
const f=(d)=>({...b,...d}),ideal=run('ideal one quarter',b,b);
run('price path high start progress',f({inflation:40}),b,[{state:f({inflation:20})},{state:b}]);
run('price target initial 1.99',f({inflation:1.99}),f({inflation:2}));run('price target initial 2.00',f({inflation:2}),f({inflation:2}));
run('growth mean and worsening unemployment',b,f({gdpGrowth:1,unemployment:10}),[{state:f({gdpGrowth:7,unemployment:6})},{state:f({gdpGrowth:1,unemployment:10})}]);
run('debt reduction and CDS improvement',f({debtGdp:55,cds:300}),f({debtGdp:40,cds:100}));
run('same low guard change in trust',b,f({trustIndex:40}));
run('compliance multi flags',b,b,[{state:b,guidanceBreach:true,guidanceDelta:-5,equations:{mandateBreach:true}},{state:b,guidanceDelta:-2},{state:b,mandateBreach:true},{state:b}]);
run('empty history fallback',b,b,[]);
const q0=f({inflation:40,gdpGrowth:-5,unemployment:20,reserveMonths:1.5});
const good=run('controller-like Q1 only excludes Q0',q0,b);
const included=run('counterfactual Q0 included',q0,b,[{quarter:0,state:q0},{quarter:1,state:b}]);
const low=[];
for(const v of [1.99,2,2.99,3])low.push(run('final reserve '+v,b,f({reserveMonths:v})));
const recoveredLow=run('recovered reserves min1.79 final6',b,b,[{state:f({reserveMonths:1.79})},{state:b}]);
run('recovered reserves min1.80 final6',b,b,[{state:f({reserveMonths:1.8})},{state:b}]);
for(const v of [75,75.01])run('debt jump '+(v-50),b,f({debtGdp:v}));
for(const v of [160,160.01])run('high debt final '+v,f({debtGdp:148}),f({debtGdp:v}));
for(const v of [-.2,-.21,0])run('inflation '+v,b,f({inflation:v}));
for(const v of [15.99,16])run('unemployment '+v,f({unemployment:v}),f({unemployment:v}));
for(const v of [10.49,10.5])run('stagnation low growth unemployment '+v,f({unemployment:v}),f({unemployment:v,gdpGrowth:-4}));
for(const v of [-.589,-.587])run('stagnation near sY45 growth '+v,f({unemployment:10.5}),f({unemployment:10.5,gdpGrowth:v}));
const terminalBank=run('synthetic terminal bank high other axes',b,f({car:7,npl:22,terminalCollapse:{code:'BANKING_COLLAPSE'}}));
const terminalFX=run('synthetic terminal FX',b,f({reserveMonths:.7,cds:750,terminalCollapse:{code:'RESERVE_EXHAUSTION'}}));
const terminalInfl=run('synthetic terminal inflation',b,f({inflation:95,terminalCollapse:{code:'HYPERINFLATION_COLLAPSE'}}));
const stack=run('stack all compatible penalty flags',b,f({reserveMonths:1.5,debtGdp:205,cds:900,inflation:-1,unemployment:19,gdpGrowth:-5,npl:25,terminalCollapse:{code:'SOVEREIGN_DEFAULT'}}));
const archivePaths=[];
for(const rate of [0,36,65]){
 const rr=m25.rows.filter(r=>r.label==='path '+rate);const term=rr.findIndex(r=>r.terminal);const admissible=term<0?rr:rr.slice(0,term+1);
 ck('archive','M25 rate'+rate+' no post-terminal rows',rr.length,admissible.length);
 const i=admissible[0].s,h=admissible.map(r=>({quarter:r.q,state:r.n,equations:r.e,guidanceBreach:r.g.breach,guidanceDelta:r.g.credDelta,mandateBreach:r.e.mandateBreach}));
 const r=run('M25 archived rate'+rate,i,h.at(-1).state,h,'archiveScore');
 archivePaths.push({rate,quarters:h.length,terminal:admissible.at(-1).terminal,score:r.actual.totalScore,grade:r.actual.letterGrade,penalties:r.actual.penalties.map(x=>x.code)});
}
const prior34=m34.scores.map(x=>({g:x.g,actual:x.actual,reference:compare('M34 archived '+x.g,x.history,x.initial,x.final,x.actual,'prior34')}));
for(const v of [0,39.9,40,40.1,54.9,55,55.1,69.9,70,70.1,79.9,80,80.1,89.9,90,90.1,100]){
 const actual=ctx.computeLetterGrade(v);ck('grade','direct grade '+v,actual,grade(v));gradeRows.push({score:v,actual});
}
function press(label,row,cred,cds,answered){
 const app={lang:'en',_lastReportData:{scorecard:{...copy(row.actual),baseTotalScore:row.actual.totalScore,baseLetterGrade:row.actual.letterGrade,pressBonus:0}}};
 const input=copy(app._lastReportData.scorecard),out=ctx.applyPressScoreImpact(app,cred,cds,answered);
 const delta=answered>0?r1(clamp(.45*cred-.08*cds,-8,8)):0,total=r1(clamp(input.baseTotalScore+delta,0,100));
 ck('press',label+' delta',out.delta,delta);ck('press',label+' total',out.totalScore,total);ck('press',label+' grade',out.letterGrade,grade(total));
 const out2=ctx.applyPressScoreImpact(app,cred,cds,answered);ck('press',label+' repeat stable base',out2.totalScore,out.totalScore);
 const cap=row.reference.cap;pressRows.push({label,input,cred,cds,answered,actual:out,repeated:out2,cap,capExceeded:out.totalScore>cap,capPreservingReference:r1(clamp(input.baseTotalScore+delta,0,cap)),updated:app._lastReportData.scorecard});
}
press('no answers',ideal,10,-30,0);press('uncapped positive',ideal,11,-33,3);press('uncapped negative',ideal,-15,58,3);press('low reserve cap',low[2],11,-33,3);press('recovered reserve cap',recoveredLow,11,-33,3);press('synthetic bank terminal cap',terminalBank,11,-33,3);press('synthetic terminal FX',terminalFX,11,-33,3);press('synthetic terminal inflation',terminalInfl,11,-33,3);
const all={checks:checks.length,failed:checks.filter(c=>!c.pass).length};
console.log(JSON.stringify({task:'F0-M35',hashes,node:process.version,seed:null,deterministic:true,all,actualCalls:{scorecard:rows.length,grade:gradeRows.length,press:pressRows.length*2,macro:0,household:0},rows,checks,gradeRows,pressRows,archivePaths,prior34,priorM06:{crisisCases:m06.crisis.length,crisisPassed:m06.crisis.filter(x=>x.pass).length,transitionCases:m06.transition.length,transitionPassed:m06.transition.filter(x=>x.pass).length},staticEvidence:{score:'5504–5683',docs:'10794–10797',reportWeights:'12251–12255',press:'12849–12895',reportExcludesQ0:'12081,18952',pressCaller:'11863–11888,11991–12009'},scope:'Synthetic score inputs independent of macro state reachability; archived M25 path states scored without rerunning engine or extending terminal paths. M34 scores compared from archive, not rerun. Press actual function with DOM stub, no UI or answer-selection test. Separate documented formula comparisons and cap contract diagnostics; no empirical or normative validation.'}));
