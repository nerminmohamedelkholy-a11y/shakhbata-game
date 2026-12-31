{
const $=q=>document.querySelector(q),NS='http://www.w3.org/2000/svg';
const ar=n=>Math.round(n).toLocaleString('ar-EG'),pc=n=>ar(n)+'٪';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const starsOf=s=>s>=88?3:s>=75?2:s>=60?1:0,starI=n=>[0,1,2].map(i=>`<img src="ui/reward-star${i<n?'':'-off'}.webp" alt="">`).join('');

/* ---- الحفظ ---- */
const KEY='shakhbata1';let db={best:{},log:[],days:[],mute:false};
try{db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
const dayNo=(d=new Date)=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const streak=()=>{let t=dayNo(),n=0;if(!db.days.includes(t))t--;while(db.days.includes(t)){n++;t--}return n};

/* ---- صوت ---- */
let ac;const beep=(f,t=0,l=.14)=>{if(db.mute)return;try{ac??=new AudioContext;ac.resume?.().catch?.(()=>{});const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+l);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+l)}catch{}};

/* ---- هندسة ---- */
const meas=document.createElementNS(NS,'path'),scratch=document.createElement('canvas').getContext('2d');
for(const l of LESSONS)for(const s of l.s||[])if(s.d)s.p=new Path2D(s.d);
const sample=d=>{meas.setAttribute('d',d);const L=meas.getTotalLength(),n=Math.max(8,Math.ceil(L/6)),a=[];for(let i=0;i<=n;i++){const p=meas.getPointAtLength(L*i/n);a.push([p.x,p.y])}return a};
const segD=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/l,0,1):0;return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)};
const dist=(p,g)=>{let m=1e9;for(let i=1;i<g.length;i++){const d=segD(p,g[i-1],g[i]);if(d<m)m=d}return m};
const resample=(p,st)=>{const o=[p[0]];let c=p[0],r=st;for(let i=1;i<p.length;i++){let d=Math.hypot(p[i][0]-c[0],p[i][1]-c[1]);while(d>=r&&d>0){const k=r/d;c=[c[0]+(p[i][0]-c[0])*k,c[1]+(p[i][1]-c[1])*k];o.push(c);d-=r;r=st}r-=d;c=p[i]}if(o.length<2)o.push(p[p.length-1]);return o};
const turn=p=>{const q=resample(p,14);let s=0,n=0;for(let i=2;i<q.length;i++){let a=Math.atan2(q[i][1]-q[i-1][1],q[i][0]-q[i-1][0])-Math.atan2(q[i-1][1]-q[i-2][1],q[i-1][0]-q[i-2][0]);a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));s+=a;n++}return n?s/n:0};

/* ---- رسم ---- */
const nS=l=>l.s?mainN(l):l.n-(LINES[l.id]||0),mainN=l=>l.s.filter(s=>s.t!='s').length;/* الخطوط الرفيعة بتترسم لوحدها ومش محسوبة خطوات */
const thumb=(l,anim)=>{if(l.img)return`<img src="${l.img}" alt="">`;let k=0;const f=[],n=[];for(const s of l.s){if(s.aux)continue;const dl=anim&&!calm?` class="ln" pathLength="1" style="animation-delay:${(k++*.28).toFixed(2)}s"`:'';
 if(s.t=='f')f.push(`<path d="${s.d}" fill="${s.c}"/>`);else if(s.t=='s')n.push(`<path${dl} d="${s.d}" fill="none" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"/>`);else n.push(`<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.c}"/>`)}
 return `<svg viewBox="0 0 600 600" aria-hidden="true">${f.join('')+n.join('')}</svg>`};
const inkSeg=(c,pts,col,from=1,to=pts.length)=>{if(!pts.length)return;const k=pts[0][3]||0;if(k==5||k==4)return paintStroke(c,pts,col);col=inkOf(c,k,col);c.strokeStyle=c.fillStyle=col;c.lineCap=c.lineJoin='round';
 if(pts.length<2)return;let m=from>1?[(pts[from-2][0]+pts[from-1][0])/2,(pts[from-2][1]+pts[from-1][1])/2]:pts[0];
 for(let i=from;i<to;i++){const a=pts[i-1],b=pts[i],e=i==pts.length-1?b:[(a[0]+b[0])/2,(a[1]+b[1])/2];c.lineWidth=(a[2]+b[2])/2;c.beginPath();c.moveTo(m[0],m[1]);c.quadraticCurveTo(a[0],a[1],e[0],e[1]);c.stroke();m=e}};
/* مساحة: اللي اترسم بالظبط. clean بس لخطوة ما وصلتناش كاملة من لاعب تاني أو من مساعد آلي */
const tc=document.createElement('canvas').getContext('2d');
const brush=(c,s,op)=>{if(op.clean){c.fillStyle=s.c;c.fill(s.p);return}if(!op.pts.some(p=>p[0]?.[3]==9)){for(const p of op.pts)paintStroke(c,p,s.c);return}
 const w=c.canvas.width;if(tc.canvas.width!=w)tc.canvas.width=tc.canvas.height=w;tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,w,w);tc.setTransform(c.getTransform());for(const p of op.pts)paintStroke(tc,p,s.c);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(tc.canvas,0,0);c.restore()};
const drawInk=(c,l,op)=>{const s=l.s[op.i];if(op.auto){c.strokeStyle=s.c;c.lineWidth=s.w;c.lineCap=c.lineJoin='round';return c.stroke(s.p)}if(s.t=='s')for(const p of op.pts)inkSeg(c,p,s.c);if(s.t=='d'){c.fillStyle=s.c;c.beginPath();c.arc(op.x,op.y,s.r,0,7);c.fill()}};
const paintAll=(c,l,ops,fin)=>{if(l.names)ops=[...ops].sort((a,b)=>a.i-b.i);if(l.lay){for(const o of ops)l.s[o.i].t=='f'?brush(c,l.s[o.i],o):drawInk(c,l,o);return}for(const o of ops)if(l.s[o.i].t=='f')brush(c,l.s[o.i],o);for(const o of ops)if(l.s[o.i].t!='f'&&!(fin&&l.s[o.i].aux))drawInk(c,l,o)};
const shot=(l,ops,px,type='image/png',q)=>{const k=document.createElement('canvas');k.width=k.height=px;const c=k.getContext('2d');c.fillStyle=l.bg||'#fffdf6';c.fillRect(0,0,px,px);c.scale(px/600,px/600);paintAll(c,l,ops,true);return{k,url:k.toDataURL(type,q)}};

/* ---- حالة اللعب ---- */
const cv=$('#cv'),cx=cv.getContext('2d'),bs=$('#bs'),bx=bs.getContext('2d'),gd=$('#gd'),mk=()=>document.createElement('canvas').getContext('2d'),pl=mk(),il=mk(),wl=mk();
let P=null,L=null,mode='trace',ops=[],at=0,G=null,cells=null,g0=null,rs=[],cur=null,pend=[],px=600,raf=0,flash=null,duel=null,lock=false,hintT=0,last=null,token=0;
const VS=['login','avatar','home','sec','cbn','mine','lvl','play','paint','res'];let vw='';const view=v=>{vw=v;for(const i of VS)$('#'+i).hidden=i!=v;$('#nav').hidden=!['home','cbn','mine','lvl'].includes(v);for(const b of $('#nav').children)b.setAttribute('aria-current',b.dataset.t==(v=='cbn'?'home':v)?'page':'false');scrollTo(0,0)};
const prog=k=>{$('#prog').style.width=k*100+'%';$('#prp').style.left=3.8+k*92.8+'%'};
const tol=()=>24*clamp(560/(px||600),1,1.7);
const fit=soft=>{const w0=cv.offsetWidth;if(!w0)return;const k0=Z?.k||1;px=w0*k0;const w=Math.min(2200,Math.round(w0*Math.min(devicePixelRatio||1,2.5)*clamp(k0<1.1?1:Math.ceil(k0*2-.2)/2,1,2.5)));if(soft===true&&cv.width==w)return;if(cv.width!=w){for(const c of[cv,bs,pl.canvas,il.canvas,wl.canvas])c.width=c.height=w}cache()};
let bd=1;const cache=()=>{if(!L)return;bd=1;const k=cv.width/600;for(const c of[pl,il]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.width);c.setTransform(k,0,0,k,0,0)}
 for(const o of L.names?[...ops].sort((a,b)=>a.i-b.i):ops)L.s[o.i].t=='f'?brush(pl,L.s[o.i],o):drawInk(L.lay?pl:il,L,o);wet();frame()};
/* الخطوة الحالية على طبقة لوحدها عشان الاستيكة تمسح منها هي بس */
const wet=()=>{const k=cv.width/600,s=L?.s[at];wl.setTransform(1,0,0,1,0,0);wl.clearRect(0,0,cv.width,cv.width);wl.setTransform(k,0,0,k,0,0);if(s?.t=='f')for(const p of pend)paintStroke(wl,p,s.c);if(cur)cur.bk=1};
/* الجزء اللي نعم وثبت من الخط الحالي يتطبع مرة واحدة، ونعيد رسم الطرف بس */
const bake=(p,col)=>{const k=p[0][3];if(k==5||k>7||!(p.sent>2))return 1;const b=p.bk||1;if(p.sent>b){paintStroke(wl,p,col,0,b,p.sent);p.bk=p.sent}return p.bk};
const frame=()=>{raf=0;if(!L)return;const k=cv.width/600,s=L.s[at];cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.width);/* الطبقات اللي خلصت بتتنقل مرة واحدة لما تتغير، مش مع كل حركة */if(bd){bd=0;bx.clearRect(0,0,cv.width,cv.width);bx.drawImage(pl.canvas,0,0)}
 cx.setTransform(k,0,0,k,0,0);const cur=moved()?now():null,all=cur?[...pend,cur]:pend;if(s?.t=='f'&&all.length){const bk=cur?bake(cur,s.c):1;cx.setTransform(1,0,0,1,0,0);cx.drawImage(wl.canvas,0,0);cx.setTransform(k,0,0,k,0,0);if(cur){if(cur[0][3]==8){cx.save();cx.globalAlpha=.55;paintStroke(cx,cur,s.c);cx.restore();cx.strokeStyle='#2b1b3d';cx.lineWidth=2.5;cx.setLineDash([8,6]);cx.beginPath();for(const q of cur)cx.lineTo(q[0],q[1]);cx.closePath();cx.stroke();cx.setLineDash([])}else paintStroke(cx,cur,s.c,0,bk)}}if(P)drawPeers('f');
 if(!L.lay){cx.setTransform(1,0,0,1,0,0);cx.drawImage(il.canvas,0,0);cx.setTransform(k,0,0,k,0,0)}
 if(s?.t=='s')for(const p of all)inkSeg(cx,p,s.c);if(s?.t=='d'&&g0?.op)drawInk(cx,L,g0.op);if(P)drawPeers('s');
 if(flash)for(const p of flash.pts)for(let i=1;i<p.length;i++)if(dist(p[i],flash.g)>flash.t){cx.strokeStyle='#ff2e63';cx.lineWidth=5;cx.beginPath();cx.moveTo(p[i-1][0],p[i-1][1]);cx.lineTo(p[i][0],p[i][1]);cx.stroke()}};
const ask=()=>{raf||=requestAnimationFrame(frame)};
new ResizeObserver(()=>fit()).observe(cv);

const pop=(t,x,y,k='')=>{for(const q of $('#pop').querySelectorAll('b'))q.remove();const b=document.createElement('b');b.textContent=t;b.className=k;b.style.left=clamp(x/6,16,84)+'%';b.style.top=clamp(y/6,8,92)+'%';$('#pop').append(b);setTimeout(()=>b.remove(),1000)};
const score=()=>Math.round(avg(ops.filter(o=>!o.remote&&!o.auto&&!L.s[o.i].aux).map(o=>o.sc)));
const showGuide=()=>{clearTimeout(hintT);const g=gd.querySelector('.g');if(!g)return;g.style.opacity=1;if(mode=='memory')hintT=setTimeout(()=>g.style.opacity=0,L.s[at].t=='f'?2000:1500)};
/* لون المربعات بيبعد عن لون الخطوة نفسها */
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),CKS=[['#e3a5ea','#b93fc6'],['#a9d3ff','#2f7fe0'],['#a8ecc4','#17a35f']];
/* رسومات فيها أبيض كبير على الحرف: مبيبانش على ورق أبيض، فبتفضل على ورقتها الملونة */
const TINT=new Set('ramen croissant konafa jelly sobia omali qatayef balahsham smoothie milkshake donuts bearcake icecup pizza eish pancake roulade ringdonut cottoncandy tanoura felucca penguins snail whale kahk grandpa newyear'.split(' ')),paper=()=>TINT.has(L.id)?L.bg:'#ffffff';
const CK=c=>{const vs=[c,paper()].map(rgb),b=CKS.map(k=>Math.min(...vs.map(v=>Math.hypot(...rgb(k[1]).map((x,i)=>x-v[i]))))),[l,d]=b[0]>130?CKS[0]:CKS[b.indexOf(Math.max(...b))];return`<defs><pattern id="ck" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H20V20H0Z" fill="${l}"/><path d="M0 0H10V10H0ZM10 10H20V20H10Z" fill="${d}"/></pattern></defs>`};
const lines=()=>{for(let s;(s=L.s[at])?.t=='s';){const o={i:at,auto:1};ops.push(o);bd=1;drawInk(L.lay?pl:il,L,o);if(P){P.dn[s.o]=(P.dn[s.o]||0)+1;claim()}else at++}},doneN=()=>ops.filter(o=>!o.auto).length;
let nf=0,ask2=-1;const step=()=>{pend=[];cur=null;g0=null;cells=null;ask2=-1;warn('');wet();if(P){pid=null;claim()}lines();const s=L.s[at],n=L.s.length,m=mainN(L);
 prog(doneN()/m);
 if(!s){gd.innerHTML='';if(P){pub();who()}if(P&&ops.length<n){$('#tip').textContent='كل الأشكال محجوزة، مستنيين الباقي يخلّص';$('#stepn').textContent='';nextBtn();return frame()}nextBtn();return finish()}
 $('#sn').textContent=s.n||L.name;$('#paper').style.background=paper();$('#tip').textContent=s.tip||(s.t=='f'?'نلوّن المساحة دي':s.t=='d'?'لمسة واحدة في المكان ده':'وخط كمان زيه');$('#swc').style.background=s.c;if(!$('#pal').hidden)pal();$('#stepn').textContent=`الخطوة ${ar(doneN()+1)} من ${ar(m)}`;
 if(s.t=='s'){G=sample(s.d);const a=G[0],b=G[Math.min(4,G.length-1)],an=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  gd.innerHTML=`<g class="g"><path d="${s.d}" fill="none" stroke="url(#ck)" stroke-width="${Math.max(s.w+6,16)}" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(${a[0]} ${a[1]}) rotate(${an})"><circle r="15" fill="#f2452d"/><path d="M-5-6L5 0L-5 6" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`}
 else if(s.t=='d')gd.innerHTML=`<g class="g"><circle cx="${s.x}" cy="${s.y}" r="${s.r+9}" fill="url(#ck)"/></g>`;
 else{gd.innerHTML=`<g class="g"><path d="${s.d}" fill="url(#ck)"${s.e?' stroke="url(#ck)" stroke-width="2" stroke-linejoin="round"':''}/></g><g id="lf"></g>`;
  fieldOf(s);cells=s.cells.map(c=>[c[0],c[1],0])}
 gd.insertAdjacentHTML('afterbegin',CK(s.c));showGuide();tools();frame();/* نجهّز مقاس الخطوة الجاية وإحنا فاضيين */clearTimeout(nf);{const l=L,n=l.s[at+1];if(n?.t=='f'&&!n.F)nf=setTimeout(()=>{if(L==l&&pid===null)fieldOf(n)},700)}if(!P)follow();if(P){pub();who()}};
const commit=(o,x,y)=>{ops.push(o);rs=[];bd=1;if(P)P.dn[L.s[o.i].o]=(P.dn[L.s[o.i].o]||0)+1;else at++;pend=[];cur=null;const s=L.s[o.i],c=s.t=='f'?pl:il;if(s.t=='f')brush(pl,s,o);else drawInk(L.lay?pl:il,L,o);
 beep(420+o.sc*4);if(o.sc>=90)beep(660+o.sc*3,.08);
 if(s.t=='s'){const f=flash={pts:o.pts,g:G,t:tol()*.42};setTimeout(()=>{if(flash==f){flash=null;ask()}},650)}
 step()};

/* تحليل الخط: قرب من المسار + اكتمال + ثبات */
const judge=(pts)=>{const s=L.s[at],T=tol(),e=pts[pts.length-1],ds=resample(e,6).map(p=>dist(p,G)),m=avg(ds);
 if(m>T||ds.filter(d=>d>T*1.6).length>ds.length*.3)return{bad:1};
 const all=pts.map(p=>resample(p,5)),cov=G.filter(g=>all.some(p=>dist(g,p)<T*.9)).length/G.length;
 if(cov<.9)return{more:1};
 const Ta=T*clamp(G.length*6/320,.55,1),a=100*Math.max(0,1-(avg(all.flat().map(p=>dist(p,G)))/Ta)**1.25),q=100*clamp(1.06-Math.max(0,avg(pts.map(turn))-turn(G))*2.2-(pts.length-1)*.08,0,1);
 return{a,c:cov*100,q,sc:Math.round(clamp(a*.65+Math.min(100,cov*102)*.15+q*.2,0,100))}};

/* ---- إدخال ---- */
const stage=$('.stage'),Z={k:1,x:0,y:0,r:0},mid=()=>{const r=stage.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const pos=e=>{const[cx,cy]=mid(),x=e.clientX-cx-Z.x,y=e.clientY-cy-Z.y,c=Math.cos(-Z.r),s=Math.sin(-Z.r),w=cv.offsetWidth;return[(x*c-y*s)/Z.k/w*600+300,(x*s+y*c)/Z.k/w*600+300]};
/* الحركة بتترسم مرة كل فريم، والدقة بتتظبط بعد ما الصباع يسكت */
let zr=0,zg=0,zt=null,zf=0;
const zdraw=()=>{zr=0;$('#paper').style.transform=Z.k==1&&!Z.x&&!Z.y&&!Z.r?'':`translate(${Z.x}px,${Z.y}px) rotate(${Z.r}rad) scale(${Z.k})`};
const zui=()=>{const on=Z.k!=1||!!Z.x||!!Z.y||!!Z.r,k=(zt||Z).k;$('#play').classList.toggle('zm',on);$('#fitb').hidden=!on;$('#zo').disabled=k<=1.01;$('#zi').disabled=k>=4.99;$('#paper').style.setProperty('--k',Z.k)};
const zoom=(k,x,y,r)=>{Z.k=clamp(k,.7,5);Z.x=x;Z.y=y;Z.r=r;$('#paper').style.willChange='transform';zr||=requestAnimationFrame(zdraw)};
const sharp=()=>{clearTimeout(zf);zf=setTimeout(()=>{if(pid===null&&!zt&&g2?.m!='z'){$('#paper').style.willChange='';fit(true)}else sharp()},260)};
const stopGlide=()=>{if(!zt)return;cancelAnimationFrame(zg);zt=null;px=cv.offsetWidth*Z.k;zui();sharp()};
const glide=(k,x,y,r=0)=>{cancelAnimationFrame(zg);const a={...Z},t0=performance.now(),D=calm?1:240;zt={k,x,y,r};zui();const go=t=>{if(!zt)return;const u=clamp((t-t0)/D,0,1),e=1-(1-u)**3,m=(p,q)=>p+(q-p)*e;
 /* المركز يتحرك مع التكبير بنفس النسبة عشان الورقة ما تتزحلقش */const n=a.k*(k/a.k)**e,f=Math.abs(k-a.k)<.01?e:(n-a.k)/(k-a.k);zoom(n,a.x+(x-a.x)*f,a.y+(y-a.y)*f,m(a.r,r));if(u<1)zg=requestAnimationFrame(go);else{zt=null;zoom(k,x,y,r);px=cv.offsetWidth*k;zui();sharp()}};zg=requestAnimationFrame(go)};
/* نص الشكل المطلوب دلوقتي */
const aim=()=>{const s=L?.s[at];if(!s)return[300,300];if(s.t=='d')return[s.x,s.y];const q=s.t=='f'?cells:G;if(!q?.length)return[300,300];let a=1e3,b=1e3,c=0,d=0;for(const p of q){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}return[(a+c)/2,(b+d)/2]};
const look=(p,k,r)=>{const w=cv.offsetWidth*k/600,X=(p[0]-300)*w,Y=(p[1]-300)*w,c=Math.cos(r),n=Math.sin(r);let x=-(X*c-Y*n),y=-(X*n+Y*c);if(!r){const b=stage.getBoundingClientRect(),q=cv.offsetWidth*k,lx=Math.max(0,(q-b.width)/2+24),ly=Math.max(0,(q-b.height)/2+24);x=clamp(x,-lx,lx);y=clamp(y,-ly,ly)}return[x,y]};
const zstep=d=>{if(pid!==null)return;const z=zt||Z,V=[1,1.5,2,3,4,5],k=d>0?V.find(v=>v>z.k*1.05)||5:[...V].reverse().find(v=>v<z.k*.95)||1;if(k==1)return glide(1,0,0,0);
 if(z.k<1.05)return glide(k,...look(aim(),k,0),0);/* متكبّرة أصلًا: نفضل باصين على نفس المكان */const q=k/z.k,b=[z.x*q,z.y*q];if(z.r)return glide(k,...b,z.r);const w=cv.offsetWidth*k/600;glide(k,...look([300-b[0]/w,300-b[1]/w],k,0),0)};
/* لو الخطوة الجديدة بره الشاشة والورقة متكبّرة، نروحلها */
const follow=()=>{const z=zt||Z;if(z.k<1.05||!L?.s[at])return;const p=aim(),w=cv.offsetWidth*z.k/600,X=(p[0]-300)*w,Y=(p[1]-300)*w,c=Math.cos(z.r),n=Math.sin(z.r),b=stage.getBoundingClientRect();if(Math.abs(X*c-Y*n+z.x)>b.width*.38||Math.abs(X*n+Y*c+z.y)>b.height*.38)glide(z.k,...look(p,z.k,z.r),z.r)};
/* نكبّر/نلف حوالين نقطة على الشاشة */
const about=(ax,ay,bx,by,dk,dr)=>{const[cx,cy]=mid(),k=clamp(Z.k*dk,.7,5),q=k/Z.k,c=Math.cos(dr)*q,s=Math.sin(dr)*q,vx=cx+Z.x-ax,vy=cy+Z.y-ay;zoom(k,bx+vx*c-vy*s-cx,by+vx*s+vy*c-cy,Z.r+dr)};
/* لمسة من غير حركة مش رسم، إلا لو على حتة صغيرة زي نقطة العين */
const now=()=>cur,moved=()=>cur&&(cur.touch?cur.far>9:true),dotOk=(s,p)=>{if(s.t!='f')return false;const d=fd(s,p[0],p[1]);return d>0&&d<14};
const drop=()=>{if(!cur)return;log('u');rs=rs0||[];cur=null;pid=null;wet();ask()};
let penAt=0,downAt=0,rs0=null;
const settle=()=>{if(Z.k<1.1)glide(1,0,0,0);else{px=cv.offsetWidth*Z.k;zui();sharp()}};
/* ---- الصوابع ----
 القاعدة: صباع واحد يرسم. صباعين = زوم وتحريك لو اتحركوا، ورجوع لو لمسة سريعة. تلاتة = إعادة.
 العدد بييجي من المتصفح مع كل لمسة، فمفيش صباع بيضيع. m: z زوم، x متساب لحد ما الإيد كلها تترفع */
let g2=null;/* إيد ساندة مع القلم: مش محسوبة من الصوابع */const palms=new Set,seen=new Map,DBG=/[?&]t=1/.test(location.search),dbg=t=>{if(!DBG)return;let d=$('#dbg');if(!d){d=document.createElement('pre');d.id='dbg';d.style.cssText='position:fixed;inset:auto 8px 90px auto;z-index:99;margin:0;padding:10px 14px;background:#000d;color:#fff;font:15px/1.5 monospace;border-radius:12px;pointer-events:none;max-width:70vw;white-space:pre-wrap;direction:ltr;text-align:left';document.body.append(d);d.L=[]}d.L.push(t);d.L=d.L.slice(-9);d.textContent='v40\n'+d.L.join('\n')};
if(DBG){dbg(navigator.userAgent.replace(/^.*?\(/,'(').slice(0,90));addEventListener('error',e=>dbg('ERR '+e.message))}
const busy=()=>!!g2&&g2.n>1;
const fing=e=>Array.from(e.touches).filter(t=>t.touchType!='stylus'&&stage.contains(t.target)&&!palms.has(t.identifier)),two=f=>f.slice(0,2).map(t=>[t.identifier,t.clientX,t.clientY]);
const tstart=e=>{const T=Date.now(),all=Array.from(e.touches),nw=Array.from(e.changedTouches||[]).map(t=>t.identifier),pen=db.inp=='p'&&penAt&&T-penAt<6e4;
 /* كل اللمسات جديدة = بداية نضيفة، مهما كان اللي قبلها */if(all.every(t=>nw.includes(t.identifier))){g2=null;palms.clear();seen.clear()}
 for(const t of all){const i=t.identifier;if(!seen.has(i))seen.set(i,T);if(t.touchType=='stylus')continue;if(nw.includes(i)?cur&&!cur.touch:pen&&T-seen.get(i)>500)palms.add(i)}
 const f=fing(e);dbg('start '+f.length+'/'+all.length+(g2?.m||''));if(!f.length)return;if(g2&&g2.m=='x'&&f.every(t=>nw.includes(t.identifier)))g2=null;if(!g2)g2={n:0,m:'',t:Date.now(),b:null};if(g2.m=='x')return;
 /* القلم أو الخط شغال بجد: الإيد ساندة */if(cur&&cur.touch&&f.length>1&&cur.far>60&&Date.now()-downAt>350){g2.m='x';return}
 g2.n=Math.max(g2.n,f.length);if(f.length>1){drop();pid=null;g2.b=two(f);if(g2.m!='z')g2.s=g2.b}};
const tmove=e=>{if(!g2||g2.m=='x'||!g2.b)return;const f=fing(e);if(f.length<2)return;const at=i=>f.find(t=>t.identifier==i),p=at(g2.b[0][0]),q=at(g2.b[1][0]);if(!p||!q){g2.b=two(f);return}
 const v=g2.m=='z'?g2.b:g2.s,[a,b]=v.map(k=>[k[1],k[2]]),c=[p.clientX,p.clientY],d=[q.clientX,q.clientY],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,m=Math.hypot(d[0]-c[0],d[1]-c[1]),now2=[[p.identifier,...c],[q.identifier,...d]];g2.mx=Math.max(g2.mx||0,Math.hypot(c[0]-g2.s[0][1],c[1]-g2.s[0][2]),Math.hypot(d[0]-g2.s[1][1],d[1]-g2.s[1][2]));
 if(g2.m!='z'){const h=Date.now()-penAt<3e3?18:10;if(Math.abs(m-l)>h||Math.hypot(a[0]+b[0]-c[0]-d[0],a[1]+b[1]-c[1]-d[1])/2>h){stopGlide();g2.m='z';g2.b=now2;g2.z={...Z}}return}
 const dr=Math.atan2(d[1]-c[1],d[0]-c[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);g2.b=now2;about((a[0]+b[0])/2,(a[1]+b[1])/2,(c[0]+d[0])/2,(c[1]+d[1])/2,m/l,Math.atan2(Math.sin(dr),Math.cos(dr)))};
const tend=e=>{for(const t of Array.from(e.changedTouches||[])){seen.delete(t.identifier);palms.delete(t.identifier)}const f=fing(e);if(g2){if(f.length>1)g2.b=two(f);else{if(g2.m=='z'){/* لمسة سريعة اتهزّت شوية = رجوع مش زوم */if(Date.now()-g2.t<450&&g2.mx<32){const z=g2.z;zoom(z.k,z.x,z.y,z.r);g2.m=''}else g2.m='x';settle()}g2.b=null}
 if(!f.length){const g=g2,ms=Date.now()-g.t;g2=null;dbg(e.type+' n'+g.n+' '+ms+'ms mv'+((g.mx||0)|0)+' m'+(g.m||'-'));if(!g.m&&g.n>1&&g.n<4&&ms<750){const b=$(g.n==2?'#undo':'#redo');dbg((g.n==2?'UNDO':'REDO')+(b.disabled?' empty':' ok'));if(!b.disabled)b.click();else return pop(g.n==2?(ops.length?'الخطوة اللي فاتت خلصت':'مفيش حاجة نرجعها'):'مفيش حاجة نعيدها',300,60);pop(g.n==2?'رجوع':'إعادة',300,60)}}}
 /* خط فضل معلّق بعد ما كل حاجة اترفعت */if(!e.touches.length&&pid!==null){const id=pid;setTimeout(()=>{if(pid===id)up({pointerId:id})},80)}};
stage.addEventListener('touchstart',tstart,{passive:true});stage.addEventListener('touchmove',tmove,{passive:true});for(const t of['touchend','touchcancel'])addEventListener(t,tend,{passive:true});
let wt=0;stage.addEventListener('wheel',e=>{e.preventDefault();if(pid!==null)return;stopGlide();about(e.clientX,e.clientY,e.clientX,e.clientY,Math.exp(-clamp(e.deltaY,-60,60)*.006),0);clearTimeout(wt);wt=setTimeout(settle,160)},{passive:false});
$('#fitb').onclick=()=>glide(1,0,0,0);$('#zi').onclick=()=>zstep(1);$('#zo').onclick=()=>zstep(-1);
let pid=null,lt=0,live=[],nud=null;
/* نرسم بإيه: f الصباع (والقلم شغال برضه)، p القلم بس */
const inpUI=()=>{for(const b of document.querySelectorAll('[data-inp]'))b.setAttribute('aria-pressed',b.dataset.inp==(db.inp||'f'))};inpUI();document.addEventListener('click',e=>{const b=e.target.closest('[data-inp]');if(b){db.inp=b.dataset.inp;save();inpUI()}});
const width=()=>L.s[at].w||6;/* سمك ثابت: لا ضغط القلم ولا السرعة بيغيّروه */
/* الأشكال الصغيرة: كام مربع ناقص عند الأطراف مش مشكلة */
/* نقيس اللي اترسم فعلًا، ونكمّل لوحدنا بس لو المساحة اتملت ومفيش بقع بره */
const SPILL=.14;let gt=0,gw=140;
/* الخطوة ما بتتقفلش غير لما ندوس الزرار */
const ready2=()=>{const s=L?.s[at];if(!s||!g0)return false;return s.t=='f'?pend.length>0&&g0.cov>=(fieldOf(s).area<450?.2:.5):!!g0.op};
const full=()=>ready2()&&(L.s[at].t!='f'||g0.cov>=(fieldOf(L.s[at]).m<6.5?.75:.88));
const nextBtn=()=>{const s=L?.s[at],y=ready2();$('#ok').hidden=!s;$('#ok').setAttribute('aria-disabled',!y);$('#ok').classList.toggle('go',full());$('#okt').textContent=ask2==at&&y&&!full()?'نكمّل كده':s&&doneN()+1>=mainN(L)?'خلصنا':'اللي بعدها'};
const check=()=>{const s=L.s[at];g0=grade(s,moved()?[...pend,cur]:pend,cells);gt=performance.now();nextBtn();$('#tip').textContent=g0.out>SPILL&&g0.cov>.6?'في لون خرج بره الحدود. نمسحه بالاستيكة، أو نكمّل كده':g0.cov>.3&&steady(pend)<70?'الإيد بترعش شوية. نمشي بالراحة':full()?'تمام! ندوس على الزرار لما نخلص':s.tip||'نلوّن المربعات كلها'};
/* خط: نقيس كل الضربات سوا */
const checkLine=()=>{const s=L.s[at],r=pend.length?judge(pend):null;g0=r&&!r.bad&&!r.more?{op:{i:at,pts:pend,...r}}:null;$('#tip').textContent=g0?'تمام! ندوس على الزرار لما نخلص':s.tip||'وخط كمان زيه';nextBtn();tools();ask();return r};
for(const t of['pointermove','pointerup'])addEventListener(t,e=>{if(e.pointerType=='pen'&&pid===e.pointerId)penAt=Date.now()},true);
/* الصفحة نفسها ما تكبرش وإحنا بنرسم. لو كانت مكبّرة من قبل كده نسيبها ترجع */
for(const t of['gesturestart','gesturechange','touchstart','touchmove'])$('#play').addEventListener(t,e=>{if((e.touches?.length>1||t[0]=='g')&&(visualViewport?.scale||1)<1.02&&e.cancelable)e.preventDefault()},{passive:false});
$('#play').addEventListener('dblclick',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{const pen=e.pointerType=='pen',th=e.pointerType=='touch';if(pen){penAt=Date.now();/* أول مرة نستخدم القلم: الإيد الساندة ما ترسمش */if(!db.inp){db.inp='p';save();inpUI();pop('وضع القلم: الصوابع للتكبير والرجوع',300,60,'mid')}for(const i of seen.keys())palms.add(i);g2=null;if(cur?.touch)drop()}
 if(!pen)nud=th&&db.inp=='p'&&Date.now()-penAt>4e3?[e.clientX,e.clientY]:null;/* في وضع القلم الصوابع للزوم والرجوع بس */if(pid!==null||lock||!L||!L.s[at]||e.button>0||th&&(busy()||db.inp=='p'))return;stopGlide();downAt=Date.now();e.preventDefault();const s=L.s[at],p=pos(e);
 if(s.t=='d'){const d=Math.hypot(p[0]-s.x,p[1]-s.y),T=tol()*1.5;if(d>T){pop('أقرب للعلامة',p[0],p[1],'bad');beep(170);return showGuide()}const sc=Math.round(100*(1-.6*(d/T)**1.2));rs=[];g0={op:{i:at,x:p[0],y:p[1],sc,a:sc,c:100,q:100}};beep(520);$('#tip').textContent='تمام! ندوس على الزرار لما نخلص';nextBtn();tools();return ask()}
 pid=e.pointerId;try{cv.setPointerCapture(pid)}catch{}lt=e.timeStamp;live=[];warn('');rs0=rs;rs=[];const k=s.t=='f'?tool:tool>7?0:tool;head(k);cur=[s.t=='f'?dab(s,p,k,e):[p[0],p[1],s.w*(e.pointerType=='pen'?.6:.9),k]];cur.touch=e.pointerType=='touch';cur.far=0;cur.at=[e.clientX,e.clientY];cur.src=[cur[0]];cur.raw=[cur[0]];cur.sg=softOf(s);cur.sent=0;if(mode=='memory'){clearTimeout(hintT);const g=gd.querySelector('.g');if(g)g.style.opacity=0}ask()});
cv.addEventListener('pointermove',e=>{if(nud&&e.pointerType=='touch'&&!busy()&&Math.hypot(e.clientX-nud[0],e.clientY-nud[1])>50){nud=null;pop('وضع القلم شغال. نغيّره من زرار الفرشة',300,60,'mid')}if(e.pointerId!==pid||!cur)return;if(cur.touch)cur.far=Math.max(cur.far,Math.hypot(e.clientX-cur.at[0],e.clientY-cur.at[1]));const s=L.s[at],ev=e.getCoalescedEvents?.()||[];
 for(const v of ev.length?ev:[e]){const p=pos(v),R=cur.raw,r=R[R.length-1],S=cur.src,q=S[S.length-1],d=Math.hypot(p[0]-q[0],p[1]-q[1]);
  /* حركة الإيد زي ما هي: منها بنقيس الثبات */const lag=Math.min(.35,5/(Math.hypot(p[0]-r[0],p[1]-r[1])||1)),x=p[0]-(p[0]-r[0])*lag,y=p[1]-(p[1]-r[1])*lag;if(Math.hypot(x-r[0],y-r[1])>=1.4)R.push([x,y,0,r[3]]);
  if(d<STEP)continue;const w=s.t=='s'?width(v,p,q):0,n=d/STEP|0;for(let i=1;i<=n;i++){const t=i*STEP/d,a=[q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t,q[2]+(w-q[2])*t,q[3]];S.push(s.t=='f'?dab(s,a,q[3],v,S[S.length-1]):a)}if(s.t=='s')live.push(dist(p,G));lt=v.timeStamp}
 send(soften(cur,cur.src,cur.sg));
 if(s.t=='f'&&cur[0][3]<8&&performance.now()-gt>gw){const t=performance.now();check();gw=Math.max(140,(performance.now()-t)*9)};ask()});
/* قوة التنعيم: على قد رعشة الصباع على الشاشة، وأخف في الأشكال الصغيرة عشان ملامحها ما تضيعش */
const softOf=s=>{let z;if(s.t=='f')z=Math.sqrt(fieldOf(s).area)*.34;else{let a=1e3,b=1e3,c=0,d=0;for(const q of G){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}z=Math.hypot(c-a,d-b)*.2}/* السلايدر: صفر من غير تنعيم، ومية أقوى حاجة */return clamp(z,2.5,clamp(26*600/(px||600),10,30))*(db.sm??45)/80};
/* لباقي اللاعبين: نبعت النقط بعد ما تنعم */
const send=n=>{for(;cur&&cur.sent<n;)tok(cur[cur.sent++])};
/* نقطة تلوين: كل أداة ليها عرضها */
const dab=(s,p,k,e,q)=>{if(k==8)return[p[0],p[1],0,8];const m=mulOf(size[k==9?1:0]);if(k==9)return[p[0],p[1],Math.max(8,fieldOf(s).bw*.45)*m,9];return[p[0],p[1],fillW(s,p[0],p[1],m,q),k]};
/* تنبيه الناقص: كلام كبير فوق الورقة، والحتت الناقصة نفسها بتنوّر */
document.addEventListener('pointerdown',e=>{if(e.target.closest('.tray,.bar'))warn('')});
let wnT=0;const warn=t=>{const w=$('#warn');clearTimeout(wnT);w.hidden=!t;if(!t)return;w.textContent=t;wnT=setTimeout(()=>w.hidden=true,5000)};
/* دواير حوالين البقع اللي لسه ناقصة */
const rest=f=>{const g=$('#lf');if(!g)return;f||=ask2==at;const l=cells.filter(c=>!c[2]),end=pend.length>0&&g0?.cov>.985;const ck=gd.querySelector('.g');if(ck&&mode!='memory')ck.style.opacity=pend.length&&g0?.cov>.995?0:1;if(end){g.innerHTML='';return}if(!pend.length||!f&&l.length>cells.length*.3){g.innerHTML='';return}const q=[];for(const c of l){const n=q.find(k=>Math.hypot(k[0]-c[0],k[1]-c[1])<44);n?n[2]++:q.push([c[0],c[1],1])}
 const h=(L.s[at].gs||10)*.7;g.innerHTML=(f?`<path class="mis" d="${l.map(c=>`M${c[0]-h} ${c[1]-h}h${2*h}v${2*h}h${-2*h}z`).join('')}"/>`:'')+q.sort((a,b)=>b[2]-a[2]).slice(0,f?l.length>cells.length*.25?0:12:7).map(f?c=>`<g class="mr" style="transform-origin:${c[0]}px ${c[1]}px"><circle cx="${c[0]}" cy="${c[1]}" r="30" fill="none" stroke="#fff" stroke-width="13"/><circle cx="${c[0]}" cy="${c[1]}" r="30" fill="none" stroke="#f2452d" stroke-width="7"/></g>`:c=>`<circle cx="${c[0]}" cy="${c[1]}" r="22" fill="none" stroke="#fff" stroke-width="6"/><circle cx="${c[0]}" cy="${c[1]}" r="22" fill="none" stroke="#e4607b" stroke-width="3"/>`).join('')};
/* رعشة الإيد: كل نقطة بعدت قد إيه عن نص المسافة بين اللي قبلها واللي بعدها. لفّات الزجزاج نفسها مش محسوبة */
const steady=pts=>{const v=[];for(const l0 of pts){const p=l0.raw||l0;if(p[0][3]>7)continue;const o=[];let l=null;for(const q of p)if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>=8)o.push(l=q);for(let i=2;i<o.length;i++)v.push(Math.hypot(o[i-2][0]-2*o[i-1][0]+o[i][0],o[i-2][1]-2*o[i-1][1]+o[i][1])/2)}
 if(v.length<8)return 100;v.sort((a,b)=>a-b);return Math.round(100-clamp((avg(v.slice(0,Math.ceil(v.length*.7)))-.7)*32,0,80))};
const endFill=()=>{if(L.s[at].t!='f'){const o=g0.op,l=o.pts?.[o.pts.length-1],e=l?l[l.length-1]:[o.x,o.y-50];return commit(o,e[0],e[1])}const pts=cur?[...pend,cur]:pend,l=pts[pts.length-1],p=l[l.length-1],g=grade(L.s[at],pts),a=100*clamp(1-g.out*1.6,0,1),c=100*g.cov,q=steady(pts),sc=Math.round(clamp(a*.65+c*.35-(c<90?(90-c)*.5:0)-(100-q)*.6,0,100));pid=null;commit({i:at,pts,sc,a,c,q},p[0],p[1])};
const fresh=()=>{wet();check();rest();tools();ask()};
const up=e=>{if(e.pointerId!==pid)return;pid=null;if(!cur)return;if(!moved()&&!dotOk(L.s[at],cur[0]))return drop();send(cur.length);const s=L.s[at],p=cur[cur.length-1],stroke=cur;cur=null;
 if(e.type=='pointercancel'){if(s.t=='f'){pend.push(stroke);fresh()}return ask()}
 if(s.t=='f'){if(stroke[0][3]==8&&stroke.length<4)return ask();pend.push(stroke);return fresh()}
 if(stroke.length<3){log('u');return ask()}pend.push(stroke);const r=checkLine();
 if(r.bad){pend.pop();log('u');pop('بعيد شوية، نجرّب تاني',p[0],p[1],'bad');beep(170,0,.2);showGuide();checkLine()}
 else if(r.more){pop('نكمّل الباقي',p[0],p[1],'mid');showGuide()}else beep(520)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

/* ---- تنقّل ---- */
let rq=0;const ready=(l,f)=>{const my=++rq;$('#wt').textContent='بنجهّز الرسمة';$('#wait').showModal();loadPro(l).then(()=>{if(my==rq){$('#wait').close();f()}},()=>{if(my==rq)$('#wt').textContent='الرسمة ما اتحمّلتش. نتأكد من النت ونجرّب تاني.'})};
const start=(id,m,keep,keepP,keepC)=>{const l0=LESSONS.find(l=>l.id==id);if(!l0.s)return ready(l0,()=>start(id,m,keep,keepP,keepC));L=LESSONS.find(l=>l.id==id);mode=m;uncolor(L);for(const[i,c,v]of keepC||[])if(L.s[i])paint(i,c,v);ops=keep||[];rs=[];at=ops.length;if(!keepP)leave();flash=null;lock=false;token++;$('#lname').textContent=duel?`${L.name}: اللاعب ${duel.r.length?'التاني':'الأول'}`:L.name;$('#mem').setAttribute('aria-pressed',mode=='memory');$('#mem').hidden=!!P;g2=null;pid=null;cancelAnimationFrame(zg);zt=null;zoom(1,0,0,0);zui();sharp();$('#who').hidden=!P;$('#pop').innerHTML='';view('play');fit();step()};
const record=(sc)=>{const b=db.best[L.id],t=dayNo();if(!b||sc>=b.s)db.best[L.id]={s:sc,img:shot(L,ops,280,'image/jpeg',.82).url};db.log=[...db.log,sc].slice(-60);if(!db.days.includes(t))db.days=[...db.days,t].slice(-400);save()};
const finish=()=>{lock=true;const my=token;setTimeout(()=>{if(my!=token)return;const sc=score(),big=shot(L,ops,900);
 [523,659,784,1046].forEach((f,i)=>beep(f,i*.09,.25));
 if(duel){duel.r.push({sc,url:big.url});if(duel.r.length<2){$('#dn').textContent=`اللاعب الأول جاب ${pc(sc)}`;L&&$('#next2').showModal();return}
  const[a,b]=duel.r;$('#solo').hidden=true;$('#vs').hidden=false;$('#vst').textContent=a.sc==b.sc?'تعادل!':`اللاعب ${a.sc>b.sc?'الأول':'التاني'} كسب`;
  $('#duo').innerHTML=duel.r.map((r,i)=>`<div><img class="shot" src="${r.url}" alt="رسمة اللاعب ${i?'التاني':'الأول'}"><b>اللاعب ${i?'التاني':'الأول'}، ${pc(r.sc)}</b></div>`).join('');return view('res')}
 const old=db.best[L.id]?.s,mine=ops.some(o=>!o.remote);if(mine)record(sc);$('#with').hidden=!P;if(P){P.done=1;$('#with').textContent='رسمناها سوا: '+[...P.seen.values()].join('، ')}last={l:L,ops,k:big.k};$('#rsb').disabled=false;$('#rept').textContent='نشوفها بتترسم';$('#rst').hidden=false;$('.nte').hidden=!mine;$('#solo').hidden=false;$('#vs').hidden=true;
 const c=$('#rc');c.width=c.height=900;{const x=c.getContext('2d');x.scale(1.5,1.5);paintAll(x,L,ops,true)}$('#rnm').textContent=L.name;
 $('#rs').textContent=mine?pc(sc):'—';$('#rst').innerHTML=starI(starsOf(sc));$('#rst').setAttribute('aria-label',`${starsOf(sc)} من 3 نجوم`);
 $('#rt').textContent=old!=null&&sc>old?'رقم جديد!':sc>=88?'إيد فنان':sc>=75?'شغل حلو':sc>=60?'ماشيين صح':'محتاجة إعادة';
 const real=ops.filter(o=>!o.remote&&!o.auto&&!L.s[o.i].aux),ln=real.filter(o=>L.s[o.i].t=='s'),fl=real.filter(o=>L.s[o.i].t=='f');
 $('#qs').innerHTML=[ln.length&&['دقة الخط',avg(ln.map(o=>o.a))],['ثبات الإيد',avg([...ln,...fl].map(o=>o.q??100))],fl.length&&['جوه الحدود',avg(fl.map(o=>o.a))],fl.length&&['ملو المساحة',avg(fl.map(o=>o.c))]].filter(Boolean).map(([n,v])=>`<div><span>${n}</span><u><s style="width:${clamp(v,0,100)}%"></s></u><b>${pc(v)}</b></div>`).join('');
 view('res')},calm?200:900)};
const replay=()=>{if(!last)return;if(last.cb)return CB.replay();const my=++token,c=$('#rc').getContext('2d'),{l,ops:o}=last;const frames=[];o.forEach((p,i)=>{if(p.pts){const n=p.pts.reduce((a,b)=>a+b.length,0),st=Math.max(4,Math.ceil(n/14));for(let k=st;k<n;k+=st)frames.push([i,k])}frames.push([i,1e9])});let f=0;
 const go=()=>{if(my!=token)return;const[i,k]=frames[f],part=[];let left=k;for(const s of o[i].pts||[]){if(left<=0)break;part.push(s.slice(0,left));left-=s.length}
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,900,900);c.scale(1.5,1.5);paintAll(c,l,[...o.slice(0,i),k==1e9?o[i]:{...o[i],pts:part}],f==frames.length-1);if(++f<frames.length)requestAnimationFrame(go)};go()};

/* ---- الشاشات: دخول، رئيسية، أفاتار، معرض الرسم، معرض التلوين، رسوماتي، مستوانا ---- */
let cat='',ccat='',ch='';db.cbn??={};
const FIRST=['teacup','jelly','ramen','whale','icecream','kite','sheep','fanous','horse'],ALL=[...FIRST.map(i=>LESSONS.find(l=>l.id==i)),...LESSONS.filter(l=>!FIRST.includes(l.id))];
const SEC=[['','الكل','on'],['food','أكل','yellow'],['egypt','مصر','coral'],['days','مناسبات','purple'],['cute','كيوت','green']],CATN={winter:'شتويات',fantasy:'فانتازيا',beauty:'جمالات',happiness:'انبساط',relax:'روقان',mystery:'فزّورة',pixel:'بيكسلات',animals:'جنينة الحيوانات',mandalas:'ماندالات',interiors:'ديكورات',nature:'خضرة ومية',birds:'عصافير',flowers:'ورد وفل',characters:'كاراكترات',food:'أكيلة',dragons:'تنانين',hobbies:'مزاجات'},/* الكاتوجري يظهر أول ما يبقى فيه لوحة */CSEC=[['','الكل','on'],...Object.entries(CATN).filter(([k])=>CBN.some(q=>q.c.includes(k))).map(([k,n],i)=>[k,n,['purple','coral','pink','yellow','green'][i%5]])];
const EXTRA={fanous:['days','egypt'],doll:['egypt'],teacup:['cute'],koshari:['food','egypt'],tea:['food','egypt'],icecream:['food','cute']},inCat=(l,k)=>!k||(EXTRA[l.id]||[{kawaii:'food',food:'food',folk:'egypt',egypt:'egypt',days:'days'}[l.c]||'cute']).includes(k);
const tabsUI=(el,a,k)=>{$(el).innerHTML=a.map(([i,n,c])=>`<button data-k="${i}" class="tab t-${c}" aria-pressed="${i==k}"><span>${n}</span></button>`).join('')};
const card=l=>{const b=db.best[l.id];return`<button class="les card" data-go="${l.id}"><span class="pic" style="background:${BG[l.id]}"><img loading="lazy" src="${b?b.img:l.img}" alt=""></span><b>${l.name}</b>${b?`<span class="sts" role="img" aria-label="${starsOf(b.s)} من 3 نجوم">${starI(starsOf(b.s))}</span>`:'<small>لسه ماترسمتش</small>'}</button>`};
const cState=q=>{const s=db.cbn[q.id];return!s?.d?.length?0:s.t?1:Math.min(.99,s.d.length/q.n)};
const ccard=q=>{const k=cState(q);return`<button class="card cb" data-cb="${q.id}"><span class="pic"><img loading="lazy" src="cbn/${q.id}${k==1||q.a?'-c':''}.webp" alt=""></span>${q.nw&&!k?'<em><img src="ui/cbn-badge-new-blank.webp" alt=""><i>جديد</i></em>':''}<b>${q.name}</b><small>${k==1?'خلّصناها':k?`لوّنّا ${pc(k*100)}`:`${['','سهلة','متوسطة','صعبة أوي'][q.lv]}، ${ar(q.n)} حتة`}</small></button>`};
const say=()=>{const m=$('#chm');m.hidden=!ch;m.textContent={memory:'نختار رسمة. الخط هيظهر شوية ويختفي، ونكمّل من الذاكرة',duel:'نختار رسمة. كل لاعب يرسمها، والأدق يكسب'}[ch]||'';for(const b of $('#chs').querySelectorAll('[data-ch]'))b.setAttribute('aria-pressed',b.dataset.ch==ch)};
const avImg=(bg=1)=>AVA.svg(db.av?.v==2?db.av:AVA.fix(db.av),bg);
/* ما نعيدش بناء القايمة لو ما اتغيرتش */const put=(e,h)=>{if(e.h0!==h){e.h0=h;e.innerHTML=h}};
const list=()=>{tabsUI('#chips',SEC,cat);put($('#courses'),ALL.filter(l=>inCat(l,cat)).map(card).join(''));say()};
const clist=()=>{const sl=$('#ctabs').scrollLeft;tabsUI('#ctabs',CSEC,ccat);$('#ctabs').scrollLeft=sl;put($('#cgrid'),CBN.filter(q=>!ccat||q.c.includes(ccat)).map(ccard).join(''));const A=CBN.filter(q=>q.a),d=A[dayNo()%A.length];$('#cday').dataset.cb=d.id;$('#cdi').src=`cbn/${d.id}${d.a||cState(d)==1?'-c':''}.webp`};
const mine=()=>{const h=CBN.filter(q=>cState(q)).map(ccard).join('')+ALL.filter(l=>db.best[l.id]).map(card).join('');put($('#mgrid'),h);$('#none').hidden=!!h};
const level=()=>{const b=Object.values(db.best),lg=db.log.slice(-12);put($('#lav'),avImg());$('#lva').textContent=lg.length?pc(avg(lg)):'—';$('#lvd').textContent=ar(LESSONS.filter(l=>db.best[l.id]).length);$('#lvn').textContent=ar(LESSONS.length);{const n=CBN.filter(q=>cState(q)==1).length;$('#lvc').parentNode.hidden=!n;$('#lvc').textContent=ar(n)}$('#lvm').textContent=ar(CBN.length);$('#lvst').textContent=ar(b.reduce((a,x)=>a+starsOf(x.s),0));
 $('#bars').innerHTML=lg.map(v=>`<i style="height:${Math.max(4,v*.78)}%"><span>${ar(v)}</span></i>`).join('');$('#bars').hidden=!lg.length;$('#bn').textContent=lg.length?'الأحدث على الشمال':'أول رسمة هتبدأ الرسم البياني هنا.'};
const top0=()=>{const n=LESSONS.length,d=LESSONS.filter(l=>db.best[l.id]).length;$('#hbt').textContent=`خلصنا ${ar(d)} رسمة من ${ar(n)}`;$('#hb').style.width=d/n*100+'%';$('#hbp').style.setProperty('--p',d/n);put($('#hav'),avImg())};
const go=v=>{({home:top0,sec:list,cbn:clist,mine,lvl:level,avatar:()=>avUI()})[v]?.();view(v)};
const home=(v='sec')=>{leave();uncolor(L);palOpen(false);L=null;duel=null;token++;clearTimeout(hintT);$('#dname').textContent=day().name;$('#daily').dataset.go=day().id;go(v)},day=()=>LESSONS[dayNo()%LESSONS.length];
$('#nav').onclick=e=>{const b=e.target.closest('[data-t]');if(b)go(b.dataset.t)};
$('#s1').onclick=$('#na').onclick=()=>{ch='';go('sec')};$('#s2').onclick=()=>go('cbn');$('#bk').onclick=()=>{ch='';go('home')};$('#cbk').onclick=()=>go('home');
$('#chips').onclick=e=>{const b=e.target.closest('[data-k]');if(b){cat=b.dataset.k;list();$('#chips [aria-pressed=true]').focus({preventScroll:true})}};
$('#ctabs').onclick=e=>{const b=e.target.closest('[data-k]');if(b){ccat=b.dataset.k;clist();$('#ctabs [aria-pressed=true]').focus({preventScroll:true});$('#ctabs [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})}};
$('#live').hidden=true;$('#chs').onclick=e=>{const b=e.target.closest('[data-ch]');if(!b)return;if(b.dataset.ch=='duel'&&!$('#live').hidden&&ch!='duel'){tick();return $('#two').showModal()}ch=ch==b.dataset.ch?'':b.dataset.ch;say()};
$('#twd').onclick=()=>{$('#two').close();ch='duel';say()};$('#twc').onclick=()=>$('#two').close();
/* بحث واحد في القسمين */
const nrm=t=>t.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي'),find=()=>{const q=nrm($('#q').value.trim()),h=q?ALL.filter(l=>nrm(l.name+' '+COURSES.find(c=>c.id==l.c).name).includes(q)).map(card).join('')+CBN.filter(l=>nrm(l.name).includes(q)).map(ccard).join(''):'';$('#fgrid').innerHTML=h;$('#fno').hidden=!q||!!h};
for(const i of['#hs','#sb','#csb'])$(i).onclick=()=>{$('#q').value='';find();$('#find').showModal();$('#q').focus()};$('#q').oninput=find;$('#fdc').onclick=()=>$('#find').close();
$('#rsb').onclick=()=>{$('#rt').textContent=last.cb?last.q.name:$('#rt').textContent;if(last.cb)$('#qs').innerHTML='';$('#det').showModal()};$('#dtc').onclick=()=>$('#det').close();
/* الدخول: الحسابات محتاجة سيرفر، فلحد ما يجهز بنقول الحقيقة */
const enter=()=>{db.in=1;save();db.av?go('home'):go('avatar')};$('#guest').onclick=enter;
$('#login').addEventListener('click',e=>{const b=e.target.closest('[data-in]');if(b)$('#inm').textContent=`الدخول بحساب ${b.dataset.in} لسه بيجهز. نلعب دلوقتي من غير حساب، ورسوماتنا محفوظة على الجهاز`.replace('بحساب الإيميل','بالإيميل')});
/* ---- الأفاتار ---- */
let avT='hair',avB='home';const AVT=[['hair','الشعر','on'],['face','الوش','yellow'],['top','اللبس','coral'],['ex','إضافات','purple'],['bg','الخلفية','green']];
/* الشكل يظهر كامل مرة واحدة، مش طبقة طبقة */
const got0=new Set,whole=el=>{for(const v of el.querySelectorAll('svg')){const h=[...v.querySelectorAll('image')].map(i=>i.getAttribute('href')).filter(u=>!got0.has(u));if(!h.length)continue;v.style.opacity=0;Promise.allSettled(h.map(u=>{const i=new Image;i.src=u;return i.decode().then(()=>got0.add(u))})).then(()=>v.style.opacity='')}};
const R8=[0,1,2,3,4,5,6,7],avUI=()=>{const o=db.av=AVA.fix(db.av),sw=(k,a,l)=>`<div class="swr"><b>${l}</b><span role="group" aria-label="${l}">${a.map((c,n)=>`<button data-a="${k}" data-v="${n}" style="background:${c}" aria-label="${l} ${ar(n+1)}" aria-pressed="${o[k]===n}"></button>`).join('')}</span></div>`,g=(k,a,x=v=>v)=>`<div class="avg">${a.map((v,n)=>`<button data-a="${k}" data-v="${v}" aria-label="اختيار ${ar(n+1)}" aria-pressed="${(o[k]??-1)===x(v)}">${k=='x'&&v>=0&&v!=2?AVA.item(v):AVA.svg({...o,[k]:x(v)<0?null:x(v)},k=='bg',k=='t'?'90 175 380 380':v==2&&k=='x'?'130 180 300 300':'')}</button>`).join('')}</div>`;
 tabsUI('#avt',AVT,avT);$('#avi').innerHTML=avImg();
 $('#avo').innerHTML={hair:()=>sw('sk',AVA.skin,'لون البشرة')+sw('hc',o.hr==7?AVA.scarf:AVA.hair,o.hr==7?'لون الطرحة':'لون الشعر')+g('hr',R8),face:()=>sw('sk',AVA.skin,'لون البشرة')+g('f',R8.slice(0,6)),top:()=>g('t',R8),ex:()=>g('x',[-1,...R8.slice(0,6)]),bg:()=>g('bg',R8,v=>AVA.bgs[v])}[avT]();whole($('#avatar'))};
$('#avt').onclick=e=>{const b=e.target.closest('[data-k]');if(b){avT=b.dataset.k;avUI();$('#avt [aria-pressed=true]').focus({preventScroll:true})}};
$('#avo').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const k=b.dataset.a,v=+b.dataset.v;db.av[k]=k=='bg'?AVA.bgs[v]:v<0?null:v;save();avUI();$(`#avo [data-a="${k}"][data-v="${v}"]`)?.focus({preventScroll:true})};
for(const i of['#hav','#lav'])$(i).onclick=()=>{avB=i=='#lav'?'lvl':'home';go('avatar')};$('#avb').onclick=$('#avok').onclick=()=>{save();go(avB)};
const boot=()=>db.in||db.best&&Object.keys(db.best).length&&(db.in=1)?home('home'):view('login');

/* ---- تلوين بالأرقام ----
 it = طبقات: [لون، شكل] أو [-تخانة، خط]. L = مكان كل رقم. F = حتت صغيرة بتتلوّن مع حتة أكبر من نفس اللون */
window.CBNP=(id,d)=>Object.assign(CBN.find(q=>q.id==id),d,{p:d.it.map(i=>new Path2D(i[1])),h:d.h||1000,big:d.it.flatMap((i,n)=>i[0]>=0&&d.F[n]==null?[n]:[])});
const CB=(()=>{const S=$('#ps'),G=S.getContext('2d'),B=document.createElement('canvas'),BS=1.5,pt=new Map;let q=null,st=null,cur=0,V={k:1,x:500,y:500},u0=.6,W=1,H=1,D=1,rf=0,mv=0,mx=0,pv=null,an=0,mt=0,sharp=0,move=0,hot=null;
 const load=q=>q.p?Promise.resolve():q.w??=new Promise((ok,no)=>{const e=document.createElement('script');e.src=`cbn/${q.id}.js`;e.onload=ok;e.onerror=()=>{q.w=null;e.remove();no()};document.head.append(e)});
 const lum=c=>{const[r,g,b]=rgb(c);return r*.3+g*.59+b*.11},left=c=>q.big.filter(n=>q.it[n][0]==c&&!st.s.has(n)),kids=n=>[n,...Object.keys(q.F).filter(k=>q.F[k]==n).map(Number)];
 const msg=(t,ms=1900)=>{const m=$('#pmsg');m.textContent=t;m.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>m.classList.remove('on'),ms)};
 /* الرسم على كانفاس. وقت الحركة بنعرض صورة جاهزة من الصفحة (B)، ولما الإيد تقف بنرسمها حادة. كده 1600 حتة تفضل سريعة */
 const Z=()=>q.a?14:8,INK='#2b1a12',/* الأماكن المطلوبة: مربعات رمادي بمقاس ثابت على الشاشة، عشان ما تتلخبطش مع لون من الرسمة */TINT=(()=>{const t=document.createElement('canvas');t.width=t.height=16;const c=t.getContext('2d');c.fillStyle='#d8d8d8';c.fillRect(0,0,16,16);c.fillStyle='#9c9c9c';c.fillRect(0,0,8,8);c.fillRect(8,8,8,8);return G.createPattern(t,'repeat')})(),tint=u=>TINT.setTransform(new DOMMatrix().scale(.6/u)),grp=n=>q.F[n]??n;
 const shape=(c,n,px,f)=>{const i=q.it[n],p=q.p[n];if(i[0]<0){c.strokeStyle=INK;c.lineWidth=-i[0];return c.stroke(p)}const d=st.s.has(grp(n));c.fillStyle=f||(d?q.pal[i[0]]:i[0]==cur?TINT:'#fff');c.fill(p);if(!q.a){c.strokeStyle=INK;c.lineWidth=3}else if(d){c.strokeStyle=c.fillStyle;c.lineWidth=.8}else{c.strokeStyle='#7d6a5e';c.lineWidth=Math.min(1.6,1.1/px)}c.stroke(p)};
 const page=(c,px,v)=>{tint(c==G?px:u0);c.lineJoin=c.lineCap='round';const see=n=>!v||!q.b||!(q.b[n*4]>v[2]||q.b[n*4+1]>v[3]||q.b[n*4+2]<v[0]||q.b[n*4+3]<v[1]),two=q.a?[0,1]:[2];for(const t of two)for(let n=0;n<q.it.length;n++)if((t==2||st.s.has(n)==!!t)&&see(n))shape(c,n,px)};
 const base=()=>{B.width=1000*BS;B.height=q.h*BS;const c=B.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,B.width,B.height);c.scale(BS,BS);page(c,BS)};
 const draw=()=>{rf=0;if(!q?.p)return;const u=u0*V.k,w=W/u,h=H/u,c=(v,s,z)=>s>=z+60?z/2:clamp(v,s/2-30,z+30-s/2);V.x=c(V.x,w,1000);V.y=c(V.y,h,q.h);const x0=V.x-w/2,y0=V.y-h/2,v=[x0,y0,x0+w,y0+h],d=u*D;$('#pfit').hidden=V.k<1.03;
  G.setTransform(1,0,0,1,0,0);G.fillStyle='#fff';G.fillRect(0,0,S.width,S.height);G.setTransform(d,0,0,d,-x0*d,-y0*d);
  let few=0;if(q.b)for(let n=0;n<q.it.length&&few<260;n++)few+=q.b[n*4]<v[2]&&q.b[n*4+1]<v[3]&&q.b[n*4+2]>v[0]&&q.b[n*4+3]>v[1];
  if(move&&few>=260)G.drawImage(B,0,0,1000,q.h);else page(G,u,v);
  if(hot){const t=performance.now()-hot.t;if(t<1650){if(Math.sin(t/88)>0)for(const k of kids(hot.n))shape(G,k,u,'#7d7d7d');ask()}else hot=null}
  G.textAlign='center';G.textBaseline='middle';let f0=0,c0='';const T=[];for(const l of q.L){const f=Math.min(l[3]*u,34);if(f<5.5||l[1]<v[0]||l[1]>v[2]||l[2]<v[1]||l[2]>v[3]||st.s.has(l[0]))continue;T.push([Math.round(f),l])}T.sort((a,b)=>a[0]-b[0]);
  G.setTransform(D,0,0,D,0,0);for(const[f,l]of T){const i=q.it[l[0]][0],C=i==cur?'#4a2b18':'#7a5c49';if(f!=f0){f0=f;G.font=`700 ${f}px "Baloo Bhaijaan 2",Cairo,sans-serif`}if(C!=c0)G.fillStyle=c0=C;G.fillText(ar(i+1),(l[1]-x0)*u,(l[2]-y0)*u+f*.06)}};
 const ask=()=>{rf||=requestAnimationFrame(draw)},go2=()=>{move=1;ask();clearTimeout(sharp);sharp=setTimeout(()=>{move=0;ask()},110)};
 const fit=()=>{if(vw!='paint')return;const r=$('#sheet').getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;D=Math.min(2,devicePixelRatio||1);S.width=W*D;S.height=H*D;const h=q?.h||1000;u0=Math.min((W-Math.min(W*.05,20))/1000,(H-Math.min(H*.05,20))/h);if(q?.p)draw()};new ResizeObserver(fit).observe($('#sheet'));
 const fly=(k,x,y)=>{cancelAnimationFrame(an);const a={...V},t0=performance.now(),D=calm?1:380,f=t=>{const e=1-(1-clamp((t-t0)/D,0,1))**3;V.k=a.k*(k/a.k)**e;V.x=a.x+(x-a.x)*e;V.y=a.y+(y-a.y)*e;go2();if(e<1)an=requestAnimationFrame(f)};an=requestAnimationFrame(f)};
 const sws=()=>{$('#psw').innerHTML=q.pal.map((c,i)=>{const d=!left(i).length;return`<button data-c="${i}" class="${lum(c)>165?'lt':''}" style="--c:${c}" aria-pressed="${i==cur}" aria-label="لون رقم ${ar(i+1)}${d?'، خلص':''}"><svg viewBox="0 0 130 40" aria-hidden="true"><path d="M0 40C28 40 28 3 65 3C102 3 102 40 130 40"/></svg><i>${d?'<img src="ui/cbn-done-check.webp" alt="">':ar(i+1)}</i></button>`}).join('');$('#psw [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})};
 const pick=c=>{cur=c;base();ask();sws()};
 /* الحتة بتتلوّن بنعومة فوق الصورة الحالية، من غير ما نعيد رسم الصفحة كلها */
 const put=n=>{if(!q.a){base();return ask()}const c=B.getContext('2d');c.lineJoin='round';shape(c,n,BS);let i=calm?5:0;const f=()=>{if(vw!='paint')return;if(++i>5||move||rf)return ask();const u=u0*V.k*D;G.setTransform(u,0,0,u,W*D/2-V.x*u,H*D/2-V.y*u);G.lineJoin='round';G.globalAlpha=.4;shape(G,n,u);G.globalAlpha=1;requestAnimationFrame(f)};f()};
 const rcFit=c=>{c.width=c.height=900;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,900,900);const k=q.a?900/q.h:.9;x.setTransform(k,0,0,k,q.a?(900-1000*k)/2:0,0);x.lineJoin=x.lineCap='round';return x};
 const paintCtx=(c,s,only)=>{const one=n=>{const i=q.it[n];if(i[0]<0){c.strokeStyle=INK;c.lineWidth=-i[0];return c.stroke(q.p[n])}const d=s.has(grp(n));c.fillStyle=d?q.pal[i[0]]:'#fff';c.fill(q.p[n]);c.strokeStyle=q.a?d?c.fillStyle:'#b9aaa0':INK;c.lineWidth=q.a?.8:3;c.stroke(q.p[n])};if(only&&q.a)return only.forEach(one);for(let n=0;n<q.it.length;n++)one(n)};
 const done=()=>{const c=$('#rc');paintCtx(rcFit(c),st.s);last={cb:1,q,l:{id:q.id},k:c};$('#rnm').textContent=q.name;$('#rs').textContent=pc(100);$('#rst').hidden=true;$('.nte').hidden=false;$('#with').hidden=true;$('#rept').textContent='نشوفها بتتلوّن';$('#solo').hidden=false;$('#vs').hidden=true;view('res')};
 const fill=n=>{st.s.add(n);st.d.push(n);put(n);beep(520+q.it[n][0]*28,0,.12);const l=left(cur).length;if(st.s.size>=q.big.length){st.t=Date.now();[523,659,784,1046].forEach((f,i)=>beep(f,i*.09,.25));const my=token;setTimeout(()=>my==token&&vw=='paint'&&done(),calm?200:800)}else if(!l){beep(780,.1,.2);msg(`رقم ${ar(cur+1)} خلص، نختار لون تاني`)}keep();sws()};
 const keep=()=>{db.cbn[q.id]={d:st.d,h:st.h,...st.t&&{t:st.t}};save()};
 const at=(x,y)=>{for(let n=q.it.length-1;n>=0;n--)if(q.it[n][0]>=0&&(!q.b||q.b[n*4]<=x&&q.b[n*4+1]<=y&&q.b[n*4+2]>=x&&q.b[n*4+3]>=y)&&scratch.isPointInPath(q.p[n],x,y))return q.F[n]??n;return-1};
 const tap=(cx,cy)=>{const r=$('#sheet').getBoundingClientRect(),u=u0*V.k,x=V.x+(cx-r.left-W/2)/u,y=V.y+(cy-r.top-H/2)/u,ok=n=>n>=0&&q.it[n][0]==cur&&!st.s.has(n);scratch.setTransform(1,0,0,1,0,0);let n=at(x,y);
  /* الحتة صغيرة والصباع كبير: ندوّر حوالين اللمسة */if(!ok(n))for(const R of[7,14])for(let a=0;a<8;a++){const m=at(x+Math.cos(a*.785)*R/u,y+Math.sin(a*.785)*R/u);if(ok(m)){n=m;break}}
  if(ok(n))return fill(n);if(n<0||st.s.has(n))return;beep(170)};
 S.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();cancelAnimationFrame(an);try{S.setPointerCapture(e.pointerId)}catch{}if(!pt.size){mv=0;mx=0}pt.set(e.pointerId,[e.clientX,e.clientY]);mx=Math.max(mx,pt.size);pv=null});
 S.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];if(pt.size==1){mv+=Math.hypot(dx,dy);if(mv<10&&mx==1)return pt.set(e.pointerId,[e.clientX,e.clientY]);if(V.k>1.03){const u=u0*V.k;V.x-=dx/u;V.y-=dy/u;go2()}}pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size==2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pv)zoomAt(c,d/pv.d,c[0]-pv.c[0],c[1]-pv.c[1]);pv={d,c}}});
 const zoomAt=(c,f,dx=0,dy=0)=>{const r=$('#sheet').getBoundingClientRect(),X=c[0]-dx-r.left-W/2,Y=c[1]-dy-r.top-H/2,u=u0*V.k,px=V.x+X/u,py=V.y+Y/u;V.k=clamp(V.k*f,1,Z());const n=u0*V.k;V.x=px-(X+dx)/n;V.y=py-(Y+dy)/n;go2()};
 const end=e=>{if(!pt.delete(e.pointerId))return;pv=null;if(!pt.size&&mx==1&&mv<10&&e.type=='pointerup')tap(e.clientX,e.clientY)};for(const t of['pointerup','pointercancel'])S.addEventListener(t,end);
 $('#sheet').addEventListener('wheel',e=>{e.preventDefault();zoomAt([e.clientX,e.clientY],Math.exp(-clamp(e.deltaY,-60,60)*.006))},{passive:false});for(const t of['gesturestart','touchmove'])$('#paint').addEventListener(t,e=>{if(!e.target.closest('#psw')&&e.cancelable)e.preventDefault()},{passive:false});
 $('#pfit').onclick=()=>fly(1,500,q.h/2);$('#pbk').onclick=()=>go('cbn');
 $('#psw').onclick=e=>{const b=e.target.closest('[data-c]');if(b)pick(+b.dataset.c)};
 $('#phint').onclick=()=>{if(!st.h)return msg('التلميحات خلصت في الرسمة دي');if(!left(cur).length){const c=q.pal.findIndex((_,i)=>left(i).length);if(c<0)return;pick(c)}const l=q.L.filter(t=>q.it[t[0]][0]==cur&&!st.s.has(t[0])).sort((a,b)=>a[3]-b[3])[0];st.h--;$('#phn').textContent=ar(st.h);keep();fly(clamp(26/(l[3]*u0),1.8,q.a?11:5),l[1],l[2]);hot={n:l[0],t:performance.now()+(calm?0:380)};msg(`هنا رقم ${ar(cur+1)}`)};
 const open=(id,anew)=>{q=CBN.find(x=>x.id==id);if(!q.p){const my=++rq;$('#wt').textContent='بنجهّز الصفحة';$('#wait').showModal();return load(q).then(()=>{if(my==rq){$('#wait').close();open(id,anew)}},()=>{if(my==rq)$('#wt').textContent='الصفحة ما اتحمّلتش. نتأكد من النت ونجرّب تاني.'})}
  if(anew)delete db.cbn[id];const o=db.cbn[id]||{},d=(o.d||[]).filter(n=>q.big.includes(n));st={d,s:new Set(d),h:o.h??(q.a?[3,3,6,12][q.lv]:3),t:o.t};token++;if(st.s.size>=q.big.length)return done();
  $('#pnm').textContent=q.name;$('#phn').textContent=ar(st.h);V={k:1,x:500,y:q.h/2};pt.clear();hot=null;move=0;view('paint');fit();pick(Math.max(0,q.pal.findIndex((_,i)=>left(i).length)))};
 const replay=()=>{const my=++token,s=new Set,c=rcFit($('#rc')),D=[...st.d],n=Math.max(1,Math.ceil(D.length/160));if(q.a)paintCtx(c,s);const f=()=>{if(my!=token||vw!='res')return;const a=D.splice(0,n);a.forEach(x=>s.add(x));paintCtx(c,s,a);if(D.length)requestAnimationFrame(f)};f()};
 S.spot=()=>{const u=u0*V.k,r=S.getBoundingClientRect(),l=q.L.find(l=>q.it[l[0]][0]==cur&&!st.s.has(l[0]));return l&&[r.left+W/2+(l[1]-V.x)*u,r.top+H/2+(l[2]-V.y)*u]};return{open,replay,again:()=>open(q.id,1)}})();
/* ---- الرسم الجماعي ----
 الجلسة محسوبة من الساعة، فكل اللي فاتحين اللعبة بيشوفوا نفس اللوحة من غير سيرفر.
 كل لاعب بيحجز شكل، وحالته كلها في presence، وعدد الخطوات اللي خلصت بيتدمج بالأكبر. */
const SLOT=8*60e3,SC=LESSONS.filter(l=>l.names),slot=()=>Math.floor(Date.now()/SLOT),scOf=n=>SC[n%SC.length];
const COL=['#f2452d','#2f9fe0','#2f9a5b','#b93fc6','#e08a00','#d6336c'];
db.nick??='رسّام '+ar(1+Math.random()*98);db.bots??=true;
let room=null,rounds={},shown=-1;
const stepsOf=o=>L.s.flatMap((s,i)=>s.o==o?[i]:[]),nObj=()=>L.names.length,left=o=>(P.dn[o]||0)<stepsOf(o).length;
const others=()=>[...P.R.values()].filter(r=>Date.now()-r.at<25e3);
const claim=()=>{if(P.ob==null||!left(P.ob)){const used=new Set([...others().map(r=>r.ob),...P.bots.map(b=>b.o)]),free=[...Array(nObj()).keys()].filter(o=>left(o)&&!used.has(o));P.ob=free.length?free[(P.first??=Math.floor(Math.random()*free.length))%free.length]:null;P.ct=Date.now()}
 at=P.ob==null?-1:stepsOf(P.ob)[P.dn[P.ob]||0];P.q=[]};
const code=v=>clamp(Math.round(v)+100,0,1023).toString(32).padStart(2,'0');
const head=k=>{if(P)P.q.push(';'+k+size[k==9?1:0].toString(32)+';')};
const tok=p=>{if(!P)return;P.q.push(code(p[0])+code(p[1]));P.x=Math.round(p[0]);P.y=Math.round(p[1]);pub()};
const pub=()=>{if(!P)return;if(room)room.presence({k:P.key,n:db.nick,c:P.c,x:P.x,y:P.y,ob:P.ob,ct:P.ct,bo:P.bots.map(b=>b.o),m:ops.filter(o=>!o.remote).length,dn:{...P.dn},cl:colOut()||null,i:at,o:Math.max(0,P.q.length-600),q:P.q.slice(-600).join('')}).catch(()=>{})};
const leave=()=>{if(!P)return;clearInterval(P.iv);P=null;$('#curs').textContent='';room?.presence({k:null,ob:null,dn:null,q:null,bo:null,cl:null}).catch(()=>{})};
/* خطوة خلصها حد تاني */
const gain=(i,strokes)=>{if(ops.some(o=>o.i==i))return;const s=L.s[i];if(s.t=='s')return ops.push({i,remote:1,auto:1});
 ops.push({i,remote:1,pts:strokes||[],x:s.x,y:s.y,clean:s.t=='f'&&(!strokes?.length||grade(s,strokes).cov<.5)})};
/* سجل الرسم: ;نوع مقاس; بداية خط، ;u0; تراجع، ;y0; إعادة */
const seg=(tk,s)=>{const out=[],un=[];let c=null,k=0,m=1;for(const t of tk){if(t[0]==';'){c=null;if(t[1]=='u'){if(out.length)un.push(out.pop())}else if(t[1]=='y'){if(un.length)out.push(un.pop())}else{k=/[0-689]/.test(t[1])?+t[1]:0;m=mulOf(parseInt(t[2],32)||0);un.length=0}continue}
  const x=parseInt(t.slice(0,2),32)-100,y=parseInt(t.slice(2),32)-100;if(!(x>=-100&&y>=-100))continue;const q=c?.[c.length-1];if(!c)out.push(c=[]);
  c.push([x,y,s.t!='f'?s.w:k==9?Math.max(8,fieldOf(s).bw*.45)*m:k==8?0:fillW(s,x,y,m,q),k])}return out};
const hear=()=>{const ps=room.peers();$('#here').textContent=ps.length>1?`${ar(ps.length)} فاتحين اللعبة دلوقتي`:'';if(!P||P.done||!L)return;
 let ch=false;const seen=new Set;
 for(const p of ps){const d=p.presence;if(p.sameTab||p.kind!='viewer'||d.k!==P.key)continue;seen.add(p.peer);
  let r=P.R.get(p.peer);if(!r){r={i:-1,tk:[],st:[]};P.R.set(p.peer,r)}r.at=p.updatedAt;r.n=String(d.n||'رسّام').slice(0,14);r.c=/^#[0-9a-f]{6}$/i.test(d.c)?d.c:COL[1];r.m=clamp(d.m|0,0,999);r.x=+d.x;r.y=+d.y;r.ob=Number.isInteger(d.ob)?d.ob:null;P.seen.set(p.peer,r.n);
  const s=L.s[d.i],old={i:r.i,st:r.st};
  if(s){if(d.i!==r.i){r.i=d.i;r.tk=[];r.st=[]}const q=typeof d.q=='string'&&/^[0-9a-vy;]*$/.test(d.q)?d.q.match(/.{4}/g)||[]:[],o=Math.max(0,d.o|0);
   if(o+q.length<r.tk.length)r.tk=[],r.st=[];const add=q.slice(Math.max(0,r.tk.length-o));if(add.length){r.tk=r.tk.concat(add).slice(0,6000);r.st=seg(r.tk,s);}}else{r.i=-1;r.st=[]}
  if(d.dn&&typeof d.dn=='object')for(let o=0;o<nObj();o++){const ix=stepsOf(o),n=Math.min(ix.length,d.dn[o]|0);for(let j=P.dn[o]||0;j<n;j++){gain(ix[j],old.i==ix[j]?old.st:null);P.dn[o]=j+1;ch=true}}
  colIn(d.cl);
  /* اتنين حجزوا نفس الشكل: الأسبق ياخده */
  if(r.ob!=null&&r.ob===P.ob&&left(P.ob)&&(+d.ct<P.ct||+d.ct==P.ct&&p.peer<(ps.find(q=>q.sameTab)?.peer||'')))P.ob=null,ch=true}
 for(const k of P.R.keys())if(!seen.has(k)){P.R.delete(k);ch=true}
 if(ch){cache();const now=P.ob==null||!left(P.ob)?-2:stepsOf(P.ob)[P.dn[P.ob]||0];if(now!=at||at<0)step();else{bar();pub()}}
 who();ask()};
const bar=()=>{prog(doneN()/mainN(L));$('#stepn').textContent=at<0?'':`الخطوة ${ar(doneN()+1)} من ${ar(mainN(L))}`};
const all=()=>[...P.R.values(),...P.bots];
const drawPeers=t=>{for(const r of all()){const s=L.s[r.i];if(!s||s.t!=t||!r.st.length||ops.some(o=>o.i==r.i))continue;if(t=='f')brush(cx,s,{pts:r.st});else for(const p of r.st)inkSeg(cx,p,s.c)}
 if(t=='s'){const c=$('#curs'),l=all().filter(r=>r.x>-50&&r.y>-50&&r.i>=0);while(c.children.length<l.length)c.append(document.createElement('i'));while(c.children.length>l.length)c.lastChild.remove();l.forEach((r,i)=>{const e=c.children[i];e.textContent=r.n;e.style.background=r.c;e.style.left=clamp(r.x/6,0,100)+'%';e.style.top=clamp(r.y/6,0,100)+'%'})}};
const who=()=>{const w=$('#names');w.textContent='';for(const r of[{n:db.nick+' (أنا)',c:P.c,ob:P.ob,m:ops.filter(o=>!o.remote).length},...all().map(r=>({...r,ob:r.ob??r.o}))]){const e=document.createElement('span'),d=document.createElement('i');d.style.background=r.c;e.append(d,r.n+(r.ob!=null?'، '+L.names[r.ob]:''));const u=document.createElement('u'),t=document.createElement('s');t.style.width=100*(r.m||0)/L.s.length+'%';t.style.background=r.c;u.append(t);e.append(u);w.append(e)}$('#bots').setAttribute('aria-pressed',db.bots)};
/* المساعدين الآليين: بيشتغلوا بس لما نكون لوحدنا */
const botPath=s=>{if(s.t=='d')return[[[s.x,s.y]]];if(s.t=='s')return[sample(s.d).map((p,i)=>[p[0],p[1],s.w])];
 fieldOf(s);const b=s.bw,gs=s.gs,gap=Math.max(gs,Math.round(b*.45/gs)*gs),rows={};for(const c of s.cells)if((c[1]-s.cells[0][1])%gap==0)(rows[c[1]]??=[]).push(c[0]);const out=[];let f=0;for(const y in rows){let r=[];const push=()=>{if(r.length)out.push(r.map(x=>[x,+y,Math.max(s.m,Math.min(s.bw,2*(fd(s,x,+y)+1.6))),0]));r=[]};const xs=f++%2?rows[y].reverse():rows[y];for(const x of xs){if(r.length&&Math.abs(x-r[r.length-1])>gs)push();r.push(x)}push()}return out};
const botTick=()=>{if(!P||P.done||lock)return;const on=db.bots&&!others().length;let ch=false;
 if(on&&P.bots.length<2){const used=new Set([P.ob,...P.bots.map(b=>b.o)]),o=[...Array(nObj()).keys()].reverse().find(o=>left(o)&&!used.has(o));if(o!=null){const k=P.bots.some(b=>b.k==1)?2:1;P.bots.push({o,k,i:-1,m:0,n:'آلي '+ar(k),c:COL[k+1],st:[],wait:k*12});P.seen.set('b'+k,'آلي '+ar(k));who();ch=true}}
 for(const b of[...P.bots]){if(b.wait-->0)continue;const ix=stepsOf(b.o);if(b.i<0){if(!left(b.o)||!on){P.bots.splice(P.bots.indexOf(b),1);who();ch=true;if(at<0)step();continue}b.i=ix[P.dn[b.o]||0];b.path=botPath(L.s[b.i]);b.v=Math.max(2,Math.ceil(b.path.flat().length/100));b.a=0;b.z=0;b.st=[]}
  for(let n=0;n<b.v;n++){const t=b.path[b.a];if(!t)break;if(!b.z)b.st.push([]);const p=t[b.z++];b.st[b.st.length-1].push(p);b.x=p[0];b.y=p[1];if(b.z>=t.length){b.a++;b.z=0}}
  if(!b.path[b.a]){const i=b.i,st=b.st;b.i=-1;b.st=[];b.wait=10;gain(i,L.s[i].t=='s'?st:null);P.dn[b.o]=(P.dn[b.o]||0)+1;b.m++;who();cache();if(ops.length==L.s.length)step();else bar();ch=true}}
 if(ch)pub();if(P.bots.length)ask()};
const party=()=>{const n=slot(),l=scOf(n);if(!l.s)return ready(l,party);let r=rounds[n]||0;for(const p of room?.peers()||[]){const m=/^(\d+):(\d{1,3})$/.exec(p.presence.k||'');if(m&&+m[1]==n)r=Math.max(r,+m[2])}
 leave();duel=null;P={key:n+':'+r,dn:{},R:new Map,bots:[],q:[],seen:new Map([['me',db.nick]]),ob:null,ct:0,c:COL[Math.floor(Math.random()*COL.length)],x:-99,y:-99};rounds[n]=r+1;
 /* نسمع اللي موجودين الأول عشان ما نحجزش شكل حد */
 L=l;uncolor(l);at=-1;ops=[];if(room)hear();const got=ops,gc=l.s.flatMap((s,i)=>s.v?[[i,s.c,s.v]]:[]);P.first=null;start(l.id,'trace',got,true,gc);P.iv=setInterval(botTick,45);who();cache()};
const tick=()=>{const n=slot(),s=Math.ceil(((n+1)*SLOT-Date.now())/1e3);$('#clock').textContent=(Math.floor(s/60)).toLocaleString('ar-EG',{minimumIntegerDigits:2})+':'+(s%60).toLocaleString('ar-EG',{minimumIntegerDigits:2});
 if(n!=shown){shown=n;$('#lv').textContent=scOf(n).name}};
setInterval(()=>{if($('#two').open)tick();if(P&&at<0&&!P.done&&!lock)step()},1000);
$('#live').onclick=()=>{$('#two').close();$('#nick').value=db.nick;$('#join').showModal()};$('#jc').onclick=()=>$('#join').close();
$('#jf').onsubmit=e=>{e.preventDefault();db.nick=$('#nick').value.trim().slice(0,14)||db.nick;save();$('#join').close();party()};
$('#bots').onclick=()=>{db.bots=!db.bots;save();who()};
window.claude?.use?.('room').then(r=>{if(!r)return;room=r;$('#live').hidden=false;r.onPeers(hear,()=>{room=null;$('#here').textContent=''});if(P)pub()}).catch(()=>{});
let pick=null;
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){pick=g.dataset.go;if(ch){const c=ch;ch='';say();duel=c=='duel'?{r:[]}:null;return start(pick,c=='memory'?c:'trace')}const l=LESSONS.find(l=>l.id==pick);$('#pn').textContent=l.name;$('#pp').innerHTML=thumb(l);$('#ppi').textContent=['','سهلة','متوسطة','صعبة'][l.lv]+'، '+ar(nS(l))+(nS(l)>10?' خطوة':' خطوات');$('#find').close();$('#pick').showModal();return}const cg=e.target.closest('[data-cb]');if(cg){$('#find').close();return CB.open(cg.dataset.cb)}
 const m=e.target.closest('[data-m]');if(m){$('#pick').close();duel=m.dataset.m=='duel'?{r:[]}:null;start(pick,m.dataset.m=='memory'?'memory':'trace')}});
$('#pick').addEventListener('click',e=>{if(e.target==e.currentTarget)e.currentTarget.close()});
$('#wait').addEventListener('cancel',()=>rq++);$('#wc').onclick=()=>{rq++;$('#wait').close()};
$('#pc').onclick=()=>$('#pick').close();
$('#go2').onclick=()=>$('#next2').close();$('#next2').addEventListener('close',()=>{if(duel&&L)start(L.id,mode)});
$('#exit').onclick=()=>home();$('#rh').onclick=$('#vh').onclick=()=>home('home');
/* ---- الألوان ----
 كل خطوة ليها لون محدد، ونقدر نغيّره. c0 = لون الرسمة الأصلي، v = رقم التغيير عشان الجماعي */
const PAL=['#1f1b2e','#5b5168','#a79fb3','#fffaf2','#5a3323','#a8683f','#f0b98d','#fde0c5','#c92f45','#ff5a5f','#ff9aa8','#ffd0d8','#e8590c','#ff9f43','#ffcf56','#fff0b3','#1f6f50','#4fb286','#a8e0b8','#0f7c86','#4cc3d0','#1f4fa8','#5b9df5','#b7d8ff','#5a3fa0','#9b7fe0','#d9c8ff','#d6409f'];
const paint=(i,c,v)=>{const s=L.s[i];s.c0??=s.c;s.c=c;s.v=v};
const uncolor=l=>{for(const s of l?.s||[])if(s.c0){s.c=s.c0;s.v=0}};
const recolor=()=>{const s=L?.s[at];if(s){$('#swc').style.background=s.c;const d=gd.querySelector('defs');if(d)d.outerHTML=CK(s.c)}cache();tools()};
const setCol=c=>{const s=L?.s[at];if(!s||lock||!/^#[0-9a-f]{6}$/i.test(c))return;const o=s.c0||s.c,v=Date.now()%1e8;L.s.forEach((q,i)=>{if(i==at||$('#same').checked&&(q.c0||q.c)==o&&(!P||q.o==P.ob))paint(i,c.toLowerCase(),v)});recolor();pal();if(P)pub()};
const pal=()=>{const s=L?.s[at];if(!s)return;const o=s.c0||s.c,mine=[...new Set(L.s.map(q=>q.c0||q.c))].filter(c=>c!=o),b=c=>`<button style="background:${c}" data-c="${c}" aria-label="لون ${c}" aria-pressed="${c==s.c}"></button>`;$('#c0').style.background=o;$('#c0').dataset.c=o;$('#c0').setAttribute('aria-pressed',o==s.c);$('#cm').innerHTML=mine.map(b).join('');$('#cp').innerHTML=PAL.map(b).join('');if(document.activeElement!=$('#cc'))$('#cc').value=s.c};
const palOpen=v=>{if(v&&!L?.s[at])return;$('#pal').hidden=!v;$('#sw').setAttribute('aria-expanded',v);if(v)pal()};
$('#sw').onclick=()=>{menu(false);palOpen(true)};$('#pal').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)setCol(b.dataset.c)});
let ct=0;$('#cc').oninput=e=>{clearTimeout(ct);const c=e.target.value;ct=setTimeout(()=>setCol(c),70)};
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#pal,#sw'))palOpen(false)},true);
const colOut=()=>L.s.flatMap((q,i)=>q.v?[i.toString(36)+'.'+q.c.slice(1)+'.'+q.v.toString(36)]:[]).join(' ');
const colIn=t=>{let ch=false;if(typeof t=='string'&&t.length<2500)for(const m of t.matchAll(/([0-9a-z]{1,2})\.([0-9a-f]{6})\.([0-9a-z]{1,6})/g)){const i=parseInt(m[1],36),v=parseInt(m[3],36);if(L.s[i]&&v>(L.s[i].v||0)){paint(i,'#'+m[2],v);ch=true}}if(ch){recolor();if(!$('#pal').hidden)pal()}return ch};
/* ---- الأدوات ---- */
let tool=clamp(db.tool|0,0,6),last0=tool;const size=[12,12];
const tools=()=>{const f=L?.s[at]?.t=='f',s=L?.s[at];if(!f&&tool>7)tool=last0;$('#brush').setAttribute('aria-pressed',tool<9);$('#lasso').setAttribute('aria-pressed',tool==8);$('#brush').title='الفرشة: '+(tool==8?'لاسو':BR[last0][1]);$('#rub').setAttribute('aria-pressed',tool==9);$('#lasso').disabled=$('#rub').disabled=!f;$('#size').disabled=!f||tool==8;$('#size').value=size[tool==9?1:0];
 $('#undo').disabled=!pend.length&&!g0?.op;$('#redo').disabled=!rs.length;nextBtn();
 if(!$('#bl').hidden)brs()};
const brs=()=>{const s=L?.s[at];/* معاينات الفرش تقيلة: بتترسم لما القايمة تتفتح بس */if(s)for(const c of $('#bl').querySelectorAll('canvas')){const x=c.getContext('2d'),k=+c.dataset.k;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.scale(2,2);const p=[];for(let i=0;i<=30;i++)p.push([10+i*2.9,18+Math.sin(i/4.6)*8,11,k]);const h=parseInt(s.c.slice(1),16),li=(h>>16)*.3+(h>>8&255)*.59+(h&255)*.11;paintStroke(x,p,li>215?'#8a94a8':s.c)/* الفاتح ما بيبانش على الأبيض */}};
$('#bl2').innerHTML=`<label class="smr"><span>تنعيم الخط</span><output id="smv"></output><input type="range" id="sm" min="0" max="100" step="5"></label>`+BR.map(([k,n])=>`<button data-b="${k}"><canvas width="212" height="72" data-k="${k}"></canvas><span>${n}</span></button>`).join('')+'<button id="lasso"><svg viewBox="0 0 106 36" aria-hidden="true"><path d="M52 6C74 6 88 11 88 18C88 25 72 30 52 30C32 30 18 25 18 18C18 11 32 6 52 6Z" fill="#ffe3b0" stroke="#4a2b18" stroke-width="2.500" stroke-dasharray="5 4"/></svg><span>لاسو</span></button>';
const menu=v=>{$('#bl').hidden=!v;if(v)brs();$('#brush').setAttribute('aria-expanded',v);if(v)for(const b of $('#bl').querySelectorAll('[data-b]'))b.setAttribute('aria-pressed',+b.dataset.b==tool)};
{const m=$('#sm'),v=()=>{const n=+m.value;$('#smv').textContent=n?ar(n)+'٪':'من غير';m.setAttribute('aria-valuetext',$('#smv').textContent)};m.value=db.sm??45;v();m.oninput=()=>{db.sm=+m.value;v()};m.onchange=save}
$('#brush').onclick=()=>{const o=$('#bl').hidden;if(tool==9){tool=last0;tools();return}menu(o)};
$('#bl').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;tool=last0=db.tool=+b.dataset.b;save();menu(false);tools()};
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#bl,#brush'))menu(false)},true);
$('#lasso').onclick=()=>{tool=tool==8?last0:8;menu(false);tools()};$('#rub').onclick=()=>{tool=tool==9?last0:9;tools()};
$('#size').oninput=e=>{size[tool==9?1:0]=+e.target.value;const s=L?.s[at];if(s?.t!='f')return;const d=$('#dot'),w=(tool==9?Math.max(8,fieldOf(s).bw*.45):s.bw)*mulOf(+e.target.value);d.hidden=false;d.style.width=d.style.height=w/6+'%';d.style.background=tool==9?'#fff':s.c;clearTimeout(d.t);d.t=setTimeout(()=>d.hidden=true,700)};
$('#ok').onclick=()=>{if(lock||pid!==null||!L?.s[at])return;const left=cells?.some(c=>!c[2]),y=ready2();if(y&&(full()||!left||ask2==at))return endFill();if(pend.length)ask2=at;beep(300);beep(230,.14,.22);showGuide();if(Z.k>1.05)glide(1,0,0,0);rest(1);nextBtn();
 warn(!pend.length?'لسه مارسمناش الخطوة دي. نلوّن مكان المربعات':y?'لسه فيه حتت ماترسمتش! نكمّلها، أو ندوس تاني لو عاجبنا كده':'لسه فيه حتت ماترسمتش! نلوّن الأماكن اللي بتنوّر')};
const log=t=>{if(P){P.q.push(';'+t+'0;');pub()}};
$('#undo').onclick=()=>{if(lock||pid!==null)return;const s=L.s[at];flash=null;if(pend.length){rs.push(pend.pop());log('u');s.t=='f'?fresh():checkLine();return}if(g0?.op){g0=null;$('#tip').textContent=s.tip||'لمسة واحدة في المكان ده';tools();return ask()}};/* اللي خلص بزرار «اللي بعدها» ما بيرجعش */
$('#redo').onclick=()=>{if(lock||pid!==null||!rs.length)return;pend.push(rs.pop());log('y');L.s[at].t=='f'?fresh():checkLine()};
$('#mem').onclick=()=>{mode=mode=='memory'?'trace':'memory';$('#mem').setAttribute('aria-pressed',mode=='memory');showGuide()};
$('#hint').onclick=()=>{menu(false);showGuide()};
const mu=()=>{$('#mute').setAttribute('aria-pressed',!db.mute);$('#mut').textContent=db.mute?'الصوت مقفول':'الصوت شغّال'};mu();$('#mute').onclick=()=>{db.mute=!db.mute;save();mu()};
$('#again').onclick=()=>{$('#det').close();if(last.cb)return CB.again();P?party():start(last.l.id,mode)};$('#nx').onclick=()=>{duel=null;if(last?.cb)return go('cbn');home()};
$('#rep').onclick=replay;$('#vagain').onclick=()=>{duel={r:[]};start(L.id,mode)};
addEventListener('keydown',e=>{if($('#play').hidden)return;if((e.ctrlKey||e.metaKey)&&(e.code=='KeyZ'||e.code=='KeyY')){e.preventDefault();$(e.code=='KeyY'||e.shiftKey?'#redo':'#undo').click()}else if(e.key=='Escape'&&!document.querySelector('dialog[open]')){if(!$('#pal').hidden){palOpen(false);$('#brush').focus()}else if(!$('#bl').hidden){menu(false);$('#brush').focus()}else home()}});
window.claude?.use?.('downloads').then(d=>{if(!d)return;$('#sv').hidden=false;$('#sv').onclick=()=>last.k.toBlob(async b=>{try{await d.save({filename:`shakhbata-${last.l.id}.png`,data:b})}catch{}})}).catch(()=>{});
boot();
/* لو الصفحة اتحدّثت في نص الرسمة نرجع لنفس المكان */
const hot=window.claude?.hot;hot?.snapshot?.(()=>L&&!duel&&!P&&!$('#play').hidden?{id:L.id,n:L.s.length,mode,ops,col:L.s.flatMap((s,i)=>s.v?[[i,s.c,s.v]]:[])}:{});
const back=d=>{if(d?.id&&LESSONS.some(l=>l.id==d.id&&l.n==d.n/* الرسمة اتعملت من جديد: مانرجعش لخطوات قديمة */))start(d.id,d.mode,d.ops,false,d.col)};hot?.ready?hot.ready(back):back(hot?.data);
}
