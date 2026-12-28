/* ---- الفرش ----
 كل نقطة في الخط: [س, ص, العرض, النوع]. اللي اترسم بيفضل زي ما هو، غلطه وصحه.
 0 ماركر، 1 رصاص، 2 شمع، 3 مائي، 4 خطاط، 5 بخاخ، 6 جليتر، 8 لاسو، 9 استيكة */
const BR=[[0,'ماركر'],[1,'رصاص'],[2,'شمع'],[3,'مائي'],[4,'خطاط'],[5,'بخاخ'],[6,'جليتر']];
const inkOf=(()=>{const M=new Map,T=160;
 const rnd=n=>{let a=n*7919+13;return()=>(a=(a*16807)%2147483647)/2147483647};
 const wrap=(c,x,y,f)=>{for(const i of[-T,0,T])for(const j of[-T,0,T]){c.save();c.translate(x+i,y+j);f();c.restore()}};
 const mix=(h,to,k)=>'#'+[1,3,5].map((i,n)=>Math.round(parseInt(h.substr(i,2),16)*(1-k)+to[n]*k).toString(16).padStart(2,'0')).join('');
 const make=(k,col)=>{const e=document.createElement('canvas');e.width=e.height=T;const c=e.getContext('2d'),r=rnd(k+3),W=[255,250,243],D=[40,25,60];
  if(k!=5){c.fillStyle=col;c.fillRect(0,0,T,T)}
  if(k==1){c.lineWidth=1.1;for(let i=0;i<420;i++){const x=r()*T,y=r()*T,l=7+r()*15;c.strokeStyle=mix(col,i%3?W:D,i%3?.34+r()*.2:.16);wrap(c,x,y,()=>{c.beginPath();c.moveTo(0,0);c.lineTo(l,-l*.8);c.stroke()})}}
  if(k==2)for(let i=0;i<1500;i++){const x=r()*T,y=r()*T,s=.7+r()*1.7;c.fillStyle=mix(col,i%4?W:D,i%4?.3+r()*.35:.2);wrap(c,x,y,()=>{c.beginPath();c.ellipse(0,0,s*1.5,s*.7,r()*3,0,7);c.fill()})}
  if(k==3){c.fillStyle=mix(col,W,.24);c.fillRect(0,0,T,T);for(let i=0;i<34;i++){const x=r()*T,y=r()*T,s=10+r()*26;c.globalAlpha=.16;c.fillStyle=i%2?col:mix(col,W,.55);wrap(c,x,y,()=>{c.beginPath();c.ellipse(0,0,s,s*(.5+r()*.4),r()*3,0,7);c.fill()})}c.globalAlpha=1}
  if(k==5)for(let i=0;i<2600;i++){const x=r()*T,y=r()*T,s=.7+r()*1.1;c.fillStyle=i%5?col:mix(col,W,.35);wrap(c,x,y,()=>{c.beginPath();c.arc(0,0,s,0,7);c.fill()})}
  if(k==6){for(let i=0;i<700;i++){c.fillStyle=mix(col,i%3?W:D,i%3?.35+r()*.4:.25);const x=r()*T,y=r()*T,s=.6+r()*1.2;c.fillRect(x,y,s*1.6,s*1.6)}for(let i=0;i<20;i++){const x=r()*T,y=r()*T,s=2.6+r()*3;c.fillStyle='#fff';wrap(c,x,y,()=>{c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,q=j%2?s*.25:s;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()})}}
  return e};
 return(c,k,col)=>{if(!k||k==4||k==8)return col;const id=k+col;if(!M.has(id)){if(M.size>60)M.clear();M.set(id,make(k,col))}return c.createPattern(M.get(id),'repeat')}})();
/* خط واحد على أي canvas؛ solid = لون واحد من غير ملمس، للقياس */
const nib=(a,b,w)=>w*(.35+.75*Math.abs(Math.sin(Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/4)));
const paintStroke=(c,p,col,solid,from=1,to=p.length)=>{if(!p.length)return;const k=p[0][3]||0;c.save();c.lineCap=c.lineJoin='round';
 if(k==9)c.globalCompositeOperation='destination-out';c.fillStyle=c.strokeStyle=solid||k==9?col:inkOf(c,k,col);
 if(k==8){c.beginPath();for(const q of p)c.lineTo(q[0],q[1]);c.closePath();c.fill();c.restore();return}
 /* منحنى متصل: كل حتة بتبدأ من نص المسافة وبتخلص في نص اللي بعدها، والعرض بيتغير بالراحة */
 const run=m=>{const n=p.length;if(n==1){c.lineWidth=(Math.abs(p[0][2])||12)*m;c.beginPath();c.moveTo(p[0][0],p[0][1]);c.lineTo(p[0][0]+.1,p[0][1]);c.stroke();return}let x=p[0][0],y=p[0][1];if(from>1){x=(p[from-2][0]+p[from-1][0])/2;y=(p[from-2][1]+p[from-1][1])/2}for(let i=from;i<to;i++){const a=p[i-1],b=p[i],e=i==n-1,X=e?b[0]:(a[0]+b[0])/2,Y=e?b[1]:(a[1]+b[1])/2;let w=(Math.abs(a[2])+Math.abs(b[2]))/2||12;if(k==4)w=nib(a,b,w);c.lineWidth=w*m;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a[0],a[1],X+.01,Y);c.stroke();x=X;y=Y}};
 run(1);if(k==5&&!solid){c.globalAlpha=.8;c.fillStyle=c.strokeStyle=col;run(.62)}c.restore()};
/* خريطة المسافات: كل نقطة بعيدة قد إيه عن حدود المساحة، موجب جوه وسالب بره */
const fieldOf=(()=>{const N=600,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true});
 const dt=(on)=>{const d=new Float32Array(N*N),B=1e4,s=1.41;for(let i=0;i<N*N;i++)d[i]=on(i)?B:0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let v=d[i];if(!v)continue;if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-N]+1);if(x)v=Math.min(v,d[i-N-1]+s);if(x<N-1)v=Math.min(v,d[i-N+1]+s)}d[i]=v}
  for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;let v=d[i];if(!v)continue;if(x<N-1)v=Math.min(v,d[i+1]+1);if(y<N-1){v=Math.min(v,d[i+N]+1);if(x<N-1)v=Math.min(v,d[i+N+1]+s);if(x)v=Math.min(v,d[i+N-1]+s)}d[i]=v}return d};
 return s=>{if(s.F)return s;c.clearRect(0,0,N,N);c.fillStyle='#000';c.fill(s.p);let a=c.getImageData(0,0,N,N).data,I=dt(i=>a[i*4+3]>127);{let n=0,t=0;for(const v of I)if(v){n++;t+=v}if(t<n*1.3){/* خطوط رفيعة: بتتقاس أوسع سنّة */c.strokeStyle='#000';c.lineWidth=1.4;c.stroke(s.p);a=c.getImageData(0,0,N,N).data;I=dt(i=>a[i*4+3]>127)}}const O=dt(i=>a[i*4+3]<=127),F=s.F=new Int16Array(N*N);let n=0,t=0,e=0;
  for(let i=0;i<N*N;i++){if(I[i]){F[i]=Math.min(8e3,I[i]*4);n++;t+=I[i]}else{F[i]=-Math.min(8e3,O[i]*4);if(O[i]<6)e++}}
  s.area=n||1;s.edge=e;s.m=Math.max(n<450?5:3.5,Math.min(7.5,t/(n||1)*2.6));s.th=Math.min(48,t/(n||1)*3.2);s.bw=Math.max(16,Math.min(90,Math.sqrt(s.area)*.3));
  for(let g=10;;g=5){s.cells=[];for(let y=g/2;y<N;y+=g)for(let x=g/2;x<N;x+=g)if(F[(y|0)*N+(x|0)]>0)s.cells.push([x,y]);s.gs=g;if(g==5||s.cells.length>260)break}
  if(!s.cells.length){const i=F.reduce((b,v,j)=>v>F[b]?j:b,0);s.cells.push([i%N,i/N|0])}return s}})();
const fd=(s,x,y)=>{fieldOf(s);x=Math.round(x);y=Math.round(y);return x<0||y<0||x>599||y>599?-99:s.F[y*600+x]/4};
/* عرض الفرشة: على قد تخانة الشكل، وبيتغير بالراحة. الخط متصل بنفس عرضه جوه الشكل وبره، من غير قص ولا شد */
const fillW=(s,x,y,mul,prev)=>{const d=fd(s,x,y),lo=Math.max(s.m,.55*s.th),w=Math.max(lo,Math.min(s.bw,2*(d+1.6)))*mul;if(!prev)return w;const g=Math.hypot(x-prev[0],y-prev[1])*.22+.1;return Math.max(prev[2]-g,Math.min(prev[2]+g,w))};
/* القياس من البيكسلات نفسها: اتلوّن قد إيه جوه، وخرج قد إيه بره */
const grade=(()=>{const N=300,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true});
 return(s,strokes,cells)=>{fieldOf(s);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,N,N);c.scale(.5,.5);for(const p of strokes)paintStroke(c,p,'#000',1);const a=c.getImageData(0,0,N,N).data,F=s.F,lim=-4*Math.min(6,2.5+.28*s.th)/* سنّة صغيرة بس مسموحة بره */;let R=0,M=0,O=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const f=F[(y*2+1)*600+x*2+1],v=a[(y*N+x)*4+3];if(f>4){R++;if(v<110)M++}else if(f<lim&&v>140)O++}
  if(cells)for(const q of cells)q[2]=a[((q[1]>>1)*N+(q[0]>>1))*4+3]>=110?1:0;
  const cov=R?1-M/R:strokes.length?1:0;return{cov,out:O/((s.area+s.edge)/4)}}})();
const mulOf=i=>2**((i-12)/9);

/* تنعيم الخط: كل نقطة بتبقى متوسط اللي قبلها واللي بعدها بنفس القدر، فالخط بينعم ورا الإيد من غير ما يتأخر عنها ولا يتزحلق. بنمرّر منحنى مش متوسط بس، عشان الدواير ما تصغرش. sg = قوة التنعيم بوحدات اللوحة */
const STEP=2;
const soften=(out,src,sg)=>{const n=src.length;if(sg<.8){for(let j=out.n0||0;j<n;j++)out[j]=src[j];out.n0=n;return n}const W=Math.ceil(sg*2.2/STEP);for(let j=Math.max(0,n-1-W-(n-(out.n0||0)));j<n;j++){const w=Math.min(W,j,n-1-j);let A=0,B=0,C=0;for(let i=-w;i<=w;i++){const g=Math.exp(-.5*(i*STEP/sg)**2);A+=g;B+=g*i*i;C+=g*i**4}const D=A*C-B*B,k=.75*Math.max(0,(w/W-.4)/.6)/* الأطراف القصيرة: متوسط عادي، أنعم */;let X=0,Y=0,Z=0;for(let i=-w;i<=w;i++){const q=src[j+i],g=Math.exp(-.5*(i*STEP/sg)**2),h=k?g*((C-B*i*i)/D*k+(1-k)/A):g/A;X+=q[0]*h;Y+=q[1]*h;Z+=q[2]*g/A}out[j]=[+X.toFixed(2),+Y.toFixed(2),+Z.toFixed(2),src[j][3]]}out.n0=n;return Math.max(0,n-W)};
