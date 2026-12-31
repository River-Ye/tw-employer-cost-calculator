const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the calculator's actual script, before DOM event bindings.
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).find(s => s.includes('function calc('));
assert.ok(code);
const ctx = vm.createContext({});
vm.runInContext(code.split('/* ===== 事件綁定 ===== */')[0], ctx);
const st = {occRate: 0.002, occPct: 0.2, pensionRate: 0.06, pensionPct: 6, includeFund: true};
const emp = (salary, employment = true) => ({salary, employment, code: String(salary), dependents: 0, selfRate: 0});
const calc = (year, salary, employment = true) => ctx.calc(year, salary, emp(salary, employment), st);

const cases = [
  [30900, 30900, 62, 216], [31800, 31800, 64, 223],
  [33300, 33300, 67, 233], [34800, 34800, 70, 244],
  [36300, 36300, 73, 254], [38200, 38200, 76, 267],
  [40100, 40100, 80, 281], [42000, 42000, 84, 294],
  [43900, 43900, 88, 307], [45800, 45800, 92, 321],
  [45801, 48200, 96, 337], [48200, 48200, 96, 337],
  [48201, 50600, 101, 354], [50600, 50600, 101, 354],
  [65000, 50600, 101, 354], [85000, 50600, 101, 354]
];
for (const [salary, base, employee, employer] of cases) {
  test('2027 employment insurance: ' + salary, () => {
    const c = calc(2027, salary);
    assert.deepEqual([c.empBase, c.eEmp, c.rEmp], [base, employee, employer]);
    assert.equal(c.laborBase, Math.min(base, 45800));
    assert.equal(c.eLabor, Math.round(c.laborBase * .12 * .2));
    assert.equal(c.rLabor, Math.round(c.laborBase * .12 * .7));
    assert.notEqual(c.empBase, 0);
    const off = calc(2027, salary, false);
    assert.deepEqual([off.empBase, off.eEmp, off.rEmp], [0,0,0]);
    assert.equal(c.total - off.total, employer);
    assert.equal(off.net - c.net, employee);
    const old = calc(2026, salary);
    assert.equal(old.empBase, old.laborBase);
    assert.equal(old.eEmp, Math.round(old.laborBase * .01 * .2));
    assert.equal(old.rEmp, Math.round(old.laborBase * .01 * .7));
  });
}
test('all full-time 2027 grade lower boundaries', () => {
  const grades = cases.slice(0,10).map(r => r[1]).concat([48200,50600]);
  grades.forEach((g,i) => assert.equal(calc(2027, i ? grades[i-1]+1 : 30900).empBase, g));
});
test('fund stays on company ordinary-labor base', () => {
  const rows = [65000,85000,45801,48201].map(salary => ({valid:true,c27:calc(2027,salary)}));
  ctx.allocateFund(rows,'c27');
  assert.equal(rows.reduce((sum,r)=>sum+r.c27.rFund,0),46);
  assert.equal(rows.reduce((sum,r)=>sum+r.c27.rFund,0),Math.round(4*45800/4000));
});
test('maintain net solves across employment grade boundaries', () => {
  for (const salary of [30900,45799,45800,45801,48199,48200,48201,65000]) {
    for (const employment of [true,false]) {
      const e=emp(salary,employment), old=calc(2026,salary,employment).net;
      const start=Math.max(30900,salary);
      const solved=ctx.salary2027(e,old,st,{type:'maintain'});
      assert.ok(calc(2027,solved,employment).net>=old);
      for (let s=start;s<solved;s++) assert.ok(calc(2027,s,employment).net<old);
    }
  }
});
test('fixed and percentage adjustments use adjusted 2027 salary', () => {
  const e=emp(45800);
  assert.equal(ctx.salary2027(e,0,st,{type:'fixed',fixed:1}),45801);
  assert.equal(calc(2027,45801).empBase,48200);
  const e2=emp(48200);
  const result=ctx.salary2027(e2,0,st,{type:'percent',pct:0.01});
  assert.equal(result,48205);
  assert.equal(calc(2027,result).empBase,50600);
});
test('exports share calculated totals and leave CSV layout and NHI caveat intact', () => {
  ctx.employees=[emp(65000),emp(85000),emp(65000,false)];
  ctx.settings=()=>st;
  ctx.scenario=()=>({type:'legal',name:'法定最低調整'});
  ctx.lastResults=ctx.computeAll();
  assert.equal(ctx.lastResults.rows[0].gradeJump,true);
  assert.equal(ctx.lastResults.rows[2].gradeJump,false);
  let csv;
  ctx.download=(_,content)=>{csv=content};
  ctx.showMsg=()=>{};
  ctx.exportCSV();
  const lines=csv.split('\r\n');
  const header=lines.find(s=>s.startsWith('員工代號,'));
  const rows=lines.slice(lines.indexOf(header)+1);
  assert.equal(header.split(',').length,25);
  assert.equal(rows.length,3);
  const validate = (name, val) => assert.equal(rows[0].split(',')[header.split(',').indexOf(name)],String(val));
  const c=ctx.lastResults.rows[0].c27;
  validate('2027員工勞保+就保自付',c.eLabor+c.eEmp);
  assert.match(csv,/2027 健保暫估/);
  assert.match(csv,/50,600/);
  for (const standalone of [false,true]) {
    const report=ctx.reportHTML(standalone);
    assert.match(report,/2027 健保暫估/);
    assert.match(report,/50,600/);
    assert.ok(report.includes(ctx.fmt(c.total)));
    const diff=ctx.sum(ctx.lastResults.rows,'total','c27')-ctx.sum(ctx.lastResults.rows,'total','c26');
    assert.ok(report.includes(ctx.fmtSigned(diff*12)));
  }
});
