/* جسر التطبيق: حفظ ومشاركة الرسمة، والرجوع لنفس الخطوة لو التطبيق اتقفل */
{const K='shakhbata-resume',C=window.Capacitor,P=C?.isNativePlatform?.()&&C.Plugins;let snap=null,data=null;try{data=JSON.parse(localStorage.getItem(K)||'null')}catch{}
const keep=()=>{try{const d=snap?.();d?.id?localStorage.setItem(K,JSON.stringify(d)):localStorage.removeItem(K)}catch{}};
document.addEventListener('visibilitychange',()=>document.hidden&&keep());addEventListener('pagehide',keep);
const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
const save=async({filename,data})=>{if(P?.Filesystem){const f=await P.Filesystem.writeFile({path:filename,data:await b64(data),directory:'CACHE'});return P.Share.share({files:[f.uri]})}
 const f=new File([data],filename,{type:'image/png'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)};
window.claude={use:n=>Promise.resolve(n=='downloads'?{save}:null),hot:{snapshot:f=>{snap=f},data}};
if(!C?.isNativePlatform?.()&&'serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js')}
