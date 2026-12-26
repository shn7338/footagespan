import test from 'node:test';
import './skills/nvr-storage/scripts/check.mjs';
import assert from 'node:assert/strict';
import {plan,upgrade,bitrate,motion,budget} from './lib/plan.mjs';
import {examples as e} from './lib/examples.mjs';
import {ceilTB,render} from './lib/output.mjs';
test('capacity ceil to GB resists floating point noise',()=>{
 const html=render('plan',e.plan,plan(e.plan));
 assert.match(html,/6\.12 TB/);assert.match(html,/Add 2\.12 TB/);
 assert.equal(ceilTB(6.120001),6.121);
});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b);
test('deduct fixed cameras and extra tracks before allocating main video',()=>{
  assert.equal(budget(e.budget).safeKbps,2037);
  assert.equal(budget({...e.budget,extraKbps:512}).safeKbps,1525);
  assert.equal(budget({...e.budget,fixedGB:250}).deficitGB,10);
  assert.equal(budget({...e.budget,fixedGB:250}).safeKbps,0);
  assert.throws(()=>budget({...e.budget,count:0}));
});
test('inverse budget never allocates more than the space available',()=>{
  for(let count=1;count<=100;count++) {
    const input={...e.budget,count,hours:count%24+1,extraKbps:64};
    const b=budget(input);
    const used=n=>b.committedGB+count*n/1000*input.hours*0.45;
    assert.ok(used(b.safeKbps)<=b.dailyGB+1e-9);
    assert.ok(used(b.safeKbps+1)>b.dailyGB);
  }
});
test('4 Mbps 24h in decimal GB',()=>close(plan({...e.plan,groups:[{count:1,mbps:4,hours:24}]}).dailyGB,43.2));
test('mixed cameras',()=>{const p=plan(e.plan);close(p.dailyGB,183.6);close(p.neededTB,6.12);close(p.days,3600/183.6);assert.equal(p.options.find(o=>o.enough).tb,8);assert.equal(p.meetsGoal,false)});
test('history estimate carries overhead only once',()=>{close(upgrade(e.upgrade).days,32); close(upgrade({...e.upgrade,changePct:25}).days,25.6)});
test('event padding and saturation',()=>{close(motion(e.motion).dailyGB,3);close(motion({...e.motion,events:2000}).dailyGB,43.2)});
test('extra stream',()=>close(bitrate(e.bitrate).mbps,4.512));
test('empty and bad inputs rejected',()=>{for(const groups of [[],null,...[NaN,-1,0,1.1,1001,'2'].map(count=>[{...e.plan.groups[0],count}])]) assert.throws(()=>plan({...e.plan,groups}));assert.throws(()=>plan({...e.plan,reservePct:100}));assert.throws(()=>bitrate({...e.bitrate,seconds:0}));assert.throws(()=>upgrade({...e.upgrade,changePct:-100}));});
test('round-trip capacity for 500 plans',()=>{for(let i=1;i<=500;i++){
 const data={...e.plan,goalDays:i,reservePct:i%76,groups:[{count:i%20+1,mbps:i%10+1,hours:i%23+1}]};
 const p=plan({...data,capacityTB:plan(data).neededTB});
 close(p.days,i);assert.ok(p.meetsGoal);close(p.options.find(o=>o.tb===p.capacityTB).days,i)
}});

