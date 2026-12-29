// ---------- song state
let uid=1;const B=c=>({c,r:null}),sec=(name,note,bars,play=1)=>({id:uid++,name,note,play,bars:bars.map(b=>typeof b=='string'?B(b):{r:null,...b})});
const sl=(...b)=>({m:'s',f:'t',b}),nt=(f,...b)=>({m:'n',f,b});
const sample=()=>({title:'Sample song',artist:'Setudio',feel:'Pop ballad',key:'G',tempo:82,time:'4/4',per:4,np:'b',ink:null,secs:[
 sec('Intro','piano only',[{c:'G',dy:[{t:0,v:'mp'}]},'D/F#','Em7','Cadd9']),
 sec('Verse','drums in second time',['G','D/F#','Em7',{c:'C',hp:'c'},'G','D/F#',{c:'Am7 C',en:'1'},{c:'D',en:'1',r:nt('b',['D3','D3'],['F#3','-'],['A3','F#3'],['E3','F#3'])},{c:'Am7 C',en:'2'},{c:'D',en:'2',hp:'c'}],2),
 sec('Chorus','full band',[{c:'C',sg:'segno',dy:[{t:0,v:'f'}]},{c:'D Bm7@4&',r:sl(['x','-'],['-','x'],['x'],['x','x'])},{c:'',r:sl(['-','-'],['-','x'],['x'],['x'])},'Em7',{c:'C',r:sl(['x','-'],['-','x'],['x'],['x'])},'D',{c:'G D/F#',jp:'tc'},{c:'Em7 . . D',ar:{0:'a'},r:sl(['x'],['r'],['x','x','x','-'],['x'])}]),
 sec('Bridge','',[{c:'Am7',ti:'Drop'},'Bm7','C',{c:'Dsus4 D',jp:'dsc'}]),
 sec('Outro','slow down',[{c:'G',sg:'coda'},'D/F#','Cadd9',{c:'G',ar:{0:'f'}}])]});
const blank=()=>({title:'',artist:'',feel:'',key:'C',tempo:100,time:'4/4',per:4,np:'b',ink:null,secs:[sec('Verse','',Array(8).fill(''))]});
const goodR=(r,t,k)=>{try{if(!r||!Array.isArray(r.b))return null;CX={t,k};let b=r.b.map(c=>c.map(String)),o={m:r.m=='n'?'n':'s',f:r.f=='b'?'b':'t'};if(!b.length||!b.every(c=>c.length&&c.length<17&&c.every(v=>/^[rx-]$/.test(v)||PIT.test(v))))return null;
  if(b.length==beats()&&b.length!=GB()){const e=evs({...o,b},null,U());b=cellsOf(e);if(r.b[0][0]=='-')b[0][0]='-'}   // sheets from the first version counted 6/8 in single 8ths
  return b.length==GB()&&b.every(c=>SPL().includes(c.length))?{...o,b}:null}catch{return null}};
const num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d},KS=new Set([...MAJ,...MIN]);
const goodInk=l=>Array.isArray(l)?l.slice(0,2000).map(s=>s&&Array.isArray(s.p)?{c:INK(String(s.c)),w:num(s.w,.4,12,1.6),p:s.p.slice(0,6000).map(v=>Math.round(num(v,-2000,2000,0)*10)/10)}:null).filter(s=>s&&s.p.length>1):null;
let S,cur={s:0,b:0},past=[],next=[],tag='',tagT=0;
function valid(d){                 // reads a saved song or a song file, keeping only what makes sense
  const old=CX;try{if(!d||typeof d!='object'||!Array.isArray(d.secs)||!d.secs.length)return null;
  const o={title:String(d.title??'').slice(0,80),artist:String(d.artist??'').slice(0,80),feel:String(d.feel??'').slice(0,40),key:KS.has(d.key)?d.key:'C',tempo:d.tempo===''?'':num(d.tempo,0,300,100),time:TSOK(d.time)?d.time:'4/4',per:num(d.per|0||4,2,8,4),np:'np'in d?(['a','b','u'].includes(d.np)?d.np:''):d.num===false?'':'b',snd:has(SN,d.snd)?d.snd:'piano',ink:null,secs:[]};
  if(d.ink&&typeof d.ink=='object'){o.ink={};for(const k in d.ink){const l=goodInk(d.ink[k]);if(l&&l.length&&/^\d+$/.test(k))o.ink[k]=l}}
  let t=o.time,k=o.key;o.secs=d.secs.slice(0,400).map(x=>({id:uid++,name:String(x.name??'').slice(0,30),note:String(x.note??'').slice(0,60),play:num(x.play|0,1,8,1),bars:(Array.isArray(x.bars)&&x.bars.length?x.bars:['']).slice(0,999).map(b=>{if(!b||typeof b!='object')return B(String(b??''));const n={c:String(b.c??'').slice(0,120),r:null};
    if(TSOK(b.t))n.t=t=b.t;if(KS.has(b.k))n.k=k=b.k;if(b.q)n.q=num(b.q,20,300,100);n.r=goodR(b.r,t,k);if(b.ti)n.ti=String(b.ti).slice(0,40);if(b.sg=='segno'||b.sg=='coda')n.sg=b.sg;if(has(JP,b.jp))n.jp=b.jp;if(/^[1-8](,[1-8])*$/.test(b.en||''))n.en=b.en;if(b.hp=='c'||b.hp=='d')n.hp=b.hp;
    if(Array.isArray(b.dy)){const l=b.dy.filter(e=>e&&has(DV,e.v)&&Number.isFinite(+e.t)).slice(0,16).map(e=>({t:+e.t,v:e.v}));if(l.length)n.dy=l}
    if(b.ar&&typeof b.ar=='object'){const a={};for(const q in b.ar){const v=String(b.ar[q]).replace(/[^stmaf]/g,'');if(v&&Number.isFinite(+q))a[+q]=v}if(Object.keys(a).length)n.ar=a}
    const l=goodInk(b.ink);if(l&&l.length)n.ink=l;return n})}));return o}catch{return null}finally{CX=old}}
function edit(fn,g=''){const n=Date.now();if(!g||g!=tag||n-tagT>1500){past.push(JSON.stringify(S));if(past.length>120)past.shift()}tag=g;tagT=n;next=[];fn();store();btns();draw()}
function swap(a,b){if(!a.length)return;unpop();b.push(JSON.stringify(S));S=JSON.parse(a.pop());tag='';store();fit();all()}
// moving, copying or deleting bars never changes the time, key or tempo of the music around them
function keep(fn){const M=new Map(flat().map(x=>[x.bar,{t:x.t,k:x.k,q:x.q}])),copy=(a,b)=>a.bars.forEach((x,i)=>M.set(b.bars[i],M.get(x)));fn(copy);
  const F=S.secs.flatMap(s=>s.bars),w=M.get(F[0]);if(w){S.time=w.t;S.key=w.k;if(w.q)S.tempo=w.q}let r={t:S.time,k:S.key,q:S.tempo};
  for(const b of F){const m=M.get(b);for(const p of['t','k','q']){if(m&&m[p])b[p]=m[p];if(!b[p])continue;if(b[p]==r[p])delete b[p];else r[p]=b[p]}}songF()}
const back_=old=>{const id=ID;return()=>{if(ID!=id||VIEW!='song')return;stop();past.push(JSON.stringify(S));next=[];S=JSON.parse(old);tag='';store();fit();bt=null;all()}};   // Undo on a message, only while that song is still open
const btns=()=>{$('undo').disabled=!past.length;$('redo').disabled=!next.length},fit=()=>{cur.s=Math.max(0,Math.min(cur.s,S.secs.length-1));cur.b=Math.max(0,Math.min(cur.b,S.secs[cur.s].bars.length-1))};
let mt_;const say=m=>{$('msg').textContent=m;$('emsg').textContent=m;$('hintb').textContent=m;clearTimeout(mt_);mt_=setTimeout(hint,6000)};
const hint=()=>{$('emsg').textContent='';$('msg').textContent='';if(S)bhint()};
const BAR=()=>S.secs[cur.s].bars[cur.b],at0=()=>{let n=cur.b;for(let i=0;i<cur.s;i++)n+=S.secs[i].bars.length;return n};
const where=()=>{if(S&&!PL&&!(tok&1)){const n=at0()+1;$('state').textContent=`Bar ${n}`;$('rew').disabled=n==1}};
const info=()=>{const x=flat()[at0()];cx(x);return x};

// ---------- drawing the editor
let raf;const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(sheet)};
let PG=[];
function sheet(){if(!S||VIEW!='song')return;info();const p=PG=lay();$('pages').innerHTML=p.map((x,i)=>svg(x,i,p.length)).join('');if(PL)PL.on=null;if(FP!=null)fullUI();marks();if(open)panel()}
const IC={up:'m6 14 6-6 6 6',down:'m6 10 6 6 6-6',copy:'M9 9h11v11H9zM5 15H4V4h11v1',del:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',plus:'M12 5v14M5 12h14',more:'M5 12h.01M12 12h.01M19 12h.01',grip:'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',key:'M4 6h16v12H4zM8 10h.01M12 10h.01M16 10h.01M8 14h8',folder:'M3 6h6l2 2h10v11H3z',home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',back:'m14 6-6 6 6 6'},ic=k=>`<svg class="i${k=='more'||k=='grip'?' dots':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
let busy=0;function secs(){busy=1;try{secs1()}finally{busy=0}}
function secs1(){
  const bm=$('bm');bm.remove();let n=1;$('secs').innerHTML=S.secs.map((s,i)=>`<article class="sec" data-s="${i}"><div class="hd"><button class="grip" data-g="${i}" aria-label="Drag to move ${esc(s.name||'section')}" title="Drag to move">${ic('grip')}</button><input class="nm" id="n${s.id}" data-f="name" value="${esc(s.name)}" maxlength="30" aria-label="Section name" placeholder="Section name" autocomplete="off"><button class="sq" data-a="more" aria-label="More for ${esc(s.name||'section')}" aria-haspopup="true">${ic('more')}</button></div><div class="fd"><label class="nt"><small>Notes for this section</small><input id="o${s.id}" data-f="note" value="${esc(s.note)}" maxlength="60" placeholder="e.g. drums in" autocomplete="off"></label><label class="nt"><small>How many times</small><select id="p${s.id}" data-f="play" aria-label="How many times to play">${[1,2,3,4,5,6,7,8].map(v=>`<option value="${v}"${v==s.play?' selected':''}>Play ${v}×</option>`).join('')}</select></label></div>
<div class="bars" style="--n:${S.per}">${s.bars.map((b,j)=>`<div class="bar" data-j="${j}"><span class="no">${n++}</span><i class="ttl"></i><div class="sh" aria-hidden="true"></div><span class="tl"></span><input id="b${s.id}-${j}" value="${esc(b.c)}" aria-label="${esc(s.name)} bar ${j+1}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"></div>`).join('')}</div>
<div class="ft"><button data-a="a1">${ic('plus')}1 bar</button><button data-a="a4">${ic('plus')}4 bars</button><small></small></div></article>`).join('');
  $('secs').after(bm);
}
function tile(x){                  // a bar's chords, each sitting at its own beat
  cx(x);const s=x.bar.c,b=bar(s);if(b.rep)return'<b style="left:0">%</b>';const n=TOT(),e=b.ev,k=e.length;return e.map((v,i)=>`<b style="left:${f1(v.t/n*100)}%;font-size:calc(${k<2?1:k<3?.84:k<4?.7:.6}em*var(--z,1))">${esc(pretty(v.x))}</b>`).join('');
}
function fitTile(d){                // chords that would touch move apart, and shrink only if the bar is full
  const l=[...d.children],w=d.clientWidth;if(!l.length||!w)return;for(let z=1;z>.35;z-=.08){d.style.setProperty('--z',z);let x=0,ok=true;const p=l.map(e=>{const a=Math.max(x,parseFloat(e.dataset.p??(e.dataset.p=parseFloat(e.style.left)))/100*w);x=a+e.offsetWidth+5;return a});if(x-5>w){let r=w;for(let i=l.length-1;i>=0;i--){p[i]=Math.min(p[i],r-l[i].offsetWidth);r=p[i]-5}ok=p[0]>=0}if(ok){l.forEach((e,i)=>e.style.left=p[i]+'px');return}}}
function marks(){
  const F=flat(),old=CX;let k=0;document.querySelectorAll('.sec').forEach((e,i)=>{let er='';const s=S.secs[i];if(!s)return;const rr=runs(s);e.classList.toggle('now',i==cur.s);e.querySelectorAll('.bar').forEach((l,j)=>{const b=s.bars[j];if(!b)return;const x=F[k++];cx(x);const r=bar(b.c).err;er=er||r;l.classList.toggle('bad',!!r);const on=i==cur.s&&j==cur.b;l.classList.toggle('on',on);l.classList.toggle('r',!!b.r&&!x.rep);
    const h=tile(x)||(x.ev&&x.ev[0].in?'<b class="lt" style="left:0;font-size:.62em">tied</b>':''),d=l.querySelector('.sh');if(d._h!=h+d.clientWidth+FU){d._h=h+d.clientWidth+FU;d.innerHTML=h;fitTile(d)}
    const op=rr.find(r=>r.a==j),w=[op?op.v.replace(/,/g,', ')+'.':'',b.sg=='segno'?'Segno':b.sg=='coda'?'Coda':'',b.t?b.t:'',b.k?keyName(b.k):'',b.q?'♩ '+b.q:'',b.dy?b.dy.map(d=>d.v).join(' '):'',b.hp?(b.hp=='c'?'cresc.':'dim.'):'',b.jp?JP[b.jp]:''].filter(Boolean).join(' · '),t=l.querySelector('.ttl'),y=l.querySelector('.tl'),v=b.ti||(on?'+ Title':'');if(t.textContent!=w)t.textContent=w;if(y.textContent!=v)y.textContent=v;y.classList.toggle('add',!b.ti)});e.querySelector('small:last-child').textContent=er});
  CX=old;$('where').textContent=`Bar ${at0()+1}`+(bt!=null&&!open?`, beat ${bt+1}`:'');$('undo').disabled=!past.length;$('redo').disabled=!next.length;where();if(!open)barMenu();
}

// ---------- the menu that opens under the tapped bar
let bt=null,bmS='',clip=null;      // the chosen beat, the open part of the menu, and a copied bar
const evAt=(ev,t,z)=>ev.filter(e=>e.t>=t&&e.t<z);
function barMenu(){
  const m=$('bm'),a=document.querySelector(`.sec[data-s="${cur.s}"] .bars`);if(!a||open){m.hidden=true;return}
  const x=info(),b=x.bar,n=beats(),u=U(),ev=bar(b.c).ev,per=getComputedStyle(a).gridTemplateColumns.split(' ').length,last=Math.min(a.querySelectorAll('.bar').length,(Math.floor(cur.b/per)+1)*per)-1,af=a.querySelectorAll('.bar')[last];
  if(af.nextElementSibling!=m||m.parentElement!=a){const r=$('write'),t=box().parentElement.getBoundingClientRect().top;m.hidden=false;af.after(m);r.scrollTop+=box().parentElement.getBoundingClientRect().top-t}m.hidden=false;
  const h=Array.from({length:n},(_,i)=>{const e=evAt(ev,i*u,i*u+u);return`<button data-t="${i}" aria-pressed="${bt==i}" aria-label="Beat ${i+1}${e.length?', '+esc(e.map(v=>v.x).join(' ')):''}"><small>${i+1}</small><b>${e.length?esc(e.map(v=>pretty(v.x)).join(' ')):''}</b></button>`}).join('');if($('bts').innerHTML!=h)$('bts').innerHTML=h;$('bts').style.setProperty('--c',n>8?Math.ceil(n/2):n);
  if(document.activeElement!=$('ti'))$('ti').value=b.ti||'';for(const k of['ti','sg','cg'])$(k=='ti'?'m-tt':'m-'+k).setAttribute('aria-expanded',bmS==k);$('tip').hidden=bmS!='ti';$('m-rp').disabled=!at0();$('m-rh').classList.toggle('has',!!b.r&&b.r.m=='s');$('m-no').classList.toggle('has',!!b.r&&b.r.m=='n');$('m-tt').classList.toggle('has',!!b.ti);$('m-sg').classList.toggle('has',!!(b.sg||b.jp||b.en||b.dy||b.hp||b.ar));$('m-cg').classList.toggle('has',!!(b.t||b.k||b.q));$('sgp').hidden=bmS!='sg';$('cgp').hidden=bmS!='cg';
  if(bmS=='sg'){const t=(bt??0)*u;for(const q of $('sgp').querySelectorAll('button')){const[k,v]=q.dataset.k.split(':');q.setAttribute('aria-pressed',k=='en'?b.en==v:k=='sg'?b.sg==v:k=='jp'?b.jp==v:k=='dy'?!!(b.dy||[]).find(d=>d.t==t&&d.v==v):k=='hp'?b.hp==v:!!(b.ar&&(b.ar[artT(x,t)]||'').includes(v)))}$('onb').textContent=$('onc').textContent=`on beat ${(bt??0)+1}`}
  if(bmS=='cg'){const F=flat(),p=F[at0()-1];$('ct').value=b.t&&[...$('ct').options].some(o=>o.value==b.t)?b.t:b.t?'custom':'';$('ct').options[0].textContent=p?`Same (${p.t})`:`Song (${S.time})`;$('ck').value=b.k||'';$('ck').options[0].textContent=`Same (${keyName(p?p.k:S.key)})`;if(document.activeElement!=$('cq'))$('cq').value=b.q||'';$('cq').placeholder=`Same (${p?p.q||100:S.tempo||100})`}
  bhint();
}
const bhint=()=>{$('hintb').textContent=bt!=null?`Tap a chord to put it on beat ${bt+1}.`:'Tap a chord to fill the bar, or tap a beat first.'};
const artT=(x,t)=>{if(!x.ev||x.rep)return t;const e=x.ev.filter(e=>!isR(e.v)&&!e.in&&e.t>=t&&e.t<t+U())[0];return e?e.t:t};
const wipe=(b,k)=>{const v=b[k];if(v==null||v===''||(Array.isArray(v)&&!v.length)||(typeof v=='object'&&!Object.keys(v).length))delete b[k]};
function sign(k,v){const x=info(),b=x.bar,t=(bt??0)*U();stop();
  if(k=='en')return edit(()=>{const s=S.secs[cur.s];if(b.en==v){delete b.en;return}b.en=v;if(s.play<2)s.play=2;sel_('p'+s.id,s.play)});
  edit(()=>{if(k=='sg'||k=='jp'||k=='hp'){b[k]=b[k]==v?'':v;wipe(b,k)}
    else if(k=='dy'){const l=(b.dy||[]).filter(d=>d.t!=t),was=(b.dy||[]).find(d=>d.t==t);if(!was||was.v!=v)l.push({t,v});b.dy=l.sort((a,c)=>a.t-c.t);wipe(b,'dy')}
    else{const q=artT(x,t),a={...b.ar},o=a[q]||'';a[q]=o.includes(v)?o.replace(v,''):o+v;if(!a[q])delete a[q];b.ar=a;wipe(b,'ar')}})}
const sel_=(id,v)=>{const e=$(id);if(e)e.value=v};
function putAt(t,v){               // a chord exactly on one beat
  edit(()=>{const x=info(),b=x.bar;if(x.rep)b.c=x.src.c=='%'?'':x.src.c;const e=bar(b.c).ev.filter(e=>e.t!=t).map(e=>({t:e.t,x:e.x}));if(v)e.push({t,x:v});if(v&&b.r&&b.r.m=='s'&&!b.r.b.some((c,i)=>c.some((w,j)=>i*V()+j*V()/c.length==t&&w=='x'))&&!(t==0&&b.r.b[0][0]=='-')){const q=evs(b.r,x.carry),h=q.find(e=>e.t<t&&e.t+e.d>t)||q.find(e=>e.t==t);if(h)b.r.b=cellsOf(h.t==t?q.map(e=>e==h?{...e,v:'x'}:e):q.flatMap(e=>e==h?[{...e,d:t-e.t},{t,d:e.t+e.d-t,v:'x'}]:[e]))}
    b.c=ser(e);box().value=b.c})}
function fillBar(v){const{s,b}=cur,foc=document.activeElement==box();edit(()=>{S.secs[s].bars[b].c=v});box().value=v;if(v&&!(s==S.secs.length-1&&b==S.secs[s].bars.length-1))step(1,foc)}
const useChord=v=>{if(PL)stop();if(open){arm=arm===v?null:v;chips();$('emsg').textContent=arm==null?'':arm?`Now tap where ${pretty(arm)} should land.`:'Now tap the chord to remove.';return}bt!=null?putAt(bt*U(),v):fillBar(v)};

// ---------- chord buttons
let arm=null,root=null,more=false;
const TYPES=[['','major'],['m','minor'],['7','7'],['maj7','maj7'],['m7','m7'],['sus4','sus4'],['sus2','sus2'],['add9','add9'],['6','6'],['m6','m6'],['9','9'],['m9','m9'],['maj9','maj9'],['11','11'],['13','13'],['7sus4','7sus4'],['m7b5','m7♭5'],['dim','dim'],['dim7','dim7'],['aug','aug'],['5','5'],['7#9','7♯9'],['7b9','7♭9']];
const rootsOf=()=>{const t=T(),f=FIF[nm(t)]??0;return(f<0?['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']:['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']).map((n,i)=>f>=0&&f<3&&(i==3||i==10)?['Eb','Bb'][i==3?0:1]:n)};
let slash=false;
function chips(){info();const t=T();$('chips').innerHTML=['1','2-','3-','4','5','6-','57','5sus4','1/3','5/7','4maj7'].map(k=>{const c=chord(k,t),v=text(c);return`<button data-c="${v}"${open?` aria-pressed="${arm==v}"`:''}><b>${pretty(v)}</b><small>${k.replace('57','5⁷').replace('j7','j⁷')}</small></button>`}).join('')+`<button data-c="" class="lite"><b>Clear</b><small>no chord</small></button>`;
  $('morec').setAttribute('aria-expanded',more);$('cb').hidden=!more;if(more){$('roots').innerHTML=rootsOf().map(r=>`<button data-r="${r}" aria-pressed="${root==r}">${pretty(r)}</button>`).join('');$('types').innerHTML=TYPES.map(([q])=>`<button data-q="${q}">${root?pretty(root+q):''}</button>`).join('')+`<button id="bass" aria-pressed="${slash}">/ bass<small>${slash?'tap the bass note':'add a bass note'}</small></button>`;$('types').hidden=!root}}
const TSL=['2/2','3/2','2/4','3/4','4/4','5/4','6/4','7/4','3/8','5/8','6/8','7/8','9/8','12/8'];
const facts=()=>{$('facts').firstChild.textContent=`${keyName(S.key)}, ${S.tempo?S.tempo+' BPM':'no tempo'}, ${S.time}`};
function songF(){for(const k of['title','artist','tempo','feel'])if($(k).value!=S[k])$(k).value=S[k]??'';$('key').value=S.key;const h=[...$('time').options].some(o=>o.value==S.time);if(!h)$('time').lastElementChild.insertAdjacentHTML('beforebegin',`<option>${S.time}</option>`);$('time').value=S.time;$('per').value=S.per;$('np').value=S.np;$('snd').value=snd();facts();if(!MM.on&&!MM.own)fromSong();toolsUI()}
const all=()=>{songF();secs();chips();btns();hint();resetN();sheet()};
const box=()=>$('b'+S.secs[cur.s].id+'-'+cur.b);
function go(s,b,focus=true){const ch=cur.s!=s||cur.b!=b,k=CX.k;cur={s,b};if(ch){resetN();bt=null;info();if(CX.k!=k)chips()}if(open){box()?.scrollIntoView({block:'nearest'})}else if(focus){const e=box();e.focus();e.select()}else box()?.parentElement.scrollIntoView({block:'nearest'});draw();requestAnimationFrame(()=>requestAnimationFrame(()=>{show();clear_()}))}
function clear_(){          // keeps the bar's own buttons above the chord panel, without pushing the bar itself off the top
  const m=$('bm'),p=$('pal'),b=box()?.parentElement;if(!b||VIEW!='song'||PL||!b.offsetParent)return;const t=open||m.hidden?b:m;let c=p.parentElement;while(c&&c!=document.scrollingElement&&!(c.scrollHeight>c.clientHeight+1&&/auto|scroll/.test(getComputedStyle(c).overflowY)))c=c.parentElement;c=c||document.scrollingElement;
  const top=c==document.scrollingElement?0:c.getBoundingClientRect().top,d=Math.min(t.getBoundingClientRect().bottom-p.getBoundingClientRect().top+10,b.getBoundingClientRect().top-top-10);if(d>1)c.scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function seen(r){const st=$('roll');if(!r||!st.clientHeight)return;const a=r.getBoundingClientRect(),b=st.getBoundingClientRect();if(a.top<b.top+10||a.bottom>b.bottom-10)st.scrollTop+=a.top-b.top-b.height/4}
const show=()=>{if(!PL&&!PEN&&FP==null)seen($('pages').querySelector(`[data-b="${cur.s}-${cur.b}"]`))};
function step(d,focus){let{s,b}=cur;b+=d;if(b<0){if(!s)return;s--;b=S.secs[s].bars.length-1}else if(b>=S.secs[s].bars.length){if(s<S.secs.length-1){s++;b=0}else{edit(()=>S.secs[s].bars.push(B('')));secs()}}go(s,b,focus)}
function moveBar(v,a,b,dm){const mv=n=>{const x=deg(a,n);return at(b,x.d,x.a)};v.c=toks(v.c).map(x=>{if(HOLD.test(x)||x=='%')return x;const[h,p]=cut(x),e=p==null?'':'@'+p;if(NCH.test(h))return x;const c=chord(h,a);return(c?text({r:mv(c.r),q:c.q,b:c.b&&mv(c.b)}):h)+e}).join(' ');
  if(v.r)v.r.b=v.r.b.map(c=>c.map(w=>{if(!PIT.test(w))return w;const p=pit(w),q=mv(p),m=midi(p)+dm;return nm(q)+(Math.round((m-NAT[q.l]-q.a)/12)-1)}))}
const semis=(a,b)=>md(pc(rel(b))-pc(rel(a))+6,12)-6;
function shift(to){const dm=semis(S.key,to),km=k=>k==S.key?to:(isMin(k)?PCN:PCM)[md(pc(note(k))+dm,12)];flat().forEach(x=>moveBar(x.bar,rel(x.k),rel(km(x.k)),dm));S.secs.forEach(s=>s.bars.forEach(b=>{if(b.k)b.k=km(b.k)}));S.key=to}
function keyAt(k,mv){const i=at0(),F=flat(),a=F[i].k;F[i].bar.k=k;wipe(F[i].bar,'k');const G=flat(),b=G[i].k;if(mv&&a!=b)for(let j=i;j<G.length&&(j==i||!G[j].bar.k);j++)moveBar(G[j].bar,rel(a),rel(b),semis(a,b))}
function retime(set){               // a new time signature: every rhythm it touches keeps its shape as far as it fits
  const b4=flat().map(x=>({t:x.t,k:x.k,ev:x.bar.r&&!x.rep?x.ev:null}));set();flat().forEach((x,i)=>{const o=b4[i];if(o.t==x.t)return;cx(x);const n=TOT(),b=x.bar;if(o.ev){const q=o.ev.every(e=>e.t%105==0)?1:105,l=[];for(const v of o.ev){const a=Math.round(v.t/q)*q,z=Math.min(n,Math.round((v.t+v.d)/q)*q);if(a<z)l.push({...v,t:a,d:z-a})}const e=l[l.length-1],z=e?e.t+e.d:0;if(z<n)l.push({t:z,d:n-z,v:'r'});b.r.b=cellsOf(merge(l))}else if(b.r)b.r=null;
    if(b.dy){b.dy=b.dy.filter(d=>d.t<n);wipe(b,'dy')}if(b.ar){for(const k in b.ar)if(+k>=n)delete b.ar[k];wipe(b,'ar')}});info()}

// ---------- the rhythm and notes panel
let open=false,tab='s',sel=null,pick=false,curs=0,len=Q,dot=false,tri=0,drag=null,G=null;
let vf='t';                         // the clef a bar gets with its first note
const vr=x=>x.bar.r&&!x.rep?x.bar.r:open&&tab=='n'?{m:'n',f:vf,b:Array.from({length:GB()},()=>['r']),v:1}:x.rep&&x.src.r?x.src.r:{m:'s',f:'t',b:cellsOf(dflt(x.src.c)),v:1};
function own(){const x=info(),r=JSON.parse(JSON.stringify(vr(x)));delete r.v;if(x.rep)x.bar.c=x.src.c=='%'?'':x.src.c;x.bar.r=r;return r}   // give this bar a rhythm of its own
function resetN(){sel=null;pick=false;const x=S&&info();if(!x||!x.bar.r||x.rep||x.bar.r.m!='n'){curs=0;return}const e=x.ev.find(e=>isR(e.v));curs=e?e.t:null}
function patterns(){const n=GB(),rep=a=>Array.from({length:n},(_,i)=>a[i%a.length]),one=(a,z)=>Array.from({length:n},(_,i)=>i?z:a),d=mt(CX.t)[1];
  if(CMP())return[['Held chord',one(['x'],['-'])],['Big beats',rep([['x']])],['8ths',rep([['x','x','x']])],['Long-short',rep([['x','-','x']])],['16ths',rep([['x','x','x','x','x','x']])],['Stop on 1',one(['x'],['r'])]];
  if(d>=8){const g=GRP(),o=[];g.forEach(k=>{for(let j=0;j<k;j++)o.push([j?'-':'x'])});return[['Held chord',one(['x'],['-'])],[d==8?'8ths':'16ths',rep([['x']])],['Big beats',o],['Stop on 1',one(['x'],['r'])]]}
  return[['Held chord',one(['x'],['-'])],[d==2?'Halves':'Quarters',rep([['x']])],[d==2?'Quarters':'8ths',rep([['x','x']])],['Off-beats',rep([['r','x']])],[d==2?'8ths':'16ths',rep([['x','x','x','x']])],['Gallop',rep([['x','-','x','x']])],...(n==4&&d==4?[['3-3-2',[['x','-'],['-','x'],['-','-'],['x','-']]],['Charleston',[['x','-'],['-','x'],['-'],['-']]],['Backbeat',[['r'],['x'],['r'],['x']]]]:[]),['Triplets',rep([['x','x','x']])],['Stop on 1',one(['x'],['r'])]]}
function staff(notes){             // the big view of one bar
  const w=$('view').clientWidth||320,x=info(),r=vr(x),ev=x.bar.r&&!x.rep?x.ev:evs(r,null),its=items(r,ev),up=notes?42:28,h=notes?up+4*SP+32:up+4*SP+17;if(r.m=='n')accid(its);const lowH=innerHeight<700;
  const need=its.reduce((a,i)=>a+wOf(i),0)+44,k=Math.min(notes?(lowH?2.2:3.1):lowH?1.8:2.5,w/need),VW=w/k,keep=P,tb=bar(x.src.c);P=[];const y=up;
  for(let i=0;i<5;i++)ln(6,y+i*SP,VW-6,y+i*SP,.55);P.push(['g',r.f=='b'?'bass':'clef',9,y+(r.f=='b'?1:3)*SP,SP]);const at=spread(its,28,VW-38);drawR(y,r,its,notes&&sel!=null?sel:undefined);if(x.bar.ar&&!x.rep)arts(y,its,x.bar.ar,r.m=='s',at);
  const a=its[0],b=its[its.length-1],s=r.m=='s';if(a.in)tie(a.x-7,a.x+(s?5:1.6),tY(a,y,s),s||a.dn);tx(7,h-3.5,'Bar '+(at0()+1),6.5,{b:1,c:'#555'});names(tb.ev,at,VW-4,notes?14:y-8,0,'',VW-6,notes?10:12);
  if(notes&&curs!=null&&!drag){P.push(['cur',at(curs)-3,y])}
  if(drag&&drag.k!=null){const p=atPos(drag.k,r.f),yy=y+drag.k*SP/2,xx=drag.x;P.push(['g',len>=3360?'h1':len>=1680?'h2':'h4',xx,yy,SP,'#c42e18']);for(let q=-2;q>=drag.k;q-=2)ln(xx-1.8,y+q*SP/2,xx+7,y+q*SP/2,.6);for(let q=10;q<=drag.k;q+=2)ln(xx-1.8,y+q*SP/2,xx+7,y+q*SP/2,.6);tx(Math.min(VW-16,xx+10),yy-6,sym(nm(p)),9,{b:1,c:'#c42e18'})}
  ln(VW-6,y,VW-6,y+4*SP,.8);const out=P.map(o=>o[0]=='cur'?`<rect x="${f1(o[1])}" y="${o[2]-8}" width="1.6" height="${4*SP+16}" fill="#c42e18"/>`:pr(o)).join('');P=keep;
  G={its,at,k,y,VW,r,ev};$('view').innerHTML=`<svg viewBox="0 0 ${f1(VW)} ${f1(h)}" width="${w}" height="${f1(h*k)}" role="img" aria-label="Bar ${at0()+1}, close up">${out}</svg>`;
}
const nIcon=L=>{const h=L>=3360?'h1':L>=1680?'h2':'h4',n={420:8,210:16,105:32}[L];return`<svg viewBox="0 0 18 26" width="24" height="33"><use href="#g-${h}" transform="translate(${L>=3360?4:3} 20.5) scale(5)"/>${L<3360?'<path d="M8.5 20V3.5" stroke="currentColor" stroke-width="1"/>':''}${n?`<use href="#g-u${n}" transform="translate(8.1 3.5) scale(4.4)"/>`:''}</svg>`},gIcon=(g,y=15,s=5,w=18)=>`<svg viewBox="0 0 ${w} 26" width="${w*1.25}" height="33"><use href="#g-${g}" transform="translate(${w==18?6:2} ${y}) scale(${s})"/></svg>`;
const LN6=[[3360,'Whole'],[1680,'Half'],[840,'Quarter'],[420,'8th'],[210,'16th'],[105,'32nd']];
const cellNames=n=>{if(tup(n))return Array.from({length:n},(_,j)=>j?String(j+1):'');const o=[];for(let j=0;j<n;j++)o.push(CMP()?(n%3==0&&j%(n/3)==0&&j?String(j/(n/3)+1):''):({2:['','&'],4:['','e','&','a'],8:['','','e','','&','','a','']}[n]||[])[j]||'');return o};
function panel(){
  const x=info(),r=vr(x),notes=tab=='n';$('t-s').setAttribute('aria-pressed',!notes);$('t-n').setAttribute('aria-pressed',notes);$('rh').hidden=notes;$('no').hidden=!notes;$('chipz').hidden=notes;$('view').classList.toggle('tap',notes);staff(notes);
  if(!notes){
    const u=V(),C=bar(x.src.c).ev;
    $('grid').innerHTML=r.b.map((c,i)=>{const nms=cellNames(c.length);return`<div class="beat" style="--c:${c.length}"><div class="cells">${c.map((v,j)=>{const t=i*u+j*u/c.length,ch=C.find(e=>e.t==t),prev=j?c[j-1]:i?r.b[i-1][r.b[i-1].length-1]:null,k=v=='r'||(v=='-'&&prev=='r')?'r':v=='-'?'h':'x';return`<button data-i="${i}" data-j="${j}" class="${k}" aria-label="Beat ${i+1}${j?', part '+(j+1):''}: ${k=='x'?'hit':k=='h'?'hold':'rest'}${ch?', chord '+esc(ch.x):''}"><em>${ch?esc(pretty(ch.x)):''}</em><i></i><span>${j?nms[j]:i+1}</span></button>`}).join('')}</div><select data-i="${i}" aria-label="Split beat ${i+1}">${SPL().map(n=>`<option value="${n}"${n==c.length?' selected':''}>${splitName(n)}</option>`).join('')}</select></div>`}).join('');
    const p=JSON.stringify(r.b.map(c=>c.map(v=>PIT.test(v)?'x':v)));$('pats').innerHTML=patterns().map(([n,b],i)=>`<button data-p="${i}" aria-pressed="${x.bar.r&&!x.rep&&JSON.stringify(b)==p?true:false}">${n}</button>`).join('');
    const un=x.ev&&x.ev[0].in;$('push8').textContent=un?'Undo push':'Push an 8th early';$('push16').hidden=!!un;$('clear').disabled=!x.bar.r;
  }else{
    const e=sel!=null&&G.ev.find(e=>e.t==sel);for(const b of $('keys').querySelectorAll('[data-l]')){const l=+b.dataset.l;b.setAttribute('aria-pressed',l==len);b.disabled=l>TOT()}
    $('k-dot').setAttribute('aria-pressed',dot);const tl=SPL().filter(tup);$('k-tri').innerHTML=`<option value="0">No tuplet</option>`+tl.map(n=>`<option value="${n}">${TN[n]} (${n})</option>`).join('');if(!tl.includes(tri))tri=0;$('k-tri').value=tri;for(const k of['flat','nat','sharp'])$('k-'+k).disabled=!e||isR(e.v);$('clef').value=r.f;$('nclear').disabled=$('ntonext').disabled=!x.bar.r||x.rep;
    if(!$('emsg').textContent)$('emsg').textContent=curs==null?'This bar is full. Tap a note to change it, or go to the next bar.':G.ev.some(e=>!isR(e.v))?'':'Pick a length, then tap or drag on the staff.';
  }
}
function setOpen(v){open=v;arm=null;$('ed').hidden=!v;$('pal').classList.toggle('open',v);$('open').setAttribute('aria-expanded',v);if(v){document.activeElement?.blur?.();const x=info();tab=x.bar.r&&!x.rep&&x.bar.r.m=='n'?'n':'s';resetN()}$('emsg').textContent='';$('chipz').hidden=false;chips();sheet();if(v)$('pal').scrollTop=0}
function setTab(t){if(t==tab)return;tab=t;$('emsg').textContent='';const x=info();if(t=='n'&&x.bar.r&&!x.rep&&x.bar.r.m!='n'){edit(()=>{const ev=x.ev,C=bar(x.src.c).ev,f=vf;
      const root=t=>{const c=C.filter(c=>c.t<=t&&c.c).pop();if(!c)return f=='b'?'D3':'B4';const p={...(c.c.b||c.c.r)};p.o=f=='b'?(p.l>=3?2:3):(p.l>=3?4:5);return pst(p)};x.bar.r={m:'n',f,b:cellsOf(ev.map(e=>isR(e.v)||PIT.test(e.v)&&!e.in?e:{...e,in:0,v:root(e.t)}))}})}
  else if(t=='s'&&x.bar.r&&!x.rep&&x.bar.r.m=='n'){if(x.ev.every(e=>isR(e.v)))edit(()=>x.bar.r=null);else edit(()=>x.bar.r={...x.bar.r,m:'s',b:x.bar.r.b.map(c=>c.map(v=>PIT.test(v)?'x':v))})}resetN();draw()}
const change=f=>edit(()=>f(own()));
function tapCell(i,j){
  if(vr(info()).b[i]?.[j]===undefined)return draw();       // a very quick tap on a cell that has just changed
  const x=info(),r=vr(x),u=V(),t=i*u+j*u/r.b[i].length,v=r.b[i][j];if(PL)stop();
  if(arm!=null)return edit(()=>{const r=own(),b=BAR(),e=bar(b.c).ev.filter(e=>e.t!=t).map(e=>({t:e.t,x:e.x}));if(arm){e.push({t,x:arm});if(!/^x/.test(r.b[i][j])&&!(t==0&&r.b[i][j]=='-'))r.b[i][j]='x'}b.c=ser(e);box().value=b.c});
  change(r=>{const pv=j?r.b[i][j-1]:i?r.b[i-1][r.b[i-1].length-1]:null,can=pv==null?!!x.carry:evs(r,x.carry).some(e=>!isR(e.v)&&e.t<t&&e.t+e.d>=t-.01),c=r.b[i],dead=v=='-'&&pv!=null&&!can;c[j]=v=='r'||dead?'x':v=='-'?'r':can?'-':'r'});
}
function pushBar(d){
  const F=flat(),k=at0(),x=F[k],p=F[k-1];if(!p)return say('The first bar has nothing before it to push into.');if(p.rep)return say('The bar before is a % repeat. Give it its own chord first.');if(p.bar.r&&p.bar.r.m=='n')return say('The bar before has written notes, so it can\'t take a push.');
  cx(p);const n=TOT(),pc=bar(p.bar.c).ev,pv=vr(p),pev=p.ev||evs(pv,null);cx(x);const undo=x.ev&&x.ev[0].in,C=bar(x.src.c).ev;
  if(undo)return edit(()=>{const l=p.ev[p.ev.length-1],c=pc.find(e=>e.t==l.t&&l.t);if(c){cx(p);p.bar.c=ser(pc.filter(e=>e!=c).map(e=>({t:e.t,x:e.x})));cx(x);x.bar.c=ser([{t:0,x:c.x},...C.map(e=>({t:e.t,x:e.x}))])}
    const e=p.ev.slice(0,-1);if(e.length&&l.d<=420){e[e.length-1]={...e[e.length-1],d:e[e.length-1].d+l.d};cx(p);p.bar.r.b=cellsOf(e)}x.bar.r.b[0][0]='x';sync()});
  const c=C.find(e=>e.t==0);if(!c)return say('Put a chord on beat 1 of this bar first.');if(x.bar.r&&!x.rep&&x.bar.r.m=='n')return say('This bar has written notes, so it can\'t take a push.');
  edit(()=>{cx(p);const pe=place(pev,n-d,d,'x'),q=pc.filter(e=>e.t<n-d).map(e=>({t:e.t,x:e.x}));p.bar.r={m:'s',f:pv.f,b:cellsOf(pe,p.bar.r&&p.bar.r.b.map(c=>c.length))};p.bar.c=ser([...q,{t:n-d,x:c.x}]);cx(x);const r=own();r.b[0][0]='-';x.bar.c=ser(C.filter(e=>e.t).map(e=>({t:e.t,x:e.x})));sync()});
}
const sync=()=>{S.secs.forEach(s=>s.bars.forEach((b,j)=>{const e=$('b'+s.id+'-'+j);if(e&&e.value!=b.c)e.value=b.c}))};
// notes
const hear=v=>{if(PL)return;wake();const s=snd(),m=part(s,vr(info()).f=='b'?'m':'n',midi(pit(v)));load(s).then(()=>strike(m,AC.currentTime+.01,.5,.8,OUT,s)).catch(()=>{})};
const size=t=>{const v=V(),o=t%v,b=Math.floor(t/v),r=vr(info()),sn=r.b[b].length,l=len*(dot&&len>105?1.5:1),n=o&&tup(sn)&&o%(v/sn)==0?sn:!o&&tri?tri:0;if(n){const g=tup(n),c=v/n;return Math.min(v-o,Math.max(1,Math.round(l/g.base))*c)}return Math.min(l,TOT()-t)};
function setEv(e){own().b=cellsOf(e)}
function put(v){if(curs==null)return say('This bar is full. Tap a note to change it, or go to the next bar.');info();const t=curs,d=size(t);edit(()=>{const e=info().ev||[{t:0,d:TOT(),v:'r'}];setEv(place(e,t,d,v))});pick=false;sel=isR(v)?null:t;curs=t+d<TOT()-.01?t+d:null;$('emsg').textContent='';if(!isR(v))hear(v)}
const near=l=>{const x=info(),b=x.ev?x.ev.filter(e=>!isR(e.v)&&e.t<(curs??1e9)).pop():null,ref=b?pit(b.v):x.carry&&PIT.test(x.carry)?pit(x.carry):vr(x).f=='b'?{l:1,o:3}:{l:6,o:4},d=ref.o*7+ref.l;let o=Math.floor(d/7);let best=null;for(const q of[o-1,o,o+1])if(best==null||Math.abs(q*7+l-d)<Math.abs(best*7+l-d))best=q;return pst({l,a:kalt(l),o:best})};
const selE=()=>sel==null?null:(info().ev||[]).find(e=>e.t==sel&&!isR(e.v));
function reSel(f){const e=selE();if(!e)return false;const v=f(pit(e.v));if(!v)return true;if(e.in){say('This note is tied from the bar before. Change it there.');return true}const w=pst(v),n=midi(v);if(n<28||n>96)return true;edit(()=>setEv(info().ev.map(q=>q.t==sel?{...q,v:w}:q)),'pitch'+sel);hear(w);return true}
const stepP=(p,d)=>{const n=p.o*7+p.l+d,l=md(n,7);return{l,a:kalt(l),o:Math.floor(n/7)}};
function setLen(l){len=l;if(l==105)dot=false;resize()}
function resize(){if(pick&&selE()){const t=sel,d=size(t),e=selE();if(!e.in){edit(()=>setEv(place(info().ev,t,d,e.v)));const r=info().ev.find(e=>isR(e.v)&&e.t>=t);curs=r?r.t:null;hear(e.v)}}draw()}
function rest(){const e=pick&&selE();if(e){edit(()=>setEv(place(info().ev,e.t,e.d,'r')));curs=e.t;sel=null;pick=false}else put('r')}
function rub(){const E=info().ev||[],e=selE()||E.filter(e=>!isR(e.v)&&e.t<(curs??1e9)).pop();if(!e)return;edit(()=>setEv(place(E,e.t,e.d,'r')));curs=e.t;sel=null;pick=false}
function tieN(){const x=info(),E=x.ev||[],e=selE()||E.filter(e=>!isR(e.v)&&e.t<(curs??1e9)).pop();if(!e)return say('Add a note first, then tap Tie.');const z=e.t+e.d,q=E.find(v=>Math.abs(v.t-z)<.01);
  if(q){if(q.v!=e.v)return say('Put the same note next, then tap Tie to join them.');return edit(()=>{setEv(E.filter(v=>v!=q).map(v=>v==e?{...v,d:v.d+q.d}:v));sel=e.t})}
  const nx=flat()[at0()+1];if(!nx||nx.rep)return say('There is no bar after this one to tie into.');const nr=nx.bar.r;
  if(nr&&nr.m=='s')return say('The next bar has slashes. Switch it to Notes first.');
  if(!nr)return edit(()=>{cx(nx);const d=Math.min(TOT(),len);nx.bar.r={m:'n',f:x.bar.r.f,b:cellsOf(merge([{t:0,d,v:'x',in:1},...(d<TOT()?[{t:d,d:TOT()-d,v:'r'}]:[])]))};info();say('Tied into the next bar.')});
  if(nx.ev[0].in)return edit(()=>{nr.b[0][0]=e.v;say('Tie removed.')});if(nx.ev[0].v!=e.v)return say('Start the next bar with the same note, then tap Tie.');edit(()=>{nr.b[0][0]='-';say('Tied into the next bar.')})}
function again(){const E=info().ev||[],b=E.filter(e=>!isR(e.v)&&e.t<(curs??1e9)).pop()||(info().carry&&PIT.test(info().carry)?{v:info().carry}:null);b?put(b.v):say('Add a note first, then repeat it.')}
function xy(e){const b=$('view').firstChild.getBoundingClientRect();return[(e.clientX-b.left)/G.k,(e.clientY-b.top)/G.k]}
const snap=y=>Math.max(-7,Math.min(15,Math.round((y-G.y)/(SP/2))));
$('view').addEventListener('pointerdown',e=>{if(tab!='n'||!e.isPrimary)return;e.preventDefault();$('view').setPointerCapture?.(e.pointerId);if(PL)stop();wake();load(snd()).catch(()=>{});info();const[x,y]=xy(e),k=snap(y);let best=null;for(const i of G.its)if(!isR(i.v)){const d=Math.abs(i.x+2.6-x);if(d<8&&Math.abs(i.p-k)<=3&&(!best||d<best.d))best={d,i}}
  if(best){sel=best.i.at;pick=true;const ev=G.ev.find(v=>v.t==sel);drag={old:best.i.p,from:k};curs=(G.ev.find(v=>isR(v.v)&&v.t>=sel)||{t:null}).t;hear(ev.v);staff(true);return}
  if(curs==null){const i=G.its.find(i=>!isR(i.v)&&x<i.e);if(i){sel=i.at;pick=true;hear(i.v)}say('This bar is full. Tap a note to change it, or go to the next bar.');return draw()}
  const rs=G.ev.find(v=>isR(v.v)&&x>=G.at(v.t)-6&&x<(v.t+v.d<TOT()?G.at(v.t+v.d)-3:1e9));if(rs&&!(curs>=rs.t&&curs<rs.t+rs.d))curs=rs.t;drag={k,x:G.at(curs)};staff(true)});
$('view').addEventListener('pointermove',e=>{if(!drag)return;const k=snap(xy(e)[1]);if(drag.k!=null){if(k!=drag.k){drag.k=k;staff(true)}}else if(k!=drag.from){const d=drag.from-k;drag.from=k;reSel(p=>stepP(p,d))}});
$('view').addEventListener('pointerup',()=>{const d=drag;drag=null;if(d&&d.k!=null){info();put(pst(atPos(d.k,G.r.f)))}else draw()});
$('view').addEventListener('pointercancel',()=>{drag=null;draw()});
