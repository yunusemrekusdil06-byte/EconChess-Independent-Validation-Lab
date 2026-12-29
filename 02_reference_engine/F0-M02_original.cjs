// Independent pairwise absolute-difference Gini; nonnegative finite incomes, positive sum.
const assert = require('node:assert/strict');
function gini(xs) {
  if (!xs.length || xs.some(x=>!Number.isFinite(x)||x<0)) throw new RangeError('Invalid incomes');
  const sum=xs.reduce((a,b)=>a+b,0); if (!(sum>0)) throw new RangeError('Positive total required');
  let d=0; for(const x of xs) for(const y of xs) d+=Math.abs(x-y);
  return d/(2*xs.length*sum);
}
const cases=[['equal',[100,100,100],0],['unequal',[0,0,100],2/3],['base',[1,2,3],2/9],['scaled',[10,20,30],2/9],['permuted',[3,1,2],2/9],['extreme',Array.from({length:1000},(_,i)=>i===999?1000000:1),999/1000*999999/1000999],['subunit',[.1,.2,.3],2/9]];
if(require.main===module){
 const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
 const source=fs.readFileSync(process.argv[2]); const hash=crypto.createHash('sha256').update(source).digest('hex');
 assert.equal(hash,'d53f5204191241182d2eda741b952beccd29ec350d401ee7572a5675605f989e');
 const lines=source.toString().split(/\r?\n/),slice=(a,b)=>lines.slice(a-1,b).join('\n'),ctx=vm.createContext({});
 vm.runInContext(slice(7017,7024)+'\n'+slice(7184,7224),ctx);
 const results=cases.map(([id,xs,expected])=>{const reference=gini(xs);assert.ok(Math.abs(reference-expected)<1e-10,id);const actual=ctx.computeLorenzAndGini(xs.map(realIncome=>({realIncome}))).gini;return {id,reference,actual,pass:Math.abs(reference-actual)<=.000500001};});
 for(const xs of [[],[0,0],[-1,2],[NaN,2]])assert.throws(()=>gini(xs),RangeError);
 console.log(JSON.stringify({source_sha256:hash,runtime:process.version,reference_checks:11,results},null,2));
}
module.exports={gini};
