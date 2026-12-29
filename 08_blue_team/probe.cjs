// Local-only probes; no network, no application startup.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const lines=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/);
const slice=(a,b)=>lines.slice(a-1,b).join('\n');
const ctx=vm.createContext({});
vm.runInContext(slice(7017,7024)+'\n'+slice(7184,7224)+'\n'+slice(4891,4934),ctx);
const equal=Array.from({length:1000},()=>({realIncome:100}));
const unequal=Array.from({length:1000},(_,i)=>({realIncome:i===999?1000000:1}));
const base={reserveMonths:5,cds:100,debtGdp:60,inflation:5,car:0,npl:25};
const results=[{id:'G01',expected:0,actual:ctx.computeLorenzAndGini(equal).gini},{id:'G02',expected:999/1000*(1000000-1)/(1000000+999),actual:ctx.computeLorenzAndGini(unequal).gini},{id:'C01',expected:'BANKING_COLLAPSE',actual:ctx.evaluateTerminalCollapse(base,{debtGdp:60})?.code??null},{id:'C02',expected:'BANKING_COLLAPSE',actual:ctx.evaluateTerminalCollapse({...base,car:7},{debtGdp:60})?.code??null}];
for(const r of results) r.pass=typeof r.expected==='number'?Math.abs(r.expected-r.actual)<0.0005:r.expected===r.actual;
console.log(JSON.stringify(results,null,2));
