// ---------- full page: only the sheet, for reading. The right side turns the page, the left side goes back, the middle does nothing
let FP=null,lock=null,fsOn=false,sw_=null;
const awake=async()=>{try{if(needAwake()&&!lock&&document.visibilityState=='visible'){const l=await navigator.wakeLock?.request('screen');if(!l)return;if(!needAwake()||lock)return void l.release();lock=l;l.addEventListener('release',()=>{if(lock==l)lock=null})}}catch{}};
const twoUp=()=>$('pages').children.length>1&&$('roll').clientWidth/$('roll').clientHeight>1.25;
function fullUI(){                 // shows one page, or two side by side when the screen is wide enough
  const r=$('roll'),l=[...$('pages').children],n=l.length,w=r.clientWidth,h=r.clientHeight,two=twoUp();FP=Math.max(0,Math.min(FP,n-1));if(two)FP-=FP%2;const z=Math.min(n,FP+(two?2:1)),g=two?8:0;
  $('pages').style.setProperty('--pw',Math.floor(Math.min((w-g)/(two?2:1),h*W/H))+'px');l.forEach((e,i)=>e.classList.toggle('vis',i>=FP&&i<z));$('pages').classList.toggle('solo',two&&z-FP==1);r.scrollTop=r.scrollLeft=0;
  $('fpn').textContent=n==1?'1 page':z-FP==2?`Pages ${FP+1} and ${z} of ${n}`:`Page ${FP+1} of ${n}`;$('z-p').classList.toggle('no',!FP);$('z-n').classList.toggle('no',z>=n);
}
let leaf_=null;
function turn(d){const two=twoUp(),n=$('pages').children.length,t=FP+d*(two?2:1);if(t<0||t>=n)return;leaf_?.();
  const l=[...$('pages').children],flat=ZM>1||!l[0].animate||matchMedia('(prefers-reduced-motion:reduce)').matches,o=l.slice(FP,FP+(two?2:1));if(flat){FP=t;return fullUI()}
  const box=l[FP].getBoundingClientRect(),st=$('stage').getBoundingClientRect(),w=box.width,h=box.height,x=box.left-st.left,y=box.top-st.top,gap=two?8:0,rx=two?x+w+gap:x;FP=t;fullUI();const nw=l.slice(FP,FP+(two?2:1));
  const f=document.createElement('div');f.className='flip';f.setAttribute('aria-hidden','true');const put=(e,p,q,c='')=>{const v=document.createElement('div');v.className='pp '+c;v.style.cssText=`left:${q}px;top:${y}px;width:${w}px;height:${h}px`;if(p){const k=p.cloneNode(true);k.classList.add('vis');v.append(k)}e.append(v);return v};
  // what stays on the stand while the sheet of paper is in the air
  if(d>0){if(two)put(f,o[0],x)}else put(f,two?o[1]:o[0],rx,two&&!o[1]?'none':'');
  const leaf=document.createElement('div');leaf.className='leaf';leaf.style.cssText=`left:${rx}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:${-gap/2}px 50%`;const face=(p,c)=>{const v=document.createElement('div');v.className='pf '+c;if(p){const k=p.cloneNode(true);k.classList.add('vis');v.append(k)}const s=document.createElement('i');v.append(s);leaf.append(v);return s};
  const a=face(d>0?(two?o[1]:o[0]):(two?nw[1]:nw[0]),''),b=face(two?(d>0?nw[0]:o[0]):null,'bk');f.append(leaf);$('stage').insertBefore(f,$('z-p'));
  const T_={duration:520,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both',direction:d>0?'normal':'reverse'};a.animate([{opacity:0},{opacity:.5,offset:.5},{opacity:.5}],T_);b.animate([{opacity:.5},{opacity:.5,offset:.5},{opacity:0}],T_);
  const an=leaf.animate([{transform:'rotateY(0)'},{transform:'rotateY(-180deg)'}],T_),end=leaf_=()=>{f.remove();if(leaf_==end)leaf_=null};an.onfinish=end;setTimeout(end,900)}
function full_(on){
  if(on==(FP!=null))return;const st=$('stage');leaf_?.();setZ(1);
  if(on){stop();if(PEN)pen(false);document.activeElement?.blur?.();const r=$('roll').getBoundingClientRect().top+40;FP=Math.max(0,[...$('pages').children].findIndex(p=>p.getBoundingClientRect().bottom>r));st.classList.add('full');$('fb').hidden=false;fullUI();$('z-n').focus({preventScroll:true});awake();
    if(mouse&&document.fullscreenEnabled)try{document.documentElement.requestFullscreen().then(()=>{fsOn=true;if(FP==null)document.exitFullscreen()},()=>{})}catch{}}
  else{const p=FP;FP=null;st.classList.remove('full');$('fb').hidden=true;$('pages').style.removeProperty('--pw');sleepy();if(fsOn&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});fsOn=false;const e=$('pages').children[p];if(e)$('roll').scrollTop+=e.getBoundingClientRect().top-$('roll').getBoundingClientRect().top-14;$('fullp').focus({preventScroll:true})}
}
$('fullp').onclick=()=>full_(true);$('fx').onclick=()=>full_(false);
let swiped=false;$('z-n').onclick=()=>swiped||turn(1);$('z-p').onclick=()=>swiped||turn(-1);
$('stage').addEventListener('pointerdown',e=>{if(FP==null)return;swiped=false;sw_=e.isPrimary&&!e.target.closest('#fb')?{id:e.pointerId,x:e.clientX,y:e.clientY,l:$('roll').scrollLeft,t:$('roll').scrollTop}:null},true);
$('stage').addEventListener('pointermove',e=>{if(FP==null||!sw_||e.pointerId!=sw_.id||ZM<=1)return;const x=e.clientX-sw_.x,y=e.clientY-sw_.y;if(Math.hypot(x,y)>8)sw_.pan=true;if(sw_.pan){$('roll').scrollLeft=sw_.l-x;$('roll').scrollTop=sw_.t-y}},true);
$('stage').addEventListener('pointerup',e=>{if(FP==null||!sw_||e.pointerId!=sw_.id)return;const x=e.clientX-sw_.x,y=e.clientY-sw_.y,pan=sw_.pan;sw_=null;if(ZM>1){if(pan){swiped=true;setTimeout(()=>swiped=false,350)}return}if(Math.max(Math.abs(x),Math.abs(y))<50)return;swiped=true;setTimeout(()=>swiped=false,350);turn((Math.abs(x)>Math.abs(y)?x:y)<0?1:-1)},true);
$('stage').addEventListener('pointercancel',()=>sw_=null,true);
addEventListener('keydown',e=>{if(FP==null||e.target.closest?.('#tools'))return;const k=e.key,b=e.target.tagName=='BUTTON'&&(k==' '||k=='Enter');if(b||k=='Tab')return;const d={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,Enter:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[k];e.stopImmediatePropagation();if(d){e.preventDefault();turn(d)}else if(k=='Escape'){e.preventDefault();full_(false)}},true);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&fsOn){fsOn=false;full_(false)}});document.addEventListener('visibilitychange',awake);
