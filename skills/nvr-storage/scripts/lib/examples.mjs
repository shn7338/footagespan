export const examples = {
  raid:{count:6,futureCount:14,mbps:6,futureMbps:6,hours:24,goalDays:30,driveTB:12,reservePct:10},
  retention:{count:6,mbps:5,capacityTB:2.5,reservePct:10,continuousDays:2,motionDays:10,motionPct:30,alertDays:45,alertPct:4,detectionDays:21,detectionPct:6},
  budget: {capacityTB:8,goalDays:30,reservePct:10,fixedGB:108,count:6,hours:24,extraKbps:0},
  plan: {capacityTB:4,goalDays:30,reservePct:10,groups:[{count:4,mbps:4,hours:24},{count:2,mbps:2,hours:6}]},
  upgrade: {oldTB:2,observedDays:8,newTB:8,goalDays:30,changePct:0},
  motion: {events:100,clipSeconds:45,paddingSeconds:15,windowHours:24,mbps:4},
  bitrate: {sizeMB:300,seconds:600,extraKbps:512}
};
export const field=(id,label,value,min,max,step='any',unit='')=>`<label>${label}<span class="entry"><input id="${id}" name="${id}" type="number" inputmode="${step===1?'numeric':'decimal'}" value="${value}" min="${min}" max="${max}" step="${step}" required>${unit?'<span>'+unit+'</span>':''}</span></label>`;
export function row({count,mbps,hours},i){
 return `<div class="row" data-i="${i}"><span class="groupid" aria-hidden="true">${String(i+1).padStart(2,'0')}</span>${field('count'+i,'Cameras',count,1,1000,1)}${field('mbps'+i,'Mbps each',mbps,.001,1000)}${field('hours'+i,'Hours/day',hours,.001,24)}<button type="button" data-remove="${i}" aria-label="Remove group ${i+1}" title="Remove group ${i+1}">×</button></div>`;
}
export const config={
 raid:[['count','Cameras now',1,1000,1],['futureCount','Future total',1,1000,1],
  ['mbps','Each now',.001,1000,'any','Mbps'],['futureMbps','Future average',.001,1000,'any','Mbps'],
  ['hours','Saved each day',.001,24,'any','h'],['goalDays','Target',1,3650,1,'days'],
  ['driveTB','Each drive',.001,10000,'any','TB'],['reservePct','Reserve',0,90,'any','%']],
 retention:[['count','Cameras',1,1000,1],['mbps','Each camera',.001,1000,'any','Mbps'],
  ['capacityTB','Disk space',.001,10000,'any','TB'],['reservePct','Reserve',0,90,'any','%'],
  ['motionDays','Motion',0,3650,1,'days'],['motionPct','Motion share',0,100,'any','%'],
  ['alertDays','Alerts',0,3650,1,'days'],['alertPct','Alert share',0,100,'any','%'],
  ['detectionDays','Detections',0,3650,1,'days'],['detectionPct','Detection share',0,100,'any','%'],
  ['continuousDays','All footage, including quiet hours',0,3650,1,'days']],
 budget:[['capacityTB','Disk space',.001,10000,'any','TB'],['goalDays','Target',1,3650,1,'days'],['reservePct','Reserve',0,90,'any','%'],['fixedGB','Other cameras',0,10000000,'any','GB/day'],['count','Cameras to size',1,1000,1],['hours','Saved hours each',.001,24,'any','h/day'],['extraKbps','Extra tracks per new camera',0,100000,'any','kbps']],
 plan:[['capacityTB','Disk space',.001,10000,'any','TB'],['goalDays','Target',1,3650,1,'days'],['reservePct','Reserve',0,90,'any','%']],
 upgrade:[['oldTB','Current storage',.001,10000,'any','TB'],['observedDays','Oldest footage',.01,3650,'any','days'],['newTB','Proposed storage',.001,10000,'any','TB'],['goalDays','Target',1,3650,1,'days'],['changePct','Change in daily recording volume',-95,1000,'any','%']],
 motion:[['events','Events per day',1,86400,1],['clipSeconds','Time per event',.1,86400,'any','sec'],['paddingSeconds','Pre + post roll',0,86400,'any','sec'],['windowHours','Active window',.001,24,'any','h'],['mbps','Total saved bitrate per camera',.001,1000,'any','Mbps']],
 bitrate:[['sizeMB','Original clip size',.001,10000000,'any','MB'],['seconds','Clip length',1,604800,'any','sec'],['extraKbps','Extra streams saved separately',0,100000,'any','kbps']]
};
export const path={plan:'/',upgrade:'/nvr-upgrade',motion:'/motion-recording',bitrate:'/clip-bitrate',budget:'/recording-budget',retention:'/frigate-storage-calculator',raid:'/nvr-raid-calculator'};
export const encodePlan=(task,input)=>path[task]+'#p='+encodeURIComponent(JSON.stringify(input));
