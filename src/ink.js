// ---------- the pencil: strokes belong to the bar they were drawn on, so they move with it
let PEN=false,ic_='#1f4fbf',rubm=false,st=null,penSeen=false,fing=null,inkN=0;
const dropSt=()=>{const s=st;st=null;if(!s)return;if(!s.rub)return s.el.remove();if(s.hit){past.push(s.old);next=[];inkN++;store();btns()}};   // a second finger ends the stroke
const inkUndo=()=>{if(inkN>0&&past.length){inkN--;swap(past,next);return true}return false};
function pen(v){PEN=v;inkN=0;if(v){stop();if(open)setOpen(false)}rubm=false;$('pencil').setAttribute('aria-pressed',v);$('inkb').hidden=!v;$('stage').classList.toggle('pen',v);inkUI()}
const inkUI=()=>{for(const b of $('inkb').querySelectorAll('[data-i]'))b.setAttribute('aria-pressed',!rubm&&b.dataset.i==ic_);$('rubber').setAttribute('aria-pressed',rubm)};
$('pencil').onclick=()=>pen(!PEN);$('inkd').onclick=()=>pen(false);$('inkb').addEventListener('click',e=>{const c=e.target.closest('[data-i]')?.dataset.i;if(c){ic_=c;rubm=false;inkUI()}});$('rubber').onclick=()=>{rubm=!rubm;inkUI()};
$('inku').onclick=()=>{if(!inkUndo())pst8('Nothing to undo')};
$('inkc').onclick=()=>{const has=(S.ink&&Object.keys(S.ink).length)||S.secs.some(s=>s.bars.some(b=>b.ink));if(!has)return pst8('No drawings on this sheet');const old=JSON.stringify(S);edit(()=>{S.ink=null;S.secs.forEach(s=>s.bars.forEach(b=>delete b.ink))});inkN++;toast('All drawings removed.',back_(old))};
const pAt=(e,v)=>{const r=v.getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
const home=(pg,x,y)=>{let b=null,d=1e9;for(const g of GEO){if(g.p!=pg)continue;const dx=Math.max(g.x-x,0,x-g.x-g.w),dy=Math.max(g.t-y,0,y-g.t-g.h),q=Math.hypot(dx,dy);if(q<d){d=q;b=g}}return d<26?b:null};
const R_=$('pages');
R_.addEventListener('pointerdown',e=>{if(!PEN)return;const v=e.target.closest?.('.page');if(!v)return;if(e.pointerType=='pen')penSeen=true;if(e.pointerType=='touch'&&(penSeen||!e.isPrimary)){fing={id:e.pointerId,x:e.clientX,y:e.clientY};dropSt();return}
  e.preventDefault();R_.setPointerCapture?.(e.pointerId);const[x,y]=pAt(e,v);if(rubm){st={id:e.pointerId,v,pg:+v.dataset.p,rub:1,hit:false,old:JSON.stringify(S)};return erase(x,y)}
  const el=document.createElementNS('http://www.w3.org/2000/svg','path');for(const[k,w]of Object.entries({fill:'none',stroke:ic_,'stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'}))el.setAttribute(k,w);v.appendChild(el);st={id:e.pointerId,v,pg:+v.dataset.p,p:[x,y],el}});
R_.addEventListener('pointermove',e=>{if(fing&&e.pointerId==fing.id){$('roll').scrollTop-=e.clientY-fing.y;$('roll').scrollLeft-=e.clientX-fing.x;fing.y=e.clientY;fing.x=e.clientX;return}if(!st||e.pointerId!=st.id)return;e.preventDefault();const l=e.getCoalescedEvents?.()||[];for(const q of l.length?l:[e]){const[x,y]=pAt(q,st.v);if(st.rub){erase(x,y);continue}const p=st.p,n=p.length;if(Math.hypot(x-p[n-2],y-p[n-1])>.7)p.push(x,y)}if(!st.rub)st.el.setAttribute('d',inkPath(st.p))});
const lift=e=>{if(fing&&e.pointerId==fing.id){fing=null;return}if(!st||e.pointerId!=st.id)return;const s=st;st=null;if(s.rub){if(s.hit){past.push(s.old);next=[];inkN++;store();btns()}return}if(e.type=='pointercancel')return s.el.remove();
  const g=home(s.pg,s.p[0],s.p[1]),r=v=>Math.round(v*10)/10,k={c:ic_,w:1.6};inkN++;edit(()=>{if(g){const b=S.secs[g.s].bars[g.b];(b.ink=b.ink||[]).push({...k,p:s.p.map((v,i)=>r(v-(i%2?g.y:g.x)))})}else{S.ink=S.ink||{};(S.ink[s.pg]=S.ink[s.pg]||[]).push({...k,p:s.p.map(r)})}})};
R_.addEventListener('pointerup',lift);R_.addEventListener('pointercancel',lift);
function erase(x,y){let hit=false;const near=(l,ox,oy)=>l.filter(s=>{for(let i=0;i<s.p.length;i+=2)if(Math.hypot(s.p[i]+ox-x,s.p[i+1]+oy-y)<6){hit=true;return false}return true});
  for(const g of GEO){if(g.p!=st.pg)continue;const b=S.secs[g.s].bars[g.b];if(b.ink){b.ink=near(b.ink,g.x,g.y);wipe(b,'ink')}}if(S.ink&&S.ink[st.pg]){S.ink[st.pg]=near(S.ink[st.pg],0,0);if(!S.ink[st.pg].length)delete S.ink[st.pg]}if(hit){st.hit=true;const pg=st.pg;PG=lay();const v=$('pages').children[pg];v.querySelectorAll('.ink').forEach(e=>e.remove());v.insertAdjacentHTML('beforeend',PG[pg].filter(o=>o[0]=='i').map(pr).join(''));st.v=v}}
