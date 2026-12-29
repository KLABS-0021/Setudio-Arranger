// ---------- zoom: two fingers make only the sheet bigger, never the rest of the app
let ZM=1,pz=null;
function setZ(z){ZM=Math.max(1,Math.min(5,z));if(ZM<1.04)ZM=1;$('pages').style.setProperty('--z',ZM);$('stage').classList.toggle('zoomed',ZM>1)}
function zAt(x,y){let b=null,d=1e9;for(const e of $('pages').children){const r=e.getBoundingClientRect();if(!r.width)continue;const q=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));if(q<d){d=q;b={e,x:(x-r.left)/r.width,y:(y-r.top)/r.height}}}return b}
function zTo(z,a,x,y){setZ(z);if(!a)return;const r=a.e.getBoundingClientRect(),R=$('roll');R.scrollLeft+=r.left+a.x*r.width-x;R.scrollTop+=r.top+a.y*r.height-y}
const two_=e=>{const l=[...e.touches].filter(t=>t.touchType!='stylus');if(l.length!=2||!l.every(t=>$('roll').contains(t.target)||t.target.closest?.('.zn')))return null;const[a,b]=l;return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}};
const zEnd=()=>{if(!pz)return;const p=pz;pz=null;$('pages').style.transform='';zTo(p.z,p.a,p.x,p.y);if(FP!=null){swiped=true;setTimeout(()=>swiped=false,350)}};
addEventListener('touchstart',e=>{if(e.touches.length<2)return;if(e.cancelable)e.preventDefault();if(pz){if(e.touches.length>2)zEnd();return}const t=two_(e);if(!t||PEN&&st&&penSeen)return;dropSt();fing=null;sw_=null;leaf_?.();const p=$('pages').getBoundingClientRect();pz={...t,d0:t.d,x0:t.x,y0:t.y,z0:ZM,z:ZM,ox:t.x-p.left,oy:t.y-p.top,a:zAt(t.x,t.y)}},{passive:false});
addEventListener('touchmove',e=>{if(e.touches.length<2)return;if(e.cancelable)e.preventDefault();const t=pz&&two_(e);if(!t)return;pz.x=t.x;pz.y=t.y;pz.z=Math.max(1,Math.min(5,pz.z0*t.d/Math.max(20,pz.d0)));const s=pz.z/pz.z0;$('pages').style.transform=`translate(${t.x-pz.x0-pz.ox*(s-1)}px,${t.y-pz.y0-pz.oy*(s-1)}px) scale(${s})`},{passive:false});
addEventListener('touchend',zEnd);addEventListener('touchcancel',zEnd);
for(const k of['gesturestart','gesturechange','gestureend'])addEventListener(k,e=>e.preventDefault(),{passive:false});   // Safari's own page zoom
addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();if(!$('roll').contains(e.target)&&!e.target.closest?.('.zn'))return;zTo(ZM*Math.exp(-Math.max(-40,Math.min(40,e.deltaY))/90),zAt(e.clientX,e.clientY),e.clientX,e.clientY)},{passive:false});
