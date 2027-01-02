/* SNSKAZOKU Arcade online: the link between a game and the party room (online.html).
   In the room, the game runs in a frame and SNSOnline.init() hands its functions to the room. Opened by itself, the button leads to the room.
   A game gives: {id,start(R,info),state,act,fast,players,stop,paint}. */
(function(){
 var C=null,hub=null,note=null,doc=document;
 try{if(window.parent!==window&&window.parent.SNSHub)hub=window.parent.SNSHub}catch(e){}
 var phone=/^(id|ms|in)\b/i.test(navigator.language||'')?'id':'en';try{var sv=JSON.parse(localStorage.getItem('sns-lang'));if(sv==='id'||sv==='en')phone=sv}catch(e){}
 function el(t,css,txt){var e=doc.createElement(t);e.style.cssText=css;if(txt)e.textContent=txt;return e}
 /* In the room a game rests until its match starts and again once it is over: it draws nothing and makes no sound behind the table. */
 var rest=function(){},rt=0;
 if(hub)(function(){
  var raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window),AC=window.AudioContext||window.webkitAudioContext,q=[],k=0,on=false,ac=[];
  window.requestAnimationFrame=function(f){if(!on)return raf(f);q.push([--k,f]);return k};
  window.cancelAnimationFrame=function(i){if(i<0)q=q.filter(function(x){return x[0]!==i});else caf(i)};
  function set(c){try{var p=on?c.state==='running'&&c.suspend():c.state!=='running'&&c.state!=='closed'&&c.resume();if(p&&p.catch)p.catch(function(){})}catch(e){}}
  if(AC){var W=function(o){var c=o?new AC(o):new AC();ac.push(c);c.addEventListener('statechange',function(){if(on)set(c)});return c};W.prototype=AC.prototype;window.AudioContext=window.webkitAudioContext=W}
  ['pointerdown','pointerup','touchend','keydown'].forEach(function(n){window.addEventListener(n,function(){if(!on)ac.forEach(set)},true)});
  rest=function(v){clearTimeout(rt);if(on===v)return;on=v;if(!v){var l=q;q=[];l.forEach(function(x){raf(x[1])})}ac.forEach(set)};
 })();
 var S=window.SNSOnline={R:null,hub:hub,lang:phone,
  t:function(en,id){return(hub?hub.lang():S.lang)==='id'?id:en},
  /* the players' characters, drawn by the room page */
  avatar:function(){try{return hub&&window.parent.SNSAvatar}catch(e){return null}},
  /* round face pictures for a list of players: an SVG at once, then a light PNG */
  faces:function(l,cb,mood){var A=S.avatar();if(!A)return l.map(function(){return''});mood=mood||'biasa';var r=l.map(function(p){return A.url(p.c,mood,A.FACE,'#9ED8F0')});l.forEach(function(p,k){A.png(p.c,mood,A.FACE,144,144,'#9ED8F0').then(function(u){r[k]=u;if(cb)cb(k,u)},function(){})});return r},
  init:function(c){C=c;var st=c.start,sp=c.stop;c.start=function(R,i){rest(false);S.R=R;S.lang=i.lang||S.lang;st(R,i)};c.stop=function(){S.note('');try{if(sp)sp()}finally{S.R=null;rt=setTimeout(rest,300,true)}};
   if(hub){doc.documentElement.classList.add('in-room');doc.head.appendChild(el('style','','#fa-home,#sns-online-btn{display:none!important}'));rt=setTimeout(rest,1500,true);hub.attach(window,c)}return S},
  /* a downloaded copy of a game opens the room on the website */
  open:function(){location.href=(/^https?:$/.test(location.protocol)?'':'https://snskazoku.github.io/family-arcade/')+'online.html#'+(C?C.id:'')},
  button:function(css,cls,txt){var b=el('button',css||'',txt||S.t('Play online','Main online'));b.type='button';b.id='sns-online-btn';if(cls)b.className=cls;b.addEventListener('click',function(e){e.stopPropagation();S.open()});return b},
  note:function(t){if(!note){if(!t)return;note=el('div','position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483500;background:#14284B;color:#fff;font:700 18px/1.3 "Baloo 2",system-ui,sans-serif;padding:10px 18px;border-radius:18px;pointer-events:none;text-align:center;width:max-content;max-width:86vw');note.setAttribute('role','status');doc.body.appendChild(note)}if(note.textContent!==t)note.textContent=t;note.style.display=t?'block':'none'},
  /* random numbers and maths that come out exactly the same on every phone */
  same:function(seed){var a=seed|0,M=Math,o={},k=['sin','cos','tan','atan2','hypot','exp','pow','log'],f=Math.fround;k.forEach(function(n){o[n]=M[n]});o.random=M.random;
   var r=function(){a=a+0x6D2B79F5|0;var t=M.imul(a^a>>>15,1|a);t=t+M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};var w={};k.forEach(function(n){var g=o[n];w[n]=function(x,y){return f(arguments.length>2?g.apply(M,arguments):arguments.length>1?g(x,y):g(x))}});
   return function(fn){k.forEach(function(n){M[n]=w[n]});M.random=r;try{return fn()}finally{k.forEach(function(n){M[n]=o[n]});M.random=o.random}}},
  delay:function(ow){return Math.max(4,Math.min(24,Math.ceil((ow||120)*.06)+4))},
  /* Every phone plays the same match step by step; only the buttons travel.
     o: {n, me, ids, names, ow, host, sample(), step(inputs), snap(), fix(z,h), send(msg), out(i)} */
  lock:function(o){if(o.me<0)return S.look(o);
   var n=o.n,me=o.me,D=S.delay(o.ow),f=0,mine=D,inp=[],got=[],off=[],seen=[],pf=[],pt=[],pv=[],pg=[],low=[],calm=0,acc=0,st=0,dead=0,ls=0,lf=0,hist={},t0=performance.now(),every=n>2?4:3,limit=o.limit||(n>2?9000:16000),i,j;
   for(i=0;i<n;i++){inp[i]=[];for(j=0;j<D;j++)inp[i][j]=0;got[i]=D-1;off[i]=-1;seen[i]=t0;pf[i]=0;pt[i]=t0;pv[i]=0;pg[i]=[];for(j=0;j<n;j++)pg[i][j]=D-1;low[i]=99}
   got[me]=1e9;
   /* someone who only watches asks for all buttons so far: send them packed as value, how often, value, how often ... */
   var told={};function tell(id,a){var t=performance.now(),b=[],i;if(t-(told[id]||-1e4)<400)return;told[id]=t;for(i=0;i<n;i++){var q=inp[i],k=Math.max(0,(a&&a[i])|0),end=have(i),r=[];while(k<=end&&r.length<3000){var v=q[k],c=1;while(k+c<=end&&q[k+c]===v)c++;r.push(v,c);k+=c}b.push(r)}o.send({h:1,to:id,a:a,b:b,d:off,f:f})}
   var live=function(i){return i!==me&&off[i]<0},have=function(i){return i===me?mine-1:got[i]};
   function adv(i,t){return f-(pf[i]+Math.min(8,(t-pt[i])*.06))}
   function send(){var t=performance.now(),a=mine,v=[],g=[],i;for(i=0;i<n;i++){g.push(have(i));v.push(i===me?0:Math.round(adv(i,t)*10)/10);if(live(i))a=Math.min(a,pg[i][me]+1)}
    var m={k:1,a:a,b:inp[me].slice(a,Math.min(mine,a+90)),g:g,f:f,v:v,d:off},q=[];
    /* pass on what a silent player sent, so nobody waits for a message only some phones received */
    for(i=0;i<n;i++)if(i!==me&&(t-seen[i]>900||off[i]>=0)){var lo=got[i];for(j=0;j<n;j++)if(live(j)&&j!==i)lo=Math.min(lo,pg[j][i]);if(lo<got[i])q.push([i,lo+1,inp[i].slice(lo+1,Math.min(got[i]+1,lo+61))])}
    if(q.length)m.r=q;o.send(m);ls=t;lf=f}
   function take(i,a,b){var q=inp[i],x;if(i===me||!q||!b)return;for(x=0;x<b.length&&x<200;x++)if(a+x>got[i]&&q[a+x]===undefined)q[a+x]=b[x]|0;while(q[got[i]+1]!==undefined)got[i]++}
   function quit(i,at){if(off[i]>=0)return;off[i]=at;if(o.out)o.out(i)}
   return{frame:function(){return f},delay:function(){return D},gone:function(i){return off[i]>=0&&f>=off[i]},
    recv:function(id,d){var i=o.ids.indexOf(id),t=performance.now(),x;if(d.w&&!dead){if(d.to===o.ids[me])tell(id,d.a);return}if(dead||i<0||i===me)return;
     if(d.k){seen[i]=t;take(i,d.a|0,d.b);for(x=0;x<n;x++)if(d.g&&d.g[x]>pg[i][x])pg[i][x]=d.g[x];if(d.f>pf[i]||d.f===pf[i]&&t-pt[i]>400){pf[i]=d.f;pt[i]=t;pv[i]=+(d.v&&d.v[me])||0}
      if(d.g)low[i]=Math.min(low[i],d.g[me]-d.f);(d.r||[]).forEach(function(r){take(r[0]|0,r[1]|0,r[2])});
      if(d.d&&o.ids[0]===id)for(x=0;x<n;x++)if(d.d[x]>=0)quit(x,d.d[x])}
     else if(d.z&&o.ids[0]===id&&me){var h=hist[d.n];if(h)o.fix(d.z,h);hist={}}},
    /* the room says this player really left */
    left:function(i){if(i!==me&&off[i]<0)seen[i]=Math.min(seen[i],performance.now()-limit-1)},
    tick:function(dt){if(dead)return;var t=performance.now(),hi=-99,i,x,rate=1,steps=0,wait=-1;
     for(i=0;i<n;i++)if(live(i)&&t-seen[i]<1500)hi=Math.max(hi,(adv(i,t)-pv[i])/2);
     if(hi>-99){if(hi>1.5)rate=1-Math.min(.12,(hi-1)*.012);else if(hi<-1.5)rate=1+Math.min(.12,(-hi-1)*.012)}
     acc=Math.min(acc+dt*rate,.12);
     while(acc>=1/60-1e-6&&steps<8){var s=mine<=f+D?o.sample():0;while(mine<=f+D)inp[me][mine++]=s;
      var a=[];wait=-1;for(i=0;i<n;i++){x=off[i]>=0&&f>=off[i]?0:inp[i][f];if(x===undefined)wait=i;a.push(x)}
      if(wait>=0){acc=Math.min(acc,1/60);break}
      o.step(a);f++;steps++;acc-=1/60;
      if(dead)return;if(f%120===0&&o.snap){var z=o.snap();if(!me)o.send({z:z,n:f});else hist[f]=z}
      if(f%60===0){for(i=0,x=99;i<n;i++)if(live(i)){x=Math.min(x,low[i]);low[i]=99}if(calm<0)calm++;else if(x<1){D=Math.min(30,D+Math.min(4,2-x));calm=-1}else if(x>=4&&x<99){if(++calm>3){D=Math.max(3,D-1);calm=2}}else calm=0}}
     if(wait>=0){st+=dt;if(st>1)S.note(off[me]>=0?S.t('You were away too long, so the match went on without you.','Kamu terlalu lama pergi, jadi pertandingan berlanjut tanpa kamu.'):S.t('Waiting for ','Menunggu ')+(o.names[wait]||'')+'…')}else if(steps){if(st>1)S.note('');st=0}
     /* the leader lets the match continue without a player who has been gone for long; the others must have told us what they still received from them */
     if(!me)for(i=1;i<n;i++)if(off[i]<0&&t-seen[i]>limit){var top=got[i],ok=1;for(x=1;x<n;x++)if(x!==i&&live(x)){if(t-seen[x]>1200)ok=t-seen[x]>limit?ok:0;top=Math.max(top,pg[x][i])}if(ok&&got[i]>=top)quit(i,top+1)}
     if(f-lf>=every||t-ls>(wait>=0?110:90))send()},
    stop:function(){dead=1;S.note('')}}},
  /* Only watching: the same match, rebuilt step by step from the players' buttons. Joining late is a quick replay. o: as for lock, plus id (this phone) */
  look:function(o){
   var n=o.n,f=0,inp=[],got=[],off=[],acc=0,dead=0,hist={},zs={},asked=-1e4,who=0,top=0,idle=0,quiet=true,i;
   for(i=0;i<n;i++){inp[i]=[];got[i]=-1;off[i]=-1}
   function take(i,a,b){var q=inp[i],x;if(!q||!b)return;for(x=0;x<b.length;x++)if(a+x>got[i]&&q[a+x]===undefined)q[a+x]=b[x]|0;while(q[got[i]+1]!==undefined)got[i]++}
   function gone(l){if(l)for(var x=0;x<n;x++)if(l[x]>=0&&off[x]<0){off[x]=l[x];if(o.out)o.out(x)}}
   function ahead(){var m=1e9,i;for(i=0;i<n;i++)m=Math.min(m,off[i]>=0&&got[i]>=off[i]-1?1e9:got[i]);return m===1e9?600:m-f+1}
   return{frame:function(){return f},delay:function(){return 0},quiet:function(){return quiet},left:function(){},gone:function(i){return off[i]>=0&&f>=off[i]},
    recv:function(id,d){var i=o.ids.indexOf(id),x,j,k;if(dead||i<0)return;
     if(d.k){take(i,d.a|0,d.b);(d.r||[]).forEach(function(r){take(r[0]|0,r[1]|0,r[2])});if(d.f>top)top=d.f;if(!i)gone(d.d)}
     else if(d.h&&d.to===o.id){for(x=0;x<n;x++){var q=(d.b||[])[x]||[],l=[];for(j=0;j<q.length;j+=2)for(k=Math.min(q[j+1]|0,40000);k>0;k--)l.push(q[j]|0);take(x,(d.a||[])[x]|0,l)}gone(d.d);if(d.f>top)top=d.f;asked=-1e4}
     else if(d.z&&!i)zs[d.n]=d.z},
    tick:function(dt){if(dead)return;var t=performance.now(),a=ahead(),s=0,x,l,m;
     if((a<=0||a<40&&top-f>90)&&t-asked>900){asked=t;o.send({w:1,to:o.ids[who++%n],a:got.map(function(g){return g+1})})}
     quiet=a>50||top-f>90;acc=Math.min(acc+dt*(a>16?1.3:a<5?.85:1),.1);m=quiet?400:Math.floor((acc+1e-6)*60);
     while(s<m&&ahead()>0){l=[];for(x=0;x<n;x++)l.push(off[x]>=0&&f>=off[x]?0:inp[x][f]);o.step(l);if(dead)return;f++;s++;if(!quiet)acc-=1/60;
      if(f%120===0&&o.snap){var z=o.snap();if(zs[f]){o.fix(zs[f],z);delete zs[f]}else if(top-f<600)hist[f]=z}if(quiet&&performance.now()-t>12)break}
     for(x in zs)if(hist[x]){o.fix(zs[x],hist[x]);zs={};hist={};break}
     if(quiet)acc=0;idle=s?0:idle+dt;S.note(top-f>120?S.t('Catching up…','Mengejar pertandingan…'):idle>2.5?S.t('Waiting for the players…','Menunggu para pemain…'):'')},
    stop:function(){dead=1;S.note('')}}},
  /* pull phones back together if they ever differ a little */
  sync:function(list){return{snap:function(){var r=[];list().forEach(function(a){a[1].forEach(function(k){var v=a[0][k];r.push(typeof v==='number'?Math.round(v*1000)/1000:v)})});return r},
   fix:function(z,h){var i=0;list().forEach(function(a){a[1].forEach(function(k){var v=z[i],w=h[i++];if(typeof v==='number'&&typeof w==='number'){if(Math.abs(v-w)>.01)a[0][k]+=v-w}else if(v!==w)a[0][k]=v})})}}}};
})();
