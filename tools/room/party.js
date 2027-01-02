/* SNSKAZOKU party room.
   There is no server of our own and no "host phone": every phone tells the others who it is, where it sits and what it picked,
   and each phone builds the same picture from that. Messages travel through public relay servers, encrypted with the room code. */
window.SNSParty=(()=>{
const RELAYS=window.QBROK||[['wss://public.cloud.shiftr.io','public','public'],['wss://demo.tbmq.io:443/mqtt','demo'],['wss://broker.emqx.io:8084/mqtt'],['wss://broker.hivemq.com:8884/mqtt'],['wss://mqtt.eclipseprojects.io:443/mqtt']];
const AWAY=9000,GONE=150000,now=()=>performance.now();
const rnd=(n=10)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>(b%36).toString(36)).join('');
const text=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,' ').trim().slice(0,n);
const te=new TextEncoder,td=new TextDecoder;
const b64=u=>{let r='';for(let i=0;i<u.length;i+=8192)r+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(r)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let lib=null;const load=()=>lib??=new Promise((y,n)=>{if(window.mqtt)return y();const u='online/mqtt.min.js'+(self.SNSFILES?'?sha='+SNSFILES['online/mqtt.min.js'][0]:'');let k=0,t=0;
 /* ask again when it gets lost on the way */
 const ask=()=>{clearTimeout(t);if(window.mqtt)return y();if(k>3){lib=null;return n(new Error('lib'))}const e=document.createElement('script');e.src=u+(k++?'&n='+k:'');e.onload=()=>{clearTimeout(t);window.mqtt?y():ask()};e.onerror=()=>{clearTimeout(t);setTimeout(ask,500)};document.head.append(e);t=setTimeout(ask,10000)};ask()});

class Party{
 /* cb: change(), chat(entry), kicked(), more(list of finished matches), clean(raw)->fields to keep */
 constructor(code,id,self,cb){Object.assign(this,{code,id,cb,self:{...self},ss:rnd(6),q:0,members:new Map,chat:[],runs:new Map,seen:new Set,ban:new Set,lat:RELAYS.map(()=>[]),dq:Promise.resolve(),eq:Promise.resolve(),dead:false,ok:false,cl:[],beatAt:0,pingAt:0,born:now()})}
 async open(){await load();if(this.dead)return false;const C=crypto.subtle,base=await C.importKey('raw',te.encode(this.code),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await C.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('snskazoku-party-v4'),iterations:200000},base,384));
  this.key=await C.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);this.T='snskazoku-party/'+Array.from(bits.slice(32),b=>b.toString(16).padStart(2,'0')).join('');
  if(this.dead)return false;
  const ready=new Promise(r=>this.up=r);
  this.cl=RELAYS.map(([url,username,password],i)=>{const c=mqtt.connect(url,{username,password,reconnectPeriod:2500,connectTimeout:9000,keepalive:20,clean:true,resubscribe:false,clientId:'sns'+rnd(14)});
   c.on('connect',()=>c.subscribe(this.subs(),e=>{if(e||this.dead)return;c.on_=true;this.ok=true;this.up(true);this.ping();this.pub('/p',{t:'w',id:this.id},[c]);this.beat([c])}));
   c.on('close',()=>{c.on_=false;this.lat[i]=[]});c.on('error',()=>{});c.on('message',(t,m)=>this.recv(t,m,i));return c});
  this.iv=setInterval(()=>this.tick(),500);
  return Promise.race([ready,new Promise(r=>setTimeout(()=>r(false),13000))])}
 subs(){return[this.T+'/p',this.T+'/q/'+this.id,...[...this.runs.keys()].map(r=>this.T+'/g/'+r)]}
 live(){return this.cl.filter(c=>c.on_)}
 /* is the internet really working? my own pings come back every few seconds */
 online(){return now()-(this.pong||0)<9000}
 recv(t,m,i){if(this.dead)return;const s=m.toString();if(t.startsWith(this.T+'/q/')){this.pong=now();const d=now()-Number(s);if(d>=0&&d<8000){const l=this.lat[i];l.push(d);if(l.length>5)l.shift()}return}
  const mid=s.slice(0,8);if(this.seen.has(mid))return;this.seen.add(mid);if(this.seen.size>1500){const it=this.seen.values();for(let k=0;k<500;k++)this.seen.delete(it.next().value)}
  this.dq=this.dq.then(async()=>{try{const b=un64(s.slice(8)),o=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},this.key,b.subarray(12))));if(this.dead||!o||typeof o!='object')return;
   const g=t.slice(this.T.length);if(g=='/p')this.take(o);else if(g.startsWith('/g/'))this.runs.get(g.slice(3))?.(o)}catch(e){if(e&&e.name!='OperationError')console.error(e)}})}
 pub(topic,o,list){const mid=rnd(8);this.seen.add(mid);const j=te.encode(JSON.stringify(o));return this.eq=this.eq.then(async()=>{if(!this.key)return;const iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,j)),u=new Uint8Array(12+x.length);u.set(iv);u.set(x,12);
   const z=mid+b64(u);for(const c of list||this.live())if(c.connected)c.publish(this.T+topic,z)}).catch(()=>{})}
 /* how far away each relay is from this phone, in ms (there and back) */
 delays(){return this.lat.map((l,i)=>this.cl[i]?.on_&&l.length?Math.max(1,Math.round([...l].sort((a,b)=>a-b)[l.length>>1])):0)}
 ping(){this.pingAt=now();const t=this.T+'/q/'+this.id;for(const c of this.live())c.publish(t,String(now()))}
 beat(list){this.beatAt=now();this.pub('/p',{t:'m',...this.self,id:this.id,ss:this.ss,q:++this.q,off:this.off?1:0,lat:this.delays()},list)}
 set(p){Object.assign(this.self,p);if(!this.bt)this.bt=setTimeout(()=>{this.bt=0;this.beat();clearTimeout(this.b2);this.b2=setTimeout(()=>this.beat(),700)},50);this.cb.change()}
 tick(){if(this.dead)return;const n=now(),gap=n-(this.lastT??n);this.lastT=n;if(gap>4000)for(const m of this.members.values())m.at+=gap-500;if(n-this.beatAt>2500)this.beat();if(n-this.pingAt>(this.runs.size?4000:2500))this.ping();let ch=0;
  for(const m of this.members.values()){const a=n-m.at>AWAY||m.off?1:0;if(a!=m.away){m.away=a;m.since=n;ch=1}if(n-m.at>GONE){this.members.delete(m.id);ch=1}}if(ch)this.cb.change();this.cb.tick?.()}
 take(o){const id=text(o.id,24);if(!id)return;if(id==this.id&&o.t!='k'){if(o.t=='m'&&o.ss!=this.ss&&now()-this.born>8000)this.cb.twin?.();return}if(this.ban.has(id))return;
  if(o.t=='m'){const old=this.members.get(id);if(old&&old.ss==o.ss&&!(o.q>old.q))return;const m={...this.cb.clean(o),id,ss:o.ss,q:o.q,at:now(),away:o.off?1:0,since:o.off?(old&&old.away?old.since:now()):0,off:o.off?1:0,lat:Array.isArray(o.lat)?o.lat.map(x=>+x||0):[]};
   const key=JSON.stringify({...m,q:0,at:0,lat:0,since:0});this.members.set(id,m);m.key=key;if(!old){this.cb.joined?.(m,now()-this.born<4000);if(this.leader()==this.id&&this.chat.length)this.pub('/p',{t:'h',id:this.id,to:id,c:this.chat.filter(e=>!e.sys).slice(-30)})}
   if(!old||old.key!=key||old.away)this.cb.change()}
  else if(o.t=='w'){if(!this.wt)this.wt=setTimeout(()=>{this.wt=0;this.beat()},Math.random()*150)}
  else if(o.t=='c')this.add(o);
  else if(o.t=='l')this.cb.more?.(o);
  else if(o.t=='h'&&o.to==this.id&&Array.isArray(o.c))o.c.slice(-30).forEach(e=>this.add(e,1));
  else if(o.t=='b'){const m=this.members.get(id);if(m){this.members.delete(id);this.cb.gone?.(m);this.cb.change()}}
  else if(o.t=='k'&&id==this.leader()){const to=text(o.to,24);if(to==this.id)return this.cb.kicked();this.ban.add(to);if(this.members.delete(to))this.cb.change()}}
 add(o,old){const e={k:text(o.k,16),id:text(o.id,24),n:text(o.n,12),m:text(o.m,140),j:text(o.j,24),old:old?1:0};if(!e.k||!(e.m||e.j)||this.chat.some(c=>c.k==e.k))return;this.chat.push(e);if(this.chat.length>80)this.chat.splice(0,20);this.cb.chat(e)}
 say(m,j=''){const e={k:rnd(10),id:this.id,n:this.self.n,m:text(m,140),j};if(!e.m&&!j)return;this.add(e);this.pub('/p',{t:'c',...e});setTimeout(()=>this.dead||this.pub('/p',{t:'c',...e}),1300)}
 all(){return[{...this.self,id:this.id,me:1,away:0,at:now(),lat:this.delays()},...this.members.values()]}
 leader(){return this.all().filter(m=>!m.away).sort((a,b)=>a.ps-b.ps||(a.id<b.id?-1:1))[0]?.id}
 kick(id){this.pub('/p',{t:'k',id:this.id,to:id});this.ban.add(id);if(this.members.delete(id))this.cb.change();setTimeout(()=>this.dead||this.pub('/p',{t:'k',id:this.id,to:id}),900)}
 /* the two relays that are quickest for everyone in a match, and the one-way time between the two slowest phones */
 route(ids){const l=this.all().filter(m=>ids.includes(m.id)),r=RELAYS.map((_,i)=>{const d=l.map(m=>+m.lat?.[i]||0);if(d.some(x=>!x))return null;d.sort((a,b)=>b-a);return[(d[0]+(d[1]??d[0]))/2,i]}).filter(Boolean).sort((a,b)=>a[0]-b[0]);return{bk:r.slice(0,2).map(x=>x[1]),ow:Math.round(r[0]?.[0]??220)}}
 /* a private channel for one match */
 channel(run,bk,fn){const t='/g/'+run;this.runs.set(run,fn);for(const c of this.live())c.subscribe(this.T+t);
  return{send:o=>this.pub(t,o),fast:o=>{const l=(bk||[]).map(i=>this.cl[i]).filter(c=>c?.on_);this.pub(t,o,l.length?l:null)},close:()=>{if(this.runs.delete(run))for(const c of this.live())c.unsubscribe(this.T+t)}}}
 /* the phone was locked or in another app: check the lines and say hello again */
 wake(){if(this.dead)return;this.off=0;for(const m of this.members.values())m.at=Math.max(m.at,now()-AWAY+3500);const t0=now();this.cl.forEach((c,i)=>{if(!c.connected){try{c.reconnect()}catch(e){}return}this.lat[i]=[];setTimeout(()=>{if(!this.dead&&c.connected&&!this.lat[i].length)try{c.stream.destroy()}catch(e){}},4000)});this.ping();this.pub('/p',{t:'w',id:this.id});this.beat()}
 sleep(){if(!this.dead){this.off=1;this.beat()}}
 close(bye=1){if(this.dead)return;if(bye)this.pub('/p',{t:'b',id:this.id});clearInterval(this.iv);clearTimeout(this.bt);clearTimeout(this.b2);clearTimeout(this.wt);this.eq.then(()=>{this.dead=true;setTimeout(()=>this.cl.forEach(c=>c.end(true)),350)})}
}
return{Party,rnd,text,load,AWAY}})();
