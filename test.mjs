import test from 'node:test';
import './skills/nvr-storage/scripts/check.mjs';
import assert from 'node:assert/strict';
import {plan,upgrade,bitrate,motion,budget,retention,raid} from './lib/plan.mjs';
import {examples as e} from './lib/examples.mjs';
import {ceilTB,render,arrayComparison,compare} from './lib/output.mjs';
test('capacity ceil to GB resists floating point noise',()=>{
 const html=render('plan',e.plan,plan(e.plan));
 assert.match(html,/6\.12 TB/);assert.match(html,/Add 2\.12 TB/);
 assert.equal(ceilTB(6.120001),6.121);
});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b);
test('mixed schedules transfer their daily volume and reserve without reusing post-RAID storage as a drive size',()=>{
 const p=plan(e.plan);
 const link=compare(p).match(/nvr-raid-calculator#p=([^"]+)/)[1];
 const input=JSON.parse(decodeURIComponent(link));
 const a=raid(input);
 close(a.nowGB,p.dailyGB);close(a.nowTB,p.neededTB);assert.equal(input.driveTB,12);
 assert.doesNotMatch(compare(upgrade(e.upgrade)),/nvr-raid-calculator#p=/);
});
test('expansion can be constrained by the first mirror, not the final array',()=>{
 const a=raid(e.raid);
 assert.deepEqual([a.minDrivesNow,a.minDrivesFuture],[3,4]);
 close(a.nowGB,388.8);close(a.futureGB,907.2);
 close(a.pairToFourTB,12.96);close(a.trioToFourTB,10.08);
 assert.deepEqual(a.layouts.map(r=>r.arrayTB),[12,24,36,24,24]);
 assert.deepEqual(a.layouts.map(r=>r.futureFits),[false,false,true,false,false]);
 close(a.layouts[0].nowDays,10800/388.8);close(a.layouts[2].futureDays,32400/907.2);
 assert.equal(raid({...e.raid,driveTB:16}).minDrivesNow,2);
 assert.match(arrayComparison(a,e.raid),/35.71 days/);
});
test('four-bay sizing rejects invalid camera totals, and reports no fit without forcing a size',()=>{
 for (const o of [{count:0},{futureCount:5},{futureCount:6.5},{driveTB:0},{reservePct:100},{futureMbps:0},{hours:24.01},{mbps:NaN},{goalDays:0}]) assert.throws(()=>raid({...e.raid,...o}));
 const i={...e.raid,driveTB:1};const a=raid(i);
 assert.equal(a.minDrivesNow,null);assert.equal(a.minDrivesFuture,null);
 assert.match(render('raid',i,a),/— → —/);
});
test('every layout agrees with an independent camera group at each stage and its exact disk threshold',()=>{
 for(let i=1;i<=120;i++){
  const input={...e.raid,goalDays:i,hours:i%24+1,mbps:i%8+1,futureMbps:i%17+1,reservePct:i%76};
  const out=raid(input);
  for(const [index,r] of out.layouts.entries()){
   const group=(count,mbps)=>plan({...input,capacityTB:r.arrayTB,groups:[{count,mbps,hours:input.hours}]});
   const now=group(input.count,input.mbps),future=group(input.futureCount,input.futureMbps);
   close(now.days,r.nowDays);close(future.days,r.futureDays);
   assert.equal(now.meetsGoal,r.nowFits);assert.equal(future.meetsGoal,r.futureFits);
   for(const stage of ['now','future']){
    const fits=driveTB=>raid({...input,driveTB}).layouts[index][stage+'Fits'];
    const min=r[stage+'MinDriveTB'];
    assert.ok(fits(min));assert.ok(!fits(min*(1-1e-7)));
   }
  }
 }
});
test('overlapping retention is counted once, with separate expiry dates',()=>{
 const a=retention(e.retention);
 assert.deepEqual(a.bands.map(b=>[b.start,b.end,b.lowPct,b.highPct]),[[0,2,100,100],[2,10,30,40],[10,21,6,10],[21,45,4,4]]);
 close(a.minTB,2.1672);close(a.maxTB,2.6136);assert.equal(a.fit,'overlap');
 assert.equal(retention({...e.retention,capacityTB:3}).fit,'fits');
 assert.equal(retention({...e.retention,capacityTB:2}).fit,'short');
});
test('zero windows, tied expiry, 100% cap and invalid rule values',()=>{
 const off={...e.retention,continuousDays:0,motionDays:0,alertDays:0,detectionDays:0};
 assert.equal(retention(off).fit,'empty');
 const tied=retention({...off,alertDays:8,detectionDays:8,alertPct:80,detectionPct:60});
 assert.equal(tied.bands.length,1);close(tied.highGB,8*324);close(tied.lowGB,8*324*.8);
 const all=retention({...e.retention,continuousDays:45});
 close(all.lowGB,45*324);close(all.highGB,all.lowGB);
 assert.throws(()=>retention({...e.retention,motionPct:101}));
 assert.throws(()=>retention({...e.retention,detectionDays:-1}));
});
test('retention bounds contain every union of three rules on a four-segment day',()=>{
 const bits=n=>n.toString(2).replaceAll('0','').length;
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++){
  const input={...e.retention,motionPct:bits(a)*25,detectionPct:bits(b)*25,alertPct:bits(c)*25};
  const estimate=retention(input);
  const actual=estimate.fullDayGB*(2+8*bits(a|b|c)/4+11*bits(b|c)/4+24*bits(c)/4);
  assert.ok(estimate.lowGB<=actual+1e-8&&estimate.highGB>=actual-1e-8);
 }
});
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

