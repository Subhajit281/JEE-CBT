'use strict';
const BASE='papers/'; // or your hosted folder, e.g. 'https://you.github.io/jee-papers/'
const $=document.getElementById('app'),OV=document.getElementById('ovl'),TS=document.getElementById('toast');
const el=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const rm=k=>{try{localStorage.removeItem(k)}catch{}};
const I={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',next:'<path d="M5 12h14M13 6l6 6-6 6"/>',prev:'<path d="m15 6-6 6 6 6"/>',go:'<path d="m9 6 6 6-6 6"/>',check:'<path d="m5 12.5 4.5 4.5L19 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',flag:'<path d="M6 3v18M6 4h11l-2 4 2 4H6"/>',redo:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',send:'<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',play:'<path d="M7 4.5v15l13-7.5z"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',award:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',pause:'<path d="M8 5v14M16 5v14"/>'};
const ic=(n,s=20,c='')=>`<svg class="ic ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const mark=(n=26)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="7.5" cy="7.5" r="3"/><circle cx="16.5" cy="7.5" r="3"/><circle cx="7.5" cy="16.5" r="3"/><circle cx="16.5" cy="16.5" r="3.4" fill="currentColor"/></svg>`;
const pl=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
// Same header on every screen: logo + title in the brand colour (back button on inner screens)
const hdr=(t,sub,bk)=>`<header class="top"><div class="brand">${bk?`<button class="ib" data-a="back" aria-label="Back">${ic('back')}</button>`:''}<span class="logo${bk?' sm':''}">${mark(bk?18:26)}</span><div><h1>${t}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div></div><button class="ib" data-a="theme" aria-label="Switch theme">${tIcon()}</button></header>`;
const hms=s=>[s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
const dur=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:`${m}m ${s%60}s`};
const sg=n=>n>0?'+'+n:n<0?'−'+-n:'0';
const pc=(a,b)=>b>0?Math.max(0,Math.round(a/b*100)):0;
const dark=()=>document.documentElement.dataset.theme==='dark';
document.documentElement.dataset.theme=get('theme')==='dark'?'dark':'light'; // default: white theme
document.querySelector('meta[name=theme-color]').content=dark()?'#0A0F20':'#FFFFFF';
const tIcon=()=>ic(dark()?'sun':'moon');
function theme(){const d=document.documentElement.dataset;d.theme=dark()?'light':'dark';put('theme',d.theme);document.querySelector('meta[name=theme-color]').content=dark()?'#0A0F20':'#FFFFFF';document.querySelectorAll('[data-a=theme]').forEach(b=>b.innerHTML=tIcon())}
const math=e=>window.renderMathInElement?.(e,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});

/* ---------- data ---------- */
async function load(f){try{const r=await fetch(BASE+f,{cache:'no-cache'});if(!r.ok)throw 0;const j=await r.json();put(f,j);return j}catch(e){const c=get(f);if(c)return c;throw e}}
const SC=(n,k)=>/phys/i.test(n)?'#2F7BF5':/chem/i.test(n)?'#EE8B1F':/math/i.test(n)?'#12A58F':['#8B5CF6','#E5484D','#D6409F'][k%3];
// Adds subject groups, section (A=MCQ, B=numerical) and marking to a paper. Marking: paper.marking[type]={correct,wrong}, per-question override: marks / neg.
function prep(p){if(p._p)return p;const m=p.marking||{};p.subjects=[];p.total=0;
  p.questions.forEach((q,n)=>{q.type=q.type==='num'?'num':'mcq';q.subject=q.subject||'General';const d=m[q.type]||{};q.pos=+(q.marks??d.correct??4);q.neg=+(q.neg??d.wrong??1);q.sec=q.type==='num'?'B':'A';
    let s=p.subjects.find(x=>x.name===q.subject);if(!s)p.subjects.push(s={name:q.subject,idx:[],color:SC(q.subject,p.subjects.length)});s.idx.push(n);q._s=p.subjects.indexOf(s);p.total+=q.pos});
  p._p=1;return p}
const right=(q,a)=>q.type==='num'?Math.abs(Number(a)-Number(q.answer))<=1e-6*Math.max(1,Math.abs(Number(q.answer))):a===q.answer;

/* ---------- state ---------- */
let S=get('attempt'),list=[],ready=0,tick,route='home',depth=0,layer=null,wait=null,P=null,V=null,WN={},armed=0,M=[];
let H=get('history')||[],RF={st:'all',sub:'all',n:20},TAB='papers',GF='all';
if(S){S.paper=get('attempt_paper');if(!S.paper||S.over)S=null;else{prep(S.paper);S.paused=!!S.paused;S.minutes=S.minutes||S.paper.minutes}}
const save=()=>{const{paper,...r}=S;put('attempt',r)};
const stOf=n=>{const a=S.ans[n]!==undefined,m=S.mark[n];return a&&m?'am':m?'mk':a?'an':S.seen[n]?'na':'nv'};
const counts=()=>{const c={an:0,na:0,nv:0,mk:0,am:0};S.paper.questions.forEach((_,n)=>c[stOf(n)]++);return c};

/* ---------- navigation (history API: back button / gesture aware) ---------- */
const inExam=()=>route==='exam'&&S&&!S.paused;
const okR=r=>({home:1,info:!!P,exam:!!(S&&!S.paused),result:!!V,review:!!(V&&V.paper)})[r];
const st=r=>({r,d:depth,app:1});
function push(r){depth++;route=r;history.pushState(st(r),'');render()}
function replace(r){route=r;history.replaceState(st(r),'');render()}
function reset(then){closeLayer();const k=depth;route=then||'home';depth=then?1:0;
  const f=()=>then?history.pushState(st(then),''):history.replaceState(st('home'),'');
  if(k>0){wait=f;history.go(-k)}else f();render()}
const back=()=>depth>0?history.back():reset();
addEventListener('popstate',e=>{
  if(wait){const w=wait;wait=null;return w()}
  const s=e.state;if(!s||!s.app)return;
  if(layer){closeLayer();history.pushState(st(route),'');return}          // back closes sheet/dialog first
  if(s.r==='root'){
    if(!armed){armed=1;setTimeout(()=>armed=0,2000);history.pushState(st('home'),'');toast('Press back again to exit');return}
    const a=window.Capacitor?.Plugins?.App;return a?a.exitApp():history.back()}
  if(inExam()){history.pushState(st('exam'),'');return askLeave()}      // back during a test asks first
  route=s.r;depth=s.d;if(!okR(route))return reset();render()});
addEventListener('beforeunload',e=>{if(inExam()){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&inExam())clock()});

/* ---------- overlays ---------- */
function closeLayer(){if(layer){const f=layer;layer=null;f()}}
function modal(o){closeLayer();M=o.actions;OV.innerHTML=`<div class="mback"><div class="modal ${o.tone||''}" role="dialog" aria-modal="true"><div class="mic">${ic(o.icon,26)}</div><h3>${o.title}</h3><div class="mbody">${o.body||''}</div><div class="macts">${M.map((a,i)=>`<button class="btn ${a.c||''} block" data-m="${i}">${a.t}</button>`).join('')}</div></div></div>`;layer=()=>{OV.innerHTML=''};OV.querySelector('.btn').focus()}
OV.onclick=e=>{const b=e.target.closest('[data-m]');if(b){const f=M[b.dataset.m].f;closeLayer();f&&f()}else if(e.target.className==='mback')closeLayer()};
let tt;function toast(m){TS.textContent=m;TS.className='show';clearTimeout(tt);tt=setTimeout(()=>TS.className='',2800)}
const busy=v=>el('busy').hidden=!v;

/* ---------- home ---------- */
const fact=(i,t)=>`<span class="fact">${ic(i,16)}${t}</span>`;
const best=f=>Math.max(-1,...H.filter(h=>h.file===f).map(h=>pc(h.score,h.total)));
const card=p=>{const b=best(p.file);return `<button class="pc" data-a="open:${esc(p.file)}"><div><h3>${esc(p.title)}</h3><div class="facts">${fact('timer',p.minutes+' min')}${p.count?fact('list',pl(p.count,'question')):''}${p.marks?fact('award',p.marks+' marks'):''}</div>${p.subjects?`<div class="chips">${p.subjects.map((n,k)=>`<span class="chip" style="--sc:${SC(n,k)}"><i></i>${esc(n)}</span>`).join('')}</div>`:''}</div><div class="side">${S&&S.file===p.file?'<b class="badge warn">In progress</b>':b>=0?`<b class="badge">Best ${b}%</b>`:''}${ic('go')}</div></button>`};
const hrow=h=>{const p=pc(h.score,h.total);return `<div class="hrow"><button class="hm" data-a="hopen:${h.id}"><b class="pchip ${p>=60?'ok':p>=35?'mid':'bad'}">${p}%</b><span><b>${esc(h.title)}</b><small>${new Date(h.ts).toLocaleDateString([],{day:'numeric',month:'short'})} · ${sg(h.score)} / ${h.total} · ${h.correct} correct, ${h.wrong} wrong</small></span></button><button class="ib" data-a="hdel:${h.id}" aria-label="Delete attempt">${ic('trash',18)}</button></div>`};
const groupOf=p=>p.group||((p.subjects||[]).length===1?p.subjects[0]:'Mixed');
function home(){
  const rs=S?(()=>{const n=S.paper.questions.length,a=Object.keys(S.ans).length,l=Math.max(0,S.paused?S.left/1000:(S.end-Date.now())/1000);return `<section class="resume"><span class="badge warn">${S.paused?'Paused':'In progress'}</span><h3>${esc(S.paper.title)}</h3><p>${a} of ${n} answered · ${hms(l)} left</p><div class="bar"><i style="width:${pc(a,n)}%"></i></div><div class="row"><button class="btn pri" data-a="resume">${ic('play',18)}Resume</button><button class="btn" data-a="discard">${ic('trash',18)}Discard</button></div></section>`})():'';
  const tabs=`<div class="tabs" role="tablist">${[['papers','Mock papers',list.length],['done','Attempted',H.length]].map(([k,l,n])=>`<button role="tab" aria-selected="${TAB===k}" class="${TAB===k?'on':''}" data-a="tab:${k}">${l}<span>${n}</span></button>`).join('')}</div>`;
  let body;
  if(TAB==='done'){
    body=H.length?`<div class="sh"><h2>Your attempts</h2><button class="lnk" data-a="hclear">Clear all</button></div>${H.map(hrow).join('')}`
      :`<div class="card empty">${ic('award',28)}<p>No attempts yet. Finish a mock paper and it will show up here.</p><button class="btn pri" data-a="tab:papers">Browse mock papers</button></div>`}
  else{
    const gs=[...new Set(list.map(groupOf))],g=gs.includes(GF)?GF:'all',shown=list.filter(p=>g==='all'||groupOf(p)===g);
    body=(gs.length>1?`<div class="flt">${['all',...gs].map(k=>`<button class="${g===k?'on':''}" data-a="gf:${esc(k)}">${k==='all'?'All':esc(k)}</button>`).join('')}</div>`:'')
      +(!ready?'<div class="sk"></div><div class="sk"></div>':shown.length?shown.map(card).join(''):`<div class="card empty">${ic('info',28)}<p>No papers loaded. Add files to www/papers or check your connection.</p><button class="btn" data-a="retry">Try again</button></div>`)}
  $.innerHTML=`<div class="screen">${hdr('CrackJEE','Practice like it’s exam day.')}${rs}${tabs}${body}<p class="credit">Questions: eQOURSE/jee-main-questions (CC BY 4.0)</p></div>`}
async function loadList(){try{list=await load('index.json')}catch{list=[]}ready=1;if(route==='home')render(1)}

/* ---------- paper intro ---------- */
async function openPaper(file){busy(1);
  try{P=prep(await load(file));const ix=list.find(x=>x.file===file)||{};P.title=ix.title||P.title;P.minutes=P.minutes||ix.minutes||180;P.file=file;busy(0);push('info')}
  catch{busy(0);toast('Could not load this paper. Check your connection.')}}
function info(){const p=P,rows=[];
  p.subjects.forEach(s=>['A','B'].forEach(c=>{const ix=s.idx.filter(i=>p.questions[i].sec===c);if(ix.length){const q=p.questions[ix[0]];rows.push(`<tr><td><i class="dot" style="background:${s.color}"></i>${esc(s.name)}</td><td>${c} · ${q.type==='num'?'Numerical':'Single correct'}</td><td>${ix.length}</td><td>${sg(q.pos)} / ${q.neg?'−'+q.neg:'0'}</td></tr>`)}}));
  $.innerHTML=`<div class="screen">${hdr('Before you start','',1)}
  <section class="card"><h3 style="font-size:19px">${esc(p.title)}</h3><div class="facts">${fact('timer',p.minutes+' minutes')}${fact('list',pl(p.questions.length,'question'))}${fact('award',p.total+' marks')}</div></section>
  <section class="card"><h3>${ic('list',18)}Paper pattern and marking</h3><table><tr><th>Subject</th><th>Section</th><th>Qs</th><th>Right / wrong</th></tr>${rows.join('')}</table><p><small>Unattempted questions score 0.</small></p></section>
  <section class="card"><h3>${ic('info',18)}How the test works</h3><ul><li>The timer starts when you tap Start and the test submits itself at zero.</li><li>Answers save automatically. Change or clear them any time.</li><li>Mark for review flags a question. Marked questions still count if answered.</li><li>Leaving the test pauses the timer. Resume from Home.</li><li>Desktop keys: ← → move, 1–4 pick an option, M marks, C clears.</li></ul></section>
  <section class="card"><h3>Question palette</h3><div class="lg2"><span><b class="pt an"></b>Answered</span><span><b class="pt na"></b>Not answered</span><span><b class="pt"></b>Not visited</span><span><b class="pt mk"></b>Marked</span></div></section>
  <div class="cta"><button class="btn pri lg block" data-a="begin">${ic('play',20)}Start test</button></div></div>`}
function begin(){S?modal({icon:'info',tone:'warn',title:'Discard unfinished test?',body:'Starting a new test removes your saved progress on the current one.',actions:[{t:'Discard and start',c:'pri',f:start},{t:'Cancel'}]}):start()}
function start(){const p=P;S={file:p.file,paper:p,i:0,ans:{},mark:{},seen:{},minutes:p.minutes,end:Date.now()+p.minutes*60000,left:null,paused:false};put('attempt_paper',p);save();replace('exam')}
function resume(){if(S.paused){S.end=Date.now()+S.left;S.paused=false;S.left=null;save()}push('exam')}
function pause(){S.left=Math.max(0,S.end-Date.now());S.paused=true;S.end=null;save();reset();toast('Test paused. Resume it from Home.')}
const askLeave=()=>modal({icon:'pause',tone:'warn',title:'Leave this test?',body:'Your answers are saved and the timer pauses while you’re away. Resume anytime from Home.',actions:[{t:'Stay in test',c:'pri'},{t:'Pause and exit',f:pause}]});
function askSubmit(){const c=counts(),n=S.paper.questions.length,un=c.na+c.mk+c.nv,l=Math.max(0,S.end-Date.now())/1000;
  modal({icon:'send',title:'Submit test?',body:`${un?`You have ${un} unanswered question${un>1?'s':''}. `:'All questions answered. '}Time left: ${hms(l)}.<div class="sum"><div><b>${c.an+c.am}</b><small>Answered</small></div><div><b>${c.na+c.mk}</b><small>Not answered</small></div><div><b>${c.mk+c.am}</b><small>Marked for review</small></div><div><b>${c.nv}</b><small>Not visited</small></div></div>`,actions:[{t:'Submit test',c:'pri',f:()=>finish()},{t:'Keep working'}]})}

/* ---------- exam ---------- */
function exam(){const p=S.paper;
  $.innerHTML=`<div class="exam"><div class="xhead"><div class="xbar"><button class="ib" data-a="exit" aria-label="Leave test">${ic('back')}</button><span class="logo sm hide-s">${mark(18)}</span><div class="xt"><b>${esc(p.title)}</b><span id="xq"></span></div><div class="timer" id="timer">${ic('timer',18)}<b id="time">00:00:00</b></div><button class="ib pbtn" data-a="pal" aria-label="Question palette">${ic('grid')}</button><button class="btn pri sm" data-a="submit">${ic('send',18)}<span class="hide-s">Submit</span></button></div>${p.subjects.length>1?'<nav class="stabs" id="stabs"></nav>':''}</div><div class="xbody"><section class="qcard" id="qpane"></section><aside class="pal" id="pal"></aside></div><footer class="xfoot" id="xfoot"></footer><div class="scrim" data-a="palx"></div></div>`;
  WN={};const l=(S.end-Date.now())/1000;[600,300,60].forEach(m=>{if(l<=m)WN[m]=1});paint();clock();tick=setInterval(clock,500)}
function clock(){if(!S||S.paused)return;const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));if(!s)return finish(true);
  const t=el('time');if(t)t.textContent=hms(s);const w=el('timer');if(w)w.className='timer'+(s<=60?' crit':s<=300?' warn':'');
  [600,300,60].forEach(m=>{if(s<=m&&!WN[m]){WN[m]=1;toast(`${m/60} minute${m>60?'s':''} left`)}})}
function paint(){paintQ();paintRest()}
function paintQ(){const p=S.paper,q=p.questions[S.i],s=p.subjects[q._s],a=S.ans[S.i];S.seen[S.i]=1;save();
  el('qpane').innerHTML=`<div class="qh"><div class="qn"><b>Q${S.i+1}</b><em>of ${p.questions.length}</em></div><div class="qm"><span class="chip" style="--sc:${s.color}"><i></i>${esc(s.name)}</span><span class="chip">Section ${q.sec} · ${q.type==='num'?'Numerical value':'Single correct'}</span><span class="chip mk">${sg(q.pos)} / ${q.neg?'−'+q.neg:'0'}</span><span class="chip mr" id="mchip" ${S.mark[S.i]?'':'hidden'}>${ic('flag',14,'fill')}Marked</span></div></div><div class="qtext">${esc(q.text)}</div>${q.image?`<img src="${esc(q.image)}" alt="Question figure">`:''}
  ${q.type==='num'?`<input class="num" id="num" inputmode="text" autocomplete="off" placeholder="Type your numerical answer" value="${esc(a)}">`:`<div class="opts">${q.options.map((o,k)=>`<label class="opt ${a===k?'sel':''}"><input type="radio" name="o" value="${k}" ${a===k?'checked':''}><span class="bub">${'ABCD'[k]}</span><span>${esc(o)}</span></label>`).join('')}</div>`}`;math(el('qpane'))}
function paintRest(){const p=S.paper,N=p.questions.length,i=S.i,q=p.questions[i],c=counts(),sel=S.ans[i]!==undefined;
  el('xq').textContent=`Question ${i+1} of ${N} · ${c.an+c.am} answered`;
  const tb=el('stabs');if(tb)tb.innerHTML=p.subjects.map((s,k)=>`<button data-a="subj:${k}" class="${k===q._s?'on':''}" style="--sc:${s.color}"><i></i>${esc(s.name)}<small>${s.idx.filter(n=>S.ans[n]!==undefined).length}/${s.idx.length}</small></button>`).join('');
  el('pal').innerHTML=`<div class="ph"><h3>Questions</h3><button class="ib" data-a="palx" aria-label="Close">${ic('x')}</button></div><div class="lg2"><span><b class="pt an"></b>Answered ${c.an+c.am}</span><span><b class="pt na"></b>Not answered ${c.na}</span><span><b class="pt"></b>Not visited ${c.nv}</span><span><b class="pt mk"></b>Marked ${c.mk+c.am}</span></div>`+p.subjects.map(s=>`<div class="pg"><h4><i style="background:${s.color}"></i>${esc(s.name)}</h4>${['A','B'].map(x=>{const ix=s.idx.filter(n=>p.questions[n].sec===x);return ix.length?`<small>Section ${x} · ${x==='B'?'Numerical':'Single correct'}</small><div class="grid">${ix.map(n=>`<button class="pt ${stOf(n)} ${n===i?'cur':''}" data-a="go:${n}" aria-label="Question ${n+1}">${n+1}</button>`).join('')}</div>`:''}).join('')}</div>`).join('')+`<button class="btn pri block" data-a="submit">${ic('send',18)}Submit test</button><button class="btn block" data-a="theme" style="margin-top:8px" aria-label="Switch theme">${tIcon()}</button>`;
  el('xfoot').innerHTML=`<button class="btn" data-a="prev" ${i?'':'disabled'} aria-label="Previous">${ic('prev')}Prev</button><button class="btn" data-a="clear" ${sel?'':'disabled'} aria-label="Clear answer">${ic('redo')}Clear</button><button class="btn ${S.mark[i]?'on':''}" data-a="mark" aria-label="Mark for review">${ic('flag',20,S.mark[i]?'fill':'')}${S.mark[i]?'Marked':'Mark'}</button><button class="btn pri" data-a="next">${i===N-1?`Finish${ic('send')}`:`Next${ic('next')}`}</button>`}
function go(n){if(n<0||n>=S.paper.questions.length)return;S.i=n;paint();scrollTo(0,0)}
function setNum(raw){const v=raw.replace(/[^0-9.\-]/g,''),i=el('num');if(i&&i.value!==v)i.value=v;if(v!==''&&!isNaN(v))S.ans[S.i]=v;else delete S.ans[S.i];save();paintRest()}
function togglePal(){const e=document.querySelector('.exam');if(layer)return closeLayer();e.classList.add('pal-open');layer=()=>e.classList.remove('pal-open')}
function finish(auto){if(!S)return;clearInterval(tick);const p=S.paper,subs=p.subjects.map(s=>({name:s.name,color:s.color,score:0,total:0,correct:0,wrong:0,skip:0}));let score=0,c=0,w=0,lost=0;
  p.questions.forEach((q,n)=>{const a=S.ans[n],b=subs[q._s];b.total+=q.pos;if(a===undefined)b.skip++;else if(right(q,a)){c++;score+=q.pos;b.correct++;b.score+=q.pos}else{w++;score-=q.neg;lost+=q.neg;b.wrong++;b.score-=q.neg}});
  const used=S.minutes*60-Math.max(0,(S.paused?S.left:S.end-Date.now())/1000);
  const r={id:Date.now(),file:S.file,title:p.title,ts:Date.now(),minutes:S.minutes,used,score,total:p.total,correct:c,wrong:w,skip:p.questions.length-c-w,lost,n:p.questions.length,subs,ans:S.ans,mark:S.mark};
  H=[r,...H].slice(0,40);put('history',H);V={...r,paper:p};S=null;rm('attempt');rm('attempt_paper');RF={st:'all',sub:'all',n:20};TAB='done';
  reset('result');if(auto)toast('Time’s up. Your test was submitted.')}

/* ---------- result + review ---------- */
function result(){const r=V,p=pc(r.score,r.total),att=r.correct+r.wrong,acc=pc(r.correct,att),C=+(2*Math.PI*52).toFixed(1);
  const msg=p>=80?'Excellent work':p>=60?'Solid attempt':p>=35?'Keep practising':'Time to revisit the basics',rated=r.subs.filter(s=>s.total).map(s=>({...s,p:pc(s.score,s.total)})).sort((a,b)=>a.p-b.p);
  const tips=[r.lost?`${r.lost} marks lost to wrong answers.`:'',r.skip?`${r.skip} question${r.skip>1?'s':''} left unattempted.`:'',rated.length>1?`Weakest subject: ${esc(rated[0].name)} (${rated[0].p}%).`:''].filter(Boolean);
  $.innerHTML=`<div class="screen">${hdr('Result',r.title,1)}
  <section class="card rhero"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle id="arc" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div class="v"><b>${sg(r.score).replace('+','')}</b><small>of ${r.total}</small></div></div><div><h2>${msg}</h2><p>${p}% score · ${acc}% accuracy</p><p>${ic('timer',16)}${dur(r.used)} of ${r.minutes} min</p></div></section>
  <div class="kpis"><div class="ok">${ic('check',18)}<b>${r.correct}</b>Correct</div><div class="bad">${ic('x',18)}<b>${r.wrong}</b>Wrong</div><div>${ic('info',18)}<b>${r.skip}</b>Skipped</div></div>
  ${r.subs.map(s=>{const n=s.correct+s.wrong+s.skip;return `<div class="card"><div class="sub"><b><i class="dot" style="background:${s.color}"></i>${esc(s.name)}</b><b>${sg(s.score)} / ${s.total}</b></div><div class="seg"><i class="ok" style="width:${pc(s.correct,n)}%"></i><i class="bad" style="width:${pc(s.wrong,n)}%"></i></div><small>${s.correct} correct · ${s.wrong} wrong · ${s.skip} skipped</small></div>`}).join('')}
  ${tips.length?`<div class="card"><h3>${ic('info',18)}Insights</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>`:''}
  <div class="row" style="margin-top:16px">${r.paper?`<button class="btn pri block" data-a="review">${ic('list',18)}Review answers</button>`:''}${r.file?`<button class="btn" style="flex:1" data-a="retake">${ic('redo',18)}Retake</button>`:''}<button class="btn" style="flex:1" data-a="home">Home</button></div></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const a=el('arc');if(a)a.style.strokeDashoffset=C*(1-p/100)}))}
const stat=(q,a)=>a===undefined?'skip':right(q,a)?'ok':'bad';
function rq({q,n,s}){const a=V.ans[n],m=s==='ok'?q.pos:s==='bad'?-q.neg:0,sb=V.paper.subjects[q._s];
  const body=q.type==='num'?`<div class="nr">${a!==undefined?`<div class="${s}">Your answer: <b>${esc(a)}</b></div>`:''}<div class="ok">Correct answer: <b>${esc(q.answer)}</b></div></div>`:`<div class="opts">${q.options.map((o,k)=>`<div class="ro ${k===q.answer?'ok':k===a?'bad':''}"><span class="bub">${'ABCD'[k]}</span><span>${esc(o)}</span>${k===q.answer?ic('check',18):k===a?ic('x',18):''}</div>`).join('')}</div>`;
  return `<article class="card rq ${s}"><div class="rh"><b>Q${n+1}</b><span class="chip" style="--sc:${sb.color}"><i></i>${esc(q.subject)}</span><span class="res ${s}">${s==='ok'?'Correct':s==='bad'?'Wrong':'Skipped'} ${sg(m)}</span></div><div class="qtext">${esc(q.text)}</div>${q.image?`<img src="${esc(q.image)}" alt="Question figure">`:''}${body}${q.solution?`<details class="sol"><summary>Solution</summary><div class="qtext">${esc(q.solution)}</div></details>`:''}</article>`}
function review(){const all=V.paper.questions.map((q,n)=>({q,n,s:stat(q,V.ans[n])})),cnt={all:all.length,ok:0,bad:0,skip:0};all.forEach(x=>cnt[x.s]++);
  const rows=all.filter(x=>(RF.st==='all'||x.s===RF.st)&&(RF.sub==='all'||x.q._s===RF.sub));
  $.innerHTML=`<div class="screen">${hdr('Review',V.title,1)}
  <div class="flt">${[['all','All'],['ok','Correct'],['bad','Wrong'],['skip','Skipped']].map(([k,l])=>`<button class="${RF.st===k?'on':''}" data-a="rf:${k}">${l} ${cnt[k]}</button>`).join('')}</div>
  ${V.paper.subjects.length>1?`<div class="flt">${[['all','All subjects'],...V.paper.subjects.map((s,k)=>[k,s.name])].map(([k,l])=>`<button class="${RF.sub===k?'on':''}" data-a="rs:${k}">${esc(l)}</button>`).join('')}</div>`:''}
  ${rows.length?rows.slice(0,RF.n).map(rq).join(''):`<div class="card empty">${ic('info',28)}<p>No questions match this filter.</p></div>`}${rows.length>RF.n?`<button class="btn block" data-a="more">Show more (${rows.length-RF.n} left)</button>`:''}</div>`}
async function hopen(id){const r=H.find(x=>x.id==id);if(!r)return;busy(1);let paper=null;try{if(r.file){paper=prep(await load(r.file));if(paper.questions.length!==r.n)paper=null}}catch{}busy(0);V={...r,paper};RF={st:'all',sub:'all',n:20};push('result');if(!paper)toast('Paper unavailable. Showing the summary only.')}

/* ---------- render + events ---------- */
function render(keep){clearInterval(tick);({home,info,exam,result,review}[route]||home)();math($);if(!keep)scrollTo(0,0)}
function act(a,n){
  switch(a){
    case'tab':TAB=n;return render(1);case'gf':GF=n;return render(1);case'theme':return theme();case'back':return back();case'home':return reset();case'open':return openPaper(n);case'begin':return begin();case'resume':return resume();
    case'retry':ready=0;render(1);return loadList();case'review':return push('review');case'retake':return openPaper(V.file);case'hopen':return hopen(n);
    case'more':RF.n+=20;return render(1);case'rf':RF.st=n;RF.n=20;return render(1);case'rs':RF.sub=n==='all'?n:+n;RF.n=20;return render(1);
    case'discard':return modal({icon:'trash',tone:'bad',title:'Discard this test?',body:'Your saved answers and progress will be deleted.',actions:[{t:'Discard',c:'danger',f:()=>{S=null;rm('attempt');rm('attempt_paper');render(1)}},{t:'Cancel',c:'pri'}]});
    case'hdel':return modal({icon:'trash',tone:'bad',title:'Delete this attempt?',body:'It will be removed from your history.',actions:[{t:'Delete',c:'danger',f:()=>{H=H.filter(h=>h.id!=n);put('history',H);render(1)}},{t:'Cancel',c:'pri'}]});
    case'hclear':return modal({icon:'trash',tone:'bad',title:'Clear all attempts?',body:'Your whole attempt history will be deleted.',actions:[{t:'Clear all',c:'danger',f:()=>{H=[];put('history',H);render(1)}},{t:'Cancel',c:'pri'}]});
  }
  if(!inExam())return;if(Date.now()>=S.end)return finish(true);
  const N=S.paper.questions.length;
  switch(a){
    case'exit':return askLeave();case'submit':return askSubmit();case'pal':return togglePal();case'palx':return closeLayer();
    case'go':closeLayer();return go(+n);case'subj':closeLayer();return go(S.paper.subjects[+n].idx[0]);
    case'next':return S.i<N-1?go(S.i+1):askSubmit();case'prev':return go(S.i-1);
    case'clear':delete S.ans[S.i];save();paintQ();return paintRest();
    case'mark':S.mark[S.i]=!S.mark[S.i];save();el('mchip').hidden=!S.mark[S.i];return paintRest();
  }}
$.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const s=b.dataset.a,i=s.indexOf(':');act(i<0?s:s.slice(0,i),i<0?'':s.slice(i+1))});
$.addEventListener('change',e=>{if(e.target.name!=='o'||!inExam())return;if(Date.now()>=S.end)return finish(true);S.ans[S.i]=+e.target.value;save();$.querySelectorAll('.opt').forEach(l=>l.classList.toggle('sel',l.firstElementChild.checked));paintRest()});
$.addEventListener('input',e=>{if(e.target.id!=='num'||!inExam())return;if(Date.now()>=S.end)return finish(true);setNum(e.target.value)});
addEventListener('keydown',e=>{
  if(e.key==='Escape')return closeLayer();
  if(!inExam()||layer||e.ctrlKey||e.metaKey||e.altKey||(e.target.tagName==='INPUT'&&e.target.type!=='radio'))return;
  const k=e.key.toLowerCase(),q=S.paper.questions[S.i];
  if(k==='arrowright'||k==='n'){e.preventDefault();act('next')}else if(k==='arrowleft'||k==='p'){e.preventDefault();act('prev')}
  else if(k==='m')act('mark');else if(k==='c'||k==='delete')act('clear');
  else if(q.type==='mcq'&&/^[1-4a-d]$/.test(k)){const v=isNaN(k)?'abcd'.indexOf(k):+k-1,r=document.querySelector(`input[name=o][value="${v}"]`);if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}}});

/* ---------- boot ---------- */
{const s=history.state;if(!s||!s.app){history.replaceState({r:'root',d:-1,app:1},'');history.pushState(st('home'),'')}else{route=s.r;depth=Math.max(0,s.d);if(s.r==='root'){route='home';depth=0;history.pushState(st('home'),'')}}}
if(S&&!S.paused){S.end<=Date.now()?finish(true):reset('exam')}else if(!okR(route))reset();else render();
loadList();

/* ---------- splash: logo loader for ~3.2 s, then the app ---------- */
{const sp=el('splash');if(sp)setTimeout(()=>{sp.classList.add('out');setTimeout(()=>sp.remove(),500)},3200)}
