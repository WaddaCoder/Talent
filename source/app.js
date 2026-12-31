(async()=>{
const LADDER=[.9,1,1.1,1.25,1.4,1.6],main=document.getElementById('main');
/* The browser can offer the install before the content has loaded, so listen first. */
let ask=null,inst='',reInst=()=>{};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;reInst()});

/* ---- content: data/manifest.json names every other file. The one-file build carries them inside as DATA ---- */
async function load(){if(typeof DATA==='object')return DATA;
 const g=async f=>{const r=await fetch('data/'+f);if(!r.ok)throw Error(f+' '+r.status);return r.json()},m=await g('manifest.json');
 const [modules,books,clashes,people,about]=await Promise.all([Promise.all(m.modules.map(g)),Promise.all(m.books.map(g)),g(m.clashes),g(m.people),g(m.about)]);
 return {manifest:m,modules,books,clashes,people,about}}
let C;try{C=await load()}catch(e){main.innerHTML='<h1>The content did not load</h1><p>Check the connection, then try again. After one full visit the app also works offline.</p><button class="pill go" id="again">Try again</button>';document.getElementById('again').onclick=()=>location.reload();return}
const MODULES=C.modules,BOOKS=C.books,CLASHES=C.clashes,PEOPLE=C.people,ABOUT=C.about,FIELDS=C.manifest.fields,VERSION=C.manifest.version;
const M=Object.fromEntries(MODULES.map(m=>[m.id,m]));
const get=(k,d)=>{try{const v=localStorage.getItem('tp_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem('tp_'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,c='')=>`<span class="ic ${c}" aria-hidden="true">${ICONS[n]}</span>`;
const book=id=>BOOKS.find(b=>b.id===id);
const SHORT={TC:'Talent Code',LB:'Little Book',TO:'Overrated',PK:'Peak',PP:'Practice Perfect',CW:'Wooden',LC:'Language of Coaching',RE:'Road to Excellence',GR:'Grit',AL:'Art of Learning',BO:'Bounce',RA:'Range'};
const at=(b,p)=>(b.unit==='ch'?'ch. ':'p. ')+p;
const ref=r=>r?`<a class="ref" href="#p-${r[0]}-${r[1]}">${SHORT[r[0]]}, ${at(book(r[0]),r[1])}</a>`:'';
const FN=FIELDS.map(f=>f[0]);
let step=get('fs',innerWidth>=700?3:1),field=get('field','Law'),fork=get('fork','explore');
if(!FN.includes(field))field='Law';
function size(n){step=Math.max(0,Math.min(LADDER.length-1,n));document.documentElement.style.setProperty('--fs',LADDER[step]);set('fs',step)}
document.getElementById('dn').onclick=()=>size(step-1);document.getElementById('up').onclick=()=>size(step+1);

/* ---- moves: every rail in every module, by key such as session-4 ---- */
const MOVES=MODULES.flatMap(m=>M[m.id].rails.map((r,i)=>({k:m.id+'-'+(i+1),m,r,n:i+1})));
const move=k=>MOVES.find(x=>x.k===k);
/* the colour of the stage a module belongs to, see styles.css */
const stage=m=>'s-'+m.unit.split(' ')[0].toLowerCase();
const modNo=m=>MODULES.indexOf(m)+1;
const daily=k=>!!move(k)?.r.daily;
const saved=()=>get('saved',[]).filter(move);
const POINTS=BOOKS.flatMap(b=>b.chapters.flatMap((c,i)=>c.points.map(p=>({b,c,i,p}))));

/* ---- dates: always the viewer's own day ---- */
const day=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
const today=()=>day(new Date());
const nice=s=>{const[y,m,d]=s.split('-').map(Number);const t=new Date(y,m-1,d);return s===today()?'Today':s===day(ago(1))?'Yesterday':t.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})};

/* ---- practice log ---- */
const log=()=>get('log',[]);
const ticks=()=>get('daily',[]).filter(x=>move(x.k));
const zone=(h,n)=>{const r=h/n;return r>=.8?2:r>=.5?1:0};
const ZN=['Survival','Sweet spot','Comfort'];
function streak(dates){const s=new Set(dates);let c=0,i=s.has(today())?0:1;while(s.has(day(ago(i)))){c++;i++}return c}
const allDays=()=>[...log().map(x=>x.date),...ticks().flatMap(x=>x.days)];
let live=get('live',null);if(live&&!move(live.k))live=null;
const keep=()=>set('live',live);
function lastNext(){const l=log()[0];return l?{skill:l.skill,chunk:l.next||l.chunk,k:'session-1',goal:5}:{skill:'',chunk:'',k:'session-4',goal:5}}
let form=get('form',null);if(!form||!move(form.k))form=lastNext();

/* ---- pieces ---- */
const tbl=(h,rows,refs)=>`<div class="scroll"><table><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>${refs?`<p>${refs.map(ref).join(' &nbsp; ')}</p>`:''}`;
const ul=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
const fieldBar=()=>`<div class="tools fields" role="group" aria-label="Your field">${FIELDS.map(([f,i])=>`<button class="pill ${f===field?'on':''}" data-field="${f}" aria-pressed="${f===field}">${ic(i)}${f}</button>`).join('')}</div>`;
const fieldCall=x=>`<div class="call lens"><b>In your field: <span data-fn>${field}</span></b><span class="tag">my example</span><br><span data-fl="${x.k}">${esc(x.r.lens[field])}</span></div>`;
const saveBtn=k=>{const on=saved().includes(k);return `<button class="pill save ${on?'on':''}" data-save-move="${k}" aria-pressed="${on}">${ic('star')}<span>${on?'Saved':'Save'}</span></button>`};
const doBtn=k=>`<button class="pill go" data-drill="${k}">${daily(k)?'Track this daily':'Practise this now'}</button>`;
const moveRow=x=>`<a class="row mv ${stage(x.m)}" href="#do-${x.k}">${ic(x.m.icon)}<span><b>${esc(x.r.hook)}</b><small>${esc(x.r.t)}</small></span></a>`;
function modCard(m){return `<a class="card ${stage(m)}" href="#m-${m.id}"><span class="num">${modNo(m)}</span>${ic(m.icon,'big')}<span><b>${esc(m.title)}</b><small>${esc(m.sub)}</small></span></a>`}
function week(dates){const did=new Set(dates);return `<div class="week" role="img" aria-label="Days practised in the last seven">${[6,5,4,3,2,1,0].map(i=>{const d=ago(i);return `<span class="${did.has(day(d))?'did ':''}${i?'':'now'}"><i></i>${i?d.toLocaleDateString(undefined,{weekday:'narrow'}):'Today'}</span>`}).join('')}</div>`}
const searchBox=b=>`<input type="search" id="q" ${b?`data-in="${b.id}"`:''} placeholder="${b?'Search this book':'Search moves and all the books'}" aria-label="Search" autocomplete="off"><div id="res"></div>`;
/* ---- the way back: each history entry has a number, and pos keeps the scroll place and search it was left with ---- */
let cur=history.state?.n??0;const pos={};history.replaceState({n:cur},'');

/* ---- views ---- */
function home(){const nx=live||lastNext(),units=[...new Set(MODULES.map(m=>m.unit))];
 return `<div class="hero next"><div><small>${live?'In progress':'First up'}</small><strong>${esc(nx.chunk||'Choose your first chunk')}</strong><small>${esc(nx.skill)}</small></div><a class="pill go" href="#practice">${live?'Carry on':'Start practice'}</a>${week(allDays())}</div>
 <a class="find" href="#now">${ic('compass','big')}<span><b>What is going on right now?</b><small>Tap your situation, get the steps</small></span></a>
 ${searchBox()}
 <div id="mods">${units.map(u=>`<h2>${u}</h2><div class="grid">${MODULES.filter(m=>m.unit===u).map(modCard).join('')}</div>`).join('')}<div id="ibox">${installHTML(false)}</div><p class="mute foot"><a class="ref" href="#about">About this app</a></p></div>`}

function now(at){const s=saved(),open=at||get('now','');
 return `<h1>What is going on right now?</h1><p class="mute">Tap the line that sounds like today. ${MOVES.length} cards, each with steps you can start on.</p>${fieldBar()}${searchBox()}
 <div id="mods">${s.length?`<h2>Saved</h2>${s.map(k=>moveRow(move(k))).join('')}`:''}<h2>${s.length?'Everything else':'Where are you?'}</h2>
 ${MODULES.map(m=>`<details class="sit ${stage(m)}" data-now="${m.id}" id="now-${m.id}" ${open===m.id?'open':''}><summary>${ic(m.icon)}<span>${esc(m.when)}</span></summary>${MOVES.filter(x=>x.m===m).map(moveRow).join('')}</details>`).join('')}</div>`}

function card(k){const x=move(k),i=MOVES.indexOf(x),p=MOVES[i-1],q=MOVES[i+1],same=y=>y&&y.m===x.m;
 return `<p><a class="ref" href="#now-${x.m.id}">Right now</a></p><div class="hero quick"><small class="where">${ic(x.m.icon)}<a class="ref" href="#m-${x.m.id}">${esc(x.m.title)}</a><span>Move ${x.n}</span></small><h1>${esc(x.r.t)}</h1><p class="when">${esc(x.r.hook)}</p>
 <ol class="steps">${x.r.run.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><div class="tools">${doBtn(k)}${saveBtn(k)}</div></div>
 ${fieldBar()}${fieldCall(x)}
 <div class="call ana"><b>Remember it by</b><span class="tag">my gloss</span><br>${esc(x.r.ana)}</div>
 <div class="tools"><a class="pill" href="#r-${k}">Why it works</a></div>
 <div class="pn">${same(p)?`<a class="row" href="#do-${p.k}"><small>Before this</small><b>${esc(p.r.t)}</b></a>`:'<span></span>'}${same(q)?`<a class="row" href="#do-${q.k}"><small>After this</small><b>${esc(q.r.t)}</b></a>`:'<span></span>'}</div>`}

const openSet=id=>new Set(get('open_'+id,[1]));
function rail(x,o){const{r,n,k}=x,on=o.has(n);return `<div class="rail" id="r-${k}"><button class="rh" data-rail="${n}" aria-expanded="${on}" aria-controls="rb-${n}"><span class="n">${n}</span><span class="t">${esc(r.t)}<small>${esc(r.s)}</small></span><span class="chev" aria-hidden="true">›</span></button><div class="rb" id="rb-${n}" ${on?'':'hidden'}>
 ${r.claim.map(c=>`<p>${esc(c)}</p>`).join('')}${r.fig?FIG[r.fig]:''}
 <div class="run"><span class="label">How to run it</span><ol>${r.run.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><div class="tools">${doBtn(k)}${saveBtn(k)}</div></div>
 ${r.table?`<span class="label">${esc(r.table.title)}</span>${tbl(r.table.head,r.table.rows,r.table.ref)}`:''}
 <span class="label">What the books say</span><ul>${r.points.map(p=>`<li>${esc(p[0])} ${ref(p[1])}</li>`).join('')}</ul>
 <div class="call hook"><b>Use it when</b><br>${esc(r.hook)}</div>
 <div class="call ana"><b>Analogy</b><span class="tag">my gloss</span><br>${esc(r.ana)}</div>
 ${fieldCall(x)}</div></div>`}
const COMMON=['The order of the moves and the \u201cHow to run it\u201d steps are my arrangement of what is on the cited pages.','Analogies and the law, art and business lines are mine, not the books\u2019.'];
function sources(S){const by={};const add=r=>{if(r)(by[r[0]]??=new Set()).add(r[1])};
 add(S.heroRef);S.rails.forEach(r=>{r.points.forEach(p=>add(p[1]));(r.table?.ref||[]).forEach(add)});S.boundary.rows.forEach(r=>add(r[3]));S.challenge.forEach(c=>add(c[2]));
 return [...BOOKS.filter(b=>by[b.id]).map(b=>{const p=[...by[b.id]].sort((a,c)=>a-c);return `${b.author}. ${b.title} (${b.year}). ${b.unit==='ch'?'Chapters':'File pages'} ${p.join(', ')}.`}),...(S.extra||[])]}
function forkHTML(m){const S=M[m.id],i=MODULES.indexOf(m),nx=[MODULES[(i+1)%12],MODULES[(i+5)%12]];return `<h3>Where next?</h3><p class="mute">Nothing will quiz you unless you ask.</p><div class="tools"><button class="pill ${fork==='explore'?'on':''}" data-fork="explore" aria-pressed="${fork==='explore'}">Keep exploring</button><button class="pill ${fork==='spar'?'on':''}" data-fork="spar" aria-pressed="${fork==='spar'}">Spar on this</button></div>${fork==='spar'?S.challenge.map(([q,a,r],i)=>`<div class="q"><p>${esc(q)}</p><button class="pill" data-line="${i}">Show the line</button><div class="ans" id="ans-${i}" hidden>${esc(a)} ${ref(r)}</div></div>`).join(''):`<div class="tools">${nx.map(x=>`<a class="pill" href="#m-${x.id}">${ic(x.icon)}${esc(x.title)}</a>`).join('')}</div>`}`}
function module(m){const o=openSet(m.id),S=M[m.id];let g=0;
 return `<p><a class="ref" href="#home">All modules</a></p><div class="hero"><div class="mh">${ic(m.icon,'huge')}<div><small>Module ${modNo(m)}</small><h1>${esc(m.title)}</h1><span class="mute">${esc(m.sub)}</span></div></div><q>${esc(S.hero)}</q><small>${esc(S.heroBy)}. ${ref(S.heroRef)}</small></div>
 <p class="mute">${esc(S.note)}</p>${fieldBar()}
 <div class="tools"><button class="pill" data-all="1">Expand all</button><button class="pill" data-all="0">Collapse all</button></div>
 ${MOVES.filter(x=>x.m===m).map((x,i)=>(S.groups[g]&&S.groups[g][0]===i?`<div class="grp">${esc(S.groups[g++][1])}</div>`:'')+rail(x,o)).join('')}
 <div class="sec"><h3>${esc(S.boundary.title)}</h3><p class="mute">${esc(S.boundary.intro)}</p><p class="mute"><b>${esc(S.boundary.head[1])}</b></p>${S.boundary.rows.map(r=>`<div class="q"><b>${esc(r[0])}</b><span class="chip ${/^Yes/.test(r[1])?'ready':/^(Hardly|No)/.test(r[1])?'outline':'warn'}">${esc(r[1])}</span><p>${esc(r[2].trim())} ${ref(r[3])}</p></div>`).join('')}</div>
 <div class="fork" id="fork" data-mod="${m.id}">${forkHTML(m)}</div>
 <details><summary>Sources and further reading</summary>${ul(sources(S))}</details><details><summary>Honest caveats</summary>${ul([...COMMON,...S.caveats,'The book points are condensed notes in my own words. For exact wording go to the cited page in the book.'])}</details>`}

function advice(){const n=live.reps.length,r=live.reps.slice(-10),h=r.reduce((a,b)=>a+b,0);let run=0;for(let i=n-1;i>=0&&live.reps[i];i--)run++;
 let z=null,t;
 if(n<5)t=n?`${5-n} more ${5-n===1?'rep':'reps'} and the meter can read your zone.`:'Do one rep, then tap. The first one is your cold attempt, so no notes.';
 else{z=zone(h,r.length);t=z===2?'Comfort. Make it harder: more speed, more length or one constraint. Stay only if you are locking it in.':z===1?'Sweet spot. Hard enough to teach you, easy enough to fix. Stay here.':'Survival. Make it easier: a smaller chunk, or half the speed.'}
 if(run>=live.goal&&live.goal>1&&run%live.goal===0)t=`${run} clean in a row. Freeze and remember how that felt. This is the new starting line.`;
 else if(n&&n%25===0)t=n+' reps. Stop for a minute and think about what you were just doing.';
 else if(n&&!live.reps[n-1]&&n>=5)t='Miss. Say exactly what was off, then fix that one thing. '+t;
 return{n,run,z,rate:n?Math.round(100*h/r.length):0,t,clean:live.reps.reduce((a,b)=>a+b,0)}}
function counter(){const a=advice(),x=move(live.k);return `<div class="sec"><small>${esc(live.skill||'Practice')} &middot; <a class="ref" href="#do-${live.k}">${esc(x.r.drill)}</a></small><h1 style="margin-top:4px">${esc(live.chunk||'This chunk')}</h1>
 <div class="meter" role="img" aria-label="${a.z===null?'Zone not known yet':'Zone: '+ZN[a.z]+', '+a.rate+' percent clean over the last ten'}"><div class="bands"><i></i><i></i><i></i></div>${a.z===null?'':`<div class="needle" style="left:${Math.min(99,Math.max(1,a.rate))}%"></div>`}<div class="names">${ZN.map((z,i)=>`<span class="${a.z===i?'on':''}">${z}</span>`).join('')}</div></div>
 <p class="say" aria-live="polite">${esc(a.t)}</p>
 <div class="score"><div><b>${a.run}</b><small>in a row, aim ${live.goal}</small></div><div><b>${a.clean}</b><small>clean</small></div><div><b>${a.n}</b><small>reps</small></div></div>
 <div class="tap"><button class="miss" data-rep="0">Miss</button><button class="hit" data-rep="1">Clean</button></div>
 <div class="reps" aria-hidden="true">${live.reps.slice(-50).map(x=>`<i class="${x?'h':''}"></i>`).join('')}</div>
 <div class="tools"><button class="pill" data-undo ${a.n?'':'disabled'}>Undo</button><button class="pill" data-quit>Discard</button></div></div>
 <div class="sec"><h3>Close the session</h3><label for="nx">What broke? That is tomorrow\u2019s first chunk</label><input id="nx" value="${esc(live.next||'')}" placeholder="One small thing" autocomplete="off"><div class="tools"><button class="pill go" data-save>Save session</button></div><p class="mute" id="msg" aria-live="polite"></p></div>`}
const PH={Law:['Problem questions','Name the issue in one line'],Art:['Drawing hands','Thumb joint in the right place'],Business:['First client call','First thirty seconds, no filler']};
function setup(){const goals=[...new Set([1,2,3,4,5,8,10,+form.goal])].sort((a,b)=>a-b);return `<div class="sec"><h3>Set up a session</h3>
 <label for="f-skill">Skill</label><input id="f-skill" value="${esc(form.skill)}" placeholder="${PH[field][0]}" autocomplete="off">
 <label for="f-chunk">Today\u2019s one chunk</label><input id="f-chunk" value="${esc(form.chunk)}" placeholder="${PH[field][1]}" autocomplete="off">
 <label for="f-k">Drill</label><select id="f-k">${MODULES.map(m=>`<optgroup label="${modNo(m)}. ${esc(m.title)}">${MOVES.filter(x=>x.m===m&&!daily(x.k)).map(x=>`<option value="${x.k}" ${x.k===form.k?'selected':''}>${esc(x.r.drill)}</option>`).join('')}</optgroup>`).join('')}</select>
 <label for="f-goal">Clean in a row to aim for</label><select id="f-goal">${goals.map(g=>`<option ${g===+form.goal?'selected':''}>${g}</option>`).join('')}</select>
 <div class="tools"><button class="pill go" data-start>Start counting</button><a class="pill" id="how" href="#do-${form.k}">How to run it</a></div></div>`}
function ticksHTML(){const t=ticks();if(!t.length)return `<div class="sec"><h3>Every day</h3><p class="mute">Small daily moves get a tick here instead of a count. Start one from its card, for instance <a class="ref" href="#do-habit-1">Make it smaller than your excuse</a>.</p></div>`;
 return `<div class="sec"><h3>Every day</h3>${t.map(x=>{const v=move(x.k),d=x.days.includes(today()),s=streak(x.days);return `<div class="q"><a href="#do-${x.k}"><b>${esc(v.r.drill)}</b><small style="display:block">${esc(v.r.t)}${s?`, ${s} ${s===1?'day':'days'} in a row`:''}</small></a>${week(x.days)}<div class="tools"><button class="pill ${d?'on':''}" data-tick="${x.k}" aria-pressed="${d}">${d?'Done today':'Mark done today'}</button><button class="lnk" data-untrack="${x.k}">Stop tracking</button></div></div>`}).join('')}</div>`}
function practice(){const l=log(),s=streak(allDays());
 return `<h1>Practice</h1><p class="mute">Count reps, not minutes. The meter reads your last ten.</p><div class="cols"><div>${live?counter():setup()}</div><div>${ticksHTML()}
 <div class="sec"><h3>${s?s+(s===1?' day':' days')+' in a row':'Practice log'}</h3>${week(allDays())}<div style="margin-top:14px">${l.length?l.slice(0,60).map(e=>`<div class="q log"><div><b>${esc(e.chunk||e.skill)}</b><small style="display:block">${nice(e.date)} &middot; ${esc(e.skill)} &middot; ${e.hits} of ${e.n} clean</small><span class="chip ${['warn','ready','outline'][zone(e.hits,e.n)]}">${ZN[zone(e.hits,e.n)]}</span>${e.next?`<small style="display:block;margin-top:6px">Next: ${esc(e.next)}</small>`:''}</div><button data-del="${esc(e.id)}" aria-label="Delete session: ${esc(e.chunk||e.skill)}">Delete</button></div>`).join(''):'<p class="mute">Your finished sessions will be listed here.</p>'}</div></div>
 <details><summary>Move your log to another device</summary><p class="mute">Your log lives in this browser. Copy this text, open the app on the other device, paste it here and restore.</p><label for="bk">Log as text</label><textarea id="bk" rows="4" spellcheck="false">${esc(backup())}</textarea><div class="tools"><button class="pill" data-copy>Copy</button><button class="pill" data-restore>Restore from this text</button></div><p class="mute" id="bkm" aria-live="polite"></p></details></div></div>`}
const backup=()=>JSON.stringify({app:'talent-practice',log:log(),daily:ticks(),saved:saved()});
function restore(t){let d;try{d=JSON.parse(t)}catch(e){return 'That text is not a log from this app. Nothing was changed.'}
 const D=/^\d{4}-\d\d-\d\d$/;
 if(!d||d.app!=='talent-practice'||!Array.isArray(d.log))return 'That text is not a log from this app. Nothing was changed.';
 const ok=d.log.filter(e=>e&&typeof e.id==='string'&&D.test(e.date)&&Number.isInteger(e.hits)&&Number.isInteger(e.n)&&e.n>0&&e.hits>=0&&e.hits<=e.n);
 const have=new Map(log().map(e=>[e.id,e]));let n=0;ok.forEach(e=>{if(!have.has(e.id)){have.set(e.id,e);n++}});
 set('log',[...have.values()].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0));
 const dl=new Map(ticks().map(x=>[x.k,new Set(x.days)]));(Array.isArray(d.daily)?d.daily:[]).forEach(x=>{if(x&&move(x.k)&&daily(x.k)&&Array.isArray(x.days)){const s=dl.get(x.k)||new Set();x.days.filter(y=>D.test(y)).forEach(y=>s.add(y));dl.set(x.k,s)}});
 set('daily',[...dl].map(([k,s])=>({k,days:[...s].sort()})));
 set('saved',[...new Set([...saved(),...(Array.isArray(d.saved)?d.saved:[]).filter(k=>typeof k==='string'&&move(k))])]);
 return `Added ${n} ${n===1?'session':'sessions'}. Nothing already here was removed.`}

const H=[178,140,166,150,158,188,170,182,154,174,144,164];
function books(){return `<h1>Books</h1><p class="mute">${BOOKS.length} books, ${POINTS.length.toLocaleString('en')} main points, chapter by chapter. All of it is in the app.</p>${searchBox()}<div id="mods"><div class="shelf">${BOOKS.map((b,i)=>`<a href="#b-${b.id}" style="background:${b.spine};height:${Math.round(H[i]/1.9)}%" aria-label="${esc(b.title)}">${esc({CW:'Coach Wooden',TO:'Talent Is Overrated'}[b.id]||SHORT[b.id])}</a>`).join('')}</div>
 <div class="grid">${BOOKS.map(b=>`<a class="card" href="#b-${b.id}">${cover(b)}<span><b>${esc(b.title)}</b><small>${esc(b.author)}, ${esc(b.year)}</small><small>${b.chapters.length} chapters, ${count(b)} points</small></span></a>`).join('')}</div>
 <h2>People worth copying</h2><div class="two">${PEOPLE.map((p,i)=>`<div class="row who">${face(p,i)}<div><b>${esc(p[0])}</b><p>${esc(p[1])}</p>${ref(p[2])}</div></div>`).join('')}</div><p class="mute foot">${PEOPLE.filter(p=>!p[3].startsWith('icon:')).length} are drawn from free photos. The rest have an icon, because no free photo was found. <a class="ref" href="#about">Picture credits</a></p></div>`}
const face=(p,i)=>p[3].startsWith('icon:')?`<span class="face s-${['aim','practise','keep','perform'][i%4]}" aria-hidden="true">${ICONS[p[3].slice(5)+'-light']}</span>`:`<img class="face" src="${p[3]}" alt="" width="96" height="96">`;
/* the title always stands beside it, so the picture needs no words of its own */
const cover=(b,big)=>`<img class="cov ${big?'big':''}" src="${b.cover}" alt="">`;
const count=b=>b.chapters.reduce((n,c)=>n+c.points.length,0);
const span=(b,c)=>b.unit==='ch'?'':`Pages ${c.from} to ${c.to}`;
function bookPage(b){return `<p><a class="ref" href="#books">All books</a></p><div class="hero" style="border-left:6px solid ${b.spine}"><div class="mh">${cover(b,1)}<div><h1>${esc(b.title)}</h1><small>${esc(b.author)}, ${esc(b.year)}</small></div></div><p>${esc(b.core)}</p><p><b>Take from it:</b> ${esc(b.take)}</p></div>
 ${searchBox(b)}<div id="mods"><h2>Chapters</h2>${b.chapters.map((c,i)=>`<a class="row" href="#c-${b.id}-${i+1}"><b>${esc(c.t)}</b><small>${esc(c.s)}</small><small>${[span(b,c),c.points.length+' points'].filter(Boolean).join(', ')}</small></a>`).join('')}
 <p class="mute foot">Main points only, in condensed words. ${b.unit==='ch'?'Numbers are chapters, because this copy has no fixed pages.':'Page numbers are those of the PDF file, which can differ from the printed ones.'}</p></div>`}
/* Every place in the app that cites a page, so a point can lead back to the moves that use it. */
const USED={};{const add=(r,h,t)=>{if(!r)return;const u=USED[r.join('-')]??=[];if(!u.some(x=>x[0]===h))u.push([h,t])};
 MOVES.forEach(x=>{x.r.points.forEach(p=>add(p[1],'#do-'+x.k,x.r.t));(x.r.table?.ref||[]).forEach(q=>add(q,'#r-'+x.k,x.r.t))});
 CLASHES.forEach((c,i)=>[c.a[2],c.b[2],c.useRef].forEach(q=>add(q,'#clash-'+i,c.t)))}
function chapter(b,i,p){const c=b.chapters[i],q=b.chapters[i-1],n=b.chapters[i+1],pages=[...new Set(c.points.map(x=>x[0]))],bb=p&&cur>0?'<button class="pill" data-back>Back to where you were</button>':'';
 return `<p class="tools crumb">${b.unit==='ch'?bb:''}<a class="ref" href="#b-${b.id}">${esc(b.title)}</a></p><h1>${esc(c.t)}</h1><p class="mute">${esc(c.s)}</p>
 ${pages.map(g=>{const u=USED[b.id+'-'+g]||[];return `<section class="pg ${g===p&&b.unit!=='ch'?'hit':''}" id="p-${b.id}-${g}"><span class="label">${b.unit==='ch'?'Chapter '+g:'Page '+g}</span><ul>${c.points.filter(x=>x[0]===g).map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul>${u.length?`<p class="used"><small>Used in</small>${u.map(x=>`<a class="ref" href="${x[0]}">${esc(x[1])}</a>`).join('')}</p>`:''}${g===p&&b.unit!=='ch'?bb:''}</section>`}).join('')}
 <div class="pn">${q?`<a class="row" href="#c-${b.id}-${i}"><small>Before this</small><b>${esc(q.t)}</b></a>`:'<span></span>'}${n?`<a class="row" href="#c-${b.id}-${i+2}"><small>After this</small><b>${esc(n.t)}</b></a>`:'<span></span>'}</div>`}
function clashes(){return `<h1>Clashes</h1><p class="mute">${CLASHES.length} places where the books disagree, and what to do about it.</p>${CLASHES.map((c,i)=>`<div class="sec" id="clash-${i}"><h3>${esc(c.t)}</h3><div class="two">${[c.a,c.b].map(s=>`<div class="side"><b>${esc(s[0])}</b><p style="margin:4px 0">${esc(s[1])}</p>${ref(s[2])}</div>`).join('')}</div><div class="call ana"><b>What I would do</b><span class="tag">my gloss</span><br>${esc(c.use)} ${c.useRef?ref(c.useRef):''}</div></div>`).join('')}`}
function about(){return `<p><a class="ref" href="#home">All modules</a></p><h1>About this app</h1><p class="mute">Version ${VERSION}. ${MODULES.length} modules, ${MOVES.length} moves.</p><div id="ibox" data-full="1">${installHTML(true)}</div>${ABOUT.map(c=>`<div class="row"><b>${esc(c[0])}</b><p style="margin:4px 0">${esc(c[1])}</p>${(c[2]||[]).map(k=>`<p><b>${esc(k[0])}</b>. ${esc(k[1])}, <a class="ref" href="${k[3]}" target="_blank" rel="noopener">${esc(k[2])}</a>. ${esc(k[4])}</p>`).join('')}</div>`).join('')}`}

/* ---- install ---- */
const alone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const WHERE='Look for \u201cTalent\u201d on the home screen. If it is not there, swipe up to all apps and search for Talent, then hold the icon and drag it out.';
function installHTML(full){if(alone())return '';if(!full&&!ask&&!inst)return '';
 return `<div class="sec"><h3>Put it on your phone</h3><p id="inst" aria-live="polite">${esc(inst||(ask?'One tap adds Talent to your phone. It then opens like any other app and works offline.':'Open this page in Chrome, then use the menu and choose Add to home screen. If Chrome is ready, an Install button appears here.'))}</p>${ask?'<div class="tools"><button class="pill go" data-install>Install Talent</button></div>':''}
 ${full?`<details><summary>Installed, but no icon</summary><ul><li>Search your apps for Talent. Some phones put new apps there and not on the home screen.</li><li>Xiaomi, Redmi and Poco: Settings, Apps, Chrome, Other permissions, allow Home screen shortcuts. Some other makers have the same switch.</li><li>Samsung: Settings, Home screen, turn off Lock home screen layout.</li><li>Opened from inside another app? Use its menu to open the page in Chrome first. Private tabs cannot install.</li></ul></details>`:'<p><a class="ref" href="#about">No icon after installing?</a></p>'}</div>`}
reInst=()=>{const b=document.getElementById('ibox');if(b)b.innerHTML=installHTML(b.dataset.full==='1')};
addEventListener('appinstalled',()=>{ask=null;inst='Your browser reports that Talent is installed. '+WHERE;reInst()});
async function install(){const p=ask;if(!p)return;ask=null;try{await p.prompt();const c=await p.userChoice;
  if(c.outcome!=='accepted')inst='Not installed. You can still do it from the browser menu.';
  else if(!/reports/.test(inst)){inst='Installing. This can take a minute, and needs the internet.';setTimeout(()=>{if(/^Installing/.test(inst)){inst='Your browser has not confirmed the install. '+WHERE;reInst()}},60000)}}
 catch(e){inst='The browser refused to install: '+e.message}reInst()}

/* ---- search ---- */
const INDEX=[];
MODULES.forEach(m=>INDEX.push(['Module',m.title,m.sub,'#m-'+m.id,m.when+' '+m.tags]));
MOVES.forEach(({r,k,m})=>INDEX.push(['Move in '+m.title,r.t,r.hook,'#do-'+k,[m.tags,r.s,r.drill,r.claim,r.points.map(p=>p[0]),r.run,r.ana,Object.values(r.lens),(r.table?.rows||[])].flat(3).join(' ')]));
BOOKS.forEach(b=>INDEX.push(['Book',b.title,b.author,'#b-'+b.id,b.core+' '+b.take]));
PEOPLE.forEach(p=>INDEX.push(['Person',p[0],p[1],'#p-'+p[2].join('-'),'']));
CLASHES.forEach((c,i)=>INDEX.push(['Clash',c.t,c.a[0]+' and '+c.b[0],'#clash-'+i,c.a[1]+' '+c.b[1]+' '+c.use]));
const flat=s=>s.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
INDEX.forEach(x=>{x.t=flat(x[1]);x.h=flat(x[1]+' '+x[2]);x.a=flat(x.slice(1).join(' '))});
POINTS.forEach(x=>{x.f=flat(x.p[1]);x.w=flat(x.b.title+' '+x.b.author+' '+x.c.t+' '+x.c.s)});
let more={};
const re=ws=>new RegExp(ws.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['\u2018\u2019]")).join('|'),'gi');
const mark=(s,ws)=>esc(s.replace(re(ws),m=>'\u0001'+m+'\u0002')).replace(/\u0001/g,'<mark>').replace(/\u0002/g,'</mark>');
function search(raw){const res=document.getElementById('res'),mods=document.getElementById('mods'),only=document.getElementById('q').dataset.in,q=flat(raw.trim()),on=q.length>1;mods.hidden=on;
 if(!on){res.innerHTML='';return}
 const ws=q.split(/\s+/),every=s=>ws.every(w=>s.includes(w));
 const hit=only?[]:INDEX.filter(x=>every(x.a)).map(x=>[every(x.t)?0:every(x.h)?1:2,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const pts=POINTS.filter(x=>(!only||x.b.id===only)&&ws.some(w=>x.f.includes(w))&&every(x.f+' '+x.w)).map(x=>[every(x.f)?0:1,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const part=(k,name,list,n,row)=>list.length?`<h2>${name}</h2><p class="mute">${list.length} found</p>${list.slice(0,more[k]?list.length:n).map(row).join('')}${!more[k]&&list.length>n?`<button class="pill" data-more="${k}">Show all ${list.length}</button>`:''}`:'';
 const A=part('app','In the app',hit,8,x=>`<a class="row" href="${x[3]}"><small>${esc(x[0])}</small><b>${esc(x[1])}</b><small>${esc(x[2])}</small></a>`),
  B=part('bk',only?'In this book':'In the books',pts,20,x=>`<a class="row" href="#p-${x.b.id}-${x.p[0]}"><small>${esc(SHORT[x.b.id])}, ${at(x.b,x.p[0])}</small><span>${mark(x.p[1],ws)}</span></a>`);
 res.innerHTML=(location.hash==='#books'?B+A:A+B)
  ||'<p class="mute">Nothing found. Try one plain word, such as slow, exam or nervous.</p>'}

/* ---- routing ---- */
function draw(keepY,was){const h=location.hash.slice(1)||'home';let tab='home',html,at=null,x,y,own=null;
 if(h==='practice'){tab='practice';html=practice()}
 else if(h==='now'||/^now-/.test(h)){tab='now';const id=h.slice(4);at=MODULES.some(m=>m.id===id)?h:null;html=now(at&&id)}
 else if(/^do-/.test(h)&&(x=move(h.slice(3)))){tab='now';own=x.m;html=card(x.k)}
 else if((x=/^b-(\w+)$/.exec(h))&&book(x[1])){tab='books';html=bookPage(book(x[1]))}
 else if((x=/^c-(\w+)-(\d+)$/.exec(h))&&book(x[1])?.chapters[x[2]-1]){tab='books';html=chapter(book(x[1]),x[2]-1)}
 else if((x=/^p-(\w+)-(\d+)$/.exec(h))&&(y=POINTS.find(z=>z.b.id===x[1]&&z.p[0]===+x[2]))){tab='books';html=chapter(y.b,y.i,+x[2]);at=y.b.unit==='ch'?null:h}
 else if(h==='books'){tab='books';html=books()}
 else if(h==='clashes'||/^clash-/.test(h)){tab='clashes';html=clashes();at=h==='clashes'?null:h}
 else if(h==='about')html=about();
 else if(/^r-/.test(h)&&(x=move(h.slice(2)))){const o=openSet(x.m.id);o.add(x.n);set('open_'+x.m.id,[...o]);own=x.m;html=module(x.m);at=h}
 else{const m=/^m-/.test(h)&&MODULES.find(x=>'m-'+x.id===h);own=m;html=m?module(m):home()}
 main.className='wrap'+(own?' '+stage(own):'');main.innerHTML=html;document.querySelectorAll('nav a').forEach(a=>a.dataset.tab===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const el=at&&document.getElementById(at);if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView()}else if(!keepY)scrollTo(0,0);
 if(was){const i=document.getElementById('q');if(i&&was.q){i.value=was.q;more=was.more;search(was.q)}scrollTo(0,was.y)}}
const go=h=>{if(location.hash==='#'+h)draw();else location.hash=h};
addEventListener('hashchange',()=>{const n=history.state?.n;let was;if(n===undefined){cur++;delete pos[cur];more={};history.replaceState({n:cur},'')}else{cur=n;was=pos[n]}draw(false,was)});
addEventListener('scroll',()=>document.body.classList.toggle('small',scrollY>60),{passive:true});
const curMod=()=>document.getElementById('fork')?.dataset.mod;
function saveOpen(){set('open_'+curMod(),[...document.querySelectorAll('.rh[aria-expanded=true]')].map(b=>+b.dataset.rail))}
function toggle(b,on){b.setAttribute('aria-expanded',on);document.getElementById(b.getAttribute('aria-controls')).hidden=!on}
main.addEventListener('toggle',e=>{const id=e.target.dataset?.now;if(!id)return;if(e.target.open)set('now',id);else if(get('now','')===id)set('now','')},true);
main.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){more={};search(t.value)}
 else if(t.id==='nx'){live.next=t.value;keep()}
 else if(/^f-/.test(t.id)){form[t.id.slice(2)]=t.value;if(t.id==='f-k'){document.getElementById('how').href='#do-'+t.value}set('form',form)}});
addEventListener('click',e=>{if(e.target.closest?.('a[href^="#"],[data-back],[data-drill]'))pos[cur]={y:scrollY,q:document.getElementById('q')?.value||'',more}},true);
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,$=i=>document.getElementById(i);
 if('back'in d)history.back();
 else if(d.more){more[d.more]=1;search($('q').value)}
 else if(d.rail){toggle(b,b.getAttribute('aria-expanded')!=='true');saveOpen()}
 else if(d.all){document.querySelectorAll('.rh').forEach(x=>toggle(x,d.all==='1'));saveOpen()}
 else if(d.field){field=d.field;set('field',field);document.querySelectorAll('[data-field]').forEach(x=>{const on=x.dataset.field===field;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});document.querySelectorAll('[data-fn]').forEach(x=>x.textContent=field);document.querySelectorAll('[data-fl]').forEach(x=>x.textContent=move(x.dataset.fl).r.lens[field])}
 else if(d.saveMove){const s=saved(),k=d.saveMove,on=!s.includes(k);set('saved',on?[k,...s]:s.filter(x=>x!==k));b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.lastElementChild.textContent=on?'Saved':'Save'}
 else if(d.fork){fork=d.fork;set('fork',fork);$('fork').innerHTML=forkHTML(MODULES.find(m=>m.id===curMod()));$('fork').querySelector('.on').focus({preventScroll:true})}
 else if(d.line){$('ans-'+d.line).hidden=false;b.hidden=true}
 else if(d.drill){const x=move(d.drill);if(daily(x.k)){const t=ticks();if(!t.some(y=>y.k===x.k))set('daily',[...t,{k:x.k,days:[]}])}else if(!live){form={...form,k:x.k,goal:x.r.goal};set('form',form)}go('practice')}
 else if('install'in d)install();
 else if('start'in d){form={skill:$('f-skill').value.trim(),chunk:$('f-chunk').value.trim(),k:$('f-k').value,goal:+$('f-goal').value};live={...form,reps:[],next:''};set('form',null);keep();draw()}
 else if(d.rep){live.reps.push(+d.rep);keep();draw(true);main.querySelector(`[data-rep="${d.rep}"]`).focus({preventScroll:true})}
 else if('undo'in d){live.reps.pop();keep();draw(true)}
 else if('quit'in d){if(live.reps.length&&!d.sure){d.sure=1;b.textContent='Tap again to discard';return}live=null;keep();form=lastNext();draw()}
 else if('save'in d){if(!live.reps.length){$('msg').textContent='Do at least one rep before you save.';return}
  const s={id:Date.now().toString(36),date:today(),skill:live.skill||'Practice',chunk:live.chunk,drill:move(live.k).r.drill,hits:live.reps.reduce((a,x)=>a+x,0),n:live.reps.length,next:(live.next||'').trim()};
  set('log',[s,...log()]);live=null;keep();form=lastNext();draw()}
 else if('del'in d){if(!d.sure){d.sure=1;b.textContent='Tap again';return}set('log',log().filter(x=>x.id!==d.del));form=lastNext();draw(true)}
 else if(d.tick){const n=today();set('daily',ticks().map(x=>x.k===d.tick?{...x,days:x.days.includes(n)?x.days.filter(y=>y!==n):[...x.days,n]}:x));draw(true);main.querySelector(`[data-tick="${d.tick}"]`).focus({preventScroll:true})}
 else if(d.untrack){if(!d.sure){d.sure=1;b.textContent='Tap again to stop';return}set('daily',ticks().filter(x=>x.k!==d.untrack));draw(true)}
 else if('copy'in d){const t=$('bk');t.select();const done=ok=>$('bkm').textContent=ok?'Copied.':'The text is selected. Use your keyboard or menu to copy it.';if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t.value).then(()=>done(true),()=>done(false));else done(false)}
 else if('restore'in d){const msg=restore($('bk').value);if(/^Added/.test(msg)){draw(true);const x=$('bk').closest('details');x.open=true;$('bk').value=backup()}$('bkm').textContent=msg}
});
document.getElementById('ver').textContent='Everyday reference';
size(step);draw();
})();
