{
const $=i=>document.getElementById(i), W=1050, H=1500;
const cv=$('card'), say=t=>$('msg').textContent=t;
const FIELDS=['name','num','pass','club','code','land','league','big','c1','c2','c3','bg'];
const LOGOS=['clubLogo','leagueLogo','studioLogo','bgImg'];
const LOOK={league:'NUSANTARA SUPER LEAGUE',big:'NSL',bg:'#d9d9d9'};
const clubById=id=>CLUBS.find(c=>c.id===id);
const fromClub=c=>({clubId:c.id,club:c.name,code:c.code,c1:c.c1,c2:c.c2,c3:c.c3});
// S = the card being made. Pictures are data URLs.
let S={name:'HIKARU',num:'16',pass:'Indonesia',land:'Indonesia',...LOOK,...fromClub(CLUBS[0]),cut:true,zoom:100,px:0,py:0,photoRaw:null,photoCut:null,id:null};
let kit={logos:{}};              // uploaded logos, kept for the next card: key is clubLogo:<club> or leagueLogo...

/* ---------- storage (this browser only) ---------- */
const DB=new Promise(r=>{try{const q=indexedDB.open('nsl-card-maker',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('cards',{keyPath:'id'})};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const db=async(store,mode,fn)=>{const d=await DB;if(!d)return null;return new Promise((ok,no)=>{const t=d.transaction(store,mode),q=fn(t.objectStore(store));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
let mem=[];                      // album, also the fallback when storage is off
let tm;const keep=()=>{clearTimeout(tm);tm=setTimeout(()=>{db('kv','readwrite',s=>{s.put(S,'draft');return s.put(kit,'kit')}).catch(()=>{})},400)};

/* ---------- pictures ---------- */
const cache=new Map();
function img(src){if(!src)return null;let e=cache.get(src);if(!e){e={im:new Image(),ok:false};e.p=new Promise(r=>{e.im.onload=()=>{e.ok=true;r()};e.im.onerror=()=>r()});e.im.src=src;cache.set(src,e);e.p.then(()=>draw())}return e.ok?e.im:null}
const el=(t,o,...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const landKey=new Map(Object.keys(FLAGS).map(k=>[k.toLowerCase(),k]));
const flagUrl={};
function flag(land){const k=landKey.get((land||'').trim().toLowerCase());if(!k)return null;
 flagUrl[k]??='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FLAGS[k].replace('<svg','<svg width="640" height="480"'));return img(flagUrl[k])}
const load=src=>new Promise((r,n)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>n(new Error('type'));i.src=src});
async function readFile(file,max){const u=URL.createObjectURL(file);try{const i=await load(u),iw=i.naturalWidth||600,ih=i.naturalHeight||600,k=Math.min(1,max/Math.max(iw,ih)),c=mk(Math.max(1,Math.round(iw*k)),Math.max(1,Math.round(ih*k)));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}}
const hasAlpha=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]<40)n++;return n>d.length/16*.03};
// a logo saved on a plain background: clear that background from the edges in
function clearPlain(c){const x=c.getContext('2d'),w=c.width,h=c.height,m=x.getImageData(0,0,w,h),d=m.data,at=(a,b)=>(b*w+a)*4,k=[at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1)];
 const r=d[k[0]],g=d[k[0]+1],b=d[k[0]+2],same=i=>d[i+3]>250&&Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)<48;
 if(!k.every(same))return c;const st=[];for(let i=0;i<w;i++)st.push(i,(h-1)*w+i);for(let j=0;j<h;j++)st.push(j*w,j*w+w-1);
 while(st.length){const p=st.pop(),i=p*4;if(!same(i))continue;d[i+3]=0;const a=p%w;if(a)st.push(p-1);if(a<w-1)st.push(p+1);if(p>=w)st.push(p-w);if(p<w*(h-1))st.push(p+w)}
 x.putImageData(m,0,0);return c}
function trim(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,e=-1,f=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>60){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}
 if(e<0)return c;const o=mk(e-a+1,f-b+1);o.at=[a,b];o.getContext('2d').drawImage(c,-a,-b);return o}
const url=c=>{const u=c.toDataURL('image/webp',.92);return u.startsWith('data:image/webp')?u:c.toDataURL('image/png')};

/* ---------- photo cut-out: a small person-finding model that runs here, nothing is sent ---------- */
const script=s=>new Promise((r,n)=>{const e=document.createElement('script');e.src=s;e.onload=r;e.onerror=()=>n(new Error('load '+s));document.head.append(e)});
let seg;
async function getSeg(){if(seg)return seg;
 await script('nsl-card/cutout-data.js');const D=window.CUTOUT_DATA,bytes=n=>Uint8Array.from(atob(D[n]),c=>c.charCodeAt(0)),real=window.fetch.bind(window);
 window.fetch=(u,o)=>{const n=String(u&&u.url||u).split('/').pop().split('?')[0];return D[n]?Promise.resolve(new Response(bytes(n),{headers:{'Content-Type':n.endsWith('wasm')?'application/wasm':'application/octet-stream'}})):real(u,o)};
 await script('nsl-card/selfie_segmentation.js');
 const base=new URL('nsl-card/',document.baseURI).href;
 const s=new SelfieSegmentation({locateFile:f=>base+f.replace('solution_wasm_bin','solution_simd_wasm_bin')});s.setOptions({modelSelection:0});await s.initialize();return seg=s}
async function cutout(src){const s=await getSeg(),w=src.width,h=src.height;
 // the model wants a square: pad, never squash
 const n=Math.max(w,h),sq=mk(512,512),k=512/n,dx=(512-w*k)/2,dy=512-h*k,q=sq.getContext('2d');q.fillStyle='#888';q.fillRect(0,0,512,512);q.drawImage(src,dx,dy,w*k,h*k);
 const mask=await new Promise((r,no)=>{s.onResults(e=>{const c=mk(512,512);c.getContext('2d').drawImage(e.segmentationMask,0,0,512,512);r(c)});s.send({image:sq}).catch(no)});
 const c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(mask,dx,dy,w*k,h*k,0,0,w,h);
 const m=x.getImageData(0,0,w,h),a=m.data,o=mk(w,h),y=o.getContext('2d');y.drawImage(src,0,0);const p=y.getImageData(0,0,w,h);let sum=0;
 // the mask comes back in alpha or in red, whichever varies
 let lo=255;for(let i=3;i<a.length;i+=64)if(a[i]<lo)lo=a[i];const ch=lo<200?3:0;
 // keep only the biggest figure
 const step=4,gw=Math.ceil(w/step),gh=Math.ceil(h/step),lab=new Int32Array(gw*gh),sz=[0];
 const on=g=>a[(Math.min(h-1,(g/gw|0)*step)*w+Math.min(w-1,g%gw*step))*4+ch]>110;
 for(let g=0;g<lab.length;g++)if(!lab[g]&&on(g)){const id=sz.length;sz.push(0);const st=[g];lab[g]=id;while(st.length){const t=st.pop();sz[id]++;const X=t%gw;for(const v of[X?t-1:-1,X<gw-1?t+1:-1,t-gw,t+gw])if(v>=0&&v<lab.length&&!lab[v]&&on(v)){lab[v]=id;st.push(v)}}}
 const best=sz.indexOf(Math.max(...sz));
 for(let i=0,j=0;i<a.length;i+=4,j++){const g=(j/w/step|0)*gw+(j%w/step|0);let t=(a[i+ch]/255-.42)/.4;t=t<0?0:t>1?1:t;t=t*t*(3-2*t);if(lab[g]&&lab[g]!==best)t=0;p.data[i+3]*=t;sum+=t}
 if(sum<w*h*.03)throw new Error('nobody');y.putImageData(p,0,0);return trim(o)}

/* ---------- built-in logos ---------- */
function nslLogo(){const c=mk(320,340),x=c.getContext('2d'),D='#002934',G='#3c3c3f';
 x.save();x.beginPath();x.arc(160,98,94,0,7);x.clip();x.fillStyle=G;x.fillRect(0,0,320,200);x.fillStyle=D;x.fillRect(0,0,320,84);
 x.strokeStyle=x.fillStyle='#fff';x.lineWidth=12;x.beginPath();for(let i=0;i<10;i++){const r=i%2?24:56,a=i*Math.PI/5-Math.PI/2;x.lineTo(160+Math.cos(a)*r,100+Math.sin(a)*r)}x.closePath();x.fill();
 for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;x.beginPath();x.moveTo(160,100);x.lineTo(160+Math.cos(a)*110,100+Math.sin(a)*110);x.stroke()}x.restore();
 const t=mk(320,130),y=t.getContext('2d');y.setTransform(1,0,-.25,1,30,0);y.font='130px Bungee';y.textAlign='center';y.textBaseline='alphabetic';y.fillStyle='#000';const w=y.measureText('NSL').width,k=285/w;y.scale(k,1);y.fillText('NSL',150/k,106);
 y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-in';y.fillStyle=G;y.fillRect(0,0,320,130);y.globalCompositeOperation='source-atop';y.fillStyle=D;y.fillRect(0,0,320,60);x.drawImage(t,0,212);return c}
function badge(c,px){const b=mk(px,px),x=b.getContext('2d');x.translate(px/2,px/2);x.scale(px/112,px/112);x.lineJoin=x.lineCap='round';c.badge(x);return b}
const builtin={};
function logoUrl(kind,s=S){const own=s.own?.[kind]||kit.logos[kind==='clubLogo'?'clubLogo:'+s.clubId:kind];if(own)return own;
 if(kind==='bgImg')return null;if(kind==='studioLogo')return SHS_LOGO;
 if(kind==='leagueLogo')return builtin.l??=nslLogo().toDataURL();
 const c=clubById(s.clubId);return c?builtin[c.id]??=badge(c,448).toDataURL():null}

/* ---------- drawing the card; numbers are measured on the original card ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgba2=(h,a)=>`rgba(${rgb(h)},${a})`;
const lumi=h=>{const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255};
const mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const inkOn=h=>lumi(h)>.62?'#08222b':'#eef8ff';
const box=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):rr(x,a,b,w,h,r)};
const fit=(x,im,cx,cy,w,h)=>{const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,k=Math.min(w/iw,h/ih);x.drawImage(im,cx-iw*k/2,cy-ih*k/2,iw*k,ih*k)};
function line(x,s,cx,cy,size,wt,max,fam='OS,"Open Sans",sans-serif'){x.font=`${wt} ${size}px ${fam}`;const w=x.measureText(s).width;if(w>max)x.font=`${wt} ${size*max/w}px ${fam}`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,cx,cy)}
function letter(x,s,cx,base,cap,w){x.save();x.font=`${cap/.72}px Bungee`;x.textAlign='center';x.textBaseline='alphabetic';const m=x.measureText(s).width;x.translate(cx,base);x.scale(w/m,1);x.fillText(s,0,0);x.restore()}
function bigLetters(x,s,c1){const t=mk(W,H),y=t.getContext('2d');y.fillStyle='#002934';
 [...s.toUpperCase()].forEach((l,i)=>{y.save();y.transform(1,0,-.21,1,0,0);const b=460+i*357;y.translate(.21*(b-160),0);letter(y,l,570,b,320,275);y.restore()});
 const wave=o=>{y.beginPath();y.moveTo(380,760+o);y.bezierCurveTo(500,740+o,540,640+o,640,626+o);y.bezierCurveTo(700,620+o,740,640+o,800,600+o);y.lineTo(800,H);y.lineTo(380,H);y.closePath()};
 y.globalCompositeOperation='source-atop';y.fillStyle=lumi(c1)<.2?mix(c1,'#ffffff',.25):mix(c1,'#0b4a9b',c1==='#2b59c6'?1:0);wave(0);y.fill();
 y.globalCompositeOperation='destination-out';y.lineWidth=20;y.beginPath();y.moveTo(380,760);y.bezierCurveTo(500,740,540,640,640,626);y.bezierCurveTo(700,620,740,640,800,600);y.stroke();x.drawImage(t,0,0)}
function silhouette(x,s,bare){const own=SHIRTS[s.clubId+'-'+(s.num||'').trim()],im=img(own),col=own?null:KITS[s.clubId],c=col?col[0]:s.c1;x.save();x.translate(435,0);x.fillStyle=c;x.beginPath();x.moveTo(-82,690);x.quadraticCurveTo(-230,720,-262,790);x.lineTo(-330,1060);x.lineTo(-215,1105);x.lineTo(-215,1200);x.lineTo(200,1200);x.lineTo(200,1095);x.lineTo(332,1062);x.lineTo(262,790);x.quadraticCurveTo(230,720,82,690);x.fill();
 if(im){const pt=BADGE[s.clubId+((s.num||'').trim()==='1'?'-1':'')],pi=img(pt.src),[bx,by,bw,bh]=pt.at,mine=kit.logos['clubLogo:'+s.clubId]&&img(logoUrl('clubLogo',s));x.save();x.clip();for(const d of[-1,1]){x.save();x.translate(d*225,0);x.scale(-1,1);x.drawImage(im,d>0?-450:0,672,450,548);if(pi)x.drawImage(pi,(d>0?-450:0)+bx,672+by,bw,bh);x.restore()}x.drawImage(im,-225,672,450,548);if(mine&&pi){x.drawImage(pi,bx-225,672+by,bw,bh);fit(x,mine,bx-225+bw/2,672+by+bh/2,104,104)}x.restore()}
 x.fillStyle='#00000033';x.fillRect(-215,900,10,300);x.fillRect(190,900,10,300);
 if(!bare){const k='#8fa0a7';x.fillStyle=k;box(x,-60,600,120,130,50);x.fill();x.fillRect(-290,1080,70,120);x.fillRect(205,1080,70,120);x.beginPath();x.ellipse(0,505,122,160,0,0,7);x.fill();x.fillStyle='#71838b';x.beginPath();x.ellipse(0,470,127,130,0,Math.PI,0);x.fill()}
 if(!own){const lg=img(logoUrl('clubLogo',s));if(lg){x.fillStyle='#fff';x.beginPath();x.arc(118,800,50,0,7);x.fill();fit(x,lg,118,800,72,72)}x.fillStyle=col?col[1]:s.c3;line(x,(s.club||'').toUpperCase(),-8,900,48,400,340,'Bungee');line(x,s.num||'',-8,1010,120,400,300,'Bungee')}x.restore()}
function place(im,s){const k=Math.min(848/im.naturalHeight,(s.cut||s.alpha||s.photoEd?690:640)/im.naturalWidth)*s.zoom/100,w=im.naturalWidth*k,h=im.naturalHeight*k;return[435+s.px-w/2,1184+s.py-h,w,h]}
// pictures the person puts on the card: x,y is the middle, w the width, in card units
let sel=-1;
const psrc=s=>s.photoRaw&&(s.photoEd?.src||s.cut&&s.photoCut||s.photoRaw);
const copyL=s=>(s.layers||[]).map(l=>({...l}));
const lsrc=l=>l.ed?.src||l.clear&&l.cut||l.src;
function lsize(l){const i=img(lsrc(l));return i?[l.w,l.w*i.naturalHeight/i.naturalWidth]:[l.w,l.w]}
function layers(x,c,s,front){x.save();x.setTransform(c.width/W,0,0,c.height/H,0,0);for(const l of s.layers||[]){if(l.front!==front)continue;const i=img(lsrc(l));if(!i)continue;const[w,h]=lsize(l);x.save();x.translate(l.x,l.y);x.rotate(l.rot*Math.PI/180);x.drawImage(i,-w/2,-h/2,w,h);x.restore()}x.restore()}
function frame(x,l){const[w,h]=lsize(l);x.save();x.setTransform(cv.width/W,0,0,cv.height/H,0,0);x.translate(l.x,l.y);x.rotate(l.rot*Math.PI/180);x.lineWidth=5;x.strokeStyle='#fff';x.strokeRect(-w/2,-h/2,w,h);x.setLineDash([16,12]);x.strokeStyle='#2b59c6';x.strokeRect(-w/2,-h/2,w,h);x.setLineDash([]);x.beginPath();x.arc(w/2,h/2,26,0,7);x.fillStyle='#2b59c6';x.fill();x.strokeStyle='#fff';x.lineWidth=6;x.stroke();x.restore()}
// the 12th card of a club: its logo, big, on a burst of club colour
const isLogo=c=>c?.kind==='logo';
function burst(x,s){x.save();x.translate(435,690);x.fillStyle=rgba2(s.c3,.5);for(let i=0;i<14;i++){const a=i*Math.PI/7;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*1500,Math.sin(a)*1500);x.lineTo(Math.cos(a+.22)*1500,Math.sin(a+.22)*1500);x.fill()}x.restore()}
function bigLogo(x,s){x.save();x.shadowColor='#0007';x.shadowBlur=40;x.shadowOffsetY=12;x.fillStyle=s.c1;x.beginPath();x.arc(435,740,335,0,7);x.fill();x.shadowColor='transparent';x.fillStyle=s.c3;x.beginPath();x.arc(435,740,312,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(435,740,292,0,7);x.fill();const i=img(logoUrl('clubLogo',s));if(i)fit(x,i,435,740,430,430);x.restore()}
function star(x,cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r,a=i*Math.PI/5-Math.PI/2;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()}
// the four powers for the Adu Kartu game, 1 to 9; a club logo card has 10 in all
const POW=['SERANG','TAHAN','CEPAT','TEKNIK'];
const CAPT={voltrex:'7',doublerex:'11',blackrouve:'5',boround:'7',pxg:'8',srf:'10',milano:'10',munich:'10'};
const MIXES=[[8,2,6,4],[7,3,8,2],[9,1,5,5],[3,8,5,4],[2,8,4,6],[4,7,6,3],[5,5,4,6],[4,4,4,8],[6,5,3,6]];
function nudge(a,seed){a=[...a];for(let i=0;i<2;i++){seed=(seed*1103515245+12345)%2147483648;const f=seed%4,t=(seed>>4)%4;if(f!==t&&a[f]>1&&a[t]<9){a[f]--;a[t]++}}return a}
const mixSt=()=>nudge(MIXES[Math.random()*9|0],Math.random()*1e6|0);
// every club gets the same total: captain 24, everyone else 20
function deal(id,list){const fw=[...(id==='voltrex'?['16']:[]),'9','11','10','7','19','17','16','8'],df=[...(id==='boround'?['20','17']:[]),'2','3','4','5','6','13','15','12','41','20','18'],at=(l,c)=>{const i=l.indexOf(c.num);return i<0?50:i};
 const left=[...list],take=c=>left.splice(left.indexOf(c),1)[0],seed=c=>[...(id+c.num+c.name)].reduce((a,q)=>(a*31+q.charCodeAt(0))%99991,7);
 const gk=left.find(c=>c.num==='1');if(gk)take(gk).st=[2,9,4,5];const cap=left.find(c=>c.num===CAPT[id]);if(cap)take(cap).st=nudge([7,5,6,6],seed(cap));
 const run=(l,m)=>{for(const p of m){if(!left.length)return;const c=[...left].sort((a,b)=>at(l,a)-at(l,b))[0];take(c).st=nudge(p,seed(c))}};
 run(fw,MIXES.slice(0,3));run(df,MIXES.slice(3,6));run([],MIXES.slice(6));while(left.length){const c=left.shift();c.st=nudge(MIXES[seed(c)%9],seed(c))}}
function powers(x,s){const super10=isLogo(s);if(!super10&&!s.st)return;x.save();
 if(super10){x.shadowColor='#0005';x.shadowBlur=10;x.fillStyle='#ffc400';box(x,36,120,236,168,26);x.fill();x.shadowColor='transparent';x.fillStyle='#3a2600';line(x,'SEMUA',154,154,40,700,200);x.font='110px Bungee';x.textAlign='center';x.textBaseline='alphabetic';x.fillText('10',154,270);x.restore();return}
 s.st.forEach((v,i)=>{const y=165+i*112;x.shadowColor='#0005';x.shadowBlur=10;x.fillStyle='#fff';box(x,36,y,190,102,20);x.fill();x.shadowColor='transparent';x.save();box(x,36,y,190,102,20);x.clip();x.fillStyle=s.c1;x.fillRect(36,y,190,42);x.restore();
  x.fillStyle=inkOn(s.c1);line(x,POW[i],131,y+22,33,700,170);x.fillStyle='#002934';x.font='62px Bungee';x.textAlign='center';x.textBaseline='alphabetic';x.fillText(v,131,y+95)});x.restore()}
function paint(c,s){const x=c.getContext('2d');x.setTransform(c.width/W,0,0,c.height/H,0,0);x.clearRect(0,0,W,H);x.imageSmoothingQuality='high';
 x.fillStyle=s.bg;x.fillRect(0,0,W,H);
 const bi=img(logoUrl('bgImg',s));if(bi){const k=Math.max(W/bi.naturalWidth,H/bi.naturalHeight),w=bi.naturalWidth*k,h=bi.naturalHeight*k;x.drawImage(bi,(W-w)/2,(H-h)/2,w,h)}
 x.save();x.transform(W/1032,0,0,H/1474,-5*W/1032,-8*H/1474);
 const lg=isLogo(s);if(lg&&!bi)burst(x,s);if(!bi)bigLetters(x,s.big||'',s.c1);
 layers(x,c,s,false);
 x.save();x.beginPath();x.rect(0,0,1100,1184);x.clip();
 const ph=lg?null:img(psrc(s));if(lg)bigLogo(x,s);else if(ph)x.drawImage(ph,...place(ph,s));else if(!s.photoRaw)silhouette(x,s);x.restore();
 // number
 x.fillStyle=s.c2;const n=s.num||'';if(n){x.save();x.font=`${77/.72}px Bungee`;x.textAlign='left';x.textBaseline='alphabetic';x.translate(50,132);x.scale(.66,1);x.fillText(n,0,0);x.restore()}
 powers(x,s);
 // right column
 let i=img(logoUrl('leagueLogo',s));if(i)fit(x,i,905,143,152,158);
 x.fillStyle='#fff';x.beginPath();x.arc(905,376,86,0,7);x.fill();if(lg){star(x,905,380,66);x.fillStyle='#ffc400';x.fill();x.strokeStyle='#8a5a00';x.lineWidth=5;x.lineJoin='round';x.stroke()}else{i=img(logoUrl('clubLogo',s));if(i)fit(x,i,905,376,118,118)}
 i=flag(s.land);if(i){x.drawImage(i,840,487,141,108);x.strokeStyle='#00293422';x.lineWidth=2;x.strokeRect(841,488,139,106)}
 x.fillStyle=s.c2;[...(s.code||'').toUpperCase()].forEach((l,j)=>letter(x,l,897,779+j*132,111,l==='I'?45:78));
 i=flag(s.pass);if(i){x.save();x.beginPath();x.arc(905,1182,75,0,7);x.clip();x.drawImage(i,805,1107,200,150);x.restore();x.strokeStyle='#00293422';x.lineWidth=2;x.beginPath();x.arc(905,1182,74,0,7);x.stroke()}
 // name bars
 x.fillStyle=s.c1;box(x,75,1180,745,175,50);x.fill();
 const pill=mix(s.c1,s.c3,.65),t=inkOn(pill);x.fillStyle=rgba2(s.c3,.65);box(x,27,1157,623,96,48);x.fill();x.save();box(x,75,1180,745,175,50);x.clip();box(x,40,1267,690,73,36);x.fill();x.restore();
 x.fillStyle=t;line(x,(s.name||'').toUpperCase(),s.name.length>14?350:400,1220,58,700,520);
 line(x,[lg?'CLUB LOGO':s.club,s.land].filter(Boolean).join(' - ').toUpperCase(),404,1306,42,400,600);
 x.fillStyle=s.c1;box(x,75,1385,480,60,30);x.fill();x.fillStyle=inkOn(s.c1);line(x,(s.league||'').toUpperCase(),315,1417,24,400,430);
 i=img(logoUrl('studioLogo',s));if(i)fit(x,i,822,1372,122,100);
 x.restore();layers(x,c,s,true);if(c===cv&&S.layers?.[sel])frame(x,S.layers[sel])}
let raf;function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;paint(cv,S)})}
async function ready(s){img(psrc(s));for(const l of s.layers||[])img(lsrc(l));img(SHIRTS[s.clubId+'-'+(s.num||'').trim()]);img(BADGE[s.clubId+((s.num||'').trim()==='1'?'-1':'')]?.src);flag(s.land);flag(s.pass);for(const l of LOGOS)img(logoUrl(l,s));await Promise.all([...cache.values()].map(e=>e.p))}
async function render(s,w){await ready(s);const c=mk(w,Math.round(w*H/W));paint(c,s);return c}

/* ---------- form ---------- */
function showL(){const L=S.layers||[],l=L[sel];$('layList').replaceChildren(...L.map((q,i)=>el('button',{type:'button',ariaLabel:'Picture '+(i+1),ariaPressed:String(i===sel),onclick:()=>pickL(i)},el('img',{src:lsrc(q),alt:''}))));
 $('layTools').hidden=!l;if(l){$('layW').value=l.w;$('layR').value=l.rot;$('layF').checked=!l.front;$('layC').checked=!!l.clear}
 cv.style.touchAction=S.photoRaw||L.length?'none':'';draw()}
function pickL(i){sel=i;showL()}
function showSt(){const l=isLogo(S);$('stBox').hidden=l;if(l)return;S.st??=[5,5,5,5];S.st.forEach((v,i)=>{$('st'+i).value=v;$('stv'+i).textContent=v});const t=S.st.reduce((a,b)=>a+b);$('stSum').textContent=`Total ${t}. `+(t>24?'Terlalu kuat! Kurangi supaya permainannya adil.':t>20?'Ini kuat, cocok untuk kapten.':'Adil untuk pemain biasa (paling banyak 20).')}
function show(){showL();showSt();$('photoPick').hidden=isLogo(S);for(const f of FIELDS)$(f).value=S[f]??'';$('cut').checked=S.cut;$('zoom').value=S.zoom;$('px').value=S.px;$('py').value=S.py;
 $('photoTools').hidden=!S.photoRaw||isLogo(S);$('photoT').textContent=S.photoRaw?'Change player photo':'Add player photo';$('save').textContent=S.id?'Update in album':'Save to album';
 for(const l of LOGOS){const u=logoUrl(l),e=$('i-'+l);e.style.visibility=u?'visible':'hidden';if(u)e.src=u}
 for(const b of $('clubs').children){b.setAttribute('aria-pressed',b.dataset.id===S.clubId);const i=b.querySelector('img');if(i)i.src=logoUrl('clubLogo',{clubId:b.dataset.id})}draw()}
const set=o=>{Object.assign(S,o);show();keep()};
for(const c of [...CLUBS,{id:'mine',name:'My own club'}]){const b=document.createElement('button');b.type='button';b.dataset.id=c.id;const i=document.createElement('i');
 if(c.badge)i.append(el('img',{alt:''}));else{i.textContent='+';i.style.cssText='font:400 30px Bungee;color:#2b59c6'}
 const t=document.createElement('span');t.textContent=c.name;b.append(i,t);
 b.onclick=()=>{const own={...S.own};delete own.clubLogo;if(c.badge)set({...fromClub(c),own,...(isLogo(S)?{name:c.name}:{})});else{set({clubId:'mine',club:kit.mine?.club||'',code:kit.mine?.code||'',own});$('club').focus()}};$('clubs').append(b)}
for(let i=0;i<4;i++)$('st'+i).addEventListener('input',e=>{S.st=S.st.map((v,k)=>k===i?+e.target.value:v);showSt();draw();keep()});
$('stMix').onclick=()=>{S.st=mixSt();showSt();draw();keep()};
let autoCode=false;
for(const f of FIELDS)$(f).addEventListener('input',e=>{let v=e.target.value;S[f]=v;
 if(f==='club'&&S.clubId==='mine'&&(autoCode||!S.code||S.code===(S._p||'')))S._p=S.code=$('code').value=v.replace(/[^\p{L}\p{N}]/gu,'').slice(0,3).toUpperCase();
 if(S.clubId==='mine')kit.mine={club:S.club,code:S.code};draw();keep()});
for(const f of['land','pass'])$(f).addEventListener('change',()=>{if(S[f]&&!landKey.has(S[f].trim().toLowerCase()))say(`I don't know the flag for "${S[f]}". Pick a country from the list.`)});
for(const f of['zoom','px','py'])$(f).addEventListener('input',e=>{S[f]=+e.target.value;draw();keep()});
$('f').onsubmit=e=>e.preventDefault();
$('lands').append(...Object.keys(FLAGS).sort().map(k=>Object.assign(document.createElement('option'),{value:k})));
$('center').onclick=()=>set({zoom:100,px:0,py:0});
$('noPhoto').onclick=()=>{job++;set({photoRaw:null,photoCut:null,photoEd:null})};
async function addLayer(files,at){for(const f of files){if(!f)continue;try{const c=await readFile(f,1200),L=S.layers??=[];L.push({src:url(c),x:at?at[0]:525,y:at?at[1]:600,w:Math.round(Math.min(420,420*c.width/c.height)),rot:0,front:true,clear:false});sel=L.length-1;say('Drag the picture to move it. Pull the blue dot to change its size.')}catch(e){say("That picture can't be opened here. Try a JPG or PNG.")}}showL();keep()}
$('lay').onchange=e=>{const f=[...e.target.files];e.target.value='';addLayer(f)};
for(const[id,k]of[['layW','w'],['layR','rot']])$(id).addEventListener('input',e=>{const l=S.layers?.[sel];if(l){l[k]=+e.target.value;draw();keep()}});
$('layF').onchange=e=>{S.layers[sel].front=!e.target.checked;draw();keep()};
$('layC').onchange=async e=>{const l=S.layers[sel];l.clear=e.target.checked;l.ed=null;if(l.clear&&!l.cut){const im=await load(l.src),c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);const was=hasAlpha(c);clearPlain(c);l.cut=url(c);if(!was&&!hasAlpha(c)){l.clear=false;l.cut=null;say("This works only when the picture has one plain colour around it.")}}showL();keep()};
$('layTop').onclick=()=>{const L=S.layers;L.push(L.splice(sel,1)[0]);sel=L.length-1;showL();keep()};
$('layCopy').onclick=()=>{const l=S.layers[sel];S.layers.push({...l,x:Math.min(1000,l.x+60),y:Math.min(1450,l.y+60)});sel=S.layers.length-1;showL();keep()};
$('layDel').onclick=()=>{S.layers.splice(sel,1);sel=-1;showL();keep();say('Picture removed.')};
$('layDone').onclick=()=>pickL(-1);
cv.ondragover=e=>e.preventDefault();cv.ondrop=e=>{e.preventDefault();addLayer([...e.dataTransfer.files],at(e))};
let job=0;
async function doCut(){const my=++job;if(!S.photoRaw||S.photoCut||!S.cut||S.alpha)return;say('Removing the photo background…');
 try{const im=await load(S.photoRaw),c=mk(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);await new Promise(r=>setTimeout(r,30));
  const o=await Promise.race([cutout(c),new Promise((_,n)=>setTimeout(()=>n(new Error('slow')),60000))]);if(my!==job)return;S.photoCut=url(o);S.cutAt=o.at||[0,0];say('Done. Drag the photo to move it.')}
 catch(e){console.error(e);if(my!==job)return;S.cut=false;say(e.message==='nobody'?"I couldn't find a person in that photo, so I kept the whole picture.":"I couldn't remove the background here, so I kept the whole picture. A photo that is already cut out works too.")}
 set({})}
async function addPhoto(file){if(!file)return;try{let c=await readFile(file,1400);const a=hasAlpha(c);if(a)c=trim(c);set({photoRaw:url(c),photoCut:null,photoEd:null,cutAt:null,alpha:a,cut:true,zoom:100,px:0,py:0});if(a)say('Photo added. Drag it to move it.');await doCut()}catch(e){say("That picture can't be opened here. Try a JPG or PNG.")}}
$('photo').onchange=e=>{addPhoto(e.target.files[0]);e.target.value=''};
$('cut').onchange=e=>{set({cut:e.target.checked,photoEd:null});doCut()};
async function addLogo(kind,file){if(!file)return;try{let c=await readFile(file,kind==='bgImg'?1500:700);if(kind!=='bgImg')c=trim(clearPlain(c));const u=url(c);kit.logos[kind==='clubLogo'?'clubLogo:'+S.clubId:kind]=u;sync.kit();const own={...S.own};delete own[kind];set({own});redo();say(kind==='clubLogo'&&S.clubId!=='mine'?`New logo on every ${S.club} card and shirt.`:'Saved. The next cards will use it too.')}catch(e){say("That picture can't be opened here. Try a JPG or PNG.")}}
document.querySelectorAll('[data-logo]').forEach(i=>i.onchange=e=>{addLogo(i.dataset.logo,e.target.files[0]);e.target.value=''});
document.querySelectorAll('.pick').forEach(p=>{const i=p.querySelector('input');p.ondragover=e=>{e.preventDefault();p.classList.add('over')};p.ondragleave=()=>p.classList.remove('over');p.ondrop=e=>{e.preventDefault();p.classList.remove('over');const f=e.dataTransfer.files[0];i.id==='photo'?addPhoto(f):i.id==='lay'?addLayer([...e.dataTransfer.files]):addLogo(i.dataset.logo,f)}});
$('resetLook').onclick=()=>{for(const l of LOGOS)delete kit.logos[l==='clubLogo'?'clubLogo:'+S.clubId:l];const c=clubById(S.clubId)||CLUBS[0];set({...LOOK,c1:c.c1,c2:c.c2,c3:c.c3,own:{}});sync.kit();redo()};

/* ---------- cutting by hand: base is the untouched picture, mask is what stays ---------- */
const cut=(()=>{const dlg=$('cutter'),C=$('cutCv'),x=C.getContext('2d'),B=$('cutSize');let base,mask,cur,undo,tool,rect,path,v,pts=new Map(),g=null,done,r0;
 const clone=c=>{const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o};
 const mix2=()=>{const y=cur.getContext('2d');y.globalCompositeOperation='copy';y.drawImage(base,0,0);y.globalCompositeOperation='destination-in';y.drawImage(mask,0,0);y.globalCompositeOperation='source-over'};
 const mark=()=>{undo.push(clone(mask));if(undo.length>10)undo.shift();$('cutUndo').disabled=false};
 const bounds=()=>{const t=trim(cur);return t.at?[...t.at,t.width,t.height]:[0,0,base.width,base.height]};
 const tips={crop:'Pull the corners. Everything outside the box is cut off.',draw:'Draw a line all the way around the part you want to keep.',erase:'Rub away the parts you do not want.',back:'Rub to bring back parts that were cut away.'};
 function pick(t){if(tool==='crop'&&t!=='crop')crop();tool=t;if(t==='crop'){rect=bounds();r0=rect.join()}for(const b of dlg.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',b.dataset.tool===t);$('cutTip').textContent=tips[t];$('cutSizeL').style.visibility=t==='erase'||t==='back'?'visible':'hidden';paint2()}
 function crop(){if(!rect||rect.join()===r0)return;mark();const y=mask.getContext('2d');y.globalCompositeOperation='destination-in';y.fillRect(...rect);y.globalCompositeOperation='source-over';mix2();r0=rect.join()}
 function fitView(){const r=C.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);C.width=Math.max(1,r.width*d);C.height=Math.max(1,r.height*d);const k=Math.min(C.width/base.width,C.height/base.height)*.92;v={s:k,min:k*.6,x:(C.width-base.width*k)/2,y:(C.height-base.height*k)/2}}
 let checks;
 function paint2(){if(!base||!v)return;x.setTransform(1,0,0,1,0,0);x.fillStyle='#0b3340';x.fillRect(0,0,C.width,C.height);x.setTransform(v.s,0,0,v.s,v.x,v.y);
  if(!checks){const c=mk(24,24),y=c.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,24,24);y.fillStyle='#ccd5d8';y.fillRect(0,0,12,12);y.fillRect(12,12,12,12);checks=c}
  const p=x.createPattern(checks,'repeat');p.setTransform(new DOMMatrix().scale(1/v.s));x.fillStyle=p;x.fillRect(0,0,base.width,base.height);
  x.globalAlpha=.22;x.drawImage(base,0,0);x.globalAlpha=1;x.drawImage(cur,0,0);const u=1/v.s*Math.min(2,devicePixelRatio||1);
  if(tool==='crop'){const[a,b,w,h]=rect;x.fillStyle='#001a21aa';x.beginPath();x.rect(0,0,base.width,base.height);x.rect(a,b,w,h);x.fill('evenodd');x.strokeStyle='#fff';x.lineWidth=3*u;x.strokeRect(a,b,w,h);for(const[i,j]of[[a,b],[a+w,b],[a,b+h],[a+w,b+h]]){x.beginPath();x.arc(i,j,11*u,0,7);x.fillStyle='#2b59c6';x.fill();x.stroke()}}
  if(path){x.lineJoin='round';x.beginPath();path.forEach(q=>x.lineTo(...q));x.strokeStyle='#fff';x.lineWidth=6*u;x.stroke();x.strokeStyle='#2b59c6';x.lineWidth=3*u;x.stroke()}
  if(g?.at&&(tool==='erase'||tool==='back')){x.beginPath();x.arc(...g.at,rad(),0,7);x.strokeStyle='#fff';x.lineWidth=4*u;x.stroke();x.strokeStyle='#2b59c6';x.lineWidth=2*u;x.stroke()}}
 const rad=()=>+B.value*Math.max(base.width,base.height)/1000;
 const pos=e=>{const r=C.getBoundingClientRect();return[(e.clientX-r.left)*C.width/r.width,(e.clientY-r.top)*C.height/r.height]};
 const inn=p=>[(p[0]-v.x)/v.s,(p[1]-v.y)/v.s];
 function rub(a,b){const y=mask.getContext('2d');y.globalCompositeOperation=tool==='erase'?'destination-out':'source-over';y.lineCap='round';y.lineWidth=rad()*2;y.strokeStyle='#000';y.beginPath();y.moveTo(...a);y.lineTo(b[0]+.01,b[1]);y.stroke();y.globalCompositeOperation='source-over';mix2()}
 const zoom=(k,c)=>{const n=Math.max(v.min,Math.min(v.min*20,v.s*k));k=n/v.s;v.x=c[0]-(c[0]-v.x)*k;v.y=c[1]-(c[1]-v.y)*k;v.s=n;paint2()};
 C.onpointerdown=e=>{C.setPointerCapture(e.pointerId);const p=pos(e);pts.set(e.pointerId,p);
  if(pts.size===2){if(g?.did&&g.kind==='rub'){mask=undo.pop();$('cutUndo').disabled=!undo.length;mix2()}if(g?.kind==='crop')rect=g.r;path=null;const[a,b]=[...pts.values()];g={kind:'pinch',d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return paint2()}
  if(pts.size>2)return;const q=inn(p);
  if(tool==='crop'){const[a,b,w,h]=rect,t=36/v.s*Math.min(2,devicePixelRatio||1);let i=-1,best=t;[[a,b],[a+w,b],[a,b+h],[a+w,b+h]].forEach((c,n)=>{const d=Math.hypot(c[0]-q[0],c[1]-q[1]);if(d<best){best=d;i=n}});g={kind:'crop',i,q,r:[...rect]}}
  else if(tool==='draw'){path=[q];g={kind:'draw'}}else{mark();g={kind:'rub',did:true,at:q};rub(q,q)}paint2()};
 C.onpointermove=e=>{const p=pos(e);if(!pts.has(e.pointerId)){if(tool==='erase'||tool==='back'){g={at:inn(p)};paint2()}return}pts.set(e.pointerId,p);if(!g)return;const q=inn(p);
  if(g.kind==='pinch'){if(pts.size<2)return;const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];v.x+=m[0]-g.m[0];v.y+=m[1]-g.m[1];zoom(d/g.d,m);g.d=d;g.m=m;return}
  if(g.kind==='crop'){const dx=q[0]-g.q[0],dy=q[1]-g.q[1],lim=(n,a,b)=>Math.max(a,Math.min(b,n)),W2=base.width,H2=base.height;let[a,b,w,h]=g.r;
   if(g.i<0){a=lim(a+dx,0,W2-w);b=lim(b+dy,0,H2-h)}else{let r=a+w,d=b+h;if(g.i%2)r=lim(r+dx,a+20,W2);else a=lim(a+dx,0,r-20);if(g.i>1)d=lim(d+dy,b+20,H2);else b=lim(b+dy,0,d-20);w=r-a;h=d-b}rect=[a,b,w,h].map(Math.round)}
  else if(g.kind==='draw')path.push(q);else if(g.kind==='rub'){rub(g.at,q);g.at=q}paint2()};
 const up=e=>{pts.delete(e.pointerId);if(g?.kind==='pinch'){if(!pts.size)g=null;return}
  if(g?.kind==='draw'&&path){let a=0;path.forEach((q,i)=>{const n=path[(i+1)%path.length];a+=q[0]*n[1]-n[0]*q[1]});if(Math.abs(a)/2>base.width*base.height*.002){mark();const y=mask.getContext('2d');y.globalCompositeOperation='destination-in';y.beginPath();path.forEach(q=>y.lineTo(...q));y.fill();y.globalCompositeOperation='source-over';mix2();$('cutTip').textContent='Cut! Press Done, or Undo to try again.'}else $('cutTip').textContent='Go all the way around the part you want to keep.'}
  path=null;g=null;paint2()};
 C.onpointerup=C.onpointercancel=up;C.onpointerleave=()=>{if(!pts.size){g=null;paint2()}};
 C.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY/400),pos(e))},{passive:false});
 for(const b of dlg.querySelectorAll('[data-tool]'))b.onclick=()=>pick(b.dataset.tool);
 $('cutIn').onclick=()=>zoom(1.5,[C.width/2,C.height/2]);$('cutOut').onclick=()=>zoom(1/1.5,[C.width/2,C.height/2]);
 $('cutUndo').onclick=()=>{if(tool==='crop'&&rect.join()!==r0){rect=r0.split(',').map(Number);return paint2()}if(!undo.length)return;mask=undo.pop();$('cutUndo').disabled=!undo.length;mix2();if(tool==='crop'){rect=bounds();r0=rect.join()}paint2()};
 $('cutReset').onclick=()=>{mark();const y=mask.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,mask.width,mask.height);mix2();if(tool==='crop'){rect=bounds();r0=rect.join()}paint2()};
 $('cutNo').onclick=()=>dlg.close();
 $('cutOk').onclick=()=>{if(tool==='crop')crop();const t=trim(cur);if(!t.at){$('cutTip').textContent='Everything is cut away. Press Undo and keep a part.';return}dlg.close();done({src:url(t),at:t.at},t.width,t.height)};
 addEventListener('resize',()=>{if(dlg.open){fitView();paint2()}});
 // src: untouched picture, now: what is shown, at: where "now" sits inside src (null when not known)
 return async(title,src,now,at,fn)=>{let a=await load(src);const b=await load(now);if(!at){a=b;at=[0,0]}base=mk(a.naturalWidth,a.naturalHeight);base.getContext('2d').drawImage(a,0,0);mask=mk(base.width,base.height);if(now===src){const y=mask.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,mask.width,mask.height)}else mask.getContext('2d').drawImage(b,...at);
  // half-clear edges stay half clear, the rest of the mask is solid
  cur=mk(base.width,base.height);undo=[];path=g=null;pts.clear();done=fn;$('cutUndo').disabled=true;$('cutTitle').textContent=title;mix2();dlg.showModal();fitView();tool=null;pick('crop')}})();
$('cutPhoto').onclick=()=>{const now=psrc(S);cut('Cut the player photo',S.photoRaw,now,S.photoEd?S.photoEd.at:now===S.photoRaw?[0,0]:S.cutAt,ed=>{set({photoEd:ed});say('Photo cut. Drag it to move it.')}).catch(()=>say("This photo can't be cut here."))};
$('layCut').onclick=()=>{const l=S.layers[sel],now=lsrc(l),at0=l.ed?.at||[0,0];cut('Cut the picture',l.src,now,at0,async(ed,w,h)=>{const o=await load(now),k=l.w/o.naturalWidth,a=l.rot*Math.PI/180,dx=(ed.at[0]+w/2-at0[0]-o.naturalWidth/2)*k,dy=(ed.at[1]+h/2-at0[1]-o.naturalHeight/2)*k;
  // the part that is left stays where it was on the card
  l.x=Math.max(0,Math.min(W,l.x+dx*Math.cos(a)-dy*Math.sin(a)));l.y=Math.max(0,Math.min(H,l.y+dx*Math.sin(a)+dy*Math.cos(a)));l.w=Math.max(40,Math.round(w*k));l.ed=ed;showL();keep();say('Picture cut. Drag it to move it.')}).catch(()=>say("This picture can't be cut here."))};

/* ---------- the card itself: tap a part to edit it, drag the photo ---------- */
const SPOTS=[[0,0,200,170,'num'],[800,0,250,250,'i-leagueLogo'],[800,250,250,230,'i-clubLogo'],[800,480,250,150,'land'],[800,630,250,450,'code'],[810,1080,240,200,'pass'],[700,1320,350,180,'i-studioLogo'],[0,1150,810,110,'name'],[0,1260,810,110,'club'],[0,1370,700,130,'league'],[0,165,232,448,'st0'],[0,0,1050,1500,'photo']];
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
const spot=([a,b])=>SPOTS.find(s=>a>=s[0]&&a<s[0]+s[2]&&b>=s[1]&&b<s[1]+s[3])[4];
let dr=null;
// where a point falls inside a picture, with its turn undone
const local=(l,p)=>{const a=-l.rot*Math.PI/180,dx=p[0]-l.x,dy=p[1]-l.y;return[dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]};
function hitL(p){const L=S.layers||[];if(L[sel]){const[w,h]=lsize(L[sel]),q=local(L[sel],p);if(Math.hypot(q[0]-w/2,q[1]-h/2)<60)return[sel,true]}
 for(const f of[true,false])for(let i=L.length-1;i>=0;i--){const l=L[i];if(l.front!==f)continue;const[w,h]=lsize(l),q=local(l,p);if(Math.abs(q[0])<w/2&&Math.abs(q[1])<h/2){if(!f&&i!==sel&&spot(p)!=='photo')continue;return[i,false]}}return null}
cv.onpointerdown=e=>{const p=at(e),k=hitL(p);if(k){pickL(k[0]);const l=S.layers[k[0]];dr={p,l,grow:k[1],x:l.x,y:l.y,w:l.w,d:Math.hypot(p[0]-l.x,p[1]-l.y),m:false};cv.setPointerCapture(e.pointerId);return}if(sel>=0){pickL(-1);dr={p,m:true};return}dr={p,q:spot(p),x:S.px,y:S.py,m:false};if(dr.q==='photo'&&S.photoRaw)cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dr)return;const p=at(e),a=p[0]-dr.p[0],b=p[1]-dr.p[1];if(Math.hypot(a,b)>14)dr.m=true;if(dr.l){if(dr.m){const l=dr.l;if(dr.grow){l.w=Math.round(Math.max(40,Math.min(1400,dr.w*Math.hypot(p[0]-l.x,p[1]-l.y)/dr.d)));$('layW').value=l.w}else{l.x=Math.max(0,Math.min(W,dr.x+a));l.y=Math.max(0,Math.min(H,dr.y+b))}draw()}return}if(dr.m&&dr.q==='photo'&&S.photoRaw){S.px=Math.round(Math.max(-450,Math.min(450,dr.x+a)));S.py=Math.round(Math.max(-600,Math.min(600,dr.y+b)));$('px').value=S.px;$('py').value=S.py;draw()}};
cv.onpointercancel=()=>dr=null;
cv.onpointerup=()=>{const d=dr;dr=null;if(d&&d.m)keep();cv._d=d};
cv.onclick=()=>{const d=cv._d;if(!d||d.m||d.l)return;const e=$(d.q),x=e.closest('details');if(x)x.open=true;const l=e.closest('label');if(d.q==='photo'&&isLogo(S))return $('i-clubLogo').closest('label').querySelector('input').click();if(d.q==='photo'&&!S.photoRaw)return e.click();(e.tagName==='IMG'?l.querySelector('input'):e).focus();l.scrollIntoView({block:'center',behavior:'smooth'});if(e.select&&e.type!=='range')e.select()};

/* ---------- download, album, print ---------- */
let D=null;window.claude?.use?.('downloads').then(d=>D=d).catch(()=>{});
const toBlob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
const safe=s=>(s||'card').replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'card';
async function give(name,blob){if(D){try{await D.save({filename:name,data:blob});return say2('Saved: '+name)}catch(e){return say2('The file was not saved. Press the button to try again.')}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);say2('Your download is starting.')}
$('dl').onclick=async()=>{const c=await render(S,1500);give(safe([S.code,S.num,S.name].filter(Boolean).join(' '))+'.png',await toBlob(c,'image/png'))};
$('save').onclick=async()=>{const own={...S.own};for(const l of LOGOS){if(l==='clubLogo'&&S.clubId!=='mine')continue;const k=kit.logos[l==='clubLogo'?'clubLogo:'+S.clubId:l];if(k&&!own[l])own[l]=k}const twin=mem.find(m=>isLogo(m)===isLogo(S)&&m.clubId===S.clubId&&m.club===S.club&&m.num===S.num&&m.name.trim().toLowerCase()===S.name.trim().toLowerCase()),r={...S,layers:copyL(S),own,id:S.id||twin?.id||Date.now().toString(36),t:Date.now()};
 const k=mem.findIndex(c=>c.id===r.id);k<0?mem.push(r):mem[k]=r;S.id=r.id;show();album();keep();sync.push(r);
 try{await db('cards','readwrite',s=>s.put(r));say('Saved in the '+(r.club||'album')+' team below.')}catch(e){say('In the album for now, but this browser has no space to keep it. Download the card too.')}};
$('next').onclick=()=>{job++;const{own,...o}=S;sel=-1;S={...o,kind:null,st:mixSt(),layers:[],name:'',num:'',photoRaw:null,photoCut:null,photoEd:null,cutAt:null,alpha:false,cut:true,zoom:100,px:0,py:0,id:null};show();keep();say('Same club, new player. Type the name.');$('name').focus()};
/* ---------- the album on the server: cards in the artifact's db, pictures as its assets, so every device shows the same album.
   Each card has t, when it was last changed. Cards from before this had none: they count 1 if someone worked on them, else 0,
   so a fresh device never wins over one with photos. */
const sync=(()=>{let sdb=null,as=null,ready=false,busy=false,kitDirty=false,ups=0;const q=new Map(),note=t=>{const e=$('syncSay');if(e)e.textContent=t};
 const nap=ms=>new Promise(r=>setTimeout(r,ms));
 const isDef=c=>{if(!String(c.id).startsWith('team-'))return false;if(isLogo(c))return c.name===clubById(c.clubId)?.name;return!!TEAMS[c.clubId]?.players.some(([n,nm])=>n===c.num&&nm===c.name)};
 const eff=c=>c.t??(c.photoRaw||c.layers?.length||c.photoEd||Object.keys(c.own||{}).length||!isDef(c)?1:0);
 const kitT=()=>kit.t??(Object.keys(kit.logos||{}).length?1:0);
 const blob=u=>{const[h,b]=u.split(','),s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:h.slice(5).split(';')[0]})};
 // every picture written into the card is swapped for an uploaded copy
 async function lift(o){if(typeof o==='string'){if(!o.startsWith('data:image'))return o;ups++;note(`Mengirim foto ke server (${ups})…`);return'/_blob/'+(await as.upload(blob(o))).id}
  if(Array.isArray(o)){const r=[];for(const v of o)r.push(await lift(v));return r}
  if(o&&typeof o==='object'){const r={};for(const[k,v]of Object.entries(o))if(k!=='thumb'&&v!==undefined)r[k]=await lift(v);return r}return o}
 async function write(path,data){for(let i=0;;i++){try{return await sdb.doc(path).set(data)}catch(e){if(i<4&&['resource_exhausted','unavailable'].includes(e?.code)){await nap(1500*(i+1));continue}throw e}}}
 const local=c=>db('cards','readwrite',s=>s.put(c)).catch(()=>{});
 async function run(){if(busy||!ready)return;busy=true;let n=0;try{while(q.size||kitDirty){
   if(kitDirty){kitDirty=false;const L=await lift(kit.logos||{}),t=kitT();Object.assign(kit,{logos:L,t});keep();await write('meta/kit',{logos:L,t});continue}
   const[id,c]=q.entries().next().value;q.delete(id);
   if(c.gone){await write('cards/'+id,{gone:true,t:c.t});continue}
   const cur=mem.find(m=>m.id===id);if(!cur)continue;const body=await lift(cur);body.t=eff(cur);
   if(mem.includes(cur)){Object.assign(cur,body);local(cur)}
   await write('cards/'+id,body);n++;note(`Menyimpan ke server: ${n} kartu…`);await nap(80)}
  note('Semua kartu dan foto tersimpan di server. Di HP atau komputer lain, albumnya sama.')}
  catch(e){console.error(e);note(e?.code==='quota_exceeded'?'Server sudah penuh, jadi perubahan baru hanya tersimpan di perangkat ini.':'Belum bisa menyimpan ke server. Kartu tetap aman di perangkat ini, nanti dicoba lagi.');setTimeout(run,30000)}finally{busy=false}}
 function merge(snap){let ch=false;const seen=new Set();
  for(const d of snap.docs){const v=d.data(),id=d.id,k=mem.findIndex(m=>m.id===id),loc=mem[k];seen.add(id);
   if(v.gone){if(loc&&eff(loc)<=v.t){mem.splice(k,1);db('cards','readwrite',s=>s.delete(id)).catch(()=>{});if(S.id===id)S.id=null;ch=true}continue}
   if(!loc){if(!q.has(id)){const c=JSON.parse(JSON.stringify(v));mem.push(c);local(c);ch=true}continue}
   const lt=eff(loc),st=v.t||0;
   // the newer one wins; same object kept, so the page's lists stay right
   if(st>lt){const c=JSON.parse(JSON.stringify(v));for(const x of Object.keys(loc))delete loc[x];Object.assign(loc,c);thumbs.delete(loc);local(loc);ch=true}else if(lt>st)push(loc)}
  for(const c of mem)if(!seen.has(c.id))push(c);if(ch)album()}
 function mergeKit(snap){const v=snap.exists?snap.data():null;if(v&&(v.t||0)>kitT()){kit.logos=JSON.parse(JSON.stringify(v.logos||{}));kit.t=v.t;keep();show();redo()}else if(!v||kitT()>(v.t||0)){kitDirty=true;run()}}
 function push(c){q.set(c.id,c);run()}
 return{push,gone(id){q.set(id,{gone:true,t:Date.now()});run()},kit(){kit.t=Date.now();kitDirty=true;run()},
  async start(){note('Menghubungkan ke server…');try{[sdb,as]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('assets')])}catch(e){}
   if(!sdb||!as){note('Kartu tersimpan di perangkat ini saja. Buka website ini dari akun Claude pemiliknya untuk menyimpannya di server.');return}
   const tm=setTimeout(()=>note('Server belum menjawab. Kartu tetap aman di perangkat ini.'),10000);let first=true;
   sdb.collection('cards').onSnapshot(s=>{if(s.metadata.fromCache)return;clearTimeout(tm);merge(s);if(first){first=false;ready=true;if(!q.size&&!kitDirty)note('Album sama dengan di server.');run()}},()=>{clearTimeout(tm);note('Belum bisa terhubung ke server. Kartu tetap aman di perangkat ini.')});
   sdb.doc('meta/kit').onSnapshot(s=>{if(!s.metadata.fromCache)mergeKit(s)},()=>{})}}})();
let thumbs=new WeakMap();const redo=()=>{thumbs=new WeakMap();album()};const wait=[];let busy=false;
async function work(){if(busy)return;busy=true;while(wait.length){const[c,i]=wait.shift();if(!i.isConnected)continue;const u=(await render(c,360)).toDataURL('image/jpeg',.85);thumbs.set(c,u);i.src=u;await new Promise(r=>setTimeout(r))}busy=false}
const put=r=>db('cards','readwrite',s=>s.put(r)).catch(()=>say('This browser has no space to keep the change.'));
const teams=()=>{const m=new Map(CLUBS.map(c=>[c.id,[]]));for(const c of mem){const k=c.clubId==='mine'?'mine:'+c.club:c.clubId;m.has(k)||m.set(k,[]);m.get(k).push(c)}for(const l of m.values())l.sort((a,b)=>isLogo(a)-isLogo(b)||(+a.num||999)-(+b.num||999));return[...m].filter(e=>e[1].length)};
function tile(c){const i=el('img',{alt:isLogo(c)?c.club+' logo card':`${c.name} ${c.num}, ${c.club}`,width:360,height:514}),t=thumbs.get(c);if(t)i.src=t;else wait.push([c,i]);
 const open=()=>{job++;const{thumb,...s}=c;sel=-1;S={...s,layers:copyL(s)};show();keep();say('Editing '+(c.name||'this card')+'.');scrollTo({top:0,behavior:'smooth'})};
 const x=el('button',{type:'button',className:'link',textContent:'Delete'});
 x.onclick=()=>{if(x.dataset.s){mem=mem.filter(m=>m!==c);sync.gone(c.id);if(S.id===c.id)S.id=null;db('cards','readwrite',s=>s.delete(c.id)).catch(()=>{});album();show();keep()}else{x.dataset.s=1;x.textContent='Sure?';setTimeout(()=>{delete x.dataset.s;x.textContent='Delete'},3000)}};
 return el('li',{},el('button',{type:'button',className:'o',onclick:open,title:'Edit '+c.name},i),el('div',{},el('button',{type:'button',className:'link',textContent:c.photoRaw||isLogo(c)?'Edit':'Add photo',onclick:open}),x))}
// change one card in place, and its picture with it
function change(c,o,li){const n={...c,...o,t:Date.now()};sync.push(n);mem[mem.indexOf(c)]=n;put(n);if(S.id===n.id){Object.assign(S,o);show();keep()}const t=tile(n);li.replaceWith(t);packForm();work();return[n,t]}
function rows(list,lis,box){const inp=(v,label,max,fn,l)=>{const e=el('input',{value:v,ariaLabel:label,maxLength:max});if(l)e.setAttribute('list','lands');e.onchange=()=>fn(e.value.trim());return e};
 const all=inp(list[0].land,'Club country',60,v=>list.forEach((c,i)=>[list[i],lis[i]]=change(list[i],{land:v},lis[i])),1);
 box.append(el('label',{className:'land'},'Club country',all),el('div',{className:'r h'},el('span',{textContent:'No.'}),el('span',{textContent:'Name'}),el('span',{textContent:'Comes from'})));
 list.forEach((c,i)=>{if(isLogo(c))return;const set=k=>v=>{[list[i],lis[i]]=change(list[i],{[k]:v},lis[i])};box.append(el('div',{className:'r'},inp(c.num,'Number, player '+(i+1),3,set('num')),inp(c.name,'Name, player '+(i+1),28,set('name')),inp(c.pass,'Country, player '+(i+1),60,set('pass'),1)))})}
const opened=new Set();
function album(){wait.length=0;$('cards').replaceChildren(...teams().map(([k,list])=>{const c=clubById(k),lis=list.map(tile),box=el('div',{className:'list',hidden:true}),ul=el('ul',{},...lis);
  const ed=el('button',{type:'button',textContent:'Edit team list'}),pr=el('button',{type:'button',textContent:'Print team',className:'pr'});
  const tog=on=>{if(on&&!box.childElementCount)rows(list,lis,box);box.hidden=!on;ed.textContent=on?'Close team list':'Edit team list';ed.setAttribute('aria-expanded',on);on?opened.add(k):opened.delete(k)};
  ed.onclick=()=>tog(box.hidden);pr.onclick=()=>printing(list,'NSL '+safe(list[0].club)+'.pdf');if(opened.has(k))tog(true);
  const todo=list.some(c=>/^PLAYER \d+$/.test(c.name));
  const head=el('div',{className:'top'},el('h3',{},...(c?[el('img',{className:'bd',alt:'',src:logoUrl('clubLogo',{clubId:k})})]:[]),el('span',{textContent:list[0].club||'My own club'}),el('small',{textContent:list.length+(list.length>1?' cards':' card')})),el('div',{className:'row'},ed,pr));
  return el('section',{id:'team-'+(c?k:'mine')},head,...(todo?[el('p',{className:'todo',textContent:'Some names are still missing here. Press "Edit team list" to type them.'})]:[]),box,ul)}));
 $('pdf').disabled=!mem.length;$('albumNote').textContent=mem.length?`${mem.length} cards. Tap a card to add a photo or change it. Printing puts 9 cards on each A4 page: print at 100% size and cut along the edges.`:'No cards yet. Press "Save to album" to keep a card here.';packForm();work()}
// a small PDF: every card is a 63 x 90 mm picture, 9 on an A4 page
// items: {make, page, x, y, w, h} in mm from the top left of an A4 page
async function pdfOf(items,what){const mm=72/25.4,enc=new TextEncoder(),out=[],off=[];let len=0;const put=b=>{b=typeof b==='string'?enc.encode(b):b;out.push(b);len+=b.length},obj=(n,f)=>{off[n]=len;put(n+' 0 obj\n');f();put('\nendobj\n')};
 const pics=[],pos=items.map(t=>{const k=t.key?pics.findIndex(q=>q.key===t.key):-1;return k<0?pics.push(t)-1:k}),pages=Math.max(...items.map(i=>i.page))+1,im=i=>3+i,pg=p=>3+pics.length+p*2,n=3+pics.length+pages*2,f=v=>(v*mm).toFixed(2);
 put('%PDF-1.4\n');obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>put(`<</Type/Pages/Count ${pages}/Kids[${Array.from({length:pages},(_,p)=>pg(p)+' 0 R').join(' ')}]>>`));
 for(let i=0;i<pics.length;i++){say2(`Making the sheet: ${what} ${i+1} of ${pics.length}…`);const c=await pics[i].make(),b=new Uint8Array(await(await toBlob(c,'image/jpeg',.93)).arrayBuffer());obj(im(i),()=>{put(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`);put(b);put('\nendstream')})}
 for(let p=0;p<pages;p++){const on=items.map((t,i)=>[t,pos[i]]).filter(e=>e[0].page===p),s=on.map(([t,i])=>`q ${f(t.w)} 0 0 ${f(t.h)} ${f(t.x)} ${f(297-t.y-t.h)} cm /I${i} Do Q`).join('\n');
  obj(pg(p),()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<<${[...new Set(on.map(e=>e[1]))].map(i=>`/I${i} ${im(i)} 0 R`).join(' ')}>>>>/Contents ${pg(p)+1} 0 R>>`));obj(pg(p)+1,()=>put(`<</Length ${s.length}>>stream\n${s}\nendstream`))}
 const x=len;put(`xref\n0 ${n}\n0000000000 65535 f \n`+Array.from({length:n-1},(_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
const makePdf=cards=>{const two=$('backs').checked,it=[];cards.forEach((c,i)=>{const p=i/9|0,row=(i%9)/3|0,col=i%3;it.push({make:()=>render(c,840),page:two?p*2:p,x:8.5+col*65,y:11.5+row*92,w:63,h:90});
 // the back sits behind its card when the paper is turned over, and is 1 mm bigger all round
 if(two)it.push({key:'back',make:()=>cardBack(880),page:p*2+1,x:7.5+(2-col)*65,y:10.5+row*92,w:65,h:92})});return pdfOf(it,'picture')};
let printBusy=false;async function printing(list,name,make=makePdf){if(printBusy)return;printBusy=true;document.querySelectorAll('.pr').forEach(b=>b.disabled=true);try{await give(name,await make(list))}finally{printBusy=false;document.querySelectorAll('.pr').forEach(b=>b.disabled=false)}}
$('pdf').onclick=()=>printing(teams().flatMap(t=>t[1]),'NSL all cards.pdf');
const say2=t=>{say(t);$('albumSay').textContent=$('packSay').textContent=$('gameSay').textContent=t};

/* ---------- the wrapper. Everything here is in mm. A front is 72 x 100, a card is 63 x 90.
   flat sheet, left to right: glue strip 8, half of the back 36, front 72, other half of the back 36; a 12 mm flap above and below */
const PW=72,PH=100,FL=12,GL=8,FW=152,FH=124;
const NSLC={c1:'#0b3d91',c2:'#002934',c3:'#48acee'},CAPTAIN={voltrex:'7',doublerex:'11',blackrouve:'5',boround:'7',pxg:'8'};
let P={club:'nsl',by:{},n:{},series:'SERIES 1'};
const team=id=>mem.filter(c=>c.clubId===id&&!isLogo(c)).sort((a,b)=>(+a.num||999)-(+b.num||999));
// who is on the front: middle, left, right. Each pick is a card id, '' (choose for me) or 'none'; every wrapper keeps its own three
// cards inside: 6 in the all-clubs wrapper, 4 in a club's, unless changed for that wrapper
const countOf=p=>p.n?.[p.club]??(p.club==='nsl'?6:4);
const picksOf=p=>(p.by?.[p.club]||['','','']);
function stars(p){const n=p.club==='nsl',pool=n?mem.filter(c=>!isLogo(c)):team(p.club),pk=picksOf(p),got=pk.map(i=>i&&i!=='none'?pool.find(c=>c.id===i):null),free=c=>c&&!got.includes(c);
 const best=l=>l.find(c=>free(c)&&c.photoRaw)||l.find(c=>free(c)&&c.num===(n&&c.clubId==='voltrex'?'16':CAPTAIN[c.clubId]))||l.find(c=>free(c)&&c.num==='10')||l.find(c=>free(c)&&c.num!=='1')||l.find(free);
 for(let k=0;k<3;k++){if(got[k]||pk[k]==='none')continue;
  if(n){const used=got.filter(Boolean).map(c=>c.clubId),id=['voltrex','blackrouve','pxg','doublerex',...CLUBS.map(c=>c.id)].find(i=>!used.includes(i)&&team(i).length);got[k]=best(id?team(id):pool)||null}else got[k]=best(pool)||null}
 return got}
const look=p=>p.club==='nsl'?NSLC:clubById(p.club);
const dark=c=>mix(c,'#000000',.45);
function word(x,t,cx,y,size,max,al='center'){x.font=`${size}px Bungee`;const w=x.measureText(t).width;x.save();x.translate(cx,y);const k=Math.min(1,max/w);x.scale(k,1);x.textAlign=al;x.textBaseline='alphabetic';x.fillText(t,0,0);x.restore()}
function rays(x,c,w,h,cy){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,dark(c.c1));g.addColorStop(.5,c.c1);g.addColorStop(1,dark(c.c1));x.fillStyle=g;x.fillRect(0,-FL,w,h+2*FL);x.save();x.beginPath();x.rect(0,-FL,w,h+2*FL);x.clip();x.fillStyle=rgba2(c.c3,.28);for(let i=0;i<14;i++){const a=i*Math.PI/7;x.beginPath();x.moveTo(w/2,cy);x.lineTo(w/2+Math.cos(a)*130,cy+Math.sin(a)*130);x.lineTo(w/2+Math.cos(a+.2)*130,cy+Math.sin(a+.2)*130);x.fill()}x.restore()}
function crimp(x,y,c,w){x.fillStyle=mix(c.c3,'#ffffff',.25);x.fillRect(0,y,w,FL);for(let i=0;i<w;i+=2){x.fillStyle='#0000001f';x.fillRect(i,y,1,FL)}}
function person(x,c,cx,base,h){ // a photo if the card has one, otherwise the shirt
 x.save();const im=img(psrc(c));if(im){const k=Math.min(h*1.28/im.naturalHeight,62/im.naturalWidth);x.drawImage(im,cx-im.naturalWidth*k/2,base-im.naturalHeight*k,im.naturalWidth*k,im.naturalHeight*k)}
 else{const k=h/515;x.translate(cx,base);x.scale(k,k);x.translate(-435,-1200);silhouette(x,c,true)}x.restore()}
function disc(x,im,cx,cy,r){x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();if(im)fit(x,im,cx,cy,r*1.4,r*1.4)}
function front(x,p){const c=look(p),n=p.club==='nsl',st=stars(p);rays(x,c,PW,PH,50);crimp(x,-FL,c,PW);crimp(x,PH,c,PW);
 x.save();x.transform(1,0,-.18,1,5,0);x.fillStyle=dark(c.c1);word(x,LOOK.big,PW/2+1,37.3,36,62);x.fillStyle='#fff';word(x,LOOK.big,PW/2,36,36,62);x.restore();
 x.save();x.beginPath();x.rect(0,0,PW,84);x.clip();[[1,14,.82],[2,58,.82],[0,36,1]].forEach(([i,cx,k])=>{if(st[i]){x.save();x.shadowColor='#0008';x.shadowBlur=14;person(x,st[i],cx,i?77:81,42*k);x.restore()}});x.restore();
 x.fillStyle='#fff';box(x,8,3,56,5.4,2.7);x.fill();x.fillStyle='#002934';line(x,LOOK.league,PW/2,5.9,3.5,700,50);
 x.fillStyle=dark(c.c1);box(x,4,75,64,13.5,4);x.fill();x.fillStyle=c.c3;box(x,4,87,48,7.5,3.75);x.fill();
 x.fillStyle='#fff';word(x,n?'PLAYER CARDS':clubById(p.club).name,44,84.7,8.5,44);
 x.fillStyle=inkOn(c.c3);line(x,`${countOf(p)} CARDS INSIDE`,29.5,91,4,700,40);
 x.strokeStyle=dark(c.c1);x.lineWidth=1.2;disc(x,img(n?logoUrl('leagueLogo',{}):logoUrl('clubLogo',{clubId:p.club})),12,79,9);x.stroke();
 const sh=img(logoUrl('studioLogo',{}));if(sh)fit(x,sh,61,92,14,11.5);if(p.series){x.fillStyle='#fff';word(x,p.series.toUpperCase(),PW/2,98.4,3,30)}}
function back(x,p){const c=look(p),n=p.club==='nsl';rays(x,c,PW,PH,50);crimp(x,-FL,c,PW);crimp(x,PH,c,PW);
 // left and right halves are printed apart, so no word crosses the middle
 const l=n?CLUBS.map(k=>({name:k.name,id:k.id})):[...team(p.club).slice(0,16),...mem.filter(c=>c.clubId===p.club&&isLogo(c)).slice(0,1)],t=n?[CLUBS.length+' CLUBS',mem.length+' CARDS']:['COLLECT','ALL '+l.length];
 x.fillStyle='#fff';word(x,t[0],19,14,6.5,28);word(x,t[1],53,14,6.5,28);
 const half=Math.ceil(l.length/2),rh=Math.min(n?14:9.5,62/half);for(const s2 of[0,1]){const ox=3+s2*34.5;x.fillStyle='#fff';box(x,ox,18,31.5,65,3);x.fill();l.slice(s2*half,s2*half+half).forEach((q,i)=>{const y=20.5+i*rh+rh/2;
  if(n){fit(x,img(logoUrl('clubLogo',{clubId:q.id})),ox+7,y,10.5,10.5);x.fillStyle='#002934';x.textAlign='left';x.textBaseline='middle';x.font='700 3.2px OS';const w=x.measureText(q.name).width;x.save();x.translate(ox+13.5,y);x.scale(Math.min(1,17/w),1);x.fillText(q.name,0,0);x.restore()}
  else{x.strokeStyle=c.c1;x.lineWidth=.45;box(x,ox+2.5,y-1.6,3.2,3.2,.7);x.stroke();x.fillStyle=c.c2;if(isLogo(q)){star(x,ox+9.7,y,2.3);x.fillStyle='#e0a800';x.fill()}else word(x,q.num||'',ox+9.7,y+1.35,3.8,6);x.fillStyle='#002934';x.textAlign='left';x.textBaseline='middle';x.font='700 3px OS';const nm=isLogo(q)?'CLUB LOGO':q.name.toUpperCase(),w=x.measureText(nm).width;x.save();x.translate(ox+13.6,y);x.scale(Math.min(1,16.8/w),1);x.fillText(nm,0,0);x.restore()}})}
 const a=img(n?logoUrl('leagueLogo',{}):logoUrl('clubLogo',{clubId:p.club})),sh=img(logoUrl('studioLogo',{}));disc(x,a,19,91,6.4);if(sh)fit(x,sh,53,91,17,12)}
async function packReady(p){for(const c of stars(p)){if(!c)continue;img(psrc(c));img(SHIRTS[c.clubId+'-'+(c.num||'').trim()]);img(BADGE[c.clubId+(c.num==='1'?'-1':'')]?.src);img(logoUrl('clubLogo',c))}for(const c of CLUBS)img(logoUrl('clubLogo',{clubId:c.id}));img(logoUrl('leagueLogo',{}));img(logoUrl('studioLogo',{}));await Promise.all([...cache.values()].map(e=>e.p))}
const face=(f,p,k)=>{const c=mk(PW*k,FH*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(k,k);x.translate(0,FL);f(x,p);return c};
// a finished packet, for the screen
function packet(x,im,ox,oy,h){const w=h*PW/FH,z=h/62;x.save();x.translate(ox,oy);x.shadowColor='#0009';x.shadowBlur=24;x.shadowOffsetY=10;x.beginPath();x.moveTo(0,0);const n=24;for(let i=0;i<n;i++){x.lineTo((i+.5)*w/n,z*.9);x.lineTo((i+1)*w/n,0)}for(let i=n;i>0;i--){x.lineTo(i*w/n,h);x.lineTo((i-.5)*w/n,h-z*.9)}x.lineTo(0,h);x.closePath();x.fillStyle='#fff';x.fill();x.shadowColor='transparent';x.clip();x.drawImage(im,0,0,w,h);
 let g=x.createLinearGradient(0,0,w,0);[[0,'rgba(0,0,0,.35)'],[.07,'rgba(0,0,0,0)'],[.93,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,w,h);
 x.transform(1,0,-.35,1,h*.3,0);for(const[a,b,o]of[[.1,.16,.2],[.3,.05,.16],[.72,.1,.1]]){x.fillStyle=`rgba(255,255,255,${o})`;x.fillRect(w*(a-.25),0,w*b,h)}x.restore()}
let packJob=0;
async function showPack(){const my=++packJob,p={...P};await packReady(p);if(my!==packJob)return;const c=$('packCv'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';packet(x,face(front,p,9),40,30,980);packet(x,face(back,p,9),c.width-40-980*PW/FH,30,980)}
const SLOT=['Middle','Left','Right'];
const mini=(c,i)=>{const t=thumbs.get(c);if(t)i.src=t;else{wait.push([c,i]);work()}return i};
function packForm(){showBack();$('packClub').value=P.club;$('packN').value=countOf(P);$('packS').value=P.series;const st=stars(P),pk=picksOf(P);
 $('packWho').replaceChildren(...[1,0,2].map(k=>{const c=st[k],b=el('button',{type:'button',id:'slot'+k,onclick:()=>openPick(k)},el('b',{textContent:SLOT[k]}),c?el('img',{alt:'',width:360,height:514}):el('i',{textContent:'–'}),el('span',{textContent:c?`${c.num} ${c.name}`:'Nobody'}));if(!pk[k])b.append(el('small',{textContent:'chosen for you'}));return b}));
 [1,0,2].forEach((k,n)=>{if(st[k])mini(st[k],$('packWho').children[n].querySelector('img'))});showPack()}
let slot=0;
function pickGrid(){const q=$('whoFind').value.trim().toLowerCase(),f=$('whoClub').value,now=stars(P),list=(P.club==='nsl'?teams().flatMap(t=>t[1]).filter(c=>!isLogo(c)&&(!f||c.clubId===f)):team(P.club)).filter(c=>!q||(c.num+' '+c.name).toLowerCase().includes(q));
 const made=list.map(c=>{const at=now.indexOf(c),i=el('img',{alt:'',width:360,height:514});return[c,i,el('button',{type:'button',ariaPressed:String(at===slot),onclick:()=>choose(c.id)},i,el('span',{textContent:`${c.num} ${c.name}`}),...(at>=0?[el('small',{textContent:'now '+SLOT[at].toLowerCase()})]:[]))]});
 $('whoGrid').replaceChildren(...made.map(m=>m[2]));made.forEach(m=>mini(m[0],m[1]));$('whoNone').hidden=list.length>0}
function openPick(k){slot=k;$('whoTitle').textContent='Player for the '+SLOT[k].toLowerCase();$('whoFind').value=$('whoClub').value='';$('whoClubL').hidden=P.club!=='nsl';$('who').showModal();pickGrid()}
function choose(id){const pk=[...picksOf(P)];
 // the same player twice: the two places swap
 if(id&&id!=='none'){const st=stars(P),o=st.findIndex((c,i)=>c&&c.id===id&&i!==slot);if(o>=0)pk[o]=st[slot]?.id||'none'}
 pk[slot]=id;P.by={...P.by,[P.club]:pk};$('who').close();packForm();keepP();$('slot'+slot).focus()}
$('whoFind').oninput=$('whoClub').onchange=pickGrid;$('whoAuto').onclick=()=>choose('');$('whoNo').onclick=()=>choose('none');$('whoX').onclick=()=>$('who').close();
$('whoClub').append(el('option',{value:'',textContent:'All clubs'}),...CLUBS.map(c=>el('option',{value:c.id,textContent:c.name})));
// one A4 page with two flat wrappers
async function packPage(list){const k=10,c=mk(210*k,297*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,210,297);
 for(let i=0;i<list.length;i++){const p=list[i];await packReady(p);const ox=29,oy=14+i*134,f=face(front,p,k),b=face(back,p,k);
  x.fillStyle='#fff';x.fillRect(ox,oy,GL,FH);x.drawImage(b,36*k,0,36*k,FH*k,ox+GL,oy,36,FH);x.drawImage(f,ox+GL+36,oy,PW,FH);x.drawImage(b,0,0,36*k,FH*k,ox+GL+108,oy,36,FH);
  x.save();x.translate(ox+GL/2,oy+FH/2);x.rotate(-Math.PI/2);x.fillStyle='#46606a';line(x,'GLUE HERE',0,0,4,700,90);x.restore();
  x.strokeStyle='#46606a';x.lineWidth=.25;x.strokeRect(ox,oy,FW,FH);x.setLineDash([1.6,1.2]);x.beginPath();
  for(const a of[GL,GL+36,GL+108]){x.moveTo(ox+a,oy-5);x.lineTo(ox+a,oy);x.moveTo(ox+a,oy+FH);x.lineTo(ox+a,oy+FH+4)}for(const a of[FL,FL+PH]){x.moveTo(ox-6,oy+a);x.lineTo(ox,oy+a);x.moveTo(ox+FW,oy+a);x.lineTo(ox+FW+6,oy+a)}x.stroke();x.setLineDash([]);
  x.fillStyle='#46606a';line(x,'fold',ox-11,oy+FL,3.2,400,10);line(x,'fold',ox-11,oy+FL+PH,3.2,400,10)}
 x.fillStyle='#002934';line(x,'Cut on the outside line. Fold where the small dashed lines point. Print at 100% size.',105,286,3.6,400,180);return c}
async function cardBack(w){await packReady({club:'nsl'});const c=mk(w,Math.round(w*92/65)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(w/65,w/65);x.fillStyle='#002934';x.fillRect(0,0,65,92);
 x.save();x.translate(32.5,46);x.fillStyle='#2b59c6';for(let i=0;i<14;i++){const a=i*Math.PI/7;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*80,Math.sin(a)*80);x.lineTo(Math.cos(a+.22)*80,Math.sin(a+.22)*80);x.fill()}x.restore();
 x.strokeStyle='#fff';x.lineWidth=.8;box(x,4.5,4.5,56,83,4);x.stroke();disc(x,img(logoUrl('leagueLogo',{})),32.5,46,17);x.strokeStyle='#48acee';x.lineWidth=1.4;x.beginPath();x.arc(32.5,46,17,0,7);x.stroke();
 // the same top and bottom, so nobody can tell which way up it is held
 for(const r of[0,1]){x.save();if(r){x.translate(65,92);x.rotate(Math.PI)}x.fillStyle='#002934';box(x,9,8.5,47,15,3.5);x.fill();x.fillStyle='#fff';word(x,'NSL',32.5,17.2,9.5,36);line(x,LOOK.league,32.5,20.6,2.5,700,42);x.restore()}return c}
const RULES=[['Bagi kartu','Kocok kartunya. Setiap pemain ambil 6 kartu. Lihat kartumu sendiri, jangan diperlihatkan.'],['Sebut satu kekuatan','Suit dulu untuk menentukan siapa yang mulai. Yang mulai menyebut satu: SERANG, TAHAN, CEPAT atau TEKNIK.'],['Pilih dan buka','Kalian berdua memilih satu kartu dan menaruhnya tertutup. Hitung 1, 2, 3, lalu buka bersama.'],['Gol!','Angka kekuatan yang lebih besar mencetak 1 gol. Kalau angkanya sama, tidak ada yang gol.'],['Ganti giliran','Taruh kartu yang sudah dipakai di samping. Sekarang lawanmu yang menyebut kekuatan.'],['Siapa yang menang?','Setelah 6 kartu habis, gol terbanyak menang. Kalau seri: adu penalti!']];
const EXTRA=[['Kartu super','Kartu logo klub angkanya 10 di semua kekuatan. Setiap pemain paling banyak memakai 1 kartu logo. Kalau dapat lebih, tukar dengan kartu lain.'],['Adu penalti','Kocok kartu yang sudah dipakai. Masing-masing ambil satu tanpa melihat, lalu bandingkan TEKNIK. Ulangi sampai ada yang menang.']];
async function rulesPage(){const k=10,c=mk(210*k,297*k),x=c.getContext('2d');x.imageSmoothingQuality='high';await packReady({club:'nsl'});const sample=[mem.find(m=>m.clubId==='voltrex'&&m.num==='16')||mem.find(m=>!isLogo(m)),mem.find(m=>m.clubId==='blackrouve'&&m.num==='5')||mem.filter(m=>!isLogo(m))[1],mem.find(isLogo)].filter(Boolean),pics=[];for(const m of sample)pics.push(await render(m,480));
 x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,210,297);x.save();x.beginPath();x.rect(0,0,210,92);x.clip();x.fillStyle='#0b3d91';x.fillRect(0,0,210,92);x.translate(150,46);x.fillStyle='#2b59c6';for(let i=0;i<14;i++){const a=i*Math.PI/7;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*220,Math.sin(a)*220);x.lineTo(Math.cos(a+.22)*220,Math.sin(a+.22)*220);x.fill()}x.restore();
 x.fillStyle='#fff';word(x,'ADU KARTU',14,37,17,84,'left');x.textAlign='left';x.textBaseline='alphabetic';x.font='700 5.4px OS';x.fillText('Aturan main kartu NSL',14.5,47);x.font='400 4.8px OS';x.fillText('2 pemain, 6 kartu untuk setiap pemain',14.5,55);
 pics.forEach((p,i)=>{x.save();x.translate(132+i*27,48);x.rotate((i-1)*.12);x.shadowColor='#0008';x.shadowBlur=25;x.drawImage(p,-22,-32,44,44*p.height/p.width);x.restore()});
 const para=(t,a,b,w,size,lh)=>{x.font=`400 ${size}px OS`;x.textAlign='left';x.textBaseline='alphabetic';let l='';for(const q of t.split(' ')){if(x.measureText(l+q).width>w){x.fillText(l.trim(),a,b);b+=lh;l=''}l+=q+' '}x.fillText(l.trim(),a,b);return b};
 RULES.forEach(([h,t],i)=>{const a=14+(i%2)*94,b=106+(i/2|0)*43;x.fillStyle='#2b59c6';x.beginPath();x.arc(a+6,b+5,6,0,7);x.fill();x.fillStyle='#fff';word(x,String(i+1),a+6,b+7.6,7.5,9);x.fillStyle='#002934';x.font='700 5.6px OS';x.textAlign='left';x.textBaseline='alphabetic';x.fillText(h,a+16,b+7);para(t,a+16,b+14.5,70,4.5,6.3)});
 EXTRA.forEach(([h,t],i)=>{const a=14+i*94;x.fillStyle=i?'#d6eafb':'#ffe28a';box(x,a,236,88,48,4);x.fill();x.fillStyle='#002934';x.font='700 5.6px OS';x.textAlign='left';x.textBaseline='alphabetic';x.fillText(h,a+6,246);para(t,a+6,253.5,77,4.4,6.2)});return c}
$('rules').onclick=()=>printing([1],'Adu Kartu aturan main.pdf',()=>pdfOf([{make:rulesPage,page:0,x:0,y:0,w:210,h:297}],'page'));
$('ruleList').append(...RULES.map(([h,t])=>el('li',{},el('b',{textContent:h}),t)));$('ruleMore').append(...EXTRA.map(([h,t])=>el('p',{},el('b',{textContent:h+': '}),t)));
async function showBack(){const c=await cardBack(520);$('backPic').src=c.toDataURL('image/jpeg',.9)}
const packPdf=list=>{const pages=[];for(let i=0;i<list.length;i+=2)pages.push(list.slice(i,i+2));return pdfOf(pages.map((l,i)=>({make:()=>packPage(l),page:i,x:0,y:0,w:210,h:297})),'page')};
$('packClub').append(el('option',{value:'nsl',textContent:'All clubs (NSL)'}),...CLUBS.map(c=>el('option',{value:c.id,textContent:c.name})));
const keepP=()=>{kit.pack=P;keep()};
$('packClub').onchange=e=>{P.club=e.target.value;packForm();keepP()};
$('packN').oninput=e=>{if(!e.target.value)return;P.n={...P.n,[P.club]:Math.max(1,Math.min(20,Math.round(+e.target.value)||1))};showPack();keepP()};$('packS').oninput=e=>{P.series=e.target.value;showPack();keepP()};
const pname=p=>p.club==='nsl'?'all clubs':safe(clubById(p.club).name);
$('packPdf').onclick=()=>printing([{...P},{...P}],`NSL wrapper ${pname(P)}.pdf`,packPdf);
$('packAll').onclick=()=>printing(['nsl',...CLUBS.map(c=>c.id)].map(club=>({...P,club})),'NSL wrappers all.pdf',packPdf);
$('packPng').onclick=async()=>{const p={...P};await packReady(p);const c=mk(1240,2000),x=c.getContext('2d');packet(x,face(front,p,16),50,40,1900);give(`NSL wrapper ${pname(p)}.png`,await toBlob(c,'image/png'))};

/* ---------- Adu Kartu on the screen: against the computer, or two friends on one device.
   With friends, a cover hides the screen whenever the device must change hands. ---------- */
{const D=$('duel'),POWN=['Serang','Tahan','Cepat','Teknik'],faces=new Map();let G=null,lv=0,mine=null,mode='cpu',backUrl='';
 const two=()=>mode==='friend',val=(c,k)=>isLogo(c)?10:(c.st||[5,5,5,5])[k];
 const mixUp=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const slow=matchMedia('(prefers-reduced-motion: reduce)'),nap=ms=>new Promise(r=>setTimeout(r,slow.matches?Math.min(ms,250):ms));
 const groups=()=>teams().filter(t=>t[1].length>=6),nameOf=g=>g[1][0].club||'Klubku',logoOf=k=>clubById(k)?logoUrl('clubLogo',{clubId:k}):null;
 const cardImg=(c,cls)=>el('img',{src:c?faces.get(c.id):backUrl,alt:c?(isLogo(c)?c.club+' logo, semua 10':`${c.num} ${c.name}`):'Kartu tertutup',className:cls||''});
 const slot=i=>i?'dCpuS':'dMeS',who=i=>two()?G.p[i].name:i?'Komputer':'Kamu';
 async function prep(cards){for(const[i,c]of cards.entries()){if(faces.has(c.id))continue;$('dTip').textContent=`Menyiapkan kartu ${i+1} dari ${cards.length}…`;faces.set(c.id,(await render(c,300)).toDataURL('image/jpeg',.88))}}
 function setup(){$('dCover').hidden=true;$('dPlay').hidden=true;$('dSetup').hidden=false;$('dScore').replaceChildren();const gs=groups();
  for(const b of D.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  $('dLvBox').hidden=two();$('dNames').hidden=!two();$('dTeamH').textContent=two()?'Tim pemain 1':'Pilih timmu';$('dOppT').textContent=two()?'Tim pemain 2':'Lawan';
  if(!gs.length){$('dTeams').replaceChildren(el('p',{textContent:'Belum ada tim dengan 6 kartu atau lebih di album.'}));return}
  if(!gs.some(g=>g[0]===mine))mine=(gs.find(g=>g[0]==='voltrex')||gs[0])[0];
  $('dTeams').replaceChildren(...gs.map(g=>{const l=logoOf(g[0]);return el('button',{type:'button',ariaPressed:String(g[0]===mine),onclick:()=>{mine=g[0];setup()}},...(l?[el('img',{src:l,alt:''})]:[]),el('span',{textContent:nameOf(g)}))}));
  const o=$('dOpp'),was=o.value,list=two()?gs:gs.filter(g=>g[0]!==mine);o.replaceChildren(el('option',{value:'',textContent:'Acak'}),...list.map(g=>el('option',{value:g[0],textContent:nameOf(g)})));o.value=[...o.options].some(x=>x.value===was)?was:'';
  for(const b of D.querySelectorAll('[data-lv]'))b.setAttribute('aria-pressed',String(+b.dataset.lv===lv));$('dGo').disabled=!two()&&gs.length<2;
  const st=kit.duel;$('dStat').textContent=!two()&&st&&st.w+st.l?`Kamu sudah menang ${st.w} kali dan kalah ${st.l} kali melawan komputer.`:''}
 async function start(){const gs=groups(),me=gs.find(g=>g[0]===mine);if(!me)return;const others=gs.filter(g=>g[0]!==mine);if(!two()&&!others.length)return;
  let op=gs.find(g=>g[0]===$('dOpp').value);if(!op||(!two()&&op===me))op=others.length?others[Math.random()*others.length|0]:me;
  const nm=(i,d)=>$('dN'+i).value.trim()||d,mkP=(g,name,cpu)=>({name,hand:mixUp(g[1]).slice(0,6),used:[],g:0,cpu});
  G={p:[mkP(me,two()?nm(1,'Pemain 1'):nameOf(me),false),mkP(op,two()?nm(2,'Pemain 2'):nameOf(op),!two())],round:0,turn:Math.random()<.5?0:1,state:'wait',k:null,pick:[null,null],act:two()?null:0,pen:null};
  $('dSetup').hidden=true;$('dPlay').hidden=false;for(const i of['dMeS','dCpuS','dRes','dPows','dHand'])$(i).replaceChildren();$('dNext').hidden=true;board();
  backUrl||=(await cardBack(300)).toDataURL('image/jpeg',.88);await prep([...G.p[0].hand,...G.p[1].hand]);
  $('dTip').textContent=`Lempar koin: ${two()?G.p[G.turn].name+' yang':G.turn?'komputer yang':'kamu yang'} mulai!`;hand();await nap(1100);next()}
 function board(){$('dScore').replaceChildren(el('span',{textContent:G.p[0].name}),el('b',{textContent:`${G.p[0].g} – ${G.p[1].g}`}),el('span',{textContent:G.p[1].name}),el('small',{textContent:G.state==='pen'?'Adu penalti':G.state==='end'?'Selesai':`Ronde ${Math.min(G.round+1,6)} dari 6`}));
  $('dCpuN').textContent=`${who(1)} · ${G.p[1].hand.length} kartu`;$('dMeN').textContent=two()?`${who(0)} · ${G.p[0].hand.length} kartu`:'Kamu'}
 function hand(){if(G.act==null)return $('dHand').replaceChildren();const k=G.k,on=G.state==='pick';$('dHand').replaceChildren(...G.p[G.act].hand.map(c=>el('button',{type:'button',disabled:!on,onclick:()=>play(c),ariaLabel:(isLogo(c)?'Kartu logo':`${c.num} ${c.name}`)+(k!=null?`, ${POWN[k]} ${val(c,k)}`:'')},cardImg(c),...(k!=null?[el('b',{textContent:`${POWN[k]} ${val(c,k)}`})]:[]))))}
 function pows(){const call=G.state==='call';$('dPows').replaceChildren(...POWN.map((n,i)=>el('button',{type:'button',disabled:!call&&G.k!==i,ariaPressed:String(G.k===i),onclick:()=>callPow(i),textContent:n})))}
 // the device changes hands: hide everything until the right player is ready
 function cover(i,then){if(!two())return then();G.act=null;hand();$('dCoverI').src=backUrl;$('dCoverT').textContent=`Giliran ${G.p[i].name}`;$('dCoverS').textContent=`Berikan HP ke ${G.p[i].name}. ${G.p[1-i].name}, jangan lihat layar ya!`;
  const b=$('dCoverB');b.textContent=`Aku ${G.p[i].name}, siap`;b.onclick=()=>{$('dCover').hidden=true;G.act=i;then()};$('dCover').hidden=false;b.focus()}
 // the computer: easy plays at random, hard plays its best card and keeps the logo card for when it is needed
 const order=(cs,k)=>[...cs].sort((a,b)=>val(b,k)-val(a,k));
 function cpuPick(i,k){const h=G.p[i].hand;if(!lv)return h[Math.random()*h.length|0];const best=order(h.filter(c=>!isLogo(c)),k)[0],lg=h.find(isLogo);if(best&&val(best,k)>=7)return best;if(lg)return lg;return order(h,k).at(-1)}
 function cpuCall(i){const h=G.p[i].hand;if(!lv)return[h[Math.random()*h.length|0],Math.random()*4|0];const n=h.filter(c=>!isLogo(c)),lg=h.find(isLogo);if(!n.length)return[lg,Math.random()*4|0];
  let bc=n[0],bk=0;for(const c of n)for(let k=0;k<4;k++)if(val(c,k)>val(bc,bk)){bc=c;bk=k}return lg&&(h.length<=2||val(bc,bk)<7)?[lg,bk]:[bc,bk]}
 function next(){$('dNext').hidden=true;for(const i of['dMeS','dCpuS','dRes'])$(i).replaceChildren();G.k=null;G.pick=[null,null];if(G.round>=6)return end();const c=G.turn;G.state='wait';board();pows();
  if(G.p[c].cpu){const[card,k]=cpuCall(c);G.k=k;G.pick[c]=card;$(slot(c)).append(cardImg(null,'in'));return choose(1-c)}
  cover(c,()=>{G.state='call';$('dTip').textContent=`${two()?G.p[c].name+', sebut':'Giliranmu: sebut'} satu kekuatan.`;pows();hand()})}
 function choose(i){const said=`${who(G.turn)} menyebut ${POWN[G.k].toUpperCase()}!`;
  if(G.p[i].cpu){G.pick[i]=cpuPick(i,G.k);$(slot(i)).append(cardImg(null,'in'));return reveal()}
  G.state='wait';pows();cover(i,()=>{G.state='pick';$('dTip').textContent=`${said} ${two()?G.p[i].name+', pilih':'Pilih'} kartumu.`;pows();hand()})}
 function callPow(k){if(G.state!=='call')return;G.k=k;G.state='pick';$('dTip').textContent=`${who(G.act)} menyebut ${POWN[k].toUpperCase()}. Pilih kartumu.`;pows();hand()}
 function play(c){if(G.state!=='pick')return;const i=G.act;G.pick[i]=c;G.p[i].hand=G.p[i].hand.filter(x=>x!==c);$(slot(i)).replaceChildren(cardImg(two()?null:c,'in'));G.state='wait';
  if(G.pick[1-i])return reveal();hand();pows();if(two()){$('dTip').textContent='Kartumu sudah ditaruh tertutup.';setTimeout(()=>choose(1-i),700)}else choose(1-i)}
 const tag=(s,v)=>$(s).append(el('b',{className:'num',textContent:v}));
 async function reveal(){G.state='show';const k=G.k,[a,b]=G.pick;G.p.forEach((p,i)=>{p.hand=p.hand.filter(x=>x!==G.pick[i]);p.used.push(G.pick[i])});G.act=two()?null:0;hand();pows();board();
  $('dTip').textContent='1, 2, 3…';await nap(750);$('dMeS').replaceChildren(cardImg(a,'flip'));$('dCpuS').replaceChildren(cardImg(b,'flip'));await nap(550);
  const x=val(a,k),y=val(b,k),w=x>y?0:y>x?1:-1;tag('dMeS',x);tag('dCpuS',y);if(w>=0)G.p[w].g++;
  $('dRes').replaceChildren(el('span',{textContent:POWN[k]}),el('strong',{textContent:w<0?'Sama':!two()&&w?'Gol lawan':'GOL!'}));
  $('dTip').textContent=w<0?`Sama-sama ${x}. Tidak ada gol.`:`${POWN[k]} ${Math.max(x,y)} lawan ${Math.min(x,y)}. Gol untuk ${two()?G.p[w].name:w?'komputer':'kamu'}!`;
  G.round++;G.turn=1-G.turn;G.state='wait';board();$('dNext').textContent=G.round>=6?'Lihat hasil':'Lanjut';$('dNext').hidden=false;$('dNext').focus()}
 function end(){if(G.p[0].g!==G.p[1].g)return finish(G.p[0].g>G.p[1].g?0:1);G.state='pen';G.pen=[[],[]];board();$('dPows').replaceChildren();hand();
  $('dTip').textContent=`Seri ${G.p[0].g} – ${G.p[1].g}! Adu penalti: kartu diambil tanpa melihat, TEKNIK yang lebih tinggi menang.`;$('dNext').textContent='Tendang penalti';$('dNext').hidden=false}
 async function kick(){$('dNext').hidden=true;if(!G.pen[0].length)G.pen=[mixUp(G.p[0].used),mixUp(G.p[1].used)];const a=G.pen[0].pop(),b=G.pen[1].pop(),x=val(a,3),y=val(b,3);
  $('dRes').replaceChildren(el('span',{textContent:'Teknik'}));$('dMeS').replaceChildren(cardImg(a,'flip'));$('dCpuS').replaceChildren(cardImg(b,'flip'));await nap(600);tag('dMeS',x);tag('dCpuS',y);
  if(x===y){$('dTip').textContent=`Sama-sama ${x}! Tendang lagi.`;$('dNext').hidden=false;return}const w=x>y?0:1;G.p[w].g++;finish(w)}
 function finish(w){const pen=G.state==='pen';G.state='end';board();if(!two()){const st=kit.duel||={w:0,l:0};w?st.l++:st.w++;keep()}
  $('dRes').replaceChildren(el('strong',{textContent:two()?'JUARA!':w?'KALAH':'MENANG!'}));$('dPows').replaceChildren();
  $('dTip').textContent=`${two()?G.p[w].name+' menang':w?'Komputer menang':'Kamu menang'}`+(pen?' lewat adu penalti!':` ${G.p[w].g} – ${G.p[1-w].g}!`);
  $('dHand').replaceChildren(el('div',{className:'dacts'},el('button',{className:'go',type:'button',textContent:'Main lagi',onclick:start}),el('button',{type:'button',textContent:'Ganti tim',onclick:setup})))}
 $('dNext').onclick=()=>G.state==='pen'?kick():next();$('dGo').onclick=start;$('dX').onclick=()=>D.close();
 for(const b of D.querySelectorAll('[data-lv]'))b.onclick=()=>{lv=+b.dataset.lv;setup()};for(const b of D.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;setup()};
 $('duelOpen').onclick=()=>{faces.clear();backUrl='';G=null;setup();D.showModal()}}

/* ---------- start ---------- */
(async()=>{try{await Promise.all(['40px Bungee','400 40px OS','700 40px OS'].map(f=>document.fonts.load(f)))}catch(e){}
 try{const k=await db('kv','readonly',s=>s.get('kit')),d=await db('kv','readonly',s=>s.get('draft'));if(k?.logos)kit=k;if(k?.pack){P={by:{},n:{},...k.pack};delete P.count;if(P.star){P.by[P.club]??=[P.star,'',''];delete P.star}}if(d?.clubId)S=d;mem=await db('cards','readonly',s=>s.getAll())||[]}catch(e){}
 for(const c of mem)if(c.own?.studioLogo?.length===OLD_SHS)delete c.own.studioLogo;
 for(const c of[S,...mem])if(c.clubId!=='mine'&&c.own)delete c.own.clubLogo;
 if(kit.teams===1){kit.teams=2;const fix=[];for(const c of[S,...mem])if(c.clubId==='milano'||c.clubId==='munich'){const was=c.clubId==='milano'?'Italy':'Germany';let n=0;for(const k of['land','pass'])if(c[k]===was){c[k]='Indonesia';n=1}if(n&&c!==S)fix.push(c)}
  db('cards','readwrite',s=>{for(const c of fix)s.put(c);return s.count()}).then(()=>db('kv','readwrite',s=>{s.put(S,'draft');return s.put(kit,'kit')})).catch(()=>{})}
 if(!kit.teams){kit.teams=2;const add=[];for(const c of CLUBS)TEAMS[c.id].players.forEach(([num,name],i)=>{if(!mem.some(m=>m.clubId===c.id&&m.num===num))add.push({...LOOK,...fromClub(c),name,num,land:TEAMS[c.id].land,pass:TEAMS[c.id].land,cut:true,zoom:100,px:0,py:0,photoRaw:null,photoCut:null,own:{},id:`team-${c.id}-${i}`})});
  mem.push(...add);db('cards','readwrite',s=>{let q;for(const r of add)q=s.put(r);return q||s.count()}).then(()=>db('kv','readwrite',s=>s.put(kit,'kit'))).catch(()=>{})}
 if(!(kit.teams>=3)){kit.teams=3;const add=[];for(const c of CLUBS)if(!mem.some(m=>m.clubId===c.id&&isLogo(m))){const land=mem.find(m=>m.clubId===c.id)?.land||TEAMS[c.id].land;add.push({...LOOK,...fromClub(c),kind:'logo',name:c.name,num:'',land,pass:land,cut:true,zoom:100,px:0,py:0,photoRaw:null,photoCut:null,own:{},id:`team-${c.id}-logo`})}
  mem.push(...add);db('cards','readwrite',s=>{for(const r of add)s.put(r);return s.count()}).then(()=>db('kv','readwrite',s=>s.put(kit,'kit'))).catch(()=>{})}
 if(!(kit.teams>=4)){kit.teams=4;const by=new Map();for(const c of mem)if(!isLogo(c)&&!c.st){const k=c.clubId==='mine'?'mine:'+c.club:c.clubId;by.has(k)||by.set(k,[]);by.get(k).push(c)}
  for(const[k,l]of by)deal(k,l);const me=mem.find(m=>m.id===S.id)||mem.find(m=>m.clubId===S.clubId&&m.num===S.num&&!isLogo(m));if(!S.st&&me?.st)S.st=[...me.st];
  db('cards','readwrite',s=>{for(const c of mem)s.put(c);return s.count()}).then(()=>db('kv','readwrite',s=>{s.put(S,'draft');return s.put(kit,'kit')})).catch(()=>{})}
 show();album();sync.start();if(S.photoRaw&&S.cut&&!S.photoCut)doCut()})();
}
