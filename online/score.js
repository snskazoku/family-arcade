/* Party score and knockout tournament: only the counting, no screen.
   There is no server, so every phone keeps the list of finished matches itself. Phones swap lists and always end up with
   the same one, also after joining late or losing the connection. If two phones wrote down a different result for one match
   (each thought the other had left), the same rule on every phone picks which one stays. */
window.SNSScore=(()=>{
const KEEP=8*36e5,KEY=/^[a-z0-9.]{3,20}$/,WHO=/^[a-z0-9]{4,12}$/;
/* 1 point for playing and 2 for every player you finished ahead of. Together against the giant: 5 for everyone if he falls, else 1.
   The places of a whole tournament count once more (x.cup), with 5 extra for the champion.
   list: [{d: person, r: place or 0}] in order; returns [[person, points, first place?]] */
function award(list,x){const l=list.map((e,i)=>({d:e.d,r:e.r||i+1}));return l.map(e=>{if(x&&x.co)return[e.d,x.win?5:1,x.win?1:0];const below=l.filter(o=>o.r>e.r).length;const w=e.r===1&&below?1:0;return[e.d,1+2*below+(x&&x.cup&&w?5:0),w]})}
const entry=o=>{if(!o||!KEY.test(o.k||'')||!Array.isArray(o.r))return null;const r=o.r.slice(0,12).filter(a=>Array.isArray(a)&&WHO.test(a[0]||'')).map(a=>[a[0],Math.max(0,Math.min(99,a[1]|0)),a[2]?1:0]);return r.length?{k:o.k,g:String(o.g||'').slice(0,8),t:Math.max(0,+o.t||0),r,...(o.w?{w:1}:{}),...(o.l?{l:o.l===2?2:1}:{})}:null};
/* one line per entry, to compare them. A result played to the end goes first, then one where somebody had left (l 1), then one from a phone without internet (l 2) */
const line=e=>(e.l|0)+JSON.stringify([e.k,e.g,e.t,e.r,e.w|0]);
class Book{
 /* store: {get(),set(o)}; clean(c): a safe character */
 constructor(code,store,clean){Object.assign(this,{code,store,clean:clean||(c=>c),ep:0,e:new Map,who:{}});const o=store&&store.get();if(o&&o.c===code&&Date.now()-o.at<KEEP){this.ep=o.ep|0;this.take(o)}}
 save(){if(this.store)this.store.set({c:this.code,...this.pack(),at:Date.now()})}
 add(o,who){const e=entry(o);if(who)for(const d in who)this.who[d]=who[d];if(!e)return false;const b=this.e.get(e.k);if(b?line(e)>=line(b):this.e.size>=300)return false;this.e.set(e.k,e);this._s='';return true}
 name(d,n,c){if(WHO.test(d))this.who[d]=[String(n).slice(0,12),c]}
 /* a fingerprint: evening, number of entries, and a hash of everything in them */
 sum(){if(this._s)return this._s;let h=0;for(const e of this.e.values()){const k=line(e);let x=2166136261;for(let i=0;i<k.length;i++)x=Math.imul(x^k.charCodeAt(i),16777619);h=(h+(x>>>0))>>>0}return this._s=this.ep+'.'+this.e.size+'.'+h.toString(36)}
 pack(){return{ep:this.ep,e:[...this.e.values()],w:this.who}}
 take(o){let n=0;if(o.w&&typeof o.w=='object')for(const d of Object.keys(o.w).slice(0,40)){const v=o.w[d];if(WHO.test(d)&&Array.isArray(v)&&!this.who[d])this.who[d]=[String(v[0]??'').slice(0,12),this.clean(v[1])]}for(const x of(Array.isArray(o.e)?o.e:[]).slice(0,300))if(this.add(x))n++;return n}
 /* another phone's list; a newer evening replaces mine */
 merge(o){const ep=o.ep|0;if(ep<this.ep||ep>1e6)return false;let ch=false;if(ep>this.ep){this.reset(ep);ch=true}return this.take(o)>0||ch}
 reset(ep){this.ep=ep;this.e=new Map;this._s=''}
 list(){return[...this.e.values()].sort((a,b)=>a.t-b.t||(a.k<b.k?-1:1))}
 /* everyone's points (p), first places (w), games (g) and tournaments won (m), best first; equal points: more first places, then fewer games */
 table(){const T=new Map;for(const e of this.list()){if(e.w)continue;for(const[d,p,w]of e.r){let t=T.get(d);if(!t)T.set(d,t={d,p:0,w:0,g:0,m:0});t.p+=p;if(e.g==='cup')t.m+=w;else{t.w+=w;t.g++}}}
  const l=[...T.values()].sort((a,b)=>b.p-a.p||b.w-a.w||a.g-b.g||(a.d<b.d?-1:1));l.forEach((t,i)=>{const q=l[i-1];t.r=q&&q.p===t.p&&q.w===t.w&&q.g===t.g?q.r:i+1});return l}
}
/* ---------- knockout tournament ----------
   def: {id, pl:[{d,n,c}] in drawn order, gs:[game of the final, of the semi-finals, of the first round], set}
   Who won what is read from the list above, so every phone draws the same bracket. Player numbers: index in pl, -1 nobody (free pass), undefined not known yet. */
const ORDER={2:[0,1],4:[0,3,1,2],8:[0,7,3,4,1,6,2,5]},size=n=>n>4?8:n>2?4:2;
function bracket(def,book){const n=def.pl.length,T=Math.log2(size(n)),R=[],by=new Map;
 for(const e of book.list()){if(!e.k.startsWith(def.id+'.'))continue;const p=e.k.split('.'),k=p[1]+'.'+p[2];if(!by.has(k))by.set(k,[]);by.get(k).push(e)}
 let cur=ORDER[size(n)].map(i=>i<n?i:-1);
 for(let r=0;r<T;r++){const M=[];for(let i=0;i<cur.length/2;i++){const a=cur[2*i],b=cur[2*i+1],m={r,i,a,b,g:def.gs[Math.min(def.gs.length-1,T-1-r)],w:undefined,bye:0,tries:0};
   if(a===-1||b===-1){m.bye=1;m.w=a===-1?b:a}
   else if(a!==undefined&&b!==undefined){const A=def.pl[a].d,B=def.pl[b].d;for(const e of by.get(r+'.'+i)||[]){m.tries++;const w=e.r.find(x=>x[2]&&(x[0]===A||x[0]===B));if(w){m.w=w[0]===A?a:b;m.walk=!!e.w;m.t=e.t;break}}}
   M.push(m)}
  R.push(M);cur=M.map(m=>m.w)}
 const last=R[T-1][0];return{rounds:R,champ:last.w===-1?undefined:last.w,t:last.t||0}}
/* places at the end: champion 1, lost the final 2, lost a semi-final 3, lost in the first round 5 */
function places(def,B){const P=def.pl.map(()=>1),T=B.rounds.length;B.rounds.forEach((M,r)=>M.forEach(m=>{if(m.bye||m.w===undefined)return;const l=m.w===m.a?m.b:m.a;P[l]=2**(T-1-r)+1}));return def.pl.map((p,i)=>({i,d:p.d,r:P[i]})).sort((a,b)=>a.r-b.r||a.i-b.i)}
const shuffle=(l,rnd=Math.random)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=rnd()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
return{Book,award,bracket,places,shuffle,size}})();
