/* The party room screen: home, list of games, table (choose + wait), chat, podium, and the frame the games run in. */
(()=>{
const {Party,rnd,text}=SNSParty,S=SNSGames,A=SNSAvatar,$=i=>document.getElementById(i),now=()=>performance.now();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem('sns-'+k))??d}catch(e){return d}},SV=(k,v)=>{try{localStorage.setItem('sns-'+k,JSON.stringify(v))}catch(e){}};
const SS=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('sns-'+k));v===null?sessionStorage.removeItem('sns-'+k):sessionStorage.setItem('sns-'+k,JSON.stringify(v))}catch(e){return null}};
let lang=LS('lang',/^(id|ms|in)\b/i.test(navigator.language||'')?'id':'en');
const tr=(en,id)=>lang==='id'?id:en,lb=x=>Array.isArray(x)?tr(x[0],x[1]):x;
const safe=(f,...a)=>{try{return f&&f(...a)}catch(e){console.error(e)}};
/* the character is shared with the quiz */
let me={...A.def,n:''};try{const o=JSON.parse(localStorage.getItem('snsquiz-char'));if(A.valid(o))me={...A.clean(o),n:text(o.n,12)};else if(o&&o.n)me.n=text(o.n,12)}catch(e){}
const keepMe=()=>{try{localStorage.setItem('snsquiz-char',JSON.stringify(me))}catch(e){}},myC=()=>A.clean(me);
const I={back:'<path d="M15 5l-7 7 7 7"/>',share:'<path d="M12 15V4M8 7.500L12 4l4 3.500M6 11H5v9h14v-9h-1"/>',chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',send:'<path d="M4 12l16-7-6 15-3-6z"/>',ok:'<path d="M5 13l4 4L19 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',swap:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>'},ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
/* replace a block only when it really changed, and keep the keyboard focus where it was */
const put=(el,h)=>{if(!el||el._h===h)return false;const f=document.activeElement,k=f&&el.contains(f)&&f.dataset&&f.dataset.f;el.innerHTML=el._h=h;if(k)el.querySelector(`[data-f="${CSS.escape(k)}"]`)?.focus({preventScroll:true});return true};
/* keyed list: every item keeps its own element */
const list=(el,items,key,make,fill)=>{const have=new Map([...el.children].map(c=>[c.dataset.key,c]));items.forEach((it,i)=>{const k=String(key(it));let c=have.get(k);if(c)have.delete(k);else{c=make(it);c.dataset.key=k}if(el.children[i]!==c)el.insertBefore(c,el.children[i]||null);fill(c,it,i)});for(const c of have.values())c.remove()};
const mk=(t,cls)=>{const e=document.createElement(t);if(cls)e.className=cls;return e};
const face=(c,m)=>A.svg(c,m,A.FACE,'face');

let P=null,view='home',want='',msg='',pick={},lastSet=0,pod=null,edit='h',mood='biasa',unread=0,open_=0,chatBig=0,tok=0,rt=0,armed=0;
/* ---------- helpers over the room ---------- */
const all=()=>P?P.all():[],who=id=>all().find(m=>m.id===id);
const clean=o=>({n:text(o.n,12)||'?',c:A.clean(o.c),ps:+o.ps||99,tb:/^[a-z]+\.\d{1,2}$/.test(o.tb||'')?o.tb:'',st:+o.st||0,r:o.r?1:0,pk:o.pk&&typeof o.pk=='object'?o.pk:0,tm:o.tm===0||o.tm===1?o.tm:null,set:o.set&&typeof o.set=='object'?o.set:0,in:text(o.in,16),go:o.go&&typeof o.go=='object'?o.go:0,end:o.end&&typeof o.end=='object'?o.end:0,lg:o.lg==='id'?'id':'en'});
function tables(){const T=new Map;for(const m of all()){if(!m.tb)continue;const g=S.by[m.tb.split('.')[0]];if(!g||m.away&&now()-m.since>45000)continue;let t=T.get(m.tb);if(!t)T.set(m.tb,t={id:m.tb,g,seats:[]});t.seats.push(m)}
 for(const t of T.values()){t.seats.sort((a,b)=>a.st-b.st||(a.id<b.id?-1:1));t.here=t.seats.filter(m=>!m.away);t.lead=t.here[0]||t.seats[0];t.set=S.fix(t.g.sets,t.lead.set||(t.lead.me?lastSet:0));t.run=t.seats.some(m=>m.in&&!m.away);t.free=t.g.max-t.seats.length}return T}
const mine=()=>P&&P.self.tb?tables().get(P.self.tb):null;
const teamsOn=(t,n)=>!!t.g.teams&&t.g.teams(t.set,n);
function sides(seats){const cap=Math.ceil(seats.length/2),n=[0,0],r=[];seats.forEach((m,i)=>{if((m.tm===0||m.tm===1)&&n[m.tm]<cap){r[i]=m.tm;n[m.tm]++}});seats.forEach((m,i)=>{if(r[i]===undefined){const k=n[0]<=n[1]&&n[0]<cap?0:n[1]<cap?1:0;r[i]=k;n[k]++}});return r}
const pickOf=(g,m)=>S.fix(g.pick,m.pk);
/* ---------- getting into a room ---------- */
function toast(t,ms=3200){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms)}
const go=(v,m='')=>{view=v;msg=m;render()};
async function enter(code,fresh){
 if(!me.n.trim()){want=want||'';return go('home',tr('Type your name first.','Tulis nama kamu dulu, ya.'))}
 if(P)leave(0);const tk=++tok;view='wait';msg=code||'';render();
 for(let tries=0;tries<6;tries++){
  const c=code||String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000),old=SS('room'),id=old&&old.code===c?old.id:rnd(10);
  const p=new Party(c,id,{n:me.n,c:myC(),ps:old&&old.code===c?old.ps:99,tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0,lg:lang},{clean,change:()=>P===p&&sync(),tick:()=>P===p&&tick(),chat:e=>P===p&&heard(e),joined:(m,first)=>P===p&&!first&&note(m.n+tr(' joined the room',' masuk ke room')),gone:m=>P===p&&note(m.n+tr(' left the room',' keluar dari room')),
   kicked:()=>P===p&&(leave(0),go('home',tr('You were removed from the room.','Kamu dikeluarkan dari room.'))),twin:()=>{if(P===p){SS('room',null);location.reload()}}});
  let ok=false;try{ok=await p.open()}catch(e){}
  if(tk!==tok){p.close(0);return}
  if(!ok){p.close(0);return go('home',tr('The game relays cannot be reached. Check your internet, turn off any VPN or ad blocker, and try again.','Server permainan tidak bisa dihubungi. Periksa internet, matikan VPN atau pemblokir iklan, lalu coba lagi.'))}
  await new Promise(r=>setTimeout(r,1400));if(tk!==tok){p.close(0);return}
  if(!code&&p.members.size){p.close(0);continue}
  P=p;p.typed=!!code&&!(old&&old.code===c);if(p.self.ps===99)p.self.ps=1+Math.max(0,...[...p.members.values()].map(m=>m.ps===99?0:m.ps));
  SS('room',{code:c,id,ps:p.self.ps});SV('last',{code:c,at:Date.now()});try{if(history.state?.r!==2){history.replaceState({r:1},'','#'+c);history.pushState({r:2},'','#'+c)}else history.replaceState({r:2},'','#'+c)}catch(e){}
  view='lounge';p.set({});sync();for(const e of p.chat)e.seen=1;
  if(want&&S.by[want]&&!P.self.tb){const g=want;want='';sit(g)}return}
 go('home',tr('Could not make a room. Try again.','Room gagal dibuat. Coba lagi.'))}
function leave(bye=1){tok++;if(run)stopRun();unframe();if(P){const p=P;P=null;p.close(bye)}pod=null;lastSet=0;unread=0;open_=0;if(bye)SS('room',null);out()}
/* leave the room's address too, so the phone's back button goes to the arcade and not back into the room */
let outing=0;const clear=()=>{try{history.replaceState(null,'',location.pathname)}catch(e){}},out=()=>{if(P)return;if(history.state?.r===2){outing=1;history.back()}else if(history.state?.r===1)clear()};
/* ---------- tables ---------- */
function sit(gi,id){const g=S.by[gi];if(!P||!g||run)return;const T=tables();let t=id?T.get(id):null;if(t&&t.free<1&&P.self.tb!==id){t=null;toast(tr('That table is full.','Meja itu sudah penuh.'))}
 if(!t)t=[...T.values()].filter(t=>t.g===g&&!t.run&&t.free>0&&!t.seats.some(m=>m.me)).sort((a,b)=>b.seats.length-a.seats.length)[0];
 let fresh=0;if(!t){let n=1;while(T.has(gi+'.'+n))n++;t={id:gi+'.'+n,seats:[]};fresh=1}
 {const saved=LS('pick-'+gi,0),oth=t.seats.filter(m=>!m.me).map(m=>S.fix(g.pick,m.pk));pick=S.fix(g.pick,saved||{});
  /* first time here: something nobody at the table has yet */
  if(!saved)for(const d of g.pick||[])if(['car','club','color'].includes(d.kind)){const free=d.opts.map(o=>o[0]).filter(v=>v!=='none'&&!oth.some(k=>k[d.k]===v));if(free.length)pick[d.k]=free[Math.random()*free.length|0]}}
 lastSet=fresh?S.fix(g.sets,LS('set-'+gi,{})):t.set;pod=null;
 P.set({tb:t.id,st:Math.max(0,...t.seats.filter(m=>!m.me).map(m=>m.st))+1,r:0,pk:pick,tm:null,in:'',go:0,end:0,set:fresh?lastSet:0});
 if(fresh&&!(sit.at&&sit.at[gi]>now()-20000)){(sit.at??={})[gi]=now();if(P.members.size)P.say('',t.id)}
 frameFor(g);view='table';render();$('view').scrollTop=0}
function stand(){if(run)stopRun();if(P)P.set({tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0});pod=null;unframe();view='lounge';render()}
const setPick=(k,v)=>{const t=mine();if(!t)return;pick=S.fix(t.g.pick,{...pick,[k]:v});SV('pick-'+t.g.id,pick);P.set({pk:pick})};
function launch(){const t=mine();if(!t||run||!t.lead.me)return;const l=t.here.slice(0,t.g.max);if(l.length<t.g.min||l.some(m=>!m.me&&!m.r))return;
 const tm=sides(l),teams=teamsOn(t,l.length),{bk,ow}=P.route(l.map(m=>m.id)),id=rnd(10);
 const g={run:id,g:t.g.id,tb:t.id,ro:l.map(m=>m.id),pl:l.map((m,i)=>({id:m.id,n:m.n,c:m.c,pk:pickOf(t.g,m),tm:teams?tm[i]:0})),teams:teams?1:0,set:t.set,seed:crypto.getRandomValues(new Uint32Array(1))[0]>>>1,bk,ow};
 P.set({go:g,in:id,end:0});begin(g)}
/* ---------- one match ---------- */
let run=null,frame=null,lastRun='',ends=new Set;
function frameFor(g){if(frame&&frame.g===g)return;unframe();$('stage').className='';const f=mk('iframe');f.title=g.name;f.allow='fullscreen; autoplay; accelerometer; gyroscope; clipboard-write';f.src=g.file+'?room';frame={g,el:f,cfg:null};$('slot').append(f)}
function unframe(){if(frame){frame.el.remove();frame=null}stageOff()}
const stageOn=()=>{document.body.classList.add('playing');$('stage').className='on '+(frame?.g.id||'');open_=0;chatPos()},stageOff=()=>{document.body.classList.remove('playing');$('stage').className=frame&&frame.cfg?'idle':'';chatPos()};
self.SNSHub={lang:()=>lang,attach(win,cfg){if(!frame||frame.el.contentWindow!==win)return false;frame.cfg=cfg;if(run&&!run.live)setTimeout(fire,60);else{const f=frame;setTimeout(()=>{if(frame===f&&!run)$('stage').className='idle'},900)}paintLoop();return true}};
function begin(o){const g=S.by[o.g];if(!g||run||!Array.isArray(o.ro)||!o.ro.includes(P.id))return;lastRun=o.run;pod=null;
 const pl=o.ro.slice(0,g.max).map(id=>{const r=(Array.isArray(o.pl)?o.pl:[]).find(p=>p&&p.id===id)||who(id)||{};return{id:text(id,24),n:text(r.n,12)||'?',c:A.clean(r.c),pk:S.fix(g.pick,r.pk),tm:r.tm===1?1:0}}),same={};
 for(const p of pl){same[p.n]=(same[p.n]||0)+1;if(same[p.n]>1)p.n=(p.n.slice(0,10)+' '+same[p.n])}
 run={id:o.run,g,pl,set:S.fix(g.sets,o.set),seed:(+o.seed||1)>>>0,ow:Math.min(900,Math.max(10,+o.ow||200)),teams:!!o.teams,host:o.ro[0]===P.id,hid:o.ro[0],live:0,seq:0,gv:0,gs:0,seen:-1,an:{},acts:[],n:0,t0:now(),on:'',beat:0,was:{}};
 run.ch=P.channel(o.run,Array.isArray(o.bk)?o.bk.filter(Number.isInteger):[],m=>heardRun(o.run,m));
 P.set({in:o.run,r:0});frameFor(g);view='play';stageOn();$('load').hidden=false;put($('load'),`<div><b>${esc(g.name)}</b><span>${tr('Getting ready…','Menyiapkan permainan…')}</span></div>`);render();awake();if(frame.cfg)setTimeout(fire,60)}
function fire(){if(!run||run.live||!frame||!frame.cfg)return;run.live=1;$('load').hidden=true;try{const w=frame.el.contentWindow;w.focus();w.dispatchEvent(new w.Event('resize'))}catch(e){}
 const r=run,mine_=()=>run===r;
 const R={me:P.id,host:r.host,set:r.set,run:r.id,code:()=>P?.code||'',players:()=>players(r),
  setState(o){if(!mine_()||!r.host)return;r.gs=o;r.gv++;cast();setTimeout(()=>{if(mine_()&&r.gv!==r.seen){r.seen=r.gv;safe(frame?.cfg.state,r.gs,true)}})},
  act(o){if(!mine_())return;o=JSON.parse(JSON.stringify(o));if(r.host)return void setTimeout(()=>mine_()&&safe(frame?.cfg.act,P.id,o));r.acts.push({n:++r.n,o});sendActs()},
  fast(o){if(mine_())r.ch.fast({t:'f',i:P.id,o})},
  finish(rk,tit=''){if(mine_()&&r.host)finish(rk,tit)},leave:()=>mine_()&&stand()};
 r.R=R;safe(frame.cfg.start,R,{me:P.id,host:r.host,players:r.pl,set:r.set,seed:r.seed,run:r.id,ow:r.ow,teams:r.teams,lang});
 if(r.gs&&r.gv!==r.seen){r.seen=r.gv;safe(frame.cfg.state,r.gs,r.host)}}
const players=r=>r.pl.map(p=>{const m=who(p.id);if(m&&m.in===r.id)r.was[p.id]=1;return{...p,on:p.id===P?.id||!!m&&!(m.away&&now()-m.since>11000)&&(m.in===r.id||!r.was[p.id]&&now()-r.t0<12000)?1:0}});
function cast(){const r=run;if(!r||r.ct)return;r.ct=setTimeout(()=>{r.ct=0;if(run===r)sendState(r)},25)}
const sendState=(r,x)=>{r.beat=now();r.ch.send({t:'s',i:P.id,seq:++r.seq,gv:r.gv,gs:r.gs,ak:r.an,...x})},sendActs=()=>run.ch.send({t:'x',i:P.id,ss:P.ss,q:run.acts.slice(0,20)});
function heardRun(id,o){const r=run;if(!r||r.id!==id||!P)return;
 if(o.t==='f'){if(r.live&&r.pl.some(p=>p.id===o.i)&&o.i!==P.id)safe(frame?.cfg?.fast,o.i,o.o);return}
 if(o.t==='s'&&!r.host&&o.i===r.hid){if(!(o.seq>r.seq))return;r.seq=o.seq;const a=o.ak?.[P.id];if(a&&a[0]===P.ss)r.acts=r.acts.filter(x=>x.n>a[1]);
  if(o.end)return over(o.end);if(o.gone)return abort(tr('The game was stopped by ','Permainan dihentikan oleh ')+(r.pl[0].n));
  if(o.gs&&o.gv!==r.gv){r.gs=o.gs;r.gv=o.gv;if(r.live){r.seen=r.gv;safe(frame?.cfg?.state,r.gs,false)}}return}
 if(o.t==='x'&&r.host&&r.pl.some(p=>p.id===o.i)&&Array.isArray(o.q)){let a=r.an[o.i];if(!a||a[0]!==o.ss)a=r.an[o.i]=[o.ss,0];if(!r.live)return;for(const q of o.q)if(q&&q.n===a[1]+1){a[1]++;safe(frame?.cfg?.act,o.i,q.o)}if(run===r)cast()}}
function finish(rk,tit){const r=run,end={run:r.id,rk:(rk||[]).slice(0,12).map(x=>({id:text(x.id,24),n:text(x.n,14),s:text(x.s,60),r:x.r|0})),tit:text(tit,80)};
 [0,400,1200,3000,6000].forEach(d=>setTimeout(()=>{if(P)r.ch.send({t:'s',i:P.id,seq:++r.seq,gv:r.gv,ak:r.an,end})},d));P.set({end,go:0});over(end)}
function over(end){const r=run;if(!r)return;run=null;ends.add(r.id);safe(frame?.cfg?.stop);stageOff();setTimeout(()=>r.ch.close(),9000);
 pod={g:r.g,tit:text(end.tit,80),rk:(Array.isArray(end.rk)?end.rk:[]).slice(0,12).map(x=>{const p=r.pl.find(p=>p.id===x.id);return{id:x.id,n:p?p.n:text(x.n,14),c:p?p.c:A.def,s:text(x.s,60),r:x.r|0}})};
 if(P)P.set({in:'',r:0});view='podium';render();$('view').scrollTop=0}
function stopRun(){const r=run;if(!r)return;run=null;ends.add(r.id);if(r.host&&P)[0,500].forEach(d=>setTimeout(()=>P&&r.ch.send({t:'s',i:P.id,seq:++r.seq,gone:1}),d));safe(frame?.cfg?.stop);stageOff();setTimeout(()=>r.ch.close(),2000)}
function abort(m){const r=run;if(!r)return;run=null;ends.add(r.id);safe(frame?.cfg?.stop);stageOff();r.ch.close();P.set({in:'',r:0});view='table';toast(m,5000);render()}
/* ---------- whenever anyone changes anything ---------- */
function sync(){if(!P)return;const t=mine();
 if(!run)for(const m of all()){const o=m.go;if(m.me||!o||!o.run||o.run===lastRun||ends.has(o.run)||!Array.isArray(o.ro)||!o.ro.includes(P.id))continue;const g=S.by[o.g];if(!g)continue;
  if(P.self.tb===m.tb){begin(o);break}
  if(g.late&&m.in===o.run&&!P.self.tb&&now()-P.born<20000){P.self.tb=o.tb;P.self.st=99;pick=S.fix(g.pick,LS('pick-'+g.id,{}));P.self.pk=pick;begin(o);break}}
 if(t){if(t.lead.me){if(!P.self.set&&t.g.sets.length){P.self.set=lastSet||t.set;P.set({})}}else{lastSet=t.set;if(P.self.set)P.self.set=0}}
 render()}
function tick(){const r=run;if(!r)return;const n=now();if(!r.live&&n-r.t0>45000)return abort(tr('The game did not load. Close the arcade, open it again and try once more.','Game gagal dimuat. Tutup arcade, buka lagi, lalu coba sekali lagi.'));
 if(r.host){if(r.gs&&n-r.beat>2000)sendState(r)}else{if(r.acts.length)sendActs();const h=who(r.hid);
  if(h&&h.end&&h.end.run===r.id)return over(h.end);
  if(!h||h.away&&n-h.since>(r.g.wide?15000:30000))return abort(r.pl[0].n+tr(' lost the connection, so the game stopped.',' terputus, jadi permainan berhenti.'));
  if(h.in!==r.id&&n-r.t0>7000){r.lf=(r.lf||0)+1;if(r.lf>8)return abort(r.pl[0].n+tr(' left, so the game stopped.',' keluar, jadi permainan berhenti.'))}else r.lf=0}
 const l=players(r),k=l.map(p=>p.on).join('');if(k!==r.on){r.on=k;if(r.live)safe(frame?.cfg?.players,l)}}
/* ---------- chat ---------- */
const note=t=>{if(P){P.chat.push({k:rnd(8),sys:1,m:t});chat()}};
function heard(e){if(!e.old&&e.id!==P.id){unread++;if(run&&!run.g.wide&&e.m){const b=$('bub');b.textContent=e.n+': '+e.m;b.classList.add('on');clearTimeout(heard.t);heard.t=setTimeout(()=>b.classList.remove('on'),4500)}}chat()}
function chat(){if(!P)return;const T=tables(),L=$('log'),low=L.scrollHeight-L.scrollTop-L.clientHeight<60;
 const h=P.chat.slice(-60).map(e=>{if(e.sys)return`<li class="sys">${esc(e.m)}</li>`;const m=who(e.id);
  if(e.j){const g=S.by[e.j.split('.')[0]],t=T.get(e.j);if(!g)return'';const can=t&&t.free>0&&!t.run&&P.self.tb!==e.j&&!run;return`<li class="iv">${m?face(m.c):''}<span><b>${esc(e.n)}</b> ${tr('opened a table:','membuka meja:')} <b>${esc(g.name)}</b></span>${can?`<button data-a="join" data-v="${esc(e.j)}">${tr('Join','Gabung')}</button>`:''}</li>`}
  return`<li class="${e.id===P.id?'me':''}">${m?face(m.c):'<i class="face"></i>'}<span><b>${esc(e.n)}</b> ${esc(e.m)}</span></li>`}).join('')||`<li class="nil">${tr('No messages yet. Say hi!','Belum ada pesan. Sapa yang lain!')}</li>`;
 if(put(L,h)&&(low||!L._n)){L._n=1;L.scrollTop=L.scrollHeight}
 const seen=!run||open_;if(seen)unread=0;const u=$('un');u.textContent=unread>9?'9+':unread;u.hidden=!unread}
function chatPos(){const c=$('chat');c.classList.toggle('show',!!open_);c.classList.toggle('big',!!chatBig&&!run);$('leave').hidden=!run;armed=0;put($('leave'),tr('Leave this game','Keluar dari permainan'));if(open_||!run)setTimeout(()=>{const L=$('log');L.scrollTop=L.scrollHeight});if(P)chat()}
const toGame=()=>{if(run&&run.live&&!open_)try{frame.el.contentWindow.focus()}catch(e){}};/* the keyboard belongs to the game again once the chat is closed */
/* ---------- drawing the screens ---------- */
const render=()=>{if(!rt)rt=setTimeout(()=>{rt=0;safe(draw)},16)};
function draw(){const v=view,party=!!P&&v!=='wait'&&v!=='home';document.body.className=[document.body.classList.contains('playing')?'playing':'',party?'party':'solo','v-'+v].join(' ').trim();document.documentElement.lang=lang;
 $('chat').hidden=!party;if(party){top_();chat();$('ct').placeholder=tr('Write a message','Tulis pesan');put($('ch2'),tr('Chat','Obrolan'));put($('qk'),[tr('Hi everyone!','Halo semua!'),tr('I am ready!','Aku siap!'),tr('Wait a moment','Tunggu sebentar'),tr('Let’s play!','Ayo main!'),tr('Good game!','Seru banget!')].map(x=>`<button type="button" data-a="quick">${x}</button>`).join(''))}else $('top').hidden=true;
 const V=$('view');if(V.dataset.v!==v){V.innerHTML='';V._h=null;V.dataset.v=v;V.scrollTop=0}
 ({home:homeV,wait:waitV,lounge:loungeV,table:tableV,play(){},podium:podV,edit:editV})[v]?.(V)}
const scene=`<svg class="sky" viewBox="-300 -300 600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="translate(0 40) scale(.76)"><path d="M-230 0A230 230 0 0 1 230 0Z" fill="#FDBE2D"/><path d="M-180 0A180 180 0 0 1 180 0Z" fill="#FFD467"/><use href="#rays"/></g><path d="M-900 24Q-600 -14 -300 22T-150 20T160 16T460 22T900 18V130H-900Z" fill="#2F6DB5"/><path d="M-900 62Q-600 34 -300 64T-120 62T200 58T460 66T900 60V130H-900Z" fill="#234E9C"/></svg>`;
const langB=()=>`<div class="lang" role="group" aria-label="Language"><button data-a="lang" data-v="en" data-f="l1" aria-pressed="${lang==='en'}">EN</button><button data-a="lang" data-v="id" data-f="l2" aria-pressed="${lang==='id'}">ID</button></div>`;
function homeV(V){const last=LS('last',0),code=/^#?(\d{4})$/.exec(location.hash)?.[1]||'',again=!code&&last&&Date.now()-last.at<4*36e5?last.code:'',g=S.by[want];
 if(!V._h){put(V,`<div class="poster">${scene}<svg class="seal" role="img" aria-label="SNS Kazoku"><use href="#seal"/></svg><div id="hme"></div></div><form class="menu" id="hf"><div id="ht"></div><p class="msg" id="hm" role="alert"></p><label for="nm" id="hl"></label><input id="nm" maxlength="12" autocomplete="off"><div id="hb"></div><div class="join"><input id="code" inputmode="numeric" maxlength="4" autocomplete="off"><button class="btn rose" id="jb"></button></div><div id="hx"></div></form>`);
  $('nm').value=me.n;$('code').value=code;$('hf').onsubmit=e=>{e.preventDefault();const c=$('code').value.trim();if(!c&&!code)return enter('',1);if(!/^\d{4}$/.test(c))return go('home',tr('The room code has 4 numbers.','Kode room terdiri dari 4 angka.'));enter(c)}}
 put($('hme'),`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(me,'benar')}</svg>`);
 put($('ht'),`<div class="hrow"><h1>${tr('Play online','Main online')}</h1>${langB()}</div><p>${g?tr('Next stop: ','Tujuan: ')+'<b>'+esc(g.name)+'</b>. ':''}${tr('One room for all our games. Share the code, chat, then pick a game together.','Satu room untuk semua game kita. Bagikan kodenya, mengobrol, lalu pilih game bersama.')}</p>`);
 $('hm').hidden=!msg;$('hm').textContent=msg;put($('hl'),tr('Your name','Nama kamu'));$('nm').placeholder=tr('Nickname','Nama panggilan');$('code').placeholder=tr('Room code','Kode room');$('code').setAttribute('aria-label',$('code').placeholder);put($('jb'),tr('Join','Gabung'));
 put($('hb'),(again?`<button type="button" class="btn sun" data-a="again" data-v="${again}">${tr('Back to room','Kembali ke room')} ${again}</button>`:'')+(code?'':`<button type="button" class="btn navy" data-a="make">${tr('Make a room','Buat room')}</button>`));
 put($('hx'),`<div class="two"><button type="button" class="btn pale" data-a="edit">${tr('Edit my character','Ubah karakterku')}</button><a class="btn pale" href="./">${tr('Back to the arcade','Kembali ke Arcade')}</a></div>`)}
function waitV(V){put(V,`<div class="mid"><div class="spin">${face(me,'benar')}</div><h2>${msg?tr('Joining room ','Masuk ke room ')+esc(msg):tr('Making your room','Membuat room')}…</h2><button class="btn pale" data-a="cancel">${tr('Cancel','Batal')}</button></div>`)}
function top_(){const T=$('top'),t=view==='table'||view==='podium'?mine():null,g=t?.g||(view==='podium'?pod?.g:null);T.hidden=false;
 put(T,view==='edit'?`<button class="ib" data-a="back" aria-label="${tr('Back','Kembali')}">${ic('back')}</button><div class="tt"><b>${tr('My character','Karakterku')}</b></div>`:
 `<button class="ib" data-a="back" aria-label="${tr('Back','Kembali')}">${ic('back')}</button><div class="tt">${g?`<b>${esc(g.name)}</b><small>Room ${esc(P.code)}</small>`:`<small>${tr('Room code','Kode room')}</small><b class="code">${esc(P.code)}</b>`}</div><button class="btn sun inv" data-a="invite">${ic('share')}${tr('Invite','Undang')}</button>`)}
const stat=m=>m.away?tr('away','sedang pergi'):m.in?tr('playing','bermain'):m.tb&&S.by[m.tb.split('.')[0]]?lb(S.by[m.tb.split('.')[0]].short):tr('choosing','memilih');
function loungeV(V){if(!V._h)put(V,'<ul id="mem" class="mem"></ul><h2 id="lh"></h2><ul id="games" class="games"></ul>');
 const L=all().sort((a,b)=>(b.me||0)-(a.me||0)||a.away-b.away||a.ps-b.ps);
 list($('mem'),L,m=>m.id,()=>mk('li'),(e,m)=>put(e,`<button data-a="who" data-v="${esc(m.id)}" data-f="m${esc(m.id)}" class="${m.away?'off':m.in?'busy':m.tb?'at':''}">${face(m.c,m.in?'benar':'biasa')}<b>${esc(m.n)}</b><small>${m.me?tr('edit me','ubah'):esc(stat(m))}</small></button>`));
 const T=[...tables().values()],rk=g=>{const l=T.filter(t=>t.g===g);return l.some(t=>!t.run&&t.free>0)?0:l.length?1:2};
 put($('lh'),L.length>1?tr('Pick a game','Pilih game'):P.typed?tr('Nobody else is here yet. Is the code right?','Belum ada orang lain di sini. Sudah benar kodenya?'):tr('Share the code, or open a table and wait','Bagikan kode, atau buka meja dan tunggu'));
 list($('games'),[...S.list].sort((a,b)=>rk(a)-rk(b)),g=>g.id,()=>{const e=mk('li','game');e.innerHTML='<img alt="" width="480" height="270"><div class="gi"><div></div><div class="tbs"></div><div></div></div>';return e},(e,g)=>{const im=e.firstChild;if(!im.src)im.src=g.cover;const[a,b,c]=e.lastChild.children,l=T.filter(t=>t.g===g),open=l.some(t=>!t.run&&t.free>0);e.classList.toggle('hot',open);
  put(a,`<h3>${esc(g.name)}</h3><p>${esc(lb(g.about))}</p>`);
  put(b,l.map(t=>`<div class="tb ${t.run?'run':''}"><span class="fs">${t.seats.map(m=>face(m.c,t.run?'benar':'biasa')).join('')}</span><span class="tx">${t.run?`<b>${tr('Playing now','Sedang bermain')}</b> ${t.seats.length}/${g.max}`:`<b>${esc(t.seats.map(m=>m.n).join(', '))}</b> ${t.seats.length>1?tr('are waiting','menunggu'):tr('is waiting','menunggu')} ${t.seats.length}/${g.max}`}</span>${t.free>0?`<button class="btn ${t.run?'pale':'rose'}" data-a="join" data-v="${t.id}" data-f="j${t.id}">${t.run?tr('Join next','Ikut nanti'):tr('Join','Gabung')}</button>`:''}</div>`).join(''));
  put(c,open?'':`<button class="btn navy" data-a="sit" data-v="${g.id}" data-f="s${g.id}">${l.length?tr('Open another table','Buka meja lain'):tr('Open a table','Buka meja')}</button>`)})}
/* ---------- table ---------- */
const car=(b,p)=>{const i=Math.max(0,S.PAINTS.findIndex(x=>x[0]===p));return`<i class="car" style="background-image:url(online/img/car-${b}.webp);background-position:${(i%4)*100/3}% ${(i/4|0)*50}%"></i>`};
const glow=id=>S.GLOWS.find(x=>x[0]===id)?.[2]||'transparent';
function preview(g,m){const k=pickOf(g,m),kind=g.pick?.[0].kind;
 if(kind==='car')return`<div class="pcar"><span style="--g:${glow(k.g)}"></span>${car(k.b,k.p)}</div>`;
 if(kind==='club'){const c=S.CLUBS.find(x=>x[0]===k.cl);return`<div class="pclub" style="--a:${c[2]};--b:${c[3]}"><img class="lg" src="nsl-adu-kartu/logo-${c[0]}.webp" alt=""><img src="nsl-adu-kartu/main-${c[0]}.webp" alt=""></div>`}
 if(kind==='fighter')return`<div class="pfit">${k.ch==='me'?`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(m.c)}</svg>`:`<img src="online/img/f-${k.ch}.webp" alt="">`}<canvas data-p="${esc(m.id)}" width="340" height="380"></canvas></div>`;
 return`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(m.c,m.r?'benar':'biasa')}</svg>`}
function pickName(g,m){const k=pickOf(g,m),d=g.pick?.[0];if(!d)return'';if(d.kind==='fighter'&&k.ch==='me')return esc(tr(k.fs.toUpperCase()+' style','Gaya '+k.fs.toUpperCase()));return esc(lb(d.opts.find(o=>o[0]===k[d.k])?.[1]))}
function tableV(V){const t=mine();if(!t){view='lounge';return render()}const g=t.g,l=t.seats,here=t.here,lead=t.lead.me,playing=t.run&&!run,n=here.length,tm=sides(l.slice(0,g.max)),teams=teamsOn(t,Math.min(l.length,g.max));
 if(!V._h)put(V,'<div id="tnote"></div><ul id="seats"></ul><div class="act" id="act"></div><div id="picker"></div><div id="opts"></div>');
 put($('tnote'),playing?`<p class="msg">${tr('A match is on. You play in the next one: choose and press Ready.','Permainan sedang berlangsung. Kamu ikut di ronde berikutnya: pilih dulu, lalu tekan Siap.')}</p>`:'');
 const rows=l.map((m,i)=>({m,i,tm:tm[i]})),capt=i=>teams&&g.pick?.[0].kind==='club'?l[tm.indexOf(tm[i])]:l[i],boss=capt(l.findIndex(m=>m.me));if(teams)rows.sort((a,b)=>a.tm-b.tm||a.i-b.i);for(let i=l.length;i<Math.min(g.max,Math.max(g.min,l.length+1));i++)rows.push({e:i});
 const ul=$('seats');ul.className='seats '+(g.pick?'pk-'+g.pick[0].kind:'pk-none')+' n'+Math.min(rows.length,8);
 list(ul,rows,r=>r.m?r.m.id:'e'+r.e,r=>{const e=mk('li');e.innerHTML=r.m?'<div class="pv"></div><div class="inf"></div>':'';return e},(e,r)=>{if(!r.m){e.className='empty';put(e,`<span>${tr('Waiting for a friend','Menunggu teman')}</span>`);return}
  const m=r.m,extra=r.i>=g.max;e.className=(m.me?'me ':'')+(m.r?'rdy ':'')+(m===t.lead?'lead ':'')+(m.away?'off ':'')+(teams?'t'+r.tm:'');put(e.children[0],preview(g,capt(r.i)||m));
  put(e.children[1],`<div class="nm">${face(m.c,m.r?'benar':'biasa')}<b>${esc(m.n)}</b></div>${g.pick?`<small>${pickName(g,capt(r.i)||m)}</small>`:''}<em>${extra?tr('Next round','Ronde berikutnya'):m.away?tr('Away','Sedang pergi'):m.in?tr('Playing','Bermain'):m===t.lead?tr('Table leader','Ketua meja'):m.r?tr('Ready','Siap'):tr('Choosing…','Memilih…')}</em>${teams&&m.me?`<button class="sw" data-a="team" data-v="${r.tm?0:1}" data-f="team">${ic('swap')}${tr('Switch team','Ganti tim')}</button>`:''}`)});
 const rest=here.slice(0,g.max).filter(m=>!m.me),nr=rest.filter(m=>!m.r).length,few=n<g.min;
 put($('act'),lead?`<button class="btn ${few||nr||playing?'wait':'leaf'}" data-a="launch" data-f="go" ${few||nr||playing?'disabled':''}>${playing?tr('Match in progress','Permainan berlangsung'):few?tr('Waiting for a friend to join','Menunggu teman bergabung'):nr?tr(`Waiting for ${nr} to be ready`,`Menunggu ${nr} pemain siap`):tr(`Start (${Math.min(n,g.max)} players)`,`Mulai (${Math.min(n,g.max)} pemain)`)}</button>`:
  `<button class="btn ${P.self.r?'leaf':'rose'}" data-a="ready" data-f="go" aria-pressed="${!!P.self.r}">${P.self.r?ic('ok')+tr('You are ready. Tap to undo','Kamu siap. Tekan untuk batal'):tr('Ready!','Siap!')}</button>`);
 put($('picker'),(g.pick||[]).filter(d=>!d.when||d.when(pick)).map(d=>`<section><h2>${esc(lb(d.label))}</h2>${boss&&!boss.me?`<p class="by">${esc(boss.n)}${tr(' chooses for your team, so you will wear: ',' memilih untuk timmu, jadi kamu memakai: ')}<b>${pickName(g,boss)}</b></p>`:''}<div class="tiles ${d.kind}">${d.opts.map(o=>{const v=o[0],on=pick[d.k]===v,by=['fighter','club','car'].includes(d.kind)?l.filter(m=>!m.me&&pickOf(g,m)[d.k]===v).map(m=>face(m.c)).join(''):'',nm=esc(lb(o[1]));
   const pic=d.kind==='fighter'?(v==='me'?`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(me)}</svg>`:`<img src="online/img/f-${v}.webp" alt="" loading="lazy">`):d.kind==='car'?car(v,pick.p):d.kind==='club'?`<img src="nsl-adu-kartu/logo-${v}.webp" alt="" loading="lazy">`:d.kind==='color'?`<i style="background:${o[2]||'repeating-linear-gradient(45deg,#cfd8e2 0 5px,#fff 5px 10px)'}"></i>`:'';
   return`<button class="tile" data-a="pick" data-k="${d.k}" data-v="${esc(v)}" data-f="p${d.k}${esc(v)}" aria-pressed="${on}" ${d.kind==='color'?`aria-label="${nm}"`:''}>${pic}${d.kind==='color'?'':`<span>${nm}</span>`}${by?`<u>${by}</u>`:''}</button>`}).join('')}</div>${d.kind==='fighter'&&pick.ch!=='me'?fInfo(pick.ch):d.kind==='chips'&&pick.ch==='me'?fInfo(pick.fs):d.kind==='car'?cInfo(pick.b,t.set.pw):''}</section>`).join(''));
 put($('opts'),!g.sets.length?'':`<section><h2>${tr('Game settings','Setelan permainan')}</h2>${lead?'':`<p class="by">${tr('Chosen by ','Dipilih oleh ')}${esc(t.lead.n)}</p>`}${g.sets.map(d=>setRow(d,t.set[d.k],lead)).join('')}</section>`);paintLoop()}
const pips=(l,n)=>`<span class="pips">${l} ${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const fInfo=id=>{const f=S.FIGHTERS.find(x=>x[0]===id);return f?`<p class="fi"><b>${f[1]}</b> ${f[2]}. ${tr('Special','Jurus')}: ${f[3]} <span class="pr">${pips(tr('Power','Tenaga'),f[4])}${pips(tr('Speed','Kecepatan'),f[5])}</span></p>`:''};
const cInfo=(id,pw)=>{const c=S.CARS.find(x=>x[0]===id);if(!c)return'';if(pw==='same')return`<p class="fi">${tr('Every car drives the same in this race, so choose the one you like.','Semua mobil sama kuat di balapan ini, jadi pilih yang kamu suka.')}</p>`;const s=(v,a,b)=>Math.max(1,Math.min(5,Math.round((v-a)/(b-a)*4)+1));return`<p class="fi"><b>${c[1]}</b> <span class="pr">${pips(tr('Top speed','Kecepatan'),s(c[3],58,78))}${pips(tr('Quick start','Akselerasi'),s(c[4],15,22))}${pips(tr('Steering','Kemudi'),s(c[5],.88,1.25))}${pips(tr('Off-road','Tanah'),s(c[6],.1,.85))}</span></p>`};
const ownQ=()=>{try{return JSON.parse(localStorage.getItem('snsquiz-soal')).length}catch(e){return 0}};
function setRow(d,v,lead){const on=o=>d.many?v.includes(o[0]):v===o[0];if(!lead)return`<p class="sv"><span>${esc(lb(d.label))}</span> <b>${esc(d.opts.filter(on).map(o=>lb(o[1])).join(', '))}</b></p>`;
 if(d.group){let q='',h='';for(const o of d.opts){if((o[2]||'')!==q){h+=(q?'</optgroup>':'')+`<optgroup label="${esc(o[2])}">`;q=o[2]}h+=`<option value="${esc(o[0])}" ${on(o)?'selected':''}>${esc(lb(o[1]))}</option>`}return`<label class="sl">${esc(lb(d.label))}<select data-s="${d.k}" data-f="s${d.k}">${h}${q?'</optgroup>':''}</select></label>`}
 return`<div class="sr"><h3>${esc(lb(d.label))}</h3><div class="seg ${d.kind||''}">${d.opts.map((o,i)=>o[0]==='x'&&!ownQ()?'':`<button data-a="set" data-k="${d.k}" data-v="${i}" data-f="o${d.k}${i}" aria-pressed="${on(o)}">${d.kind==='stage'?(i?`<img src="online/img/stage-${o[0]}.webp" alt="" loading="lazy">`:'<i>?</i>'):''}<span>${esc(lb(o[1]))}</span></button>`).join('')}</div></div>`}
function setOpt(k,v){const t=mine();if(!t||!t.lead.me)return;const d=t.g.sets.find(d=>d.k===k),o={...t.set};if(d.many){const s=o[k].includes(v)?o[k].filter(x=>x!==v):[...o[k],v];if(!s.length)return;o[k]=s}else o[k]=v;lastSet=S.fix(t.g.sets,o);SV('set-'+t.g.id,lastSet);P.set({set:lastSet})}
/* live fighters: the game itself draws them, moving, exactly as they will look in the fight */
let pl=0;function paintLoop(){if(pl||view!=='table'||!frame?.cfg?.paint)return;const f=t=>{pl=0;if(view!=='table'||!frame?.cfg?.paint)return;const g=frame.g;
 if(!document.hidden)for(const c of document.querySelectorAll('canvas[data-p]')){const m=who(c.dataset.p);if(!m)continue;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;if(safe(frame.cfg.paint,c,pickOf(g,m),{n:m.n,c:m.c,id:m.id,r:m.r},t))c.parentNode.classList.add('on')}
 pl=setTimeout(()=>{pl=requestAnimationFrame(f)},24)};pl=requestAnimationFrame(f)}
/* ---------- podium ---------- */
const F7=[...A.F5,'#FDBE2D','#C8325A'];
function podV(V){if(!pod){view=P.self.tb?'table':'lounge';return render()}const l=pod.rk,o=[1,0,2].filter(i=>l[i]),R=i=>Math.min(9,Math.max(1,l[i].r||i+1));
 put(V,`<div class="pod">${scene}<h2>${esc(pod.tit||(l[0]?l[0].n+tr(' wins!',' juara 1!'):tr('Finished','Selesai')))}</h2><div class="steps">${o.map(i=>`<div class="st s${Math.min(3,R(i))}"><svg class="pl" viewBox="20 20 260 402" aria-hidden="true">${A.draw(l[i].c,R(i)===1||l.length>2&&R(i)===2&&!l[i].r?'benar':'biasa')}</svg><div class="blk"><b>${R(i)}</b><span>${esc(l[i].n)}</span><small>${esc(l[i].s)}</small></div></div>`).join('')}</div>${Array.from({length:34},(_,i)=>`<i class="cf" style="left:${i*37%100}%;background:${F7[i%7]};animation-delay:-${i*.37%4}s"></i>`).join('')}</div>
 <div class="after">${l.length>3?`<ol>${l.slice(3).map((x,i)=>`<li><b>${R(i+3)}</b>${face(x.c)}<span>${esc(x.n)}</span><strong>${esc(x.s)}</strong></li>`).join('')}</ol>`:''}<div class="two"><button class="btn leaf" data-a="table">${tr('Play again','Main lagi')}</button><button class="btn navy" data-a="stand">${tr('Other games','Game lain')}</button></div></div>`)}
/* ---------- character ---------- */
const EN={pendek:'Short',jabrik:'Spiky',samping:'Side part',keriting:'Curly',panjang:'Long',bob:'Bob',kuncir:'Pigtails',ekor:'Ponytail',hijab:'Hijab',songkok:'Songkok',topi:'SNS cap',snskaos:'SNS T-shirt',snsraglan:'Sun raglan',snshoodie:'SNS hoodie',snsjersey:'Family jersey',kaos:'Plain T-shirt',garis:'Striped T-shirt',kemeja:'Button shirt',koko:'Baju koko',hoodie:'Hoodie'},ENP={panjang:'Long trousers',pendek:'Shorts',jogger:'Joggers',kargo:'Cargo',snstrek:'SNS trousers',rok:'Long skirt',sarung:'Sarung'};
function editV(V){if(!V._h)put(V,'<div class="ed"><div class="edl"><div id="em"></div><div id="eb"></div></div><div class="edr"><div id="et" role="tablist"></div><div id="ep"></div></div></div>');
 put($('em'),scene+`<svg class="full" viewBox="${A.FULL}" role="img" aria-label="${tr('Your character','Karaktermu')}">${A.draw(me,mood)}</svg>`);
 put($('eb'),`<button class="btn pale" data-a="rand">${tr('Surprise me','Acak')}</button><button class="btn pale" data-a="mood">${mood==='biasa'?tr('Cheer','Sorak'):tr('Stand','Berdiri')}</button><button class="btn leaf" data-a="done">${tr('Done','Selesai')}</button>`);
 put($('et'),[['h',tr('Hair','Rambut')],['b',tr('Shirt','Baju')],['c',tr('Trousers','Celana')],['sk',tr('Skin','Kulit')]].map(([k,l])=>`<button role="tab" data-a="tab" data-v="${k}" data-f="t${k}" aria-selected="${edit===k}">${l}</button>`).join(''));
 const col=(k,l,f)=>`<h2>${tr('Colour','Warna')}</h2><div class="tiles color">${l.map((c,i)=>`<button class="tile" data-a="ch" data-k="${k}" data-v="${f?i:c}" data-f="c${k}${i}" aria-label="${tr('Colour','Warna')} ${i+1}" aria-pressed="${me[k]===(f?i:c)}"><i style="background:${c}"></i></button>`).join('')}</div>`;
 const grid=(k,set,vb,nm)=>`<div class="tiles ed4">${Object.keys(set).map(i=>`<button class="tile" data-a="ch" data-k="${k}" data-v="${i}" data-f="g${i}" aria-pressed="${me[k]===i}"><svg viewBox="${vb}" aria-hidden="true">${A.draw({...myC(),[k]:i})}</svg><span>${esc(lang==='id'?set[i][0]:nm[i])}</span></button>`).join('')}</div>`;
 put($('ep'),edit==='h'?col('hc',A.HC)+grid('h',A.hair,'40 22 220 215',EN):edit==='b'?col('bc',A.CC)+grid('b',A.shirt,'52 172 196 142',EN):edit==='c'?col('cc',A.CC)+grid('c',A.pants,'78 288 144 134',ENP):col('sk',A.SK,1))}
const setMe=o=>{me={...me,...o};keepMe();if(P)P.set({c:myC(),n:me.n});render()};
/* ---------- taps ---------- */
const act={
 make(){want=want||'';enter('',1)},again(v){enter(v)},cancel(){leave(0);SS('room',null);go('home')},lang(v){lang=v;SV('lang',v);if(P)P.set({lg:v});render()},
 back(){if(view==='edit')return act.done();if(view==='table'||view==='podium')return stand();if(armed!=='room'){armed='room';toast(tr('Tap back again to leave the room','Tekan kembali sekali lagi untuk keluar dari room'));setTimeout(()=>armed=0,3000);return}leave();go('home')},
 invite(){const url=location.origin+location.pathname+'#'+P.code,t=tr(`Play with me on SNSKAZOKU Arcade! Room code: ${P.code}`,`Ayo main bareng di SNSKAZOKU Arcade! Kode room: ${P.code}`);if(navigator.share)navigator.share({title:'SNSKAZOKU Arcade',text:t,url}).catch(()=>{});else navigator.clipboard?.writeText(t+' '+url).then(()=>toast(tr('Invitation copied. Paste it in your chat.','Undangan disalin. Tempel di chat kamu.')),()=>toast(url,9000))},
 sit(v){sit(v)},join(v){sit(v.split('.')[0],v)},stand(){stand()},table(){pod=null;view='table';render()},launch(){launch()},ready(){P.set({r:P.self.r?0:1})},team(v){P.set({tm:+v})},pick(v,d){setPick(d.k,v)},set(v,d){const t=mine();if(t)setOpt(d.k,t.g.sets.find(s=>s.k===d.k).opts[+v][0])},
 quick(v,d,b){P?.say(b.textContent)},chatx(){if(run){open_=open_?0:1}else chatBig=chatBig?0:1;chatPos();toGame()},drawer(){open_=open_?0:1;chatPos();toGame()},
 quit(){if(armed!=='quit'){armed='quit';put($('leave'),tr('Tap again to leave','Tekan lagi untuk keluar'));setTimeout(()=>{if(armed==='quit'){armed=0;put($('leave'),tr('Leave this game','Keluar dari permainan'))}},7000);return}armed=0;stand()},
 edit(){act.from=view;view='edit';render()},done(){view=act.from||(P?'lounge':'home');act.from='';render()},rand(){setMe(A.random())},mood(){mood=mood==='biasa'?'benar':'biasa';render()},tab(v){edit=v;$('ep').scrollTop=0;render()},ch(v,d){setMe({[d.k]:d.k==='sk'?+v:v})},
 who(v){const m=who(v);if(!m)return;if(m.me)return act.edit();const D=$('sheet');D.innerHTML=`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(m.c,'benar')}</svg><h2>${esc(m.n)}</h2><p>${esc(stat(m))}</p>${P.leader()===P.id?`<button class="btn rose" data-a="kick" data-v="${esc(m.id)}">${tr('Remove from the room','Keluarkan dari room')}</button>`:''}<button class="btn pale" data-a="shut">${tr('Close','Tutup')}</button>`;D.showModal()},
 kick(v){P?.kick(v);$('sheet').close()},shut(){$('sheet').close()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a]?.(b.dataset.v,b.dataset,b)});
document.addEventListener('change',e=>{const k=e.target.dataset?.s;if(!k)return;const t=mine(),d=t?.g.sets.find(s=>s.k===k);if(d)setOpt(k,d.opts.find(o=>String(o[0])===e.target.value)[0])});
document.addEventListener('input',e=>{if(e.target.id==='nm'){me.n=text(e.target.value,12);keepMe()}});
$('cf').onsubmit=e=>{e.preventDefault();const i=$('ct'),m=i.value;i.value='';P?.say(m)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&run&&open_)act.drawer();else if(!/^(Tab|Enter| |Shift|Control|Alt|Meta)$/.test(e.key))toGame()});
/* phone back button, locked phone, reload */
addEventListener('popstate',()=>{if(outing){outing=0;clear();return}if(!P)return;try{history.pushState({r:2},'','#'+P.code)}catch(e){}if(run)return act.drawer();act.back()});
addEventListener('hashchange',()=>{const c=/^#(\d{4})$/.exec(location.hash)?.[1];if(c&&(!P||P.code!==c)){SS('room',null);if(me.n)enter(c);else go('home')}});
document.addEventListener('visibilitychange',()=>{if(!P)return;if(document.hidden)P.sleep();else{P.wake();if(run)awake()}});addEventListener('online',()=>P?.wake());addEventListener('pagehide',()=>P?.sleep());addEventListener('pageshow',e=>{if(e.persisted)P?.wake()});
let wl=null;async function awake(){try{wl=await navigator.wakeLock?.request('screen')}catch(e){}}
/* the on-screen keyboard must not cover the message box */
const vv=self.visualViewport;if(vv){const f=()=>{if(vv.scale>1.05)return;const s=document.documentElement.style;s.setProperty('--vh',vv.height+'px');s.setProperty('--vt',Math.max(0,vv.offsetTop)+'px')};vv.addEventListener('resize',f);vv.addEventListener('scroll',f);f()}
/* ---------- go ---------- */
A.mount();{const h=location.hash.slice(1);if(h==='new')SS('room',null);const r=SS('room');if(S.by[h]||h==='new'){want=S.by[h]?h:'';try{history.replaceState(null,'',location.pathname)}catch(e){}}
 if(/^\d{4}$/.test(h)){if(me.n)enter(h);else go('home',tr('Type your name to join room ','Tulis nama kamu untuk masuk ke room ')+h)}else if(r&&/^\d{4}$/.test(r.code)&&me.n)enter(r.code);else if(h==='new')me.n?enter('',1):go('home',tr('Type your name, then make the room.','Tulis nama kamu dulu, lalu buat room.'));else render()}
self.__hub={get P(){return P},get run(){return run},get view(){return view},get frame(){return frame},tables,sit,launch};
})();
