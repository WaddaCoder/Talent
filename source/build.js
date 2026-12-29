/* node build.js X.Y  ->  ../site (the app) and ../Talent_and_Practice_vX.Y.html (one file) */
const fs=require('fs'),vm=require('vm'),path=require('path');
const v=process.argv[2];if(!/^\d+\.\d+$/.test(v||''))throw 'version, e.g. 1.0';
const S=__dirname,R=f=>fs.readFileSync(path.join(S,f),'utf8'),errs=[];
globalThis.M={};
for(const f of fs.readdirSync(S+'/modules').sort())if(f.endsWith('.js'))vm.runInThisContext(R('modules/'+f),{filename:f});
const core=vm.runInThisContext(R('core.js')+';({N,BOOKS,MODULES,DAILY,FIELDS,CLASHES,PEOPLE,ABOUT})');
const figs=vm.runInThisContext('(()=>{'+R('figures.js')+';return Object.keys(FIG)})()');
/* smart quotes */
const smart=s=>s.replace(/(^|[\s(\[\u2014\u201c])"/g,'$1\u201c').replace(/"/g,'\u201d').replace(/(^|[\s(\[\u2014\u201c])'/g,'$1\u2018').replace(/'/g,'\u2019');
const walk=x=>typeof x==='string'?smart(x):Array.isArray(x)?x.map(walk):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,y])=>[k,walk(y)])):x;
/* checks */
const book=id=>core.BOOKS.find(b=>b.id===id);let refs=0;
const ref=(r,w)=>{if(r===null)return;refs++;const b=Array.isArray(r)&&book(r[0]);if(!b)return errs.push(w+': bad ref '+JSON.stringify(r));
  if(b.secs?!b.secs[r[1]]:!(typeof r[1]==='number'&&b.pages.some(p=>r[1]>=p[0]&&r[1]<=p[1])))errs.push(w+': no ledger page for '+r.join(' '))};
const str=(s,w)=>{if(typeof s!=='string'||!s.trim())errs.push(w+': empty');else if(/undefined|\u2014|TODO/.test(s))errs.push(w+': '+s)};
const keys=[];
for(const m of core.MODULES){const X=M[m.id],w=m.id;if(!X){errs.push('missing '+w);continue}
  ['hero','heroBy','note'].forEach(k=>str(X[k],w+'.'+k));ref(X.heroRef,w+'.hero');
  let last=-1;X.groups.forEach(g=>{if(g[0]<=last||g[0]>=X.rails.length)errs.push(w+' groups');last=g[0]});if(X.groups[0][0]!==0)errs.push(w+' groups start');
  X.rails.forEach((r,i)=>{const k=w+'-'+(i+1);keys.push(k);['t','s','drill','ana','hook'].forEach(f=>str(r[f],k+'.'+f));
    r.claim.forEach(c=>str(c,k));r.run.forEach(c=>str(c,k));if(r.run.length<3||r.points.length<3)errs.push(k+' thin');
    r.points.forEach(p=>{str(p[0],k);ref(p[1],k)});if(!(r.goal>0))errs.push(k+' goal');
    if(Object.keys(r.lens).join()!==core.FIELDS.map(f=>f[0]).join())errs.push(k+' lens');Object.values(r.lens).forEach(c=>str(c,k));
    if(r.fig&&!figs.includes(r.fig))errs.push(k+' fig '+r.fig);
    if(r.table){r.table.rows.forEach(q=>{if(q.length!==r.table.head.length)errs.push(k+' table')});r.table.ref.forEach(q=>ref(q,k))}});
  X.boundary.rows.forEach(r=>{if(r.length!==4)errs.push(w+' boundary');ref(r[3],w+' boundary')});
  if(X.challenge.length!==3)errs.push(w+' challenge');X.challenge.forEach(c=>ref(c[2],w+' challenge'));X.caveats.forEach(c=>str(c,w))}
if(Object.keys(M).length!==core.MODULES.length)errs.push('module count');
const hooks=keys.map(k=>{const[a,b]=k.split('-');return M[a].rails[b-1].hook});if(new Set(hooks).size!==hooks.length)errs.push('duplicate hooks');
core.DAILY.forEach(k=>{if(!keys.includes(k))errs.push('daily '+k)});
core.PEOPLE.forEach(p=>ref(p[2],p[0]));core.CLASHES.forEach(c=>{ref(c.a[2],c.t);ref(c.b[2],c.t);if(c.useRef)ref(c.useRef,c.t)});
if(errs.length){console.error(errs.join('\n'));process.exit(1)}
/* icons */
const NAV=[['now','now','compass','Now'],['home','home','squares-four','Modules'],['practice','practice','timer','Practice'],['books','books','books','Books'],['clashes','clashes','scales','Clashes']];
const names=[...new Set([...core.MODULES.map(m=>m.icon),...core.FIELDS.map(f=>f[1]),...NAV.map(n=>n[2]),'star','compass'])].sort();
const ICONS=Object.fromEntries(names.map(n=>[n,R('icons/'+n+'-duotone.svg').trim()]));
const nav=NAV.map(([t,h,i,l])=>`<a data-tab="${t}" href="#${h}"><span class="ic" aria-hidden="true">${ICONS[i]}</span>${l}</a>`).join('');
const dataJs=`const VERSION='${v}';\n`+R('core.js'),modJs='const M='+JSON.stringify(walk(M),null,1)+';\n',iconJs='/* Phosphor Icons 2.1.1, MIT, copyright 2023 Phosphor Icons. See icons/LICENSE.txt */\nconst ICONS='+JSON.stringify(ICONS,null,1)+';\n';
const html=R('index.html').replace('<!--NAV-->',()=>nav);
const FONT=[['Inter','normal','100 900','inter-latin-wght-normal','l'],['Inter','normal','100 900','inter-latin-ext-wght-normal','e'],['Cormorant Garamond','normal','300 700','cormorant-garamond-latin-wght-normal','l'],['Cormorant Garamond','normal','300 700','cormorant-garamond-latin-ext-wght-normal','e'],['Cormorant Garamond','italic','300 700','cormorant-garamond-latin-wght-italic','l']];
const UR={l:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',e:'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'};
const faces=FONT.map(([f,s,w,n,r])=>`@font-face{font-family:'${f}';font-style:${s};font-weight:${w};font-display:swap;src:url(fonts/${n}.woff2) format('woff2');unicode-range:${UR[r]}}`).join('\n')+'\n';
/* the app */
const out=path.join(S,'../site');fs.rmSync(out,{recursive:true,force:true});
const W=(f,c)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c)};
const scripts=['data/core.js','data/modules.js','data/icons.js','figures.js','app.js'];
W('data/core.js',dataJs);W('data/modules.js',modJs);W('data/icons.js',iconJs);W('figures.js',R('figures.js'));W('app.js',R('app.js'));W('styles.css',faces+R('styles.css'));
W('index.html',html.replace('<!--HEAD-->',`<link rel="manifest" href="app.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Talent">\n<link rel="stylesheet" href="styles.css">`).replace('<!--SCRIPTS-->',scripts.map(s=>`<script src="${s}"></script>`).join('\n')+`\n<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script>`));
W('app.webmanifest',JSON.stringify({id:'/Talent/',name:'Talent and Practice',short_name:'Talent',description:'Everyday reference and practice log',start_url:'./',scope:'./',display:'standalone',orientation:'any',theme_color:'#0D1520',background_color:'#0D1520',icons:[192,512].map(n=>({src:`icons/icon-${n}.png`,sizes:`${n}x${n}`,type:'image/png'})).concat({src:'icons/maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'})},null,1));
W('.nojekyll','');
for(const d of ['fonts','appicons'])for(const f of fs.readdirSync(path.join(S,d)))W((d==='fonts'?'fonts/':'icons/')+f,fs.readFileSync(path.join(S,d,f)));
W('icons/LICENSE.txt',R('icons/LICENSE.txt'));W('README.md',R('README.md').replace('__VERSION__',v));
const files=['./','index.html','styles.css',...scripts,'app.webmanifest',...FONT.map(f=>`fonts/${f[3]}.woff2`),'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
W('sw.js',R('sw.js').replace('__VERSION__',v).replace('__FILES__',JSON.stringify(files)));
/* one file */
const single=html.replace('<!--HEAD-->',()=>`<meta name="claude:search" content="A phone-first reference and practice log in navy and gold. Tap what is happening right now and get steps to run, from 105 moves in twelve modules drawn from eight books on talent and skill, with examples for law, art and business, a rep counter with a difficulty meter, and daily ticks.">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Inter:wght@400;600&display=swap">\n<style>\n${R('styles.css')}</style>`).replace('<!--SCRIPTS-->',()=>`<script>\n${dataJs}${modJs}${iconJs}${R('figures.js')}${R('app.js')}</script>`);
fs.writeFileSync(path.join(S,`../Talent_and_Practice_v${v}.html`),single);
console.log(`v${v}: ${keys.length} moves, ${refs} references, ${names.length} icons, single file ${(single.length/1024).toFixed(0)} KB`);
