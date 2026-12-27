import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {examples,field,row,config,path} from './lib/examples.mjs';
import {compute} from './lib/plan.mjs';
import {render,compare,timeline,arrayComparison} from './lib/output.mjs';
import {copy,pages,links,repo} from './lib/content.mjs';
import './lib/pages.mjs';
const origin='https://footagespan.pages.dev';
const save=(name,s)=>writeFileSync('dist/'+name,s);
mkdirSync('dist/lib',{recursive:true});
for(const name of ['client.mjs','lib/output.mjs','mark.svg','device.svg','style.css'])copyFileSync(name,'dist/'+name);
for(const name of ['lib/examples.mjs','lib/plan.mjs'])copyFileSync('skills/nvr-storage/scripts/'+name,'dist/'+name);
const pub=process.env.PUBLISHER,slot=process.env.AD_SLOT;
if(pub&&!/^pub-\d{16}$/.test(pub))throw Error('Invalid publisher format');
if(slot&&(!pub||!/^\d{10}$/.test(slot)))throw Error('Invalid unit format');
if(pub) save('ads.txt','google.com, '+pub+', DIRECT, f08c47fec0942fa0\n');
const gsc=process.env.SITE_FILE;
if(gsc&&/^google[a-f0-9]+\.html$/.test(gsc))save(gsc,'google-site-verification: '+gsc);
const indexToken=process.env.INDEX_FILE;
if(indexToken&&/^[a-f0-9]{32}$/.test(indexToken))save(indexToken+'.txt',indexToken);
const ad=slot?`<aside class="ad"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="ca-${pub}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></aside>`:'';
function layout(url,title,lead,main,task='',noindex=false){
 const names={plan:'Storage',upgrade:'Upgrade',motion:'Motion',bitrate:'Bitrate',budget:'Budget',retention:'Frigate',raid:'RAID'};
 const nav=Object.entries(names).map(([k,n])=>`<a href="${path[k]}" aria-label="${n} · ${links[k]}" ${url===path[k]?'aria-current="page"':''}>${n}</a>`).join('');
 const adsAllowed=!!task||['/four-cameras','/missing-days','/recording-budget'].includes(url);
 const meta=task?{name:copy[task].heading,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}}:{name:title};
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replaceAll('&','&amp;')} | FootageSpan</title>
<meta name="description" content="${lead}"><meta name="theme-color" content="#112d2b">
${noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${origin+url}">`}
<meta property="og:title" content="${title}"><meta property="og:url" content="${origin+url}"><meta property="og:description" content="${lead}"><meta property="og:type" content="website">
<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css">
${pub?`<meta name="google-adsense-account" content="ca-${pub}">`:''}
${adsAllowed&&slot?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${pub}" crossorigin="anonymous"></script>`:''}
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':task?'WebApplication':'WebPage',url:origin+url,description:lead,...meta})}</script></head>
<body><a href="#main" class="skip">Skip to content</a>
<header><div class="wrap"><a class="brand" href="/"><img src="/mark.svg" width="34" height="34" alt="">FootageSpan</a><nav aria-label="Calculators">${nav}</nav><a class="method" href="/about">Method ↗</a></div></header>
<main id="main" class="wrap">${main}${adsAllowed?ad:''}</main>
<footer><div class="wrap"><b>FootageSpan</b><a href="/about">About &amp; contact</a><a href="/privacy">Privacy</a><a href="/sponsor">Sponsor</a><a href="${repo}">GitHub ↗</a><a href="/tools.json">Tools JSON</a></div></footer>
${task?'<script type="module" src="/client.mjs"></script>':''}</body></html>`;
}
const guideList=url=>`<aside class="related"><span class="eyebrow">More to explore</span>${Object.entries(links).filter(([k])=>(path[k]||k)!==url).map(([k,n])=>`<a href="${path[k]||k}">${n} <span>↗</span></a>`).join('')}<a href="/about">Sources &amp; method <span>↗</span></a></aside>`;
const tools=[];
for(const [task,c] of Object.entries(copy)){
 const url=path[task],input=examples[task],out=compute[task](input),home=task==='plan';
 const fields=config[task].map(([k,l,...args])=>field(k,l,input[k],...args)).join('');
 const group=home?`<div id="groups">${input.groups.map(row).join('')}</div><button id="add" type="button">＋ Add group</button><p id="breakdown"></p><hr><h3>Storage &amp; retention</h3>`:'';
 const main=`<section class="hero"><div><h1>${c.heading}</h1><p>${c.lead}</p></div><img width="290" height="130" alt="" src="/device.svg"></section>
 <noscript>These are example results. Enable JavaScript to update them or use the offline CLI.</noscript>
 <section class="work"><form id="inputs" class="card" data-task="${task}">
 <div class="top"><h2>${c.form}</h2><button id="reset" type="button">Reset example</button></div>
 <p>${c.hint}</p>${group}<div class="fields ${home?'trio':''}">${fields}</div><p class="note">${c.note}</p>
 </form>
 <div class="summary"><section id="result" aria-live="polite" aria-label="Calculation result">${render(task,input,out)}</section>
 <div class="actions"><button id="copy" data-export>Copy plan link</button><button id="csv" data-export>Save CSV</button><button id="print" data-export>Print</button></div><span id="status" role="status"></span></div></section>
 ${out.options?`<section class="card" id="compare">${compare(out)}</section>`:''}
 ${out.bands?`<section class="card" id="timeline">${timeline(out)}</section>`:''}
 ${out.layouts?`<section class="card" id="layouts">${arrayComparison(out,input)}</section>`:''}
 ${home?'<div class="sponsorlink" id="sponsorship"><a href="/sponsor">Sponsor this calculator ↗</a></div>':''}
 <div class="read"><article>${c.article}</article>${guideList(url)}</div>`;
 save(url==='/'?'index.html':url.slice(1)+'.html',layout(url,c.title,c.lead,main,task));
 tools.push({task,url:origin+url,description:c.lead,example:input,output:Object.fromEntries(Object.entries(out).filter(([k])=>k!=='options')),inputs:config[task].map(([key,label,min,max,step,unit])=>({key,label,min,max,integer:step===1,unit})),...(home?{groups:'1–12 groups of {count: integer 1–1000, mbps: 0.001–1000, hours: 0.001–24}'}:{})});
}
for(const [url,c] of Object.entries(pages)){
 save(url.slice(1)+'.html',layout(url,c.title,c.lead,`<div class="read solo"><article><h1>${c.title}</h1><p class="intro">${c.lead}</p>${c.body}</article>${guideList(url)}</div>`));
}
save('404.html',layout('/404','Page not found','Open the NVR storage calculator.','<article class="solo"><h1>Page not found</h1><p><a href="/">Return to the calculator →</a></p></article>','',true));
const urls=[...Object.values(path),...Object.keys(pages)];
save('tools.json',JSON.stringify({version:1,repository:repo,units:'decimal MB, GB, TB and Mbps',limits:'Estimates only. No network, hardware or retention policy check. No footage or device credentials required.',tools},null,2));
save('robots.txt',`User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`);
save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u=>'<url><loc>'+origin+u+'</loc></url>').join('\n')}
</urlset>`);
save('llms.txt',`# FootageSpan
> Calculate security camera recording time, NVR disk size, and upgrades. Decimal units. Never submit footage or device credentials.

${tools.map(t=>'- ['+t.task+']('+t.url+'): '+t.description).join('\n')}
- [Machine-readable examples and limits](${origin}/tools.json)
- [Local CLI](${repo})
- [Method and limitations](${origin}/about)
`);
save('_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/*.mjs
  Content-Type: text/javascript; charset=utf-8
`);
console.log(urls.length+' canonical pages built');

