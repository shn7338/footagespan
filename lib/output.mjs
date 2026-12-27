import {encodePlan} from './examples.mjs';
export const fmt=(n,p=2)=>n!==0 && Math.abs(n)<10**-p ? n.toPrecision(2) : n.toLocaleString('en-US',{maximumFractionDigits:p});
const metric=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
const primary=(v,u)=>`<div class="big">${v} <span>${u}</span></div>`;
// Discard machine noise at a whole-GB boundary before rounding up.
export const ceilTB=n=>Math.ceil(Number((n*1000).toPrecision(14)))/1000;
const dayFigure=n=>Math.floor(Number((n*100).toPrecision(14)))/100;
const daysText=n=>n>=1?fmt(dayFigure(n),2)+' days':fmt(n*24,2)+' hours';
export function render(task,data,out) {
 if(task==='raid'){
   const sizes=n=>n===null?'No fit':n+' drives';
   const {minDrivesNow:now,minDrivesFuture:later,pairToFourTB,trioToFourTB}=out;
   const selected=fmt(data.driveTB,4);
   const short=now===null||later===null;
   return `<span class="eyebrow">Minimum drives now → later</span>
    <div class="big drive-count">${now??'—'} → ${later??'—'} <span>× ${selected} TB</span></div>
    <p class="notice">${short?'A dash means none of the five layouts fits that stage. Try larger disks or a lower recording load.':'Smallest count at each stage for '+data.goalDays+' days. These are separate arrays. Check expansion support before buying.'}</p>
    <dl>${metric('Now · '+sizes(now),fmt(out.nowGB,2)+' GB/day')+metric('Later · '+sizes(later),fmt(out.futureGB,2)+' GB/day')+
      metric('2 → 4 · TB per drive',fmt(ceilTB(pairToFourTB),3))+metric('3 → 4 · TB per drive',fmt(ceilTB(trioToFourTB),3))}</dl>
    <p>Both size thresholds assume four disks in RAID 5 later. The first compares a mirror today, the second a three-drive RAID 5. Each threshold must cover both stages.</p>`;
 }
 if(task==='retention'){
   const {lowGB,highGB,minTB,maxTB,fullDayGB,usableGB,fit}=out;
   const messages={
     empty:'Your settings retain no recordings. Enter at least one positive time window with footage.',
     fits:'Your available storage covers both overlap scenarios at these rates.',
     short:'Even with maximum overlap, this disk is too small for the selected windows.',
     overlap:'This disk works only if enough segments are shared. Compare the bands below before choosing a drive.'
   };
   return `<span class="eyebrow">Upper storage estimate</span>
     ${primary(fmt(ceilTB(maxTB),3),'TB')}
     <p class="notice">${messages[fit]}</p>
     <dl>${metric('Lower size',fmt(ceilTB(minTB),3)+' TB')+metric('Disk after reserve',fmt(usableGB,2)+' GB')+
      metric('One full day',fmt(fullDayGB,2)+' GB')+metric('Overlap uncertainty',fmt(highGB-lowGB,2)+' GB')}</dl>
     <p>Video occupies ${fmt(lowGB,2)} to ${fmt(highGB,2)} GB before allowing for the ${data.reservePct}% reserve. The upper figure includes that reserve.</p>`;
 }
 if(task==='budget'){
   const {safeKbps,dailyGB,committedGB,remainingGB,deficitGB}=out;
   const msg=deficitGB>0?`Other recordings already exceed the budget by ${fmt(deficitGB,3)} GB/day. Reduce that load or add storage.`:
     safeKbps===0?'There is less than 1 kbps per camera available. Increase storage or reduce the recording load.':
     `This is the average main-stream allowance for each of the ${data.count} cameras, rounded down to a whole kbps. Check your actual average after a busy day.`;
   return `<span class="eyebrow">Main stream per camera</span>
    ${safeKbps>=1000?primary(fmt(safeKbps/1000,3),'Mbps'):primary(fmt(safeKbps),'kbps')}
    <dl>${metric('Daily budget',fmt(dailyGB,3)+' GB')+metric('Committed',fmt(committedGB,3)+' GB')+
     metric('For main streams',fmt(remainingGB,3)+' GB/day')+metric('Per camera',fmt(safeKbps)+' kbps')}</dl>
    <p>${msg}</p>`;
 }
 if(task==='motion'||task==='bitrate'){
   const motion=task==='motion';
   const mbps=motion?data.mbps:out.mbps;
   const hours=motion?out.hours:24;
   const input={capacityTB:2,goalDays:30,reservePct:10,groups:[{count:1,mbps,hours}]};
   return `<span class="eyebrow">${motion?'Daily recording time':'Combined bitrate'}</span>
    ${motion?primary(fmt(hours*60,2),'min'):primary(fmt(out.mbps,4),'Mbps')}
    <dl>${metric('Per day',fmt(out.dailyGB,3)+' GB')}
    ${motion?metric('Twice the events',fmt(out.busyGB,3)+' GB/day')+metric('Entire window',fmt(out.continuousGB,3)+' GB/day'):metric('Main clip',fmt(out.mainMbps,4)+' Mbps')+metric('30 days',fmt(out.dailyGB*30/1000,4)+' TB')}</dl>
    <p>${motion?(out.capped?'Summed clips exceed the window. The estimate is capped at the full schedule.':'Overlapping clips can reduce the total if the recorder merges them.'):'Assumes continuous recording at the sample average. Extra streams are counted once.'}</p>
    ${hours>=.001&&mbps<=1000&&mbps>=.001?`<a class="bright" href="${encodePlan('plan',input)}">Use in storage calculator →</a>`:'<p>Outside the storage calculator’s range.</p>'}`;
 }
 const p=out.days/out.goalDays;
 const missing=Math.max(0,out.neededTB-out.capacityTB);
 const notice=out.meetsGoal?`${fmt(dayFigure(Math.max(0,out.days-out.goalDays)))} days beyond your target`:`Add ${fmt(ceilTB(missing),3)} TB to reach your target`;
 const over=out.meetsGoal;
 const bars=Array.from({length:44},(_,i)=>`<i class="${(i+.5)/44<=p?'lit':''}"></i>`).join('');
 return `<div class="top"><span class="eyebrow">Estimated retention</span><span class="pill ${over?'ok':''}">${over?'On target':'Below target'}</span></div>
 ${out.days>=1?primary(fmt(dayFigure(out.days),2),'days'):primary(fmt(out.days*24,2),'hours')}
 <div class="ticks" aria-hidden="true">${bars}</div><div class="tickslabel"><span>Day 0</span><span>Target · ${out.goalDays} days</span></div>
 <dl>${metric('Daily volume',fmt(out.dailyGB)+' GB')+metric('For '+out.goalDays+' days',fmt(ceilTB(out.neededTB),3)+' TB')}
 ${task==='plan'?metric('Usable space',fmt(out.usableGB/1000,3)+' TB')+metric('All streams on',fmt(out.concurrentMbps,3)+' Mbps'):metric('Oldest footage',fmt(data.observedDays)+' days')+metric('Storage ratio',fmt(data.newTB/data.oldTB)+'×')}</dl>
 <p class="notice">${notice}.</p>`;
}
export function arrayComparison(out,input){
 const cell=(days,fits,need)=>`<div class="stage ${fits?'fits':''}"><span>${daysText(days)}</span><b>${fits?'Fits':'Short'}</b><small>Min. ${fmt(ceilTB(need),3)} TB per drive</small></div>`;
 return `<h2>What fits in four bays?</h2><p>Each drive is ${fmt(input.driveTB,4)} TB. “Fits” means enough video space for ${input.goalDays} days after the ${fmt(input.reservePct,3)}% reserve.</p>
 <div class="array-grid"><div class="array-line array-head"><span>Drives &amp; layout</span><span>Now · ${input.count} cams</span><span>Later · ${input.futureCount} cams</span></div>
 ${out.layouts.map(r=>`<div class="array-line">
  <div class="disks"><strong>${r.drives} drives · RAID ${r.level}</strong>
  <div class="bay-icons" aria-hidden="true">${Array.from({length:4},(_,i)=>`<i class="${i<r.drives?'full':''}"></i>`).join('')}</div>
  <small>${fmt(r.arrayTB,4)} TB array · ${fmt(r.usableGB/1000,4)} TB video</small></div>
  ${cell(r.nowDays,r.nowFits,r.nowMinDriveTB)}${cell(r.futureDays,r.futureFits,r.futureMinDriveTB)}
  </div>`).join('')}</div><p>Drive icons show occupied bays. Video space is the array capacity after reserve. Minimum drive sizes round up to the next GB. Verify supported layouts and per-drive limits with your recorder maker.</p>`;
}
export function timeline(out){
 const span=(lo,hi,unit)=>fmt(lo,2)+(lo===hi?'':'–'+fmt(hi,2))+unit;
 return `<h2>How much stays at each age?</h2>
 <p>Each age band counts shared segments once. The darker bar shows the minimum share, and the striped area shows where overlap matters.</p>
 <div class="retention-bands">${out.bands.map(b=>`<div class="band">
 <div><b>${b.start}–${b.end} days old</b><small>${b.rules.join(' + ')||'No clips'}</small></div>
 <div class="range" aria-hidden="true"><i style="width:${b.highPct}%"></i><i style="width:${b.lowPct}%"></i></div>
 <span>${span(b.lowPct,b.highPct,'%')}</span><strong>${span(b.lowGB,b.highGB,' GB')}</strong></div>`).join('')||'<p>No active retention windows.</p>'}</div>`;
}
export function compare(out) {
 const all=out.options;
 const effective=out.dailyGB/(10.8*out.totalCameras);
 const rate=Number(effective.toPrecision(14));
 const canCarry=out.totalCameras<=1000&&rate>=0.001&&rate<=1000;
 const arrayUrl=canCarry?encodePlan('raid',{count:out.totalCameras,futureCount:out.totalCameras,mbps:rate,futureMbps:rate,hours:24,driveTB:12,goalDays:out.goalDays,reservePct:Math.round((1-out.usableGB/1000/out.capacityTB)*1e8)/1e6}):'/nvr-raid-calculator';
 const best=all.find(o=>o.enough), current=all.find(o=>o.tb===out.capacityTB);
 const center=best??all.at(-1);
 let choices=new Set([current,center,...all.slice(Math.max(0,all.indexOf(center)-2),all.indexOf(center)+3)]);
 if (choices.size<5) for(const o of all.slice().sort((a,b)=>Math.abs(current.tb-a.tb)-Math.abs(current.tb-b.tb))) {choices.add(o); if(choices.size===5)break;}
 const rows=all.filter(o=>choices.has(o));
 const max=rows.at(-1).days;
 return `<div class="top"><h2>Compare storage sizes</h2><span class="small">${out.goalDays}-day target</span></div>
 <div class="chart">${rows.map(o=>`<div class="size ${o===current?'current':''}"><b>${fmt(o.tb,3)} TB</b><div class="bar"><i style="width:${o.days/max*100}%"></i>${out.goalDays<=max?`<span style="left:${out.goalDays/max*100}%"></span>`:''}</div><span>${daysText(o.days)}</span><small>${o===current?'Selected · ':''}${o.enough?'Fits':'Short'}</small></div>`).join('')}</div>
 <p>${best?`<b>${fmt(best.tb,3)} TB</b> is the smallest size in this comparison that reaches ${out.goalDays} days.`:'None of the compared sizes reaches the target.'} Compare capacity after RAID or mirroring. Check the recorder’s drive list, bay count and per-bay limit before buying.</p>
 <p><a href="${arrayUrl}">Compare two, three and four drives for a growing camera system →</a>${canCarry?' Uses this daily load averaged across 24 hours. Change the future count and the sample 12 TB drive size.':''}</p>
 ${out.totalCameras&&out.totalCameras<=1000?`<p><a href="${encodePlan('budget',{capacityTB:out.capacityTB,goalDays:out.goalDays,reservePct:Math.round((1-out.usableGB/1000/out.capacityTB)*1e8)/1e6,fixedGB:0,count:out.totalCameras,hours:24,extraKbps:0})}">What bitrate fits this disk if all ${out.totalCameras} cameras record 24/7? →</a></p>`:''}`;
}

