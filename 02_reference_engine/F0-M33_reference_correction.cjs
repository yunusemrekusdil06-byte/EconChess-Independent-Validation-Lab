/* F0-M33 reference-only correction: preserve original 81/82 and rerun no engine.
   A/B expected M difference was mistakenly written as D difference 400.
   Derive from independent C+D values in original raw snapshots; compare all
   original numeric checks with original tolerances except this one reference.
   Command: node F0-M33_reference_correction.cjs F0-M33_original.json */
const fs=require('fs'),crypto=require('crypto'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]),sha=crypto.createHash('sha256').update(raw).digest('hex');
assert.equal(sha,'3d26eb8b4ed04c09c5dea07c1d1cd843fe4721738a103fd3b4d94bea25609186');
const d=JSON.parse(raw),[a,b]=d.rows.map(r=>r.rawState);
const ma=a.currencyInCirculation+a.bankDeposits,mb=b.currencyInCirculation+b.bankDeposits;
assert.equal(d.checks.filter(c=>!c.pass).length,1);
const c=d.checks.find(c=>c.label==='A/B money difference');
assert.equal(c.expected,a.bankDeposits-b.bankDeposits);
const checks=d.checks.map(c=>{const expected=c.label==='A/B money difference'?ma-mb:c.expected;return {label:c.label,actual:c.actual,expected,tolerance:c.tolerance,pass:Number.isFinite(c.actual)&&Number.isFinite(expected)&&Math.abs(c.actual-expected)<=c.tolerance}});
const corrected={checks:checks.length,failed:checks.filter(c=>!c.pass).length};assert.equal(corrected.failed,0);
console.log(JSON.stringify({task:'F0-M33',scope:'reference-only arithmetic correction; original raw preserved; no additional engine calls',originalSha256:sha,original:d.all,corrected,originalCheck:c,independent:{A_money:ma,B_money:mb,depositDifference:a.bankDeposits-b.bankDeposits,currencyDifference:a.currencyInCirculation-b.currencyInCirculation,correctedMoneyDifference:ma-mb},checks}));
