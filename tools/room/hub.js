/* The party room screen: home, list of games, table (choose + wait), chat, podium, and the frame the games run in. */
(()=>{
const {Party,rnd,text}=SNSParty,{Book,award,bracket,places,shuffle}=SNSScore,S=SNSGames,A=SNSAvatar,$=i=>document.getElementById(i),now=()=>performance.now();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem('sns-'+k))??d}catch(e){return d}},SV=(k,v)=>{try{localStorage.setItem('sns-'+k,JSON.stringify(v))}catch(e){}};
const SS=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('sns-'+k));v===null?sessionStorage.removeItem('sns-'+k):sessionStorage.setItem('sns-'+k,JSON.stringify(v))}catch(e){return null}};
let lang=LS('lang',/^(id|ms|in)\b/i.test(navigator.language||'')?'id':'en');
const tr=(en,id)=>lang==='id'?id:en,lb=x=>Array.isArray(x)?tr(x[0],x[1]):x;
const safe=(f,...a)=>{try{return f&&f(...a)}catch(e){console.error(e)}};
/* the character is shared with the quiz */
let me={...A.def,n:''};try{const o=JSON.parse(localStorage.getItem('snsquiz-char'));if(A.valid(o))me={...A.clean(o),n:text(o.n,12)};else if(o&&o.n)me.n=text(o.n,12)}catch(e){}
const keepMe=()=>{try{localStorage.setItem('snsquiz-char',JSON.stringify(me))}catch(e){}},myC=()=>A.clean(me);
const I={back:'<path d="M15 5l-7 7 7 7"/>',share:'<path d="M12 15V4M8 7.500L12 4l4 3.500M6 11H5v9h14v-9h-1"/>',chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',send:'<path d="M4 12l16-7-6 15-3-6z"/>',ok:'<path d="M5 13l4 4L19 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',swap:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.600"/>',cup:'<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1.500 5 4 5M17 6h3c0 3-1.500 5-4 5M12 15v4M8 20h8"/>'},ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
/* replace a block only when it really changed, and keep the keyboard focus where it was */
const put=(el,h)=>{if(!el||el._h===h)return false;const f=document.activeElement,k=f&&el.contains(f)&&f.dataset&&f.dataset.f;el.innerHTML=el._h=h;if(k)el.querySelector(`[data-f="${CSS.escape(k)}"]`)?.focus({preventScroll:true});return true};
/* keyed list: every item keeps its own element */
const list=(el,items,key,make,fill)=>{const have=new Map([...el.children].map(c=>[c.dataset.key,c]));items.forEach((it,i)=>{const k=String(key(it));let c=have.get(k);if(c)have.delete(k);else{c=make(it);c.dataset.key=k}if(el.children[i]!==c)el.insertBefore(c,el.children[i]||null);fill(c,it,i)});for(const c of have.values())c.remove()};
const mk=(t,cls)=>{const e=document.createElement(t);if(cls)e.className=cls;return e};
const face=(c,m)=>A.svg(c,m,A.FACE,'face');

let P=null,book=null,cup=null,champ=null,view='home',want='',msg='',pick={},lastSet=0,pod=null,edit='h',mood='biasa',unread=0,open_=0,chatBig=0,tok=0,rt=0,armed=0;
/* ---------- helpers over the room ---------- */
const all=()=>P?P.all():[],who=id=>all().find(m=>m.id===id);
const WHO=/^[a-z0-9]{4,12}$/,obj=o=>o&&typeof o=='object'?o:0;
/* this phone in the score: stays the same when the room is closed and opened again */
const did=()=>{let d=SS('did')||LS('did','');if(!WHO.test(d||'')){d=rnd(8);SV('did',d)}return d};
/* the number goes up with every release that changes the online games: phones with different numbers would not show the same match */
const VER=+document.body.dataset.v||1,OLD=()=>tr(' still has the older arcade. On that phone, tap “Update this phone”.',' masih memakai arcade versi lama. Di HP itu, tekan “Perbarui HP ini”.'),NEW=()=>`<span>${tr('There is a newer version of the arcade.','Ada versi arcade yang lebih baru.')}</span><button class="btn navy" data-a="update" data-f="upd">${tr('Update this phone','Perbarui HP ini')}</button>`,AGAIN=()=>`<button class="btn sun" data-a="reload" data-f="rel">${tr('Try again','Coba lagi')}</button>`;
const clean=o=>({n:text(o.n,12)||'?',v:Math.max(1,o.v|0),d:WHO.test(o.d||'')?o.d:'',sc:text(o.sc,24),cu:text(o.cu,8),cd:obj(o.cd),cr:obj(o.cr),wt:text(o.wt,16),c:A.clean(o.c),ps:+o.ps||99,tb:/^[a-z]+\.\d{1,2}$/.test(o.tb||'')?o.tb:'',st:+o.st||0,r:o.r?1:0,pk:o.pk&&typeof o.pk=='object'?o.pk:0,tm:o.tm===0||o.tm===1?o.tm:null,set:o.set&&typeof o.set=='object'?o.set:0,in:text(o.in,16),go:o.go&&typeof o.go=='object'?o.go:0,end:o.end&&typeof o.end=='object'?o.end:0,lg:o.lg==='id'?'id':'en'});
function tables(){const T=new Map;for(const m of all()){if(!m.tb)continue;const g=S.by[m.tb.split('.')[0]];if(!g||m.away&&now()-m.since>45000)continue;let t=T.get(m.tb);if(!t)T.set(m.tb,t={id:m.tb,g,seats:[]});t.seats.push(m)}
 for(const t of T.values()){t.seats.sort((a,b)=>a.st-b.st||(a.id<b.id?-1:1));t.here=t.seats.filter(m=>!m.away);t.lead=t.here[0]||t.seats[0];t.set=S.fix(t.g.sets,t.lead.set||(t.lead.me?lastSet:0));t.run=t.seats.some(m=>m.in&&!m.away);t.no=+t.id.split('.')[1];t.cup=t.no>=50;t.max=t.cup?2:t.g.max;t.free=t.cup?0:t.max-t.seats.length}return T}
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
  const p=new Party(c,id,{n:me.n,c:myC(),v:VER,d:did(),sc:'',cu:'',cd:0,cr:0,wt:'',ps:old&&old.code===c?old.ps:99,tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0,lg:lang},{clean,change:()=>P===p&&sync(),tick:()=>P===p&&tick(),chat:e=>P===p&&heard(e),more:o=>P===p&&more(o),joined:(m,first)=>P===p&&!first&&note(m.n+tr(' joined the room',' masuk ke room')),gone:m=>P===p&&note(m.n+tr(' left the room',' keluar dari room')),
   kicked:()=>P===p&&(leave(0),go('home',tr('You were removed from the room.','Kamu dikeluarkan dari room.'))),twin:()=>{if(P===p){SS('room',null);location.reload()}}});
  let ok=false;try{ok=await p.open()}catch(e){}
  if(tk!==tok){p.close(0);return}
  if(!ok){p.close(0);return go('home',tr('The game relays cannot be reached. Check your internet, turn off any VPN or ad blocker, and try again.','Server permainan tidak bisa dihubungi. Periksa internet, matikan VPN atau pemblokir iklan, lalu coba lagi.'))}
  await new Promise(r=>setTimeout(r,1400));if(tk!==tok){p.close(0);return}
  if(!code&&p.members.size){p.close(0);continue}
  P=p;p.typed=!!code&&!(old&&old.code===c);if(p.self.ps===99)p.self.ps=1+Math.max(0,...[...p.members.values()].map(m=>m.ps===99?0:m.ps));
  SS('room',{code:c,id,ps:p.self.ps});SV('last',{code:c,at:Date.now()});try{if(history.state?.r!==2){history.replaceState({r:1},'','#'+c);history.pushState({r:2},'','#'+c)}else history.replaceState({r:2},'','#'+c)}catch(e){}
  book=new Book(c,{get:()=>LS('book',0),set:o=>SV('book',o)},A.clean);since=now();view='lounge';p.set({sc:book.sum()});sync();for(const e of p.chat)e.seen=1;
  if(want&&S.by[want]&&!P.self.tb){const g=want;want='';sit(g)}return}
 go('home',tr('Could not make a room. Try again.','Room gagal dibuat. Coba lagi.'))}
function leave(bye=1){tok++;if(run)stopRun();unframe();if(P){const p=P;P=null;p.close(bye)}pod=null;book=cup=champ=null;lastSet=0;unread=0;open_=0;if(bye)SS('room',null);out()}
/* leave the room's address too, so the phone's back button goes to the arcade and not back into the room */
let outing=0;const clear=()=>{try{history.replaceState(null,'',location.pathname)}catch(e){}},out=()=>{if(P)return;if(history.state?.r===2){outing=1;history.back()}else if(history.state?.r===1)clear()};
/* ---------- tables ---------- */
/* what I chose last time; on the first visit something nobody at the table has yet */
function choose(g,seats){const saved=LS('pick-'+g.id,0),oth=seats.filter(m=>!m.me).map(m=>S.fix(g.pick,m.pk));pick=S.fix(g.pick,saved||{});
 if(!saved)for(const d of g.pick||[])if(['car','club','color','agent'].includes(d.kind)){const own=d.kind==='agent'&&d.opts.find(o=>o[0]===me.n.trim().toLowerCase());if(own){pick[d.k]=own[0];continue}const free=d.opts.map(o=>o[0]).filter(v=>v!=='none'&&(d.kind!=='agent'||v!=='me')&&!oth.some(k=>k[d.k]===v));if(free.length)pick[d.k]=free[Math.random()*free.length|0]}}
function sit(gi,id){const g=S.by[gi];if(!P||!g||run)return;if(cup)leaveCup();const T=tables();let t=id?T.get(id):null;if(t&&t.free<1&&P.self.tb!==id){t=null;toast(tr('That table is full.','Meja itu sudah penuh.'))}
 if(!t)t=[...T.values()].filter(t=>t.g===g&&!t.run&&t.free>0&&!t.seats.some(m=>m.me)).sort((a,b)=>b.seats.length-a.seats.length)[0];
 let fresh=0;if(!t){let n=1;while(T.has(gi+'.'+n))n++;t={id:gi+'.'+n,seats:[]};fresh=1}
 choose(g,t.seats);
 lastSet=fresh?S.fix(g.sets,LS('set-'+gi,{})):t.set;pod=null;
 P.set({tb:t.id,st:Math.max(0,...t.seats.filter(m=>!m.me).map(m=>m.st))+1,r:0,pk:pick,tm:null,in:'',go:0,end:0,set:fresh?lastSet:0});
 if(fresh&&!(sit.at&&sit.at[gi]>now()-20000)){(sit.at??={})[gi]=now();if(P.members.size)P.say('',t.id)}
 frameFor(g);view='table';render();$('view').scrollTop=0}
function stand(){if(run)stopRun();if(P)P.set({tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0,wt:''});pod=null;unframe();view=cup?'cup':'lounge';render()}
const setPick=(k,v)=>{const t=mine();if(!t)return;pick=S.fix(t.g.pick,{...pick,[k]:v});SV('pick-'+t.g.id,pick);P.set({pk:pick})};
function launch(){const t=mine();if(!t||run||!t.lead.me)return;const l=t.here.slice(0,t.max);if(l.length<t.g.min||l.some(m=>!m.me&&!m.r||m.v!==VER))return;if(t.g.cup)return startCup(t,l);
 const tm=sides(l),teams=teamsOn(t,l.length),{bk,ow}=P.route(l.map(m=>m.id)),id=t.cup&&cup?[cup.id,(t.no-50)/10|0,t.no%10,rnd(4)].join('.'):rnd(10);
 const g={run:id,g:t.g.id,tb:t.id,ro:l.map(m=>m.id),pl:l.map((m,i)=>({id:m.id,d:m.d,n:m.n,c:m.c,pk:pickOf(t.g,m),tm:teams?tm[i]:0})),teams:teams?1:0,set:t.set,seed:crypto.getRandomValues(new Uint32Array(1))[0]>>>1,bk,ow};
 P.set({go:g,in:id,end:0});begin(g)}
/* ---------- one match ---------- */
let run=null,frame=null,lastRun='',ends=new Set;
/* Every game file has a number for its content. The room only uses the copy that belongs to this version of the room, so that all phones play exactly the same game.
   Any other copy (an older one saved on the phone, a newer one from the internet) is not used: the right one is fetched again. */
const FILES=self.SNSFILES||{},right=(F,w)=>{const n=(FILES[F.g.file]||[])[1];if(!n)return true;try{return w.document.querySelector('meta[name="arcade-v"]')?.content===n}catch(e){return false}};
function frameFor(g){if(frame&&frame.g===g)return;unframe();if(!g.file)return;$('stage').className='';frame={g,el:null,cfg:null,n:0,tm:0,bad:0};mount(frame)}
function mount(F){const f=mk('iframe'),s=(FILES[F.g.file]||[])[0];f.title=F.g.name;f.allow='fullscreen; autoplay; accelerometer; gyroscope; clipboard-write';f.src=F.g.file+'?room'+(s?'&sha='+s:'')+(F.n?'&n='+F.n:'');f.onload=()=>{if(frame===F&&F.el===f&&!F.cfg&&!right(F,f.contentWindow))again(F)};clearTimeout(F.tm);F.tm=0;F.el?.remove();F.el=f;$('slot').append(f)}
function again(F){if(F.tm||F.bad)return;F.n++;loading();F.tm=setTimeout(async()=>{F.tm=0;if(F.n>2)await look();if(frame!==F||F.tm)return;if(newer||F.n>8){F.bad=1;loading();return render()}mount(F)},Math.min(4000,400*F.n))}
function unframe(){if(frame){clearTimeout(frame.tm);frame.el.remove();frame=null}stageOff()}
/* what is shown before the match starts */
function loading(){const r=run,F=frame;if(!r||r.live)return;put($('load'),`<div><b>${esc(r.g.name)}</b><span>${F&&F.bad?(newer?'':tr('The game cannot be loaded. Check the internet on this phone.','Permainan tidak bisa dimuat. Periksa internet di HP ini.')):F&&F.n?tr('Getting the newest copy of the game…','Mengambil permainan versi terbaru…'):r.slow?tr('This takes longer than usual…','Ini lebih lama dari biasanya…'):r.look?tr('You are watching ','Kamu menonton ')+esc(names(r.pl))+'…':tr('Getting ready…','Menyiapkan permainan…')}</span>${F&&F.bad&&newer?`<div class="nw">${NEW()}</div>`:F&&F.bad||r.slow?AGAIN():''}</div>`)}
/* is there a newer version of the arcade on the internet than the one that is open here? */
let newer=0;async function look(kept){try{const t=await(kept&&self.caches&&await caches.match('online.html')||await fetch('online.html',{cache:'no-store'})).text(),v=+(/<body[^>]* data-v="(\d+)"/.exec(t)||[])[1]||0;if(v>VER&&newer!==v){newer=v;render()}}catch(e){}return newer}
/* nobody is in a room yet: simply open the newer one */
async function fresh(kept){if(await look(kept)>VER&&!P&&view==='home'&&!$('code')?.value&&Date.now()-(SS('upd')||0)>60000){SS('upd',Date.now());location.reload()}}
const stageOn=()=>{document.body.classList.add('playing');$('stage').className='on '+(frame?.g.id||'');open_=0;chatPos()},stageOff=()=>{open_=0;document.body.classList.remove('playing');$('stage').className=frame&&frame.cfg?'idle':'';chatPos()};
self.SNSHub={lang:()=>lang,attach(win,cfg){if(!frame||frame.el.contentWindow!==win)return false;if(!right(frame,win)){again(frame);return false}frame.cfg=cfg;if(run&&!run.live)setTimeout(fire,60);else{const f=frame;setTimeout(()=>{if(frame===f&&!run)$('stage').className='idle'},900)}paintLoop();return true}};
function begin(o,look){const g=S.by[o.g];if(!g||run||!Array.isArray(o.ro)||!look&&!o.ro.includes(P.id))return;if(!look)lastRun=o.run;pod=null;
 const pl=o.ro.slice(0,g.max).map(id=>{const r=(Array.isArray(o.pl)?o.pl:[]).find(p=>p&&p.id===id)||who(id)||{};return{id:text(id,24),d:WHO.test(r.d||'')?r.d:'',n:text(r.n,12)||'?',c:A.clean(r.c),pk:S.fix(g.pick,r.pk),tm:r.tm===1?1:0}}),same={};
 for(const p of pl){same[p.n]=(same[p.n]||0)+1;if(same[p.n]>1)p.n=(p.n.slice(0,10)+' '+same[p.n])}
 run={id:o.run,look:look?1:0,g,pl,set:S.fix(g.sets,o.set),seed:(+o.seed||1)>>>0,ow:Math.min(900,Math.max(10,+o.ow||200)),teams:!!o.teams,host:o.ro[0]===P.id,hid:o.ro[0],live:0,seq:0,gv:0,gs:0,seen:-1,an:{},acts:[],n:0,t0:now(),on:'',beat:0,was:{}};
 run.ch=P.channel(o.run,Array.isArray(o.bk)?o.bk.filter(Number.isInteger):[],m=>heardRun(o.run,m));
 P.set(look?{wt:o.run}:{in:o.run,r:0});frameFor(g);view='play';stageOn();$('load').hidden=false;loading();{const r=run;setTimeout(()=>{if(run===r&&!r.live){r.slow=1;loading()}},20000)}render();awake();if(frame.cfg)setTimeout(fire,60)}
function fire(){if(!run||run.live||!frame||!frame.cfg)return;run.live=1;$('load').hidden=true;try{const w=frame.el.contentWindow;w.focus();w.dispatchEvent(new w.Event('resize'))}catch(e){}
 const r=run,mine_=()=>run===r;
 const R={me:P.id,host:r.host,set:r.set,run:r.id,code:()=>P?.code||'',players:()=>players(r),
  setState(o){if(!mine_()||!r.host)return;r.gs=o;r.gv++;cast();setTimeout(()=>{if(mine_()&&r.gv!==r.seen){r.seen=r.gv;safe(frame?.cfg.state,r.gs,true)}})},
  act(o){if(!mine_())return;o=JSON.parse(JSON.stringify(o));if(r.host)return void setTimeout(()=>mine_()&&safe(frame?.cfg.act,P.id,o));r.acts.push({n:++r.n,o});sendActs()},
  fast(o){if(mine_())r.ch.fast({t:'f',i:P.id,o})},
  finish(rk,tit='',x){if(mine_()&&r.host)finish(rk,tit,x)},leave:()=>mine_()&&stand()};
 r.R=R;safe(frame.cfg.start,R,{me:P.id,host:r.host,watch:!!r.look,players:r.pl,set:r.set,seed:r.seed,run:r.id,ow:r.ow,teams:r.teams,lang});
 if(r.gs&&r.gv!==r.seen){r.seen=r.gv;safe(frame.cfg.state,r.gs,r.host)}}
const players=r=>r.pl.map(p=>{const m=who(p.id);if(m&&m.in===r.id)r.was[p.id]=1;return{...p,on:p.id===P?.id||!!m&&!(m.away&&now()-m.since>11000)&&(m.in===r.id||!r.was[p.id]&&now()-r.t0<12000)?1:0}});
function cast(){const r=run;if(!r||r.ct)return;r.ct=setTimeout(()=>{r.ct=0;if(run===r)sendState(r)},25)}
const sendState=(r,x)=>{r.beat=now();r.ch.send({t:'s',i:P.id,seq:++r.seq,gv:r.gv,gs:r.gs,ak:r.an,...x})},sendActs=()=>run.ch.send({t:'x',i:P.id,ss:P.ss,q:run.acts.slice(0,20)});
function heardRun(id,o){const r=run;if(!r||r.id!==id||!P)return;
 if(o.t==='f'){if(r.live&&o.i!==P.id&&(r.pl.some(p=>p.id===o.i)||o.o&&o.o.w))safe(frame?.cfg?.fast,o.i,o.o);return}
 if(o.t==='s'&&!r.host&&o.i===r.hid){if(!(o.seq>r.seq))return;r.seq=o.seq;const a=o.ak?.[P.id];if(a&&a[0]===P.ss)r.acts=r.acts.filter(x=>x.n>a[1]);
  if(o.end)return over(o.end);if(o.gone)return left(tr('The game was stopped by ','Permainan dihentikan oleh ')+(r.pl[0].n));
  if(o.gs&&o.gv!==r.gv){r.gs=o.gs;r.gv=o.gv;if(r.live){r.seen=r.gv;safe(frame?.cfg?.state,r.gs,false)}}return}
 if(o.t==='x'&&r.host&&r.pl.some(p=>p.id===o.i)&&Array.isArray(o.q)){let a=r.an[o.i];if(!a||a[0]!==o.ss)a=r.an[o.i]=[o.ss,0];if(!r.live)return;for(const q of o.q)if(q&&q.n===a[1]+1){a[1]++;safe(frame?.cfg?.act,o.i,q.o)}if(run===r)cast()}}
function finish(rk,tit,x){const r=run,end={run:r.id,t:Date.now()/1000|0,lv:!P.online()?2:players(r).every(p=>p.on)?0:1,co:x&&x.co?1:0,win:x&&x.win?1:0,rk:(rk||[]).slice(0,12).map(x=>({id:text(x.id,24),n:text(x.n,14),s:text(x.s,60),r:x.r|0})),tit:text(tit,80)};
 [0,400,1200,3000,6000].forEach(d=>setTimeout(()=>{if(P)r.ch.send({t:'s',i:P.id,seq:++r.seq,gv:r.gv,ak:r.an,end})},d));P.set({end,go:0});if(x&&x.set&&!cupRun(r)){lastSet=S.fix(r.g.sets,{...r.set,...x.set});SV('set-'+r.g.id,lastSet);P.set({set:lastSet})}over(end)}
function over(end){const r=run;if(!r)return;run=null;ends.add(r.id);safe(frame?.cfg?.stop);stageOff();setTimeout(()=>r.ch.close(),9000);
 const rk=(Array.isArray(end.rk)?end.rk:[]).slice(0,12).map(x=>{const p=r.pl.find(p=>p.id===x.id);return{id:x.id,d:p?p.d:'',n:p?p.n:text(x.n,14),c:p?p.c:A.def,s:text(x.s,60),r:Math.max(0,Math.min(12,x.r|0))}}),x={co:end.co?1:0,win:end.win?1:0};
 pod={g:r.g,tit:text(end.tit,80),rk,co:x.co,win:x.win,look:r.look,cup:cup&&r.id.startsWith(cup.id+'.')?1:0};
 if(rk.length&&rk.every(p=>p.d)&&new Set(rk.map(p=>p.d)).size===rk.length){const a=award(rk,x);rk.forEach((p,i)=>p.p=a[i][1]);if(book.add({k:r.id,g:r.g.id,t:end.t,r:a,l:end.lv},Object.fromEntries(rk.map(p=>[p.d,[p.n,p.c]]))))scored()}
 if(P)P.set({in:'',r:0,wt:''});view='podium';if(r.look)unframe();cupCheck();render();$('view').scrollTop=0;if(pod&&pod.cup&&!pod.end){const q=pod;setTimeout(()=>{if(pod===q&&view==='podium')stand()},11000)}}
const cupRun=r=>!!(r&&!r.look&&cup&&r.id.startsWith(cup.id+'.'));
function stopRun(){const r=run;if(!r)return;run=null;if(!r.look)ends.add(r.id);
 if(cupRun(r)&&r.live&&book&&r.pl.length===2&&r.pl.every(p=>p.d)){const o=r.pl.find(p=>p.id!==P.id),m=r.pl.find(p=>p.id===P.id);if(o&&m&&book.add({k:r.id,g:r.g.id,t:Date.now()/1000|0,l:1,r:award([{d:o.d,r:1},{d:m.d,r:2}])})){book.save();P.set({sc:book.sum()})}}if(r.host&&P)[0,500].forEach(d=>setTimeout(()=>P&&r.ch.send({t:'s',i:P.id,seq:++r.seq,gone:1}),d));safe(frame?.cfg?.stop);stageOff();setTimeout(()=>r.ch.close(),2000)}
/* the leader of a match between two has gone: the other one wins, exactly as the other way round */
function left(m){const r=run;if(!r||r.look||!r.live||!r.g.duel||r.pl.length!==2||r.g.co&&r.g.co(r.set))return abort(m);over({run:r.id,t:Date.now()/1000|0,lv:P.online()?1:2,rk:[{id:P.id,s:tr('Still there!','Masih bertahan!'),r:1},{id:r.pl[0].id,s:tr('Left the match','Keluar dari pertandingan'),r:2}]})}
function abort(m){const r=run;if(!r)return;run=null;if(!r.look)ends.add(r.id);safe(frame?.cfg?.stop);stageOff();r.ch.close();P.set({in:'',r:0,wt:''});if(r.look)unframe();view=r.look?(cup?'cup':'lounge'):'table';toast(m,5000);render()}
/* watch somebody else's match */
const names=pl=>pl.map(p=>p.n).join(' & '),playing=id=>all().find(m=>m.go&&m.go.run===id&&m.in===id&&!m.away);
const canWatch=t=>{if(!t.run||!t.g.watch)return'';const h=t.seats.find(m=>m.go&&m.in===m.go.run&&!m.away);return h&&!ends.has(h.in)?h.in:''};
function watch(id){const h=playing(id);if(!h||run)return toast(tr('That match has just finished.','Pertandingan itu baru saja selesai.'));if(P.self.tb)P.set({tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0});begin(h.go,1)}
/* ---------- party score: every phone keeps the list of finished matches and they swap what is missing ---------- */
let since=0,lt=0,lh=-1e4,tries=new Map,crowns=new Set(SS('crowns')||[]);
function scored(){if(!P||!book)return;if(cup&&cup.ep!==book.ep){leaveCup();if(pod&&pod.cup)pod=null;if(view==='cup'||view==='podium'&&!pod)view=P.self.tb?'table':'lounge'}book.save();if(P.self.sc!==book.sum())P.set({sc:book.sum()});cupCheck();render()}
const differ=()=>P&&book&&all().some(m=>!m.me&&!m.away&&m.sc&&(parseInt(m.sc)||0)<=book.ep&&m.sc!==book.sum());
function compare(){for(const m of all())if(!m.me&&!m.away&&(parseInt(m.sc)||0)>book.ep&&(parseInt(m.sc)||0)<1e6){book.reset(parseInt(m.sc));scored()}
 if(differ()&&!lt)lt=setTimeout(()=>{lt=0;if(!differ()||now()-lh<2200)return;const k=book.sum()+all().map(m=>m.sc).sort();tries.set(k,(tries.get(k)||0)+1);if(tries.get(k)>6)return;lh=now();P.pub('/p',{t:'l',id:P.id,...book.pack()})},250+Math.random()*900)}
function more(o){const was=book.sum();if(book.merge(o))scored();if(Array.isArray(o.e)&&o.e.length>=book.e.size&&was===book.sum())lh=now()}
const person=d=>{const l=all().filter(m=>m.d===d),m=l.find(m=>!m.away)||l[0],w=book?.who[d];return m?{n:m.n,c:m.c,here:!m.away}:w?{n:w[0],c:w[1],here:false}:{n:'?',c:A.def,here:false}};
const standings=()=>book?book.table().map(t=>({...t,...person(t.d)})):[];
/* two tabs or two windows on one phone are two people */
function twin(){if(now()-since>7000&&P.self.d&&all().some(m=>!m.me&&!m.away&&m.d===P.self.d&&(m.ps<P.self.ps||m.ps===P.self.ps&&m.id<P.id))){const d=rnd(8);SS('did',d);P.set({d})}}
function crown(){const l=standings();if(!l.length)return;const cr={id:rnd(8),l:l.slice(0,12).map(t=>({n:t.n,c:t.c,p:t.p,w:t.w,r:t.r,m:t.m}))};P.set({cr});openChamp(cr);book.reset(book.ep+1);scored();setTimeout(()=>{if(P&&P.self.cr===cr)P.set({cr:0})},90000)}
function openChamp(cr){if(!/^[a-z0-9]{4,12}$/.test(cr.id||'')||crowns.has(cr.id)||!Array.isArray(cr.l)||!cr.l.length)return;crowns.add(cr.id);SS('crowns',[...crowns].slice(-20));champ={l:cr.l.slice(0,12).map(t=>({n:text(t.n,12)||'?',c:A.clean(t.c),p:t.p|0,w:t.w|0,r:Math.max(1,t.r|0),m:t.m|0})),seen:0};render()}
/* ---------- knockout tournament: the bracket is worked out from the same list, so it goes on whoever leaves ---------- */
const cleanCup=o=>{if(!o||!/^[a-z0-9]{4,6}$/.test(o.id||'')||!Array.isArray(o.pl)||!Array.isArray(o.gs))return null;const pl=o.pl.slice(0,8).map(p=>({d:p&&WHO.test(p.d||'')?p.d:'',n:text(p?.n,12)||'?',c:A.clean(p?.c)})),gs=o.gs.slice(0,3).filter(g=>S.by[g]&&S.by[g].duel);return pl.length>1&&pl.every(p=>p.d)&&gs.length?{id:o.id,pl,gs,set:obj(o.set)}:null};
function startCup(t,l){const g=t.set.gm,mix=g==='mix'?shuffle(S.list.filter(g=>g.duel&&g.id!=='quiz').map(g=>g.id)).slice(0,3):[g],same={},pl=shuffle(l).map(m=>{same[m.n]=(same[m.n]||0)+1;return{d:m.d,n:same[m.n]>1?m.n.slice(0,10)+' '+same[m.n]:m.n,c:m.c}});
 if(mix.length===3&&mix.includes('sky'))mix.sort((a,b)=>(b==='sky')-(a==='sky'));enterCup({id:rnd(5),gs:mix,pl,set:g==='mix'?0:S.fix(S.by[g].sets,LS('set-'+g,{}))})}
function enterCup(o){const c=cleanCup(o);if(!c||cup)return;cup={...c,def:c,ep:book.ep,t0:now(),done:0,lost:{}};const L=new Set(SS('left')||[]);L.delete(c.id);SS('left',[...L]);P.set({cu:c.id,tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0});pod=null;unframe();view='cup';sync()}
function leaveCup(){if(!cup)return;SS('left',[...new Set([...(SS('left')||[]),cup.id])]);cup=null;if(P)P.set({cu:'',cd:0})}
const inCup=m=>cup&&m.cu===cup.id,cupLead=()=>all().filter(m=>inCup(m)&&!m.away).sort((a,b)=>a.ps-b.ps||(a.id<b.id?-1:1))[0];
/* 1 here, 0 left the tournament, -1 away for the moment */
const isHere=d=>{const l=all().filter(m=>m.d===d),m=l.find(inCup);return m?(m.away&&now()-m.since>15000?-1:1):l.some(m=>!m.away)?0:-1};
const open=B=>B.rounds.flat().filter(m=>!m.bye&&m.w===undefined&&m.a!==undefined&&m.b!==undefined),myMatch=B=>open(B).find(m=>cup.pl[m.a].d===P.self.d||cup.pl[m.b].d===P.self.d),matchTable=m=>m.g+'.'+(50+m.r*10+m.i);
const roundName=(r,n)=>[tr('Final','Final'),n-1-r===1&&tr('Semi-final','Semifinal'),tr('First round','Babak pertama')][Math.min(2,n-1-r)];
function walkover(m,w){const l=w===m.a?m.b:m.a;if(book.add({k:cup.id+'.'+m.r+'.'+m.i+'.w',g:m.g,t:Date.now()/1000|0,r:[[cup.pl[w].d,0,1],[cup.pl[l].d,0,0]],w:1}))scored()}
function playMatch(){const m=cup&&myMatch(bracket(cup,book));if(!m||run)return;const g=S.by[m.g],id=matchTable(m);choose(g,tables().get(id)?.seats||[]);lastSet=S.fix(g.sets,{...(cup.gs.length===1?cup.set:{dur:60,rd:1,n:5,lp:2}),mode:'ffa',fmt:'1v1',...g.one});pod=null;
 P.set({tb:id,st:cup.pl[m.a].d===P.self.d?1:2,r:0,pk:pick,tm:null,in:'',go:0,end:0,set:lastSet});frameFor(g);view='table';render();$('view').scrollTop=0}
/* the end of a tournament, and players who have gone */
function cupCheck(){if(!cup||!book)return;const B=bracket(cup,book);if(B.champ===undefined||cup.done||run)return;cup.done=1;const pl=places(cup,B),a=award(pl,{cup:1});
 if(book.add({k:cup.id,g:'cup',t:B.t+1,r:a},Object.fromEntries(cup.pl.map(p=>[p.d,[p.n,p.c]])))){book.save();P.set({sc:book.sum()})}
 const nm=r=>r===1?tr('Champion','Juara'):r===2?tr('Lost the final','Kalah di final'):r===3?tr('Semi-final','Semifinal'):tr('First round','Babak pertama');
 if(P.self.tb)P.set({tb:'',st:0,r:0,pk:0,tm:null,set:0,in:'',go:0,end:0,wt:''});unframe();$('toast').classList.remove('on');pod={g:S.by.cup,cup:1,end:1,tit:cup.pl[B.champ].n+tr(' wins the tournament!',' juara turnamen!'),rk:pl.map((p,i)=>({id:p.d,d:p.d,n:cup.pl[p.i].n,c:cup.pl[p.i].c,r:p.r,s:nm(p.r),p:a[i][1]}))};view='podium';fanfare();render()}
function cupTick(){if(!cup||cup.done||run&&!run.look)return;const B=bracket(cup,book),lead=cupLead()?.me,my=myMatch(B);let ch=0;
 if(my&&view!=='table'){const o=cup.pl[cup.pl[my.a].d===P.self.d?my.b:my.a],t=tables().get(matchTable(my));if(t&&t.seats.some(m=>m.d===o.d&&!m.away)&&!(now()-cup.say<20000)){cup.say=now();if(view!=='cup')toast(o.n+tr(' is waiting to play you in the tournament!',' menunggu untuk melawanmu di turnamen!'),6000)}}
 if(now()-cup.t0<6000)return;
 for(const m of open(B)){const k=m.r+'.'+m.i,me_=cup.pl[m.a].d===P.self.d?m.a:cup.pl[m.b].d===P.self.d?m.b:-1,ot=me_===m.a?m.b:m.a,s=me_>=0?isHere(cup.pl[ot].d):Math.max(isHere(cup.pl[m.a].d),isHere(cup.pl[m.b].d));
  if(s===1||me_<0&&!lead){delete cup.lost[k];continue}if(!cup.lost[k]){cup.lost[k]=now();ch=1}const gone=now()-cup.lost[k];
  if(me_>=0?s===0&&gone>4000:gone>(s===0?6000:60000)){const w=me_>=0?me_:m.a;toast(tr(cup.pl[me_>=0?ot:m.b].n+' left, so '+cup.pl[w].n+' goes through.',cup.pl[me_>=0?ot:m.b].n+' keluar, jadi '+cup.pl[w].n+' lanjut.'),4500);if(me_>=0&&P.self.tb)stand();walkover(m,w);return}}
 if(ch)render()}
/* a short fanfare; the sound is unlocked by the first tap in the room */
let au=null;document.addEventListener('click',()=>{try{const C=self.AudioContext||self.webkitAudioContext;if(!au&&C)au=new C();if(au&&au.state==='suspended')au.resume()}catch(e){}});
function fanfare(){try{if(!au||au.state!=='running'||document.hidden)return;const t0=au.currentTime+.05;[[392,0,.16],[523.25,.16,.16],[659.25,.32,.16],[783.99,.48,.34],[659.25,.84,.16],[783.99,1,.8],[1046.5,1,.9],[523.25,1,.9]].forEach(([f,t,d])=>['triangle','square'].forEach((w,i)=>{const o=au.createOscillator(),g=au.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(.0001,t0+t);g.gain.exponentialRampToValueAtTime(i?.018:.11,t0+t+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+t+d);o.connect(g).connect(au.destination);o.start(t0+t);o.stop(t0+t+d+.05)}))}catch(e){}}
/* ---------- whenever anyone changes anything ---------- */
function sync(){if(!P||!book)return;const t=mine();compare();
 for(const m of all())if(!m.me&&m.cr&&!crowns.has(m.cr.id))openChamp(m.cr);
 if(cup){const L=cupLead(),w=L&&L.me?cup.def:0;if((P.self.cd?P.self.cd.id:'')!==(w?w.id:''))P.set({cd:w})}
 else if(!run)for(const m of all()){const c=!m.me&&m.cd&&!(SS('left')||[]).includes(m.cd.id)&&cleanCup(m.cd);if(c&&c.pl.some(p=>p.d===P.self.d)&&(P.self.tb.startsWith('cup.')||!P.self.tb)){if(bracket(c,book).champ!==undefined)continue;enterCup(c);break}}
 if(!run)for(const m of all()){const o=m.go;if(m.me||!o||!o.run||o.run===lastRun||ends.has(o.run)||!Array.isArray(o.ro)||!o.ro.includes(P.id))continue;const g=S.by[o.g];if(!g)continue;
  if(P.self.tb===m.tb){begin(o);break}
  if(g.late&&m.in===o.run&&!P.self.tb&&now()-P.born<20000){P.self.tb=o.tb;P.self.st=99;pick=S.fix(g.pick,LS('pick-'+g.id,{}));P.self.pk=pick;begin(o);break}}
 if(t){if(t.lead.me){if(!P.self.set&&t.g.sets.length){P.self.set=lastSet||t.set;P.set({})}}else{lastSet=t.set;if(P.self.set)P.self.set=0}}
 render()}
function tick(){if(!P||!book)return;twin();cupTick();const r=run;if(!r)return;const n=now();if(!r.live&&n-r.t0>45000)return abort(tr('The game did not load. Close the arcade, open it again and try once more.','Game gagal dimuat. Tutup arcade, buka lagi, lalu coba sekali lagi.'));
 if(r.host){if(r.gs&&n-r.beat>2000)sendState(r)}else{if(r.acts.length)sendActs();const h=who(r.hid);
  if(h&&h.end&&h.end.run===r.id)return over(h.end);
  if(!h||h.away&&n-h.since>(r.g.wide?15000:30000))return left(r.pl[0].n+tr(' lost the connection, so the game stopped.',' terputus, jadi permainan berhenti.'));
  if(h.in!==r.id&&n-r.t0>(r.look?1500:7000)){r.lf=(r.lf||0)+1;if(r.lf>8)return left(r.pl[0].n+tr(' left, so the game stopped.',' keluar, jadi permainan berhenti.'))}else r.lf=0}
 const l=players(r),k=l.map(p=>p.on).join('');if(k!==r.on){r.on=k;if(r.live)safe(frame?.cfg?.players,l)}}
/* ---------- chat ---------- */
const note=t=>{if(P){P.chat.push({k:rnd(8),sys:1,m:t});chat()}};
function heard(e){if(!e.old&&e.id!==P.id){unread++;if(run&&!run.g.wide&&e.m){const b=$('bub');b.textContent=e.n+': '+e.m;b.classList.add('on');clearTimeout(heard.t);heard.t=setTimeout(()=>b.classList.remove('on'),4500)}}chat()}
function chat(){if(!P)return;const T=tables(),L=$('log'),low=L.scrollHeight-L.scrollTop-L.clientHeight<60;
 const h=P.chat.slice(-60).map(e=>{if(e.sys)return`<li class="sys">${esc(e.m)}</li>`;const m=who(e.id);
  if(e.j){const g=S.by[e.j.split('.')[0]],t=T.get(e.j);if(!g)return'';const can=t&&t.free>0&&!t.run&&P.self.tb!==e.j&&!run;return`<li class="iv">${m?face(m.c):''}<span><b>${esc(e.n)}</b> ${g.cup?`<b>${tr('opened a tournament','membuka turnamen')}</b>`:`${tr('opened a table:','membuka meja:')} <b>${esc(g.name)}</b>`}</span>${can?`<button data-a="join" data-v="${esc(e.j)}">${tr('Join','Gabung')}</button>`:''}</li>`}
  return`<li class="${e.id===P.id?'me':''}">${m?face(m.c):'<i class="face"></i>'}<span><b>${esc(e.n)}</b> ${esc(e.m)}</span></li>`}).join('')||`<li class="nil">${tr('No messages yet. Say hi!','Belum ada pesan. Sapa yang lain!')}</li>`;
 if(put(L,h)&&(low||!L._n)){L._n=1;L.scrollTop=L.scrollHeight}
 const seen=!run||open_;if(seen)unread=0;const u=$('un');u.textContent=unread>9?'9+':unread;u.hidden=!unread}
function chatPos(){const c=$('chat');c.classList.toggle('show',!!open_);c.classList.toggle('big',!!chatBig&&!run);$('leave').hidden=!run;armed=0;put($('leave'),run&&run.look?tr('Stop watching','Berhenti menonton'):tr('Leave this game','Keluar dari permainan'));$('wl').hidden=!(run&&run.look);put($('wl'),tr('Watching','Menonton'));if(open_||!run)setTimeout(()=>{const L=$('log');L.scrollTop=L.scrollHeight});if(P)chat()}
const toGame=()=>{if(run&&run.live&&!open_)try{frame.el.contentWindow.focus()}catch(e){}};/* the keyboard belongs to the game again once the chat is closed */
/* ---------- drawing the screens ---------- */
const render=()=>{if(!rt)rt=setTimeout(()=>{rt=0;safe(draw)},16)};
function draw(){if(champ&&!champ.seen&&!run&&P&&view!=='wait'){champ.seen=1;champ.from=view;view='champ';fanfare()}const v=view,party=!!P&&v!=='wait'&&v!=='home';document.body.className=[document.body.classList.contains('playing')?'playing':'',party?'party':'solo','v-'+v].join(' ').trim();document.documentElement.lang=lang;
 $('chat').hidden=!party;if(party){top_();chat();$('ct').placeholder=tr('Write a message','Tulis pesan');put($('ch2'),tr('Chat','Obrolan'));put($('qk'),[tr('Hi everyone!','Halo semua!'),tr('I am ready!','Aku siap!'),tr('Wait a moment','Tunggu sebentar'),tr('Let’s play!','Ayo main!'),tr('Good game!','Seru banget!')].map(x=>`<button type="button" data-a="quick">${x}</button>`).join(''))}else $('top').hidden=true;
 const V=$('view');if(V.dataset.v!==v){V.innerHTML='';V._h=null;V.dataset.v=v;V.scrollTop=0}
 ({home:homeV,wait:waitV,lounge:loungeV,table:tableV,play(){},podium:podV,edit:editV,cup:cupV,champ:champV})[v]?.(V)}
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
function top_(){const T=$('top'),t=view==='table'||view==='podium'?mine():null,g=view==='cup'?S.by.cup:t?.g||(view==='podium'?pod?.g:null);T.hidden=false;
 put(T,view==='edit'?`<button class="ib" data-a="back" aria-label="${tr('Back','Kembali')}">${ic('back')}</button><div class="tt"><b>${tr('My character','Karakterku')}</b></div>`:
 `<button class="ib" data-a="back" aria-label="${tr('Back','Kembali')}">${ic('back')}</button><div class="tt">${g?`<b>${esc(lb(g.cup?g.short:g.name))}</b><small>Room ${esc(P.code)}</small>`:`<small>${tr('Room code','Kode room')}</small><b class="code">${esc(P.code)}</b>`}</div><button class="btn sun inv" data-a="invite">${ic('share')}${tr('Invite','Undang')}</button>`)}
const stat=m=>m.away?tr('away','sedang pergi'):m.in?tr('playing','bermain'):m.wt?tr('watching','menonton'):m.cu&&!m.tb?tr('tournament','turnamen'):m.tb&&S.by[m.tb.split('.')[0]]?lb(S.by[m.tb.split('.')[0]].short):tr('choosing','memilih');
function loungeV(V){if(!V._h)put(V,'<ul id="mem" class="mem"></ul><div id="up"></div><div id="sco"></div><h2 id="lh"></h2><div id="cupc"></div><ul id="games" class="games"></ul>');const SB=standings(),pts=d=>SB.find(t=>t.d===d);
 const L=all().sort((a,b)=>(b.me||0)-(a.me||0)||a.away-b.away||a.ps-b.ps);
 list($('mem'),L,m=>m.id,()=>mk('li'),(e,m)=>put(e,`<button data-a="who" data-v="${esc(m.id)}" data-f="m${esc(m.id)}" class="${m.away?'off':m.in?'busy':m.tb||m.cu||m.wt?'at':''}">${face(m.c,m.in?'benar':'biasa')}${pts(m.d)?`<i class="pt${pts(m.d).r===1?' one':''}">${pts(m.d).p}</i>`:''}<b>${esc(m.n)}</b><small>${m.me?tr('edit me','ubah'):esc(stat(m))}</small></button>`));
 const nG=[...book.e.values()].filter(e=>e.g!=='cup'&&!e.w).length;
 put($('sco'),SB.length?`<button class="sco" data-a="score" data-f="sco">${ic('cup')}<span class="sl1"><b>${tr('Party score','Skor pesta')}</b><small>${tr(nG+(nG===1?' game':' games')+' so far',nG+' permainan')}</small></span><span class="top3">${SB.slice(0,3).map(t=>`<span>${face(t.c,t.r===1?'benar':'biasa')}<b>${t.p}</b></span>`).join('')}</span></button>`:`<p class="sco0">${ic('cup')}<span>${tr('Every game gives points. Who will be the champion of the evening?','Setiap permainan memberi poin. Siapa juara malam ini?')}</span></p>`);
 cupCard(L);{const o=L.find(m=>!m.away&&m.v>VER)||L.find(m=>!m.away&&m.v<VER);put($('up'),!o&&!newer?'':`<div class="msg upd">${newer||o.v>VER?NEW():`<span>${esc(o.n)}${OLD()}</span>`}</div>`)}
 const T=[...tables().values()],rk=g=>{const l=T.filter(t=>t.g===g);return l.some(t=>!t.run&&t.free>0)?0:l.length?1:2};
 put($('lh'),L.length>1?tr('Pick a game','Pilih game'):P.typed?tr('Nobody else is here yet. Is the code right?','Belum ada orang lain di sini. Sudah benar kodenya?'):tr('Share the code, or open a table and wait','Bagikan kode, atau buka meja dan tunggu'));
 list($('games'),[...S.list].sort((a,b)=>rk(a)-rk(b)),g=>g.id,()=>{const e=mk('li','game');e.innerHTML='<img alt="" width="480" height="270"><div class="gi"><div></div><div class="tbs"></div><div></div></div>';return e},(e,g)=>{const im=e.firstChild;if(!im.src)im.src=g.cover;const[a,b,c]=e.lastChild.children,l=T.filter(t=>t.g===g),open=l.some(t=>!t.run&&t.free>0);e.classList.toggle('hot',open);
  put(a,`<h3>${esc(g.name)}</h3><p>${esc(lb(g.about))}</p>`);
  put(b,l.map(t=>`<div class="tb ${t.run?'run':''}"><span class="fs">${t.seats.map(m=>face(m.c,t.run?'benar':'biasa')).join('')}</span><span class="tx">${t.run?`<b>${t.cup?tr('Tournament match','Pertandingan turnamen'):tr('Playing now','Sedang bermain')}</b> ${t.cup?esc(t.seats.map(m=>m.n).join(' & ')):t.seats.length+'/'+g.max}`:`<b>${esc(t.seats.map(m=>m.n).join(', '))}</b> ${t.seats.length>1?tr('are waiting','menunggu'):tr('is waiting','menunggu')} ${t.seats.length}/${g.max}`}</span>${canWatch(t)?`<button class="btn sun" data-a="watch" data-v="${esc(canWatch(t))}" data-f="w${t.id}">${ic('eye')}${tr('Watch','Tonton')}</button>`:''}${t.free>0?`<button class="btn ${t.run?'pale':'rose'}" data-a="join" data-v="${t.id}" data-f="j${t.id}">${t.run?tr('Join next','Ikut nanti'):tr('Join','Gabung')}</button>`:''}</div>`).join(''));
  put(c,open?'':`<button class="btn navy" data-a="sit" data-v="${g.id}" data-f="s${g.id}">${l.length?tr('Open another table','Buka meja lain'):tr('Open a table','Buka meja')}</button>`)})}
/* ---------- table ---------- */
const car=(b,p)=>{const i=Math.max(0,S.PAINTS.findIndex(x=>x[0]===p));return`<i class="car" style="background-image:url(online/img/car-${b}.webp);background-position:${(i%4)*100/3}% ${(i/4|0)*50}%"></i>`};
const art=n=>(self.SNSPICS||{})[n]||'online/img/'+n+'.webp';
const glow=id=>S.GLOWS.find(x=>x[0]===id)?.[2]||'transparent';
function preview(g,m){const k=pickOf(g,m),kind=g.pick?.[0].kind;
 if(kind==='car')return`<div class="pcar"><span style="--g:${glow(k.g)}"></span>${car(k.b,k.p)}</div>`;
 if(kind==='club'){const c=S.CLUBS.find(x=>x[0]===k.cl);return`<div class="pclub" style="--a:${c[2]};--b:${c[3]}"><img class="lg" src="nsl-adu-kartu/logo-${c[0]}.webp" alt=""><img src="nsl-adu-kartu/main-${c[0]}.webp" alt=""></div>`}
 if(kind==='fighter'||kind==='agent')return`<div class="pfit${kind==='agent'?' px':''}">${k.ch==='me'?`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(m.c)}</svg>`:`<img src="${art((kind==='agent'?'a-':'f-')+k.ch)}" alt="">`}<canvas data-p="${esc(m.id)}" width="340" height="380"></canvas></div>`;
 return`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(m.c,m.r?'benar':'biasa')}</svg>`}
function pickName(g,m){const k=pickOf(g,m),d=g.pick?.[0];if(!d)return'';if((d.kind==='fighter'||d.kind==='agent')&&k.ch==='me')return esc(tr(k.fs.toUpperCase()+' style','Gaya '+k.fs.toUpperCase()));return esc(lb(d.opts.find(o=>o[0]===k[d.k])?.[1]))}
function tableV(V){const t=mine();if(!t){view=cup?'cup':'lounge';return render()}const g=t.g,l=t.seats,here=t.here,lead=t.lead.me,playing=t.run&&!run,n=here.length,tm=sides(l.slice(0,t.max)),teams=teamsOn(t,Math.min(l.length,t.max)),CM=t.cup&&cup?(B=>({m:myMatch(B),n:B.rounds.length}))(bracket(cup,book)):null;if(CM&&!run&&(!CM.m||matchTable(CM.m)!==t.id))return void setTimeout(()=>{if(view==='table'&&!run&&cup)stand()});
 if(!V._h)put(V,'<div id="tnote"></div><ul id="seats"></ul><div class="act" id="act"></div><div id="picker"></div><div id="opts"></div>');
 const odd=here.find(m=>m.v!==VER);put($('tnote'),odd||newer?`<div class="msg upd">${newer||odd.v>VER?NEW():`<span>${esc(odd.n)}${OLD()}</span>`}</div>`:frame&&frame.bad?`<div class="msg upd"><span>${tr('The game cannot be loaded. Check the internet on this phone.','Permainan tidak bisa dimuat. Periksa internet di HP ini.')}</span>${AGAIN()}</div>`:playing?`<p class="msg">${tr('A match is on. You play in the next one: choose and press Ready.','Permainan sedang berlangsung. Kamu ikut di ronde berikutnya: pilih dulu, lalu tekan Siap.')}</p>`:CM&&CM.m?`<p class="msg cupm">${ic('cup')}<span><b>${roundName(CM.m.r,CM.n)}:</b> ${esc(cup.pl[CM.m.a].n)} vs ${esc(cup.pl[CM.m.b].n)}</span></p>`:'');
 const rows=l.map((m,i)=>({m,i,tm:tm[i]})),capt=i=>teams&&g.pick?.[0].kind==='club'?l[tm.indexOf(tm[i])]:l[i],boss=capt(l.findIndex(m=>m.me));if(teams)rows.sort((a,b)=>a.tm-b.tm||a.i-b.i);for(let i=l.length;i<Math.min(t.max,Math.max(g.min,l.length+1));i++)rows.push({e:i});const foe=CM&&CM.m?cup.pl[cup.pl[CM.m.a].d===P.self.d?CM.m.b:CM.m.a].n:'';
 const ul=$('seats');ul.className='seats '+(g.pick?'pk-'+g.pick[0].kind:'pk-none')+' n'+Math.min(rows.length,8);
 list(ul,rows,r=>r.m?r.m.id:'e'+r.e,r=>{const e=mk('li');e.innerHTML=r.m?'<div class="pv"></div><div class="inf"></div>':'';return e},(e,r)=>{if(!r.m){e.className='empty';put(e,`<span>${foe?tr('Waiting for ','Menunggu ')+esc(foe):tr('Waiting for a friend','Menunggu teman')}</span>`);return}
  const m=r.m,extra=r.i>=t.max;e.className=(m.me?'me ':'')+(m.r?'rdy ':'')+(m===t.lead?'lead ':'')+(m.away?'off ':'')+(teams?'t'+r.tm:'');put(e.children[0],preview(g,capt(r.i)||m));
  put(e.children[1],`<div class="nm">${face(m.c,m.r?'benar':'biasa')}<b>${esc(m.n)}</b></div>${g.pick?`<small>${pickName(g,capt(r.i)||m)}</small>`:''}<em>${extra?tr('Next round','Ronde berikutnya'):m.away?tr('Away','Sedang pergi'):m.in?tr('Playing','Bermain'):m===t.lead?tr('Table leader','Ketua meja'):m.r?tr('Ready','Siap'):tr('Choosing…','Memilih…')}</em>${teams&&m.me?`<button class="sw" data-a="team" data-v="${r.tm?0:1}" data-f="team">${ic('swap')}${tr('Switch team','Ganti tim')}</button>`:''}`)});
 const rest=here.slice(0,t.max).filter(m=>!m.me),nr=rest.filter(m=>!m.r).length,few=n<g.min;
 put($('act'),lead?`<button class="btn ${few||nr||playing||odd?'wait':'leaf'}" data-a="launch" data-f="go" ${few||nr||playing||odd?'disabled':''}>${odd?tr('Waiting for the update','Menunggu pembaruan'):playing?tr('Match in progress','Permainan berlangsung'):few?(foe?tr('Waiting for ','Menunggu ')+esc(foe):g.cup?tr(`From ${g.min} players. Invite your friends!`,`Mulai dari ${g.min} pemain. Ajak temanmu!`):tr('Waiting for a friend to join','Menunggu teman bergabung')):nr?tr(`Waiting for ${nr} to be ready`,`Menunggu ${nr} pemain siap`):g.cup?tr(`Draw the bracket (${Math.min(n,t.max)} players)`,`Undi bagan (${Math.min(n,t.max)} pemain)`):tr(`Start (${Math.min(n,t.max)} players)`,`Mulai (${Math.min(n,t.max)} pemain)`)}</button>`:
  `<button class="btn ${P.self.r?'leaf':'rose'}" data-a="ready" data-f="go" aria-pressed="${!!P.self.r}">${P.self.r?ic('ok')+tr('You are ready. Tap to undo','Kamu siap. Tekan untuk batal'):tr('Ready!','Siap!')}</button>`);
 put($('picker'),(g.pick||[]).filter(d=>!d.when||d.when(pick)).map(d=>`<section><h2>${esc(lb(d.label))}</h2>${boss&&!boss.me?`<p class="by">${esc(boss.n)}${tr(' chooses for your team, so you will wear: ',' memilih untuk timmu, jadi kamu memakai: ')}<b>${pickName(g,boss)}</b></p>`:''}<div class="tiles ${d.kind}">${d.opts.map(o=>{const v=o[0],on=pick[d.k]===v,by=['fighter','club','car','agent'].includes(d.kind)?l.filter(m=>!m.me&&pickOf(g,m)[d.k]===v).map(m=>face(m.c)).join(''):'',nm=esc(lb(o[1]));
   const pic=d.kind==='fighter'||d.kind==='agent'?(v==='me'?`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(me)}</svg>`:`<img src="${art((d.kind==='agent'?'a-':'f-')+v)}" alt="">`):d.kind==='car'?car(v,pick.p):d.kind==='club'?`<img src="nsl-adu-kartu/logo-${v}.webp" alt="" loading="lazy">`:d.kind==='color'?`<i style="background:${o[2]||'repeating-linear-gradient(45deg,#cfd8e2 0 5px,#fff 5px 10px)'}"></i>`:'';
   return`<button class="tile" data-a="pick" data-k="${d.k}" data-v="${esc(v)}" data-f="p${d.k}${esc(v)}" aria-pressed="${on}" ${d.kind==='color'?`aria-label="${nm}"`:''}>${pic}${d.kind==='color'?'':`<span>${nm}</span>`}${by?`<u>${by}</u>`:''}</button>`}).join('')}</div>${d.kind==='agent'&&pick.ch!=='me'?aInfo(pick.ch):g.id==='arh'&&d.kind==='chips'?aInfo(pick.fs):d.kind==='fighter'&&pick.ch!=='me'?fInfo(pick.ch):d.kind==='chips'&&pick.ch==='me'?fInfo(pick.fs):d.kind==='car'?cInfo(pick.b,t.set.pw):''}</section>`).join(''));
 put($('opts'),!g.sets.length?'':`<section><h2>${g.cup?tr('Which game?','Main apa?'):tr('Game settings','Setelan permainan')}</h2>${lead&&!t.cup?'':`<p class="by">${t.cup?tr('The same for every match','Sama untuk semua pertandingan'):tr('Chosen by ','Dipilih oleh ')+esc(t.lead.n)}</p>`}${g.sets.filter(d=>!d.when||d.when(t.set)).map(d=>setRow(d,t.set[d.k],lead&&!t.cup)).join('')}${g.cup?`<p class="fi">${tr('One against one. Win and you go on, lose and you are out. The bracket is drawn by chance.','Satu lawan satu. Menang lanjut, kalah gugur. Bagan diundi secara acak.')}</p>`:''}</section>`);paintLoop()}
const pips=(l,n)=>`<span class="pips">${l} ${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const fInfo=id=>{const f=S.FIGHTERS.find(x=>x[0]===id);return f?`<p class="fi"><b>${f[1]}</b> ${f[2]}. ${tr('Special','Jurus')}: ${f[3]} <span class="pr">${pips(tr('Power','Tenaga'),f[4])}${pips(tr('Speed','Kecepatan'),f[5])}</span></p>`:''};
const aInfo=id=>{const a=S.AGENTS.find(x=>x[0]===id);return a?`<p class="fi"><b>${a[1]}</b> ${esc(lb(a[2]))}. ${tr('Hold jump in the air','Tahan lompat di udara')}: ${esc(lb(a[3]))}</p>`:''};
const cInfo=(id,pw)=>{const c=S.CARS.find(x=>x[0]===id);if(!c)return'';if(pw==='same')return`<p class="fi">${tr('Every car drives the same in this race, so choose the one you like.','Semua mobil sama kuat di balapan ini, jadi pilih yang kamu suka.')}</p>`;const s=(v,a,b)=>Math.max(1,Math.min(5,Math.round((v-a)/(b-a)*4)+1));return`<p class="fi"><b>${c[1]}</b> <span class="pr">${pips(tr('Top speed','Kecepatan'),s(c[3],58,78))}${pips(tr('Quick start','Akselerasi'),s(c[4],15,22))}${pips(tr('Steering','Kemudi'),s(c[5],.88,1.25))}${pips(tr('Off-road','Tanah'),s(c[6],.1,.85))}</span></p>`};
const ownQ=()=>{try{return JSON.parse(localStorage.getItem('snsquiz-soal')).length}catch(e){return 0}};
function setRow(d,v,lead){const on=o=>d.many?v.includes(o[0]):v===o[0];if(!lead)return`<p class="sv"><span>${esc(lb(d.label))}</span> <b>${esc(d.opts.filter(on).map(o=>lb(o[1])).join(', '))}</b></p>`;
 if(d.group){let q='',h='';for(const o of d.opts){if((o[2]||'')!==q){h+=(q?'</optgroup>':'')+`<optgroup label="${esc(o[2])}">`;q=o[2]}h+=`<option value="${esc(o[0])}" ${on(o)?'selected':''}>${esc(lb(o[1]))}</option>`}return`<label class="sl">${esc(lb(d.label))}<select data-s="${d.k}" data-f="s${d.k}">${h}${q?'</optgroup>':''}</select></label>`}
 return`<div class="sr"><h3>${esc(lb(d.label))}</h3><div class="seg ${d.kind||''}">${d.opts.map((o,i)=>o[0]==='x'&&!ownQ()?'':`<button data-a="set" data-k="${d.k}" data-v="${i}" data-f="o${d.k}${i}" aria-pressed="${on(o)}">${d.kind==='stage'?(i?`<img src="online/img/stage-${o[0]}.webp" alt="" loading="lazy">`:'<i>?</i>'):d.kind==='mode'?`<img src="online/img/mode-${o[0]}.webp" alt="">`:d.kind==='cover'?(o[0]==='mix'?'<i>?</i>':`<img src="online/img/cover-${o[0]}.webp" alt="" loading="lazy">`):''}<span>${esc(lb(o[1]))}</span></button>`).join('')}</div></div>`}
function setOpt(k,v){const t=mine();if(!t||!t.lead.me)return;const d=t.g.sets.find(d=>d.k===k),o={...t.set};if(d.many){const s=o[k].includes(v)?o[k].filter(x=>x!==v):[...o[k],v];if(!s.length)return;o[k]=s}else o[k]=v;lastSet=S.fix(t.g.sets,o);SV('set-'+t.g.id,lastSet);P.set({set:lastSet})}
/* live fighters: the game itself draws them, moving, exactly as they will look in the fight */
let pl=0;function paintLoop(){if(pl||view!=='table'||!frame?.cfg?.paint)return;const f=t=>{pl=0;if(view!=='table'||!frame?.cfg?.paint)return;const g=frame.g;
 if(!document.hidden)for(const c of document.querySelectorAll('canvas[data-p]')){const m=who(c.dataset.p);if(!m)continue;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;if(safe(frame.cfg.paint,c,pickOf(g,m),{n:m.n,c:m.c,id:m.id,r:m.r},t))c.parentNode.classList.add('on')}
 pl=setTimeout(()=>{pl=requestAnimationFrame(f)},24)};pl=requestAnimationFrame(f)}
/* ---------- podium ---------- */
const F7=[...A.F5,'#FDBE2D','#C8325A'],confetti=n=>Array.from({length:n},(_,i)=>`<i class="cf" style="left:${i*37%100}%;background:${F7[i%7]};animation-delay:-${i*.37%4}s"></i>`).join(''),plus=x=>x.p?`<i class="pt">+${x.p}</i>`:'';
const CROWN='<svg class="crown" viewBox="0 0 64 44" aria-hidden="true"><path d="M6 38L2 10l16 11L32 3l14 18 16-11-4 28z" fill="#FDBE2D" stroke="#14284B" stroke-width="4" stroke-linejoin="round"/><path d="M8 31h48" stroke="#14284B" stroke-width="3"/><circle cx="32" cy="24" r="4" fill="#C8325A"/><circle cx="17" cy="27" r="3" fill="#2F6DB5"/><circle cx="47" cy="27" r="3" fill="#2E7D4F"/></svg>';
const TROPHY='<svg class="trophy" viewBox="0 0 120 130" aria-hidden="true"><path d="M30 22H10c0 26 10 42 28 44M90 22h20c0 26-10 42-28 44" fill="none" stroke="#14284B" stroke-width="13" stroke-linecap="round"/><path d="M30 22H10c0 26 10 42 28 44M90 22h20c0 26-10 42-28 44" fill="none" stroke="#E0A526" stroke-width="6" stroke-linecap="round"/><path d="M28 10h64v30c0 24-14 38-32 38S28 64 28 40z" fill="#FDBE2D" stroke="#14284B" stroke-width="5" stroke-linejoin="round"/><path d="M38 16v24c0 14 4 24 12 30" fill="none" stroke="#FFE9AE" stroke-width="7" stroke-linecap="round"/><path d="M54 78h12v16H54z" fill="#E0A526" stroke="#14284B" stroke-width="5"/><path d="M34 94h52l6 26H28z" fill="#C8325A" stroke="#14284B" stroke-width="5" stroke-linejoin="round"/><path d="M60 24l5.300 10.700 11.800 1.700-8.500 8.300 2 11.800L60 50.900l-10.600 5.600 2-11.800-8.500-8.300 11.800-1.700z" fill="#fff" stroke="#14284B" stroke-width="3" stroke-linejoin="round"/></svg>';
const steps=(l,R,o)=>`<div class="steps">${[1,0,2].filter(i=>l[i]).map(i=>`<div class="st s${Math.min(3,R(i))}">${o.crown&&R(i)===1?CROWN:''}<svg class="pl" viewBox="20 20 260 402" aria-hidden="true">${A.draw(l[i].c,R(i)===1||l.length>2&&R(i)===2&&!l[i].r?'benar':'biasa')}</svg><div class="blk"><b>${R(i)}</b><span>${esc(l[i].n)}</span><small>${esc(l[i].s)}</small>${plus(l[i])}</div></div>`).join('')}</div>`;
const others=(l,R)=>l.length>3?`<ol>${l.slice(3).map((x,i)=>`<li><b>${R(i+3)}</b>${face(x.c)}<span>${esc(x.n)}</span><strong>${esc(x.s)}</strong>${plus(x)}</li>`).join('')}</ol>`:'';
function podV(V){if(!pod){view=P.self.tb?'table':cup?'cup':'lounge';return render()}const l=pod.rk,R=i=>Math.min(9,Math.max(1,l[i].r||i+1)),tie=l.length>1&&l.every(x=>x.r===1),tit=esc(pod.tit||(tie?tr('It is a draw!','Hasilnya seri!'):l[0]?l[0].n+tr(' wins!',' juara 1!'):tr('Finished','Selesai')));
 const back=cup?tr('Back to the tournament','Kembali ke turnamen'):tr('Back to the room','Kembali ke room');
 const btn=pod.end?`<button class="btn navy" data-a="cupend">${tr('Back to all games','Kembali ke semua game')}</button>`:pod.cup||pod.look?`<button class="btn navy" data-a="stand">${back}</button>`:`<div class="two"><button class="btn leaf" data-a="table">${pod.co&&!pod.win?tr('Try again','Coba lagi'):tr('Play again','Main lagi')}</button><button class="btn navy" data-a="stand">${tr('Other games','Game lain')}</button></div>`;
 /* one team against the giant: everybody stands on the same step */
 if(pod.co)return put(V,`<div class="pod team ${pod.win?'won':'lost'}">${scene}<h2>${tit}</h2><div class="steps">${l.map(x=>`<div class="st s1"><svg class="pl" viewBox="20 20 260 402" aria-hidden="true">${A.draw(x.c,pod.win?'benar':'salah')}</svg><div class="blk"><span>${esc(x.n)}</span><small>${esc(x.s)}</small>${plus(x)}</div></div>`).join('')}</div>${pod.win?confetti(34):''}</div><div class="after">${btn}</div>`);
 put(V,`<div class="pod${pod.end?' cupend':''}">${scene}<h2>${tit}</h2>${steps(l,R,{crown:pod.end})}${confetti(34)}</div><div class="after">${others(l,R)}${btn}</div>`)}
/* ---------- champion of the evening ---------- */
function champV(V){if(!champ){view='lounge';return render()}const l=champ.l.map(t=>({...t,s:t.p+tr(t.p===1?' point':' points',' poin'),p:0})),R=i=>l[i].r;
 const first=l.filter(t=>t.r===1).map(t=>t.n).join(' & ');
 put(V,`<div class="pod champ">${scene}<p class="ev">${tr('Champion of the evening','Juara malam ini')}</p><h2>${esc(first)}</h2>${steps(l,R,{crown:1})}${confetti(54)}</div><div class="after">${others(l,R)}<button class="btn leaf" data-a="champ">${tr('Start a new party score','Mulai skor pesta baru')}</button></div>`)}
function scoreSheet(){const l=standings(),D=$('sheet'),lead=P.leader()===P.id,b=who(P.leader());if(!l.length)return;armed=0;D.className='score';
 const busy=cup&&!cup.done||all().some(m=>{const c=m.cd&&cleanCup(m.cd);return c&&bracket(c,book).champ===undefined});
 D.innerHTML=`<h2>${tr('Party score','Skor pesta')}</h2><ol class="tab">${l.map(t=>`<li class="${t.d===P.self.d?'me':''}"><b>${t.r}</b>${face(t.c,t.r===1?'benar':'biasa')}<span>${esc(t.n)}<small>${tr(`first ${t.w}×, played ${t.g}×`,`juara ${t.w}×, main ${t.g}×`)}${t.m?' '+ic('cup'):''}</small></span><strong>${t.p}</strong></li>`).join('')}</ol><p class="how">${tr('1 point for playing and 2 for every player you beat. Winning a tournament: 5 extra. Together against the giant: 5 for everyone if you win.','1 poin untuk ikut main dan 2 untuk setiap pemain yang kamu kalahkan. Juara turnamen: tambahan 5. Bersama lawan raksasa: 5 untuk semua kalau menang.')}</p>${busy?`<p class="how">${tr('A tournament is still going on. The champion can be crowned after it.','Turnamen masih berlangsung. Juara bisa dinobatkan setelah itu.')}</p>`:lead?`<button class="btn sun" data-a="crown">${ic('cup')}${tr('Crown the champion','Nobatkan juara')}</button>`:`<p class="how"><b>${esc(b?b.n:'')}</b> ${tr('can crown the champion at the end.','bisa menobatkan juara di akhir.')}</p>`}<button class="btn pale" data-a="shut">${tr('Close','Tutup')}</button>`;if(!D.open)D.showModal()}
/* ---------- tournament: the card in the room, and the bracket ---------- */
let peek=null;
function cupCard(L){const T=[...tables().values()].find(t=>t.g.cup),on=cup?0:all().map(m=>m.cd&&cleanCup(m.cd)).find(c=>c&&bracket(c,book).champ===undefined),g=S.by.cup,about=`<h3>${esc(lb(g.name))}</h3>`;
 const at=T||on||cup||L.length>2?$('games'):null;if($('cupc').nextElementSibling!==at)$('cupc').parentNode.insertBefore($('cupc'),at);
 put($('cupc'),`<section class="cupc ${T&&!T.run?'hot':''}">${TROPHY}<div>${cup?`${about}<p>${tr('You are in!','Kamu ikut!')}</p><button class="btn sun" data-a="bracket" data-f="bk">${tr('See the bracket','Lihat bagan')}</button>`:
  on?`${about}<p>${tr('Going on now: ','Sedang berlangsung: ')}${esc(on.pl.map(p=>p.n).join(', '))}</p><button class="btn sun" data-a="bracket" data-f="bk">${tr('See the bracket','Lihat bagan')}</button>`:
  T?`${about}<div class="tb"><span class="fs">${T.seats.map(m=>face(m.c)).join('')}</span><span class="tx"><b>${esc(T.seats.map(m=>m.n).join(', '))}</b> ${T.seats.length>1?tr('are waiting','menunggu'):tr('is waiting','menunggu')} ${T.seats.length}/${g.max}</span>${T.free>0?`<button class="btn rose" data-a="join" data-v="${T.id}" data-f="jcup">${tr('Join','Gabung')}</button>`:''}</div>`:
  `${about}<p>${esc(lb(g.about))}</p><button class="btn sun" data-a="sit" data-v="cup" data-f="scup">${tr('Open a tournament','Buka turnamen')}</button>`}</div></section>`)}
function cupV(V){const C=cup||peek;if(!C||!book){view='lounge';return render()}const B=bracket(C,book),n=B.rounds.length,T=tables(),my=P.self.d,inn=cup?C.pl.findIndex(p=>p.d===my):-1,M=cup?myMatch(B):null,now_=open(B),tab=m=>T.get(matchTable(m));
 const vs=m=>esc(C.pl[m.a].n)+' vs '+esc(C.pl[m.b].n),out=inn>=0&&B.rounds.flat().some(m=>!m.bye&&m.w!==undefined&&(m.a===inn||m.b===inn)&&m.w!==inn);let st='';
 if(B.champ!==undefined)st=`<h2>${esc(C.pl[B.champ].n)}${tr(' wins the tournament!',' juara turnamen!')}</h2>`;
 else if(M){const o=C.pl[C.pl[M.a].d===my?M.b:M.a],t=tab(M),here=t&&t.seats.some(m=>m.d===o.d),h=isHere(o.d);
  st=`<h2>${roundName(M.r,n)}: ${vs(M)}</h2><p>${esc(lb(S.by[M.g].name))}${M.tries?'. '+tr('It was a draw, so play again!','Hasilnya seri, jadi main lagi!'):here?'. '+esc(o.n)+tr(' is waiting for you',' sudah menunggu'):''}</p><button class="btn rose" data-a="play" data-f="play">${tr('Play my match','Main sekarang')}</button>${h===-1?`<button class="btn pale" data-a="skip" data-f="skip">${esc(o.n)}${tr(' is away. Go on without them',' sedang pergi. Lanjut tanpa dia')}</button>`:''}`}
 else if(inn>=0)st=`<h2>${out?tr('You are out, but the party goes on!','Kamu gugur, tapi pestanya lanjut!'):tr('You are through!','Kamu lolos!')}</h2><p>${now_.length?tr('Still to play: ','Masih main: ')+now_.map(vs).join(', '):tr('Waiting for the next match','Menunggu pertandingan berikutnya')}</p>${out?`<button class="btn pale" data-a="cupout" data-f="cupout">${tr('Play other games meanwhile','Main game lain dulu')}</button>`:''}`;
 else st=`<h2>${esc(lb(S.by.cup.name))}</h2><p>${now_.length?tr('Now: ','Sekarang: ')+now_.map(vs).join(', '):''}</p>`;
 const row=(m,i)=>i===-1?`<div class="p none">${tr('free pass','lolos langsung')}</div>`:i===undefined?'<div class="p none">?</div>':`<div class="p ${m.w===i?'win':m.w!==undefined?'lose':''} ${C.pl[i].d===my?'me':''}">${face(C.pl[i].c,m.w===i?'benar':'biasa')}<span>${esc(C.pl[i].n)}</span>${m.w===i&&!m.bye?ic('ok'):''}</div>`;
 const box=m=>{const t=m.w===undefined&&m.a!==undefined&&m.b!==undefined?tab(m):null,w=t&&canWatch(t);return`<div class="m ${m.bye?'bye':m.w!==undefined?'done':t&&t.run?'live':''}">${row(m,m.a)}${row(m,m.b)}${w?`<button class="btn sun" data-a="watch" data-v="${esc(w)}" data-f="w${m.r}${m.i}">${ic('eye')}${tr('Watch','Tonton')}</button>`:t&&t.run?`<em>${tr('Playing now','Sedang main')}</em>`:t&&t.seats.length?`<em>${tr('Getting ready','Bersiap')}</em>`:''}</div>`};
 put(V,`<div class="cst ${M?'go':''}">${st}</div><div class="br n${n}">${B.rounds.map((R,r)=>`<div class="col"><h3>${roundName(r,n)}<small>${esc(lb(S.by[R[0].g].short))}</small></h3><div class="ms">${R.length>1?Array.from({length:R.length/2},(_,k)=>`<div class="pair">${box(R[2*k])}${box(R[2*k+1])}</div>`).join(''):TROPHY+box(R[0])+'<i></i>'}</div></div>`).join('')}</div>`)}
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
 back(){if(view==='edit')return act.done();if(view==='champ')return act.champ();if(view==='podium'&&pod?.end)return act.cupend();if(view==='table'||view==='podium')return stand();if(view==='cup'){if(!cup){peek=null;view='lounge';return render()}if(armed!=='cup'){armed='cup';toast(tr('Tap back again to leave the tournament','Tekan kembali sekali lagi untuk keluar dari turnamen'));setTimeout(()=>armed=armed==='cup'?0:armed,3000);return}armed=0;$('toast').classList.remove('on');leaveCup();view='lounge';return render()}if(armed!=='room'){armed='room';toast(tr('Tap back again to leave the room','Tekan kembali sekali lagi untuk keluar dari room'));setTimeout(()=>armed=0,3000);return}leave();go('home')},
 invite(){const url=location.origin+location.pathname+'#'+P.code,t=tr(`Play with me on SNSKAZOKU Arcade! Room code: ${P.code}`,`Ayo main bareng di SNSKAZOKU Arcade! Kode room: ${P.code}`);if(navigator.share)navigator.share({title:'SNSKAZOKU Arcade',text:t,url}).catch(()=>{});else navigator.clipboard?.writeText(t+' '+url).then(()=>toast(tr('Invitation copied. Paste it in your chat.','Undangan disalin. Tempel di chat kamu.')),()=>toast(url,9000))},
 sit(v){sit(v)},join(v){sit(v.split('.')[0],v)},stand(){stand()},watch(v){watch(v)},play(){playMatch()},bracket(){if(!cup)peek=all().map(m=>m.cd&&cleanCup(m.cd)).find(Boolean)||null;view='cup';render();$('view').scrollTop=0},skip(v){const B=bracket(cup,book),m=myMatch(B);if(m)walkover(m,cup.pl[m.a].d===P.self.d?m.a:m.b)},cupend(){leaveCup();pod=null;view='lounge';render()},cupout(){act.cupend()},champ(){pod=null;view=mine()?'table':cup?'cup':'lounge';render()},
 score(){scoreSheet()},async update(v,d,b){if(act.upd)return;act.upd=1;b.disabled=true;b.textContent=tr('Updating…','Memperbarui…');navigator.serviceWorker?.getRegistration().then(r=>r&&r.update()).catch(()=>{});for(let i=0;i<20&&!(await look()>VER);i++)await new Promise(r=>setTimeout(r,1500));location.reload()},reload(){const F=frame;if(!F)return;if(run)run.slow=0;F.bad=0;F.cfg=null;F.n++;mount(F);loading();render()},crown(v,d,b){if(armed!=='crown'){armed='crown';b.textContent=tr('Tap again to end the evening','Tekan lagi untuk menutup malam ini');setTimeout(()=>{if(armed==='crown')armed=0},6000);return}armed=0;$('sheet').close();crown()},
 table(){pod=null;view='table';render()},launch(){launch()},ready(){P.set({r:P.self.r?0:1})},team(v){P.set({tm:+v})},pick(v,d){setPick(d.k,v)},set(v,d){const t=mine();if(t)setOpt(d.k,t.g.sets.find(s=>s.k===d.k).opts[+v][0])},
 quick(v,d,b){P?.say(b.textContent)},chatx(){if(run){open_=open_?0:1}else chatBig=chatBig?0:1;chatPos();toGame()},drawer(){open_=open_?0:1;chatPos();toGame()},
 quit(){if(run&&run.look)return stand();if(armed!=='quit'){armed='quit';put($('leave'),cupRun(run)?tr('Tap again: you lose this match','Tekan lagi: kamu kalah di pertandingan ini'):tr('Tap again to leave','Tekan lagi untuk keluar'));setTimeout(()=>{if(armed==='quit'){armed=0;put($('leave'),tr('Leave this game','Keluar dari permainan'))}},7000);return}armed=0;stand()},
 edit(){act.from=view;view='edit';render()},done(){view=act.from||(P?'lounge':'home');act.from='';render()},rand(){setMe(A.random())},mood(){mood=mood==='biasa'?'benar':'biasa';render()},tab(v){edit=v;$('ep').scrollTop=0;render()},ch(v,d){setMe({[d.k]:d.k==='sk'?+v:v})},
 who(v){const m=who(v);if(!m)return;if(m.me)return act.edit();const D=$('sheet');D.className='';D.innerHTML=`<svg class="full" viewBox="${A.FULL}" aria-hidden="true">${A.draw(m.c,'benar')}</svg><h2>${esc(m.n)}</h2><p>${esc(stat(m))}</p>${P.leader()===P.id?`<button class="btn rose" data-a="kick" data-v="${esc(m.id)}">${tr('Remove from the room','Keluarkan dari room')}</button>`:''}<button class="btn pale" data-a="shut">${tr('Close','Tutup')}</button>`;D.showModal()},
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
/* a newer arcade was saved on this phone while this page was open, or the page comes back after a while */
if(navigator.serviceWorker){let had=!!navigator.serviceWorker.controller,hid=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{const F=frame;if(F&&!F.cfg&&!F.bad&&had){F.n++;mount(F)}/* the game was on its way through the program that has just been replaced: ask again */const w=navigator.serviceWorker.controller,f=()=>{if(w.state==='activated'){w.removeEventListener('statechange',f);fresh(1)}};if(had&&w){w.addEventListener('statechange',f);f()}had=true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>60000){navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});fresh()}})}
setTimeout(fresh,8000);
/* ---------- go ---------- */
A.mount();{const h=location.hash.slice(1);if(h==='new')SS('room',null);const r=SS('room');if(S.by[h]||h==='new'){want=S.by[h]?h:'';try{history.replaceState(null,'',location.pathname)}catch(e){}}
 if(/^\d{4}$/.test(h)){if(me.n)enter(h);else go('home',tr('Type your name to join room ','Tulis nama kamu untuk masuk ke room ')+h)}else if(r&&/^\d{4}$/.test(r.code)&&me.n)enter(r.code);else if(h==='new')me.n?enter('',1):go('home',tr('Type your name, then make the room.','Tulis nama kamu dulu, lalu buat room.'));else render()}
self.__hub={get P(){return P},get book(){return book},get cup(){return cup},get pod(){return pod},bracket:()=>cup&&bracket(cup,book),standings,playMatch,watch,walkover,get run(){return run},get view(){return view},get newer(){return newer},get frame(){return frame},tables,sit,launch};
})();
