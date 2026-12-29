const {chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=''+(process.argv[3]||'/home/user/talent')+'',T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
let n=0,bad=[];const ok=(c,m)=>{n++;if(!c)bad.push(m)};
(async()=>{let up=true;const cache={};
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0].replace(/^\/Talent/,'');if(p.endsWith('/'))p+='index.html';const f=D+p;if(!up)return q.socket.destroy();try{const b=cache[f]??=fs.readFileSync(f);r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(b)}catch(e){r.writeHead(404);r.end()}}).listen(8123);
const U='http://localhost:8123/Talent/';const b=await chromium.launch();
const M={};for(const f of [0])require('vm').runInThisContext(fs.readFileSync(D+'/data/core.js','utf8').replace(/const /g,'var ')+fs.readFileSync(D+'/data/modules.js','utf8').replace('const M=','var MM='));
const keys=MODULES.flatMap(m=>MM[m.id].rails.map((r,i)=>m.id+'-'+(i+1)));
const routes=['home','now','practice','books','clashes','about',...MODULES.map(m=>'m-'+m.id)];
for(const [w,fs1] of [[360,1],[360,5],[412,1],[720,3],[1180,3]]){const c=await b.newContext({viewport:{width:w,height:800},hasTouch:w<720});const g=await c.newPage();g.on('pageerror',e=>bad.push('err '+e));g.on('console',m=>m.type()==='error'&&bad.push('console '+m.text()));
 await g.addInitScript(s=>localStorage.setItem('tp_fs',s),fs1);await g.goto(U);
 const all=[...routes,...(w===360?keys.map(k=>'do-'+k):[])];
 for(const r of all){await g.evaluate(h=>{location.hash=h},r);await g.waitForFunction(h=>location.hash==='#'+h,r);await g.waitForTimeout(8);
  if(r[0]==='m')await g.click('[data-all="1"]');if(r==='now')await g.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
  const x=await g.evaluate(()=>{const W=innerWidth,o=[...document.querySelectorAll('main *,nav *,header *')].filter(e=>!e.closest('.scroll')&&!e.closest('svg')&&e.getBoundingClientRect().right>W+1&&e.offsetParent).map(e=>e.tagName+'.'+e.className+':'+e.textContent.slice(0,40));
   const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);const small=[...document.querySelectorAll('button,.pill')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).map(e=>e.textContent.slice(0,30));
   const txt=document.body.innerText;const fig=[...document.querySelectorAll('svg.fig')].flatMap(s=>{const v=s.viewBox.baseVal;return [...s.querySelectorAll('text')].filter(t=>{const b=t.getBBox();return b.x<0||b.x+b.width>v.width||b.y<0||b.y+b.height>v.height+1}).map(t=>t.textContent)});
   return{sw:document.documentElement.scrollWidth-W,o:o.slice(0,3),dup:ids.length-new Set(ids).size,small:small.slice(0,3),u:/undefined|NaN|\[object/.test(txt),fig,h1:document.querySelectorAll('h1').length,q:/["]/.test(txt),links:[...document.querySelectorAll('main a[href^="#"]')].map(a=>a.getAttribute('href').slice(1))}});
  const t=w+'/'+fs1+' '+r;ok(x.sw<=0,t+' scroll '+x.sw);ok(!x.o.length,t+' over '+x.o);ok(!x.dup,t+' dup');ok(!x.small.length,t+' small '+x.small);ok(!x.u,t+' undef');ok(!x.fig.length,t+' fig '+x.fig);ok(r==='home'||x.h1===1,t+' h1');ok(!x.q,t+' straight quote');
  const known=l=>routes.includes(l)||keys.includes(l.replace(/^(do|r)-/,''))||/^now-/.test(l)&&MODULES.some(m=>'now-'+m.id===l)||/^b-/.test(l);ok(x.links.every(known),t+' links '+x.links.filter(l=>!known(l)));
  if([360,1180].includes(w)&&fs1!==5&&['home','now','do-pressure-4','practice','about'].includes(r)){if(r==='now')await g.evaluate(()=>document.querySelectorAll('details').forEach((d,i)=>d.open=i===8));await g.screenshot({path:`/tmp/w/s-${w}-${r}.png`})}
 }await c.close()}
// behaviour
{const c=await b.newContext({viewport:{width:412,height:860}});await c.grantPermissions(['clipboard-read','clipboard-write']);const g=await c.newPage();g.on('pageerror',e=>bad.push('err '+e));await g.goto(U);
 await g.click('.find');await g.waitForSelector('.sit');ok(await g.locator('.sit').count()===12,'12 situations');
 await g.locator('.sit summary').nth(8).click();await g.locator('#now-plateau a').first().click();await g.waitForSelector('.steps');ok((await g.locator('h1').innerText()).includes('Expect it'),'card');
 await g.click('.save');ok((await g.locator('.save').innerText()).trim()==='Saved','saved');
 await g.click('[data-field="Business"]');ok((await g.locator('[data-fl]').innerText())===MM.plateau.rails[0].lens.Business,'field');
 await g.goBack();await g.waitForSelector('.sit');ok(await g.locator('#now-plateau').getAttribute('open')!==null,'stays open');ok(await g.locator('.row.mv[href="#do-plateau-1"]').count()===2,'saved listed');
 await g.fill('#q','nervous');ok(await g.locator('#res a').count()>0,'search nervous');await g.fill('#q','zzzz');ok((await g.locator('#res').innerText()).includes('Nothing'),'empty search');await g.fill('#q','"let\'s try it"');await g.fill('#q',"let's try");ok(await g.locator('#res a').count()>0,'apostrophe search');
 await g.goto(U+'#do-habit-1');await g.waitForSelector('[data-drill]');await g.click('[data-drill]');await g.waitForSelector('[data-tick]');await g.click('[data-tick]');ok((await g.locator('[data-tick]').innerText())==='Done today','tick');ok((await g.locator('main').innerText()).includes('1 day in a row'),'streak');
 await g.goto(U+'#do-session-4');await g.waitForSelector('.steps');await g.click('[data-drill]');await g.waitForSelector('#f-k');ok(await g.locator('#f-k').inputValue()==='session-4','drill preset');await g.fill('#f-skill','Contract');await g.fill('#f-chunk','Offer');await g.click('[data-start]');
 for(const x of [1,1,1,0,1,1,0,1])await g.click(`[data-rep="${x}"]`);ok((await g.locator('.say').innerText()).startsWith('Sweet spot'),'zone');await g.reload();ok((await g.locator('.score').innerText()).includes('8'),'survives reload');
 await g.fill('#nx','Counter-offer');await g.click('[data-save]');await g.waitForSelector('.log');ok(await g.locator('#f-chunk').inputValue()==='Counter-offer','next chunk carried');
 await g.locator('main details summary').click();await g.click('[data-copy]');const bk=await g.locator('#bk').inputValue();ok(JSON.parse(bk).log.length===1,'backup');
 const c2=await b.newContext();const h=await c2.newPage();await h.goto(U+'#practice');await h.locator('main details summary').click();await h.fill('#bk','junk');await h.click('[data-restore]');ok((await h.locator('#bkm').innerText()).includes('Nothing was changed'),'bad restore');await h.fill('#bk',bk);await h.click('[data-restore]');ok((await h.locator('#bkm').innerText()).startsWith('Added 1 session'),'restore');ok(await h.locator('.log').count()===1&&await h.locator('[data-tick]').count()===1,'restored rows');await c2.close();
 for(let i=0;i<2;i++)await g.click('[data-del]');ok(await g.locator('.log').count()===0,'delete');
 await g.goto(U+'#r-coach-5');await g.waitForSelector('#r-coach-5');ok(await g.locator('#rb-5').isVisible(),'rail opens');await g.click('[data-fork="spar"]');await g.click('[data-line="0"]');ok(await g.locator('#ans-0').isVisible(),'spar');await g.click('[data-fork="explore"]');
 const f=await g.evaluate(async()=>{await document.fonts.ready;return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)});ok(f.some(x=>/Inter/.test(x))&&f.some(x=>/Cormorant/.test(x)),'fonts '+f);
 await g.evaluate(()=>navigator.serviceWorker.ready);await g.waitForTimeout(800);up=false;const p=await c.newPage();await p.goto(U+'#do-cues-1').catch(e=>bad.push('offline '+e));ok(await p.locator('.steps').count()===1,'offline');up=true;
{const i=await c.newPage();await i.goto(U+'#about');const fire=o=>i.evaluate(o=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{};e.userChoice=Promise.resolve({outcome:o});dispatchEvent(e)},o);
 await fire('dismissed');await i.click('[data-install]');await i.waitForFunction(()=>document.getElementById('inst').textContent.startsWith('Not installed'));n++;await fire('accepted');await i.click('[data-install]');await i.waitForFunction(()=>document.getElementById('inst').textContent.startsWith('Installing'));n++;await i.evaluate(()=>dispatchEvent(new Event('appinstalled')));ok((await i.locator('#inst').innerText()).includes('reports that Talent is installed'),'installed text');ok(await i.locator('[data-install]').count()===0,'button gone');
 const cd=await c.newCDPSession(i);ok(!(await cd.send('Page.getInstallabilityErrors')).installabilityErrors.length,'installable');ok(!(await cd.send('Page.getAppManifest')).errors.length,'manifest')}
 // single file
 const s=await c.newPage();s.on('pageerror',e=>bad.push('single '+e));await s.goto('file://'+process.argv[2]+'#do-cues-1');ok(await s.locator('.steps').count()===1,'single file');}
await b.close();srv.close();console.log(n+' checks, '+bad.length+' failed');console.log([...new Set(bad)].slice(0,40).join('\n'));process.exit()})();
