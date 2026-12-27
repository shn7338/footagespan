import {compute} from './lib/plan.mjs';
import {config,examples,row,encodePlan} from './lib/examples.mjs';
import {render,compare,fmt,timeline,arrayComparison} from './lib/output.mjs';
const $=id=>document.getElementById(id);
const task=$('inputs').dataset.task, grouped=task==='plan', charted=grouped||task==='upgrade';
const output=$('result'), notice=$('status');
const value=id=>$(id).valueAsNumber;
const fields=config[task].map(f=>f[0]);
const groupData=()=>Array.from(document.querySelectorAll('.row'),(_,i)=>({count:value('count'+i),mbps:value('mbps'+i),hours:value('hours'+i)}));
function rows(groups){
 $('groups').innerHTML=groups.map(row).join('');
 $('add').disabled=groups.length>=12;
 for (const b of $('groups').querySelectorAll('button')) b.disabled=groups.length===1;
}
function load(input){
 compute[task](input);
 for(const key of fields) $(key).value=input[key];
 if(grouped)rows(input.groups);
}
const capture=()=>({...Object.fromEntries(fields.map(k=>[k,value(k)])),...(grouped?{groups:groupData()}: {})});
let current;
function refresh(){
 notice.textContent='';
 try {
  const input=capture(), out=compute[task](input);
  output.innerHTML=render(task,input,out);
  if(charted)$('compare').innerHTML=compare(out);
  if(task==='retention')$('timeline').innerHTML=timeline(out);
  if(task==='raid')$('layouts').innerHTML=arrayComparison(out,input);
  if(grouped)$('breakdown').textContent=out.byGroupGB.map((g,i)=>'Group '+(i+1)+' · '+fmt(g)+' GB/day').join('     /     ');
  current={input,out};
 } catch(e) {
  output.innerHTML='<h2>Check your inputs</h2><p></p>';
  output.querySelector('p').textContent=e.message;
  if(charted)$('compare').textContent='';
  if(task==='retention')$('timeline').textContent='';
  if(task==='raid')$('layouts').textContent='';
  if(grouped)$('breakdown').textContent='';
  current=null;
 }
 for(const b of document.querySelectorAll('[data-export]')) b.disabled=!current;
}
function openLink(){
 let bad=false;
 if(location.hash.startsWith('#p=')) {
   try{
    if(location.hash.length>4500)throw new Error();
    const input=JSON.parse(decodeURIComponent(location.hash.slice(3)));
    load(input);
   } catch{load(examples[task]);bad=true;}
 }else load(examples[task]);
 refresh();
 if(bad)notice.textContent='This link could not be read. Showing the example instead.';
}
openLink();
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#p='))openLink()});
function edit(){
 if(location.hash.startsWith('#p='))history.replaceState(null,'',location.pathname+location.search);
 refresh();
}
$('inputs').oninput=edit;
$('inputs').onsubmit=e=>e.preventDefault();
$('reset').onclick=()=>{load(examples[task]);edit();};
if(grouped){
 $('add').onclick=()=>{const a=groupData();rows([...a,{count:1,mbps:4,hours:24}]);$('count'+a.length).focus();edit()};
 $('groups').onclick=e=>{const id=e.target.dataset.remove;if(id===undefined)return;rows(groupData().filter((_,i)=>i!==+id));edit()};
}
$('copy').onclick=async ()=>{
 const url=location.origin+encodePlan(task,current.input);
 try {await navigator.clipboard.writeText(url); notice.textContent='Plan link copied. It includes the numbers you entered.';}
 catch {notice.textContent='Copy this link: '+url;}
};
$('print').onclick=()=>window.print();
$('csv').onclick=()=>{
 const {out,input}=current;
 const lines=[['Field','Value'],...fields.map(k=>[k,input[k]]),...Object.entries(out).filter(([,v])=>typeof v==='number'||typeof v==='boolean')];
 if(grouped)lines.push([],['Cameras','Mbps each','Hours per day','GB per day'],...input.groups.map((g,i)=>[g.count,g.mbps,g.hours,out.byGroupGB[i]]));
 if(charted)lines.push([],['Capacity TB','Estimated days','Fits target'],...out.options.map(o=>[o.tb,o.days,o.enough]));
 if(out.layouts){
  const columns=Object.keys(out.layouts[0]);
  lines.push([],columns,...out.layouts.map(r=>columns.map(c=>r[c])));
 }
 if(out.bands)lines.push(['fit',out.fit],[],['Age from','Age until','Rules','Min %','Max %','Min GB','Max GB'],...out.bands.map(b=>[b.start,b.end,b.rules.join(' + '),b.lowPct,b.highPct,b.lowGB,b.highGB]));
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
 a.download='footagespan-'+task+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};

