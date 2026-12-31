/* Main online untuk semua game di SNSKAZOKU Arcade: room dengan kode, obrolan, tombol Siap dan podium ada di online.html.
   Tiap game memanggil SNSOnline.init({id,title,min,max,settings,pick,start,state,act,fast,players,stop}). */
(function(){
 var C,fr=null,chip,sure=0;
 function el(t,css,txt){var e=document.createElement(t);e.style.cssText=css;if(txt)e.textContent=txt;return e}
 var S=window.SNSOnline={R:null,
  init:function(c){C=window.SNSOnlineCfg=c;
   c._show=function(on){if(!fr)return;fr.style.display=on?'block':'none';if(on){S.note('');chipOff();try{fr.contentWindow.focus()}catch(e){}}else{chipOn();fr.blur();window.focus()}};
   c._hide=function(){if(fr){fr.remove();fr=null;S.R=null}chipOff();window.focus()};
   var st=c.start;c.start=function(R,i){S.R=R;st(R,i)};return S},
  open:function(){if(fr)return;fr=el('iframe','position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483600;background:#fff');fr.title='Main online';fr.src='online.html';document.body.appendChild(fr)},
  button:function(css,cls){var b=el('button',css||'','Main online');b.type='button';b.id='sns-online-btn';if(cls)b.className=cls;b.addEventListener('click',function(e){e.stopPropagation();S.open()});return b},
  note:function(t){if(!S._n){if(!t)return;S._n=el('div','position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483500;background:#14284B;color:#fff;font:700 18px/1.3 system-ui,sans-serif;padding:10px 18px;border-radius:18px;pointer-events:none;text-align:center;max-width:86vw');S._n.setAttribute('role','status');document.body.appendChild(S._n)}S._n.textContent=t;S._n.style.display=t?'block':'none'},
  /* angka acak dan hitungan yang sama persis di dua HP */
  same:function(seed){var a=seed|0,M=Math,o={},k=['sin','cos','tan','atan2','hypot','exp','pow','log'],f=Math.fround;k.forEach(function(n){o[n]=M[n]});o.random=M.random;
   var r=function(){a=a+0x6D2B79F5|0;var t=M.imul(a^a>>>15,1|a);t=t+M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};var w={};k.forEach(function(n){var g=o[n];w[n]=function(x,y){return f(arguments.length>2?g.apply(M,arguments):arguments.length>1?g(x,y):g(x))}});
   return function(fn){k.forEach(function(n){M[n]=w[n]});M.random=r;try{return fn()}finally{k.forEach(function(n){M[n]=o[n]});M.random=o.random}}},
  /* dua HP menjalankan permainan yang sama langkah demi langkah; yang dikirim hanya tombol */
  lock:function(o){var f=0,D=o.delay,me=o.me,inp=[[],[]],mine=D,got=D-1,ack=D-1,acc=0,tk=0,st=0,hist={},pendFix=[],dead=0,ls=0;for(var i=0;i<D;i++)inp[0][i]=inp[1][i]=0;
   function send(){var a=Math.max(ack+1,mine-90),b=[];for(var i=a;i<mine;i++)b.push(inp[me][i]);o.send({k:1,a:a,b:b,g:got});ls=performance.now()}
   return{frame:function(){return f},
    recv:function(d){if(d.k){ack=Math.max(ack,d.g|0);var q=inp[1-me];for(var i=0;i<d.b.length;i++){var n=d.a+i;if(n>got&&q[n]===undefined)q[n]=d.b[i]|0}while(q[got+1]!==undefined)got++}
     else if(d.z&&me===1){var h=hist[d.f];if(h)o.fix(d.z,h);hist={}}},
    tick:function(dt){if(dead)return;acc=Math.min(acc+dt+(got-f>D+4?.004:0),.12);var n=0;while(acc>=1/60-1e-6&&n<8){if(mine===f+D)inp[me][mine++]=o.sample();
      if(inp[1-me][f]===undefined){acc=Math.min(acc,1/60);st+=dt;if(st>1.2)S.note('Menunggu teman…');break}
      if(st>1.2)S.note('');st=0;o.step(inp[0][f],inp[1][f]);inp[0][f-200]=inp[1][f-200]=undefined;f++;n++;acc-=1/60;
      if(f%120===0){var z=o.snap();if(me===0)o.send({z:z,f:f});else hist[f]=z}
      if(++tk%3===0)send()}
     if(performance.now()-ls>120)send()},stop:function(){dead=1;S.note('')}}},
  /* menyamakan posisi kalau dua HP sedikit berbeda */
  sync:function(list){return{snap:function(){var r=[];list().forEach(function(a){a[1].forEach(function(k){var v=a[0][k];r.push(typeof v==='number'?Math.round(v*1000)/1000:v)})});return r},
   fix:function(z,h){var i=0;list().forEach(function(a){a[1].forEach(function(k){var v=z[i],w=h[i++];if(typeof v==='number'&&typeof w==='number'){if(Math.abs(v-w)>.01)a[0][k]+=v-w}else if(v!==w)a[0][k]=v})})}}},
  delay:function(rtt){return Math.max(5,Math.min(26,Math.ceil((rtt||160)/2*60/1000)+4))}};
 function chipOn(){if(!chip){chip=el('button','position:fixed;z-index:2147483400;left:50%;transform:translateX(-50%);top:max(4px,env(safe-area-inset-top));min-height:32px;border:0;border-radius:16px;background:#14284bcc;color:#fff;font:700 13px/1 system-ui,sans-serif;padding:0 14px;cursor:pointer');chip.type='button';chip.onclick=function(e){e.stopPropagation();if(!sure){sure=1;chip.textContent='Tekan lagi untuk keluar';setTimeout(function(){sure=0;if(S.R)lab()},2500);return}sure=0;S.R&&S.R.leave()};document.body.appendChild(chip)}sure=0;chip.style.display='block';if(C.chip)chip.style.cssText+=';'+C.chip;setTimeout(lab)}
 function lab(){if(chip)chip.textContent='Room '+((S.R&&S.R.code())||'')+' · Keluar'}
 function chipOff(){if(chip)chip.style.display='none'}
})();
