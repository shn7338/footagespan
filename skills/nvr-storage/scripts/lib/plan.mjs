// TB and GB use the decimal units on a drive label. Rates include all saved streams.
export function numberIn(value, min, max, label, whole = false) {
  if (!Number.isFinite(value) || value < min || value > max || (whole && !Number.isInteger(value))) {
    throw new RangeError(`${label} must be ${whole ? 'a whole number ' : ''}between ${min} and ${max}.`);
  }
  return value;
}
const disk = n => numberIn(n, 0.001, 10000, 'Storage in TB');
const target = n => numberIn(n, 1, 3650, 'Target days', true);
const fraction = n => 1 - numberIn(n, 0, 90, 'Reserve') / 100;
const sizes = [1,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,36,40,48,64,80,96,128,192,256];
function summary(dailyGB, capacityTB, goalDays, available, extra) {
  const usableGB = disk(capacityTB) * 1000 * available;
  const days = usableGB / dailyGB;
  const neededTB = dailyGB * target(goalDays) / (available * 1000);
  const options = [...new Set([...sizes,capacityTB])].sort((a,b)=>a-b).map(tb => ({
    tb, days: tb * 1000 * available / dailyGB, enough: tb + 1e-10 >= neededTB
  }));
  return { dailyGB, capacityTB, usableGB, days, goalDays, neededTB,
    meetsGoal: capacityTB + 1e-10 >= neededTB, options, ...extra };
}
export function plan({groups,capacityTB,goalDays,reservePct}) {
  if (!Array.isArray(groups) || !groups.length || groups.length>12) throw new RangeError('Use 1 to 12 groups.');
  let concurrentMbps=0, totalCameras=0;
  const byGroupGB = groups.map(({count,mbps,hours},i) => {
    const name='Group '+(i+1)+' · ';
    numberIn(count,1,1000,name+'cameras',true);
    numberIn(mbps,0.001,1000,name+'Mbps per camera');
    numberIn(hours,0.001,24,name+'saved hours per day');
    concurrentMbps += count*mbps;
    totalCameras += count;
    return count*mbps*hours*3600/8/1000;
  });
  const dailyGB=byGroupGB.reduce((s,x)=>s+x,0);
  return summary(dailyGB, capacityTB, goalDays, fraction(reservePct),
    {byGroupGB,concurrentMbps,totalCameras, continuousGB:concurrentMbps*10.8});
}
// Observation includes existing overhead. Use the same capacity convention on both disks.
export function upgrade({oldTB,observedDays,newTB,goalDays,changePct}) {
  const observed=numberIn(observedDays,0.01,3650,'Observed days');
  const factor=1+numberIn(changePct,-95,1000,'Change in write load')/100;
  const dailyGB=disk(oldTB)*1000/observed * factor;
  return summary(dailyGB,newTB,goalDays,1,{observedDays,oldTB,factor});
}
export function bitrate({sizeMB,seconds,extraKbps}) {
  const mainMbps=numberIn(sizeMB,0.001,10000000,'Sample size')*8/
    numberIn(seconds,1,604800,'Duration');
  const mbps=mainMbps+numberIn(extraKbps,0,100000,'Additional kbps')/1000;
  return {mainMbps,mbps,dailyGB:mbps*10.8};
}
export function motion({events,clipSeconds,paddingSeconds,windowHours,mbps}) {
  const window=numberIn(windowHours,0.001,24,'Scheduled hours');
  const raw=numberIn(events,1,86400,'Events',true)*(numberIn(clipSeconds,0.1,86400,'Clip duration')+
    numberIn(paddingSeconds,0,86400,'Extra seconds'))/3600;
  const hours=Math.min(window,raw);
  const rate=numberIn(mbps,0.001,1000,'Mbps');
  return {hours,capped:raw>window,dailyGB:hours*rate*0.45,continuousGB:rate*window*0.45,
    busyGB:Math.min(window,raw*2)*rate*0.45};
}
// Deduct existing daily commitments first. Saved audio and low-rate tracks
// count for the same hours as each new main stream in this budget.
export function budget({capacityTB,goalDays,reservePct,fixedGB,count,hours,extraKbps}) {
  const dailyGB=disk(capacityTB)*1000*fraction(reservePct)/target(goalDays);
  numberIn(fixedGB,0,10000000,'Other recordings in GB per day');
  numberIn(count,1,1000,'Cameras',true);
  numberIn(hours,0.001,24,'Saved hours per camera');
  const extraMbps=numberIn(extraKbps,0,100000,'Extra kbps per camera')/1000;
  const costPerMbps=count*hours*0.45;
  const committedGB=fixedGB+extraMbps*costPerMbps;
  const remainingGB=Math.max(0,dailyGB-committedGB);
  const mainMbps=remainingGB/costPerMbps;
  const safeKbps=Math.floor(Number((mainMbps*1000).toPrecision(14)));
  return {dailyGB,committedGB,remainingGB,mainMbps,safeKbps,
    deficitGB:Math.max(0,committedGB-dailyGB)};
}
// Each retained segment consumes space once. For unknown intersections the
// union is between the largest single share and the sum capped at 100%.
export function retention(input) {
  const {count,mbps,capacityTB,reservePct,continuousDays}=input;
  const fullDayGB=numberIn(count,1,1000,'Cameras',true)*numberIn(mbps,0.001,1000,'Mbps')*10.8;
  const usableFraction=fraction(reservePct);
  const policies=[['Continuous',numberIn(continuousDays,0,3650,'Continuous days',true),100]];
  for(const type of ['motion','alert','detection']){
    const title=type[0].toUpperCase()+type.slice(1);
    policies.push([title,numberIn(input[type+'Days'],0,3650,title+' days',true),
      numberIn(input[type+'Pct'],0,100,title+' share')]);
  }
  const ends=[...new Set(policies.map(([,days])=>days).filter(Boolean))].sort((a,b)=>a-b);
  let start=0, lowGB=0, highGB=0;
  const bands=ends.map(end=>{
    const active=policies.filter(([,days,pct])=>days>=end && pct>0);
    const lowPct=Math.max(0,...active.map(([, ,p])=>p));
    const highPct=Math.min(100,active.reduce((s,[, ,p])=>s+p,0));
    const volume=(end-start)*fullDayGB/100;
    const band={start,end,rules:active.map(([name])=>name),lowPct,highPct,lowGB:volume*lowPct,highGB:volume*highPct};
    lowGB+=band.lowGB;
    highGB+=band.highGB;
    start=end;
    return band;
  });
  const usableGB=disk(capacityTB)*1000*usableFraction;
  const minTB=lowGB/usableFraction/1000, maxTB=highGB/usableFraction/1000;
  const fit=highGB===0?'empty':usableGB+1e-8>=highGB?'fits':usableGB+1e-8<lowGB?'short':'overlap';
  return {fullDayGB,usableGB,lowGB,highGB,minTB,maxTB,fit,bands};
}
// Each row is a separate equal-drive array. A capacity comparison says
// nothing about whether an existing recorder can change layouts in place.
export function raid({count,futureCount,mbps,futureMbps,hours,driveTB,goalDays,reservePct}) {
  numberIn(count,1,1000,'Current cameras',true);
  numberIn(futureCount,count,1000,'Total cameras after expansion',true);
  numberIn(mbps,0.001,1000,'Current Mbps per camera');
  numberIn(futureMbps,0.001,1000,'Future average Mbps per camera');
  numberIn(hours,0.001,24,'Saved hours per day');
  const available=fraction(reservePct);
  const nowGB=count*mbps*hours*0.45;
  const futureGB=futureCount*futureMbps*hours*0.45;
  const nowTB=nowGB*target(goalDays)/(1000*available);
  const futureTB=futureGB*goalDays/(1000*available);
  const layouts=[[2,1,1],[3,5,2],[4,5,3],[4,6,2],[4,10,2]].map(([drives,level,dataDisks])=>{
    const arrayTB=dataDisks*disk(driveTB);
    const usableGB=arrayTB*1000*available;
    // Compare before rounding anything for display, allowing only float noise.
    const fits=need=>need<=arrayTB*(1+Number.EPSILON*8);
    return {drives,level,arrayTB,usableGB,nowDays:usableGB/nowGB,futureDays:usableGB/futureGB,
      nowMinDriveTB:nowTB/dataDisks,futureMinDriveTB:futureTB/dataDisks,
      nowFits:fits(nowTB),futureFits:fits(futureTB)};
  });
  const [pair,trio,four]=layouts;
  const minimum=key=>layouts.find(l=>l[key])?.drives??null;
  return {nowGB,futureGB,nowTB,futureTB,
    minDrivesNow:minimum('nowFits'),minDrivesFuture:minimum('futureFits'),
    pairToFourTB:Math.max(pair.nowMinDriveTB,four.futureMinDriveTB),
    trioToFourTB:Math.max(trio.nowMinDriveTB,four.futureMinDriveTB),layouts};
}
export const compute={plan,upgrade,bitrate,motion,budget,retention,raid};
