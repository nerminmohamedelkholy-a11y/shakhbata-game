/* الأفاتار: طبقات مرسومة فوق بعض (خلفية، شعر ورا، رقبة، لبس، راس، شعر، إضافات). كل خانة في الشيت ٥٦٠×٥٦٠
   o={v:2, hr:تسريحة, hc:لون الشعر, sk:البشرة, f:الوش, t:اللبس, x:إضافة, bg:الخلفية} */
const AVA=(()=>{const SZ={skin:[4,2],hair:[5,3],top:[4,2],ex:[3,2]};
const cell=(s,f,n)=>{const[w,h]=SZ[s];return`<svg width="560" height="560" viewBox="${n%w*560} ${(n/w|0)*560} 560 560"><image href="ui/av/${f}.webp" width="${w*560}" height="${h*560}"/></svg>`};
const P=[{hr:0,hc:1,sk:2,f:0,t:1,bg:'#7ccff2'},{hr:2,hc:0,sk:3,f:1,t:4,x:3,bg:'#ffd24c'},{hr:7,hc:0,sk:1,f:0,t:6,bg:'#ff9ec4'},{hr:3,hc:2,sk:0,f:5,t:3,bg:'#b69bf2'},{hr:6,hc:0,sk:4,f:3,t:5,bg:'#a4d46e'},{hr:4,hc:3,sk:1,f:2,t:2,x:0,bg:'#ff9a78'},{hr:1,hc:4,sk:0,f:4,t:7,x:5,bg:'#f6e7c8'},{hr:5,hc:2,sk:2,f:1,t:6,x:4,bg:'#bfe3d6'}];
const svg=(o,bg=1,z)=>{const h=o.hr,b={2:8,7:9,1:10,5:11}[h]??-1,H=`hair-${o.hc}`,S=`skin-${o.sk}`;return`<svg viewBox="${z||'5 2 550 550'}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"${bg?` style="background:${o.bg}"`:''}>${b<0?'':cell('hair',H,b)}${cell('skin',S,6)}${cell('top','top',o.t)}${cell('skin',S,o.f)}${cell('hair',H,h)}${o.x==null?'':cell('ex','ex',o.x)}</svg>`};
const IT=['145 195 270 210','355 130 170 170','150 170 260 260','85 30 390 390','90 10 320 220','344 128 120 120'];/* الإضافة لوحدها، مكبّرة */
const item=n=>`<svg viewBox="${IT[n]}" aria-hidden="true" class="it">${cell('ex','ex',n)}</svg>`;
return{svg,item,P,fix:a=>a?.v==2?a:{v:2,...P[a?.i||0]},skin:['#fbdcc0','#efbf96','#d79a68','#a96b43','#74452f'],hair:['#3b3247','#74452f','#b5482c','#dfa44c','#8a60b8'],scarf:['#fa7661','#35a79f','#f6bd42','#ab8de0','#3c5a98'],bgs:P.map(p=>p.bg)}})();
