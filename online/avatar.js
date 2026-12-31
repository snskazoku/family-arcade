/* SNS Kazoku characters: one drawing shared by the party room, the quiz and the games.
   A character is {h:hair, hc:hair colour, b:shirt, bc:shirt colour, c:trousers, cc:trousers colour, sk:skin 0-4}. */
window.SNSAvatar=(()=>{
const DEFS=`
<clipPath id="torso"><path d="M104 188Q150 178 196 188L206 214L200 306H100L94 214Z"/></clipPath>
<clipPath id="legs"><path d="M100 298H200L196 398H157L150 326L143 398H104Z"/></clipPath>
<clipPath id="skirt"><path d="M100 298H200L212 396Q150 408 88 396Z"/></clipPath>
<symbol id="emb" viewBox="-330 -345 660 440"><path d="M-230 0A230 230 0 0 1 230 0Z" fill="#FDBE2D"/><g id="rays"><rect x="-12.5" y="-334" width="25" height="74" rx="10" fill="#2E7D4F" transform="rotate(-72)"/><rect x="-12.5" y="-334" width="25" height="74" rx="10" fill="#2B2D33" transform="rotate(-36)"/><rect x="-12.5" y="-334" width="25" height="74" rx="10" fill="#234E9C"/><rect x="-12.5" y="-334" width="25" height="74" rx="10" fill="#6B4A9E" transform="rotate(36)"/><rect x="-12.5" y="-334" width="25" height="74" rx="10" fill="#C2527E" transform="rotate(72)"/></g><g transform="scale(.86)"><path d="M-92 0V-112H-122L0 -196L46 -164V-186H74V-145L122 -112H92V0Z" fill="#5A3825"/><rect x="-28" y="-92" width="56" height="56" fill="#fff"/><path d="M0 -92V-36M-28 -64H28" stroke="#5A3825" stroke-width="6"/></g><path transform="translate(54 -188) rotate(8)" d="M0 18C-27 0 -21 -18 -10 -18C-4 -18 0 -14 0 -9C0 -14 4 -18 10 -18C21 -18 27 0 0 18Z" fill="#C8325A"/><path d="M-290 32C-180 82 -80 80 10 52S200 18 290 46C195 38 110 48 22 76S-190 98 -290 32Z" fill="#2F6DB5"/></symbol>
<symbol id="word" viewBox="-14 -14 1055 140"><g fill="none" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"><path id="S" d="M72 20C66 7 54 0 38 0C16 0 3 11 3 28C3 46 18 51 38 55C60 59 75 65 75 83C75 100 60 110 38 110C19 110 6 102 0 89" stroke="#2E7D4F"/><path d="M109 0V110M109 49A39 39 0 0 1 187 49V110" stroke="#5A3825"/><path transform="translate(221 0)" d="M72 20C66 7 54 0 38 0C16 0 3 11 3 28C3 46 18 51 38 55C60 59 75 65 75 83C75 100 60 110 38 110C19 110 6 102 0 89" stroke="#2B2D33"/><g transform="translate(362 0)"><path d="M0 0V110M75 0L0 63M28 41L75 110M109 110L154 0L199 110" stroke="#234E9C"/><circle cx="154" cy="93" r="17" fill="#FDBE2D" stroke="none"/><path d="M233 0H308L233 110H308" stroke="#6B4A9E"/><ellipse cx="392" cy="55" rx="50" ry="55" stroke="#6B4A9E"/><path d="M476 0V110M551 0L476 63M504 41L551 110M585 0V70A40 40 0 0 0 665 70V0" stroke="#C2527E"/></g></g></symbol>
<symbol id="seal" viewBox="0 0 1000 1000"><circle cx="500" cy="500" r="470" fill="#fff" stroke="#14284B" stroke-width="16"/><circle cx="500" cy="500" r="446" fill="none" stroke="#E0A526" stroke-width="4"/><use href="#emb" x="216" y="173" width="568" height="379"/><use href="#word" x="165" y="603" width="670" height="89"/><text x="504" y="765" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="500" font-size="28" letter-spacing="8" fill="#14284B">EXPLORING 2027</text></symbol>
`;
const HC=['#241a17','#5A3825','#a3672f','#e2b04a','#C2527E','#6B4A9E','#234E9C','#2E7D4F','#f4efe6'];
const CC=['#FFFFFF','#14284B','#2F6DB5','#2E7D4F','#FDBE2D','#C8325A','#C2527E','#6B4A9E','#2B2D33'];
const SK=['#fbdcc0','#f1c198','#dca06f','#b97a4b','#8a5532'];
const F5=['#2E7D4F','#2B2D33','#234E9C','#6B4A9E','#C2527E'];
const T='M91 120C82 66 112 46 150 46S218 66 209 120C206 104 200 96 194 90',p=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`;
const short=c=>p(T+'C170 98 128 98 106 88C99 96 94 104 91 120Z',c),mid=c=>p(T+'C176 92 160 80 150 64C140 80 124 92 106 90C99 96 94 104 91 120Z',c);
// rambut: [nama, belakang, depan]
const hair={
pendek:['Pendek','',short],
jabrik:['Jabrik','',c=>p('M90 118L78 90L97 84L88 58L115 62L121 34L144 52L164 30L174 54L202 46L199 72L222 78L208 96L210 118C204 104 198 98 192 94L176 101L164 88L148 103L134 88L118 101L106 92C98 100 94 108 90 118Z',c)],
samping:['Belah samping','',c=>p(T+'C160 94 130 86 118 70C116 88 100 96 91 120Z',c)],
keriting:['Keriting','',c=>[[96,100,17],[96,76,19],[114,57,20],[138,47,20],[164,47,20],[187,58,20],[204,77,19],[204,100,17],[120,80,16],[144,74,18],[168,75,17],[186,84,14]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}"/>`).join('')],
panjang:['Panjang',c=>p('M88 110C78 34 222 34 212 110Q214 170 224 224Q150 246 76 224Q86 170 88 110Z',c),mid],
bob:['Bob',c=>p('M86 110C76 36 224 36 214 110L218 170Q200 184 150 182Q100 184 82 170Z',c),short],
kuncir:['Kuncir dua',c=>p('M92 92C52 78 42 124 58 172C78 160 90 130 96 104ZM208 92C248 78 258 124 242 172C222 160 210 130 204 104Z',c)+'<circle cx="90" cy="96" r="8" fill="#FDBE2D"/><circle cx="210" cy="96" r="8" fill="#FDBE2D"/>',mid],
ekor:['Ekor kuda',c=>p('M190 58C250 36 262 110 238 186C216 160 214 110 186 84Z',c)+'<circle cx="198" cy="66" r="9" fill="#C8325A"/>',c=>p(T+'C160 94 130 86 118 70C116 88 100 96 91 120Z',c)],
hijab:['Hijab','',c=>p('M150 38C96 38 82 84 84 124C86 160 92 170 84 194C110 214 190 214 216 194C208 170 214 160 216 124C218 84 204 38 150 38ZM150 74C178 74 196 94 196 122C196 152 176 172 150 172S104 152 104 122C104 94 122 74 150 74Z',c,'fill-rule="evenodd"')+p('M104 160Q140 184 212 180L215 191Q140 200 96 174Z','#0000001c')],
songkok:['Songkok','',c=>short(c)+p('M96 86L104 40Q150 28 196 40L204 86Q150 70 96 86Z','#1d1f26')+p('M104 40Q150 28 196 40Q150 50 104 40Z','#3a3d49')],
topi:['Topi SNS','',c=>short(c)+p('M92 84C92 24 208 24 208 84Q150 70 92 84Z','#fff')+p('M88 84Q150 58 212 84Q220 96 206 96Q150 78 94 96Q80 96 88 84Z','#14284B')+'<use href="#emb" x="126" y="36" width="48" height="32"/>']};
const col='M128 184Q150 204 172 184L166 180Q150 192 134 180Z',seal=(s=66,y=216)=>`<use href="#seal" x="${150-s/2}" y="${y}" width="${s}" height="${s}"/>`;
const hood=p('M112 192Q150 160 188 192Q180 216 150 216Q120 216 112 192Z','#00000026')+'<path d="M138 208V232M162 208V232" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
const bars=y=>F5.map((c,i)=>`<rect x="90" y="${y+i*5}" width="120" height="5" fill="${c}"/>`).join('');
// baju: [nama, lengan panjang?, hiasan, spesial, warna badan tetap]
const shirt={
snskaos:['Kaos SNS',0,()=>p(col,'#0000002e')+seal(72,219),1],
snsraglan:['Raglan Matahari',1,c=>p(col,c)+'<use href="#emb" x="102" y="206" width="96" height="64"/><use href="#word" x="110" y="274" width="80" height="11"/>',1,'#fff'],
snshoodie:['Hoodie SNS',1,()=>hood+seal(62,232),1],
snsjersey:['Jersey Keluarga',0,()=>bars(279)+p(col,'#FDBE2D')+seal(60,214),1],
kaos:['Kaos polos',0,()=>p(col,'#0000002e')],
garis:['Kaos garis',0,()=>[206,230,254,278].map(y=>`<rect x="90" y="${y}" width="120" height="11" fill="#fff" stroke="#14284b22"/>`).join('')],
kemeja:['Kemeja',0,()=>p('M130 182L150 204L138 216L120 188ZM170 182L150 204L162 216L180 188Z','#fff','stroke="#14284b40"')+'<path d="M150 206V306" stroke="#0003" stroke-width="2"/>'+[222,246,270,292].map(y=>`<circle cx="150" cy="${y}" r="3.4" fill="#fff" stroke="#0004"/>`).join('')],
koko:['Baju koko',1,()=>`<rect x="138" y="184" width="24" height="66" fill="#E0A526"/><path d="M150 190V246" stroke="#fff" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`+p('M130 180Q150 194 170 180L168 190Q150 202 132 190Z','#0003')],
hoodie:['Hoodie',1,()=>hood+p('M120 262H180L188 292H112Z','#0000002e')]};
const leg='M100 298H200L196 398H157L150 326L143 398H104Z';
const L=(c,x='',d=leg,clip='legs')=>p(d,c)+`<g clip-path="url(#${clip})">${x}</g>`,crease=p('M143 318H157L153 398H147Z','#00000026');
const pants={
panjang:['Celana panjang',c=>L(c,crease+'<path d="M100 306H200" stroke="#0003" stroke-width="3"/>')],
pendek:['Celana pendek',c=>p('M100 298H200L200 350H155L150 326L145 350H100Z',c)+'<path d="M101 343H145M155 343H199" stroke="#0003" stroke-width="3"/>'],
jogger:['Jogger',c=>L(c,crease+'<path d="M104 298L108 400M196 298L192 400" stroke="#fff" stroke-width="7"/><path d="M100 390H200" stroke="#0005" stroke-width="14"/>')],
kargo:['Kargo',c=>L(c,crease+'<g fill="#00000030"><rect x="102" y="336" width="24" height="26" rx="3"/><rect x="174" y="336" width="24" height="26" rx="3"/></g><path d="M102 343H126M174 343H198" stroke="#fff8" stroke-width="2"/>')],
snstrek:['Celana SNS',c=>L(c,crease+F5.map((f,i)=>`<path d="M${102+i*3.4} 298L${105+i*3.4} 400M${198-i*3.4} 298L${195-i*3.4} 400" stroke="${f}" stroke-width="3.4"/>`).join(''))+'<circle cx="178" cy="318" r="11" fill="#fff"/><use href="#emb" x="169" y="312" width="18" height="12"/>',1],
rok:['Rok panjang',c=>L(c,'<path d="M122 298L112 404M150 298V404M178 298L188 404" stroke="#0002" stroke-width="5"/>','M100 298H200L212 396Q150 408 88 396Z','skirt')],
sarung:['Sarung',c=>L(c,[88,112,136,160,184,208].map(x=>`<path d="M${x} 298V410" stroke="#fff7" stroke-width="5"/>`).join('')+[314,338,362,386].map(y=>`<path d="M80 ${y}H220" stroke="#0003" stroke-width="5"/>`).join(''),'M100 298H200L212 396Q150 408 88 396Z','skirt')]};
const MO={biasa:'Biasa',benar:'Benar!',salah:'Salah'};
const face={
biasa:'<ellipse cx="129" cy="126" rx="6.5" ry="8.5" fill="#2b1c17"/><ellipse cx="171" cy="126" rx="6.5" ry="8.5" fill="#2b1c17"/><circle cx="131.5" cy="122.500" r="2.5" fill="#fff"/><circle cx="173.500" cy="122.500" r="2.500" fill="#fff"/><path d="M138 147Q150 158 162 147" fill="none" stroke="#7c2f2b" stroke-width="4" stroke-linecap="round"/>',
benar:'<path d="M121 128Q129 115 137 128M163 128Q171 115 179 128" fill="none" stroke="#2b1c17" stroke-width="5" stroke-linecap="round"/><path d="M134 143H166Q163 165 150 165T134 143Z" fill="#7c2f2b"/><path d="M142 159Q150 153 158 159Q150 167 142 159Z" fill="#f08a8a"/>',
salah:'<ellipse cx="129" cy="128" rx="6" ry="7" fill="#2b1c17"/><ellipse cx="171" cy="128" rx="6" ry="7" fill="#2b1c17"/><path d="M118 112L136 107M182 112L164 107" stroke="#2b1c17" stroke-width="4" stroke-linecap="round"/><path d="M140 153Q150 145 160 153" fill="none" stroke="#7c2f2b" stroke-width="4" stroke-linecap="round"/><path d="M202 100Q212 116 202 119Q192 116 202 100Z" fill="#4aa3df"/>'};
function draw(s,m='biasa'){
 const h=hair[s.h],b=shirt[s.b],up=m=='benar',sk=SK[s.sk];
 const A=up?[[104,204],[64,140]]:[[104,206],[80,282]],[a,e]=A,k=b[1]?.86:.5,f=[a[0]+(e[0]-a[0])*k,a[1]+(e[1]-a[1])*k];
 const ln=(q,r,w,c)=>`<path d="M${q}L${r}M${300-q[0]} ${q[1]}L${300-r[0]} ${r[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 const arms=ln(a,f,37,'#14284b2e')+ln(a,e,22,sk)+ln(a,f,34,s.bc);
 return (h[1]?h[1](s.hc):'')
 +`<path d="M124 300V400M176 300V400" stroke="${sk}" stroke-width="27"/>`
 +p('M101 396H144V412Q144 418 138 418H94Q88 418 90 410Q93 399 101 396ZM199 396H156V412Q156 418 162 418H206Q212 418 210 410Q207 399 199 396Z','#fff','stroke="#14284b" stroke-width="2.500"')
 +pants[s.c][1](s.cc)+(up?'':arms)
 +`<path d="M137 160H163V188Q150 200 137 188Z" fill="${sk}"/>`
 +p('M104 188Q150 178 196 188L206 214L200 306H100L94 214Z',b[4]||s.bc,'stroke="#14284b2e" stroke-width="1.500"')
 +`<g clip-path="url(#torso)">${b[2](s.bc)}${p('M186 180H210V310H190Z','#14284b17')}</g>`+(up?arms:'')
 +`<path d="M137 166Q150 178 163 166V180Q150 194 137 180Z" fill="${sk}"/><path d="M137 170Q150 182 163 170V176Q150 188 137 176Z" fill="#0002"/>`
 +`<g fill="${sk}">${s.h=='hijab'?'':'<circle cx="93" cy="126" r="11"/><circle cx="207" cy="126" r="11"/>'}<ellipse cx="150" cy="118" rx="59" ry="56"/></g><g fill="#e8676733"><ellipse cx="114" cy="143" rx="10" ry="6"/><ellipse cx="186" cy="143" rx="10" ry="6"/></g>`
 +face[m]+h[2](s.hc)}
const N={'#FFFFFF':'putih','#14284B':'biru tua','#2F6DB5':'biru','#2E7D4F':'hijau','#FDBE2D':'kuning','#C8325A':'merah','#C2527E':'pink','#6B4A9E':'ungu','#2B2D33':'hitam','#241a17':'hitam','#5A3825':'cokelat','#a3672f':'cokelat muda','#e2b04a':'pirang','#234E9C':'biru','#f4efe6':'putih'};
const def={h:'jabrik',hc:HC[0],b:'snskaos',bc:CC[2],c:'snstrek',cc:CC[1],sk:1};
const has=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k);
const valid=s=>!!s&&has(hair,s.h)&&has(shirt,s.b)&&has(pants,s.c)&&Number.isInteger(s.sk)&&!!SK[s.sk]&&HC.includes(s.hc)&&CC.includes(s.bc)&&CC.includes(s.cc);
const clean=c=>valid(c)?{h:c.h,hc:c.hc,b:c.b,bc:c.bc,c:c.c,cc:c.cc,sk:c.sk}:{...def};
const FACE='64 20 172 172',FULL='0 0 300 430',cache=new Map();
const pick=a=>a[Math.random()*a.length|0];
const A={DEFS,HC,CC,SK,F5,MO,hair,shirt,pants,names:N,def,valid,clean,FACE,FULL,
 draw:(c,m)=>draw(clean(c),m),
 random:()=>({h:pick(Object.keys(hair)),hc:pick(HC),b:pick(Object.keys(shirt)),bc:pick(CC),c:pick(Object.keys(pants)),cc:pick(CC),sk:Math.random()*SK.length|0}),
 mount(){if(document.getElementById('sns-defs'))return;const d=document.createElement('div');d.innerHTML='<svg id="sns-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+DEFS+'</defs></svg>';document.body.prepend(d.firstChild)},
 svg:(c,m='biasa',vb=FACE,cls='ava')=>`<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${A.draw(c,m)}</svg>`,
 /* a picture that stands on its own, for <img>, canvas and the games. disc = colour of a round background */
 url(c,m='biasa',vb=FACE,disc=''){c=clean(c);const k=JSON.stringify([c,m,vb,disc]);let u=cache.get(k);if(!u){const[x,y,w,h]=vb.split(' ').map(Number),r=Math.min(w,h)/2;
  u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}" width="${w*2}" height="${h*2}"><defs>${DEFS}<clipPath id="dc"><circle cx="${x+w/2}" cy="${y+h/2}" r="${r}"/></clipPath></defs>${disc?`<g clip-path="url(#dc)"><circle cx="${x+w/2}" cy="${y+h/2}" r="${r}" fill="${disc}"/>${draw(c,m)}</g>`:draw(c,m)}</svg>`);cache.set(k,u)}return u},
 /* the same as a ready-made canvas of w x h pixels */
 canvas(c,m,vb,w,h,disc){return new Promise((y,n)=>{const i=new Image();i.onload=()=>{const v=document.createElement('canvas');v.width=w;v.height=h;v.getContext('2d').drawImage(i,0,0,w,h);y(v)};i.onerror=n;i.src=A.url(c,m,vb||FACE,disc)})},
 async png(c,m,vb,w,h,disc){return (await A.canvas(c,m,vb,w,h,disc)).toDataURL('image/png')}};
return A})();
