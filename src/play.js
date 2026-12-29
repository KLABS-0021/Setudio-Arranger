// ---------- playback: nine sounds, each loaded only when it is picked
const SDT=__SOUNDS__,SN={piano:'Piano',epiano:'Electric piano',synth:'Modern keyboard',organ:'Organ',guitar:'Guitar',bass:'Bass',strings:'Strings',flute:'Flute',sax:'Saxophone'};SDT.piano={n:Array.from({length:18},(_,i)=>33+3*i),l:[]};
const has=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k),snd=()=>has(SN,S?.snd)?S.snd:'piano',REL={organ:.04,sax:.06,flute:.07,strings:.16,synth:.12};
// what an instrument really plays: k is b for the bass note, h for the rest of the chord, n and m for notes written in treble and bass clef
const part=(s,k,m)=>s=='bass'?(k=='h'?null:m-12):s=='flute'?(k=='b'?null:k=='h'?m+12:m<59?m+12*Math.ceil((59-m)/12):m):s=='guitar'&&k=='n'?m-12:m;
function tones(q){                 // chord quality -> semitones above the root
  let s=q.replace(/[(),\s]/g,'').replace('6/9','69'),th=4,fi=7,sv=null;const ex=[];if(/^m(?!aj)/.test(s)){th=3;s=s.slice(1)}
  if(/dim|°/.test(s)){th=3;fi=6;if(/7/.test(s))sv=9}else if(/ø/.test(s)){th=3;fi=6;sv=10}if(/aug|\+/.test(s))fi=8;if(s=='5')th=null;
  if(s=='2')ex.push(2);if(s=='4'){th=null;ex.push(5)}if(/sus/.test(s)){th=null;if(/sus2/.test(s))ex.push(2);if(!/sus2(?!sus|4)/.test(s))ex.push(5)}
  const n=+(s.replace(/(add[#b]?|[#b]|no|omit)\d+/g,'').replace(/sus[24]*/g,'').match(/\d+/)||[0])[0];
  if([7,9,11,13].includes(n)&&sv==null)sv=/maj/.test(s)?11:10;if(n==6||n==69)ex.push(9);if(n>=9)ex.push(2);if(n==11)ex.push(5);if(n==13)ex.push(9);
  for(const m of s.matchAll(/(add)?([#b]?)(\d+)/g)){const D={2:2,4:5,5:7,6:9,9:2,11:5,13:9}[m[3]];if(D==null||(!m[1]&&!m[2]))continue;const v=D+(m[2]=='b'?-1:m[2]?1:0);if(m[3]=='5')fi=v;else ex.push(v)}
  if(/alt/.test(s)){sv=10;fi=8;ex.push(1)}if(/(no|omit)3/.test(s))th=null;if(/(no|omit)5/.test(s))fi=null;
  return[...new Set([0,th,fi,sv,...ex].filter(v=>v!=null).map(v=>md(v,12)))];
}
function voice(c){let t=tones(c.q);if(t.length>4)t=t.filter(v=>v&&v!=7);const r=pc(c.r);return{b:40+md(pc(c.b||c.r)-40,12),h:t.map(v=>55+md(r+v-55,12)).sort((a,b)=>a-b)}}
function road(F){                  // the order the bars are played in: repeats, endings, D.C., D.S., Coda and Fine
  const at={};F.forEach((x,i)=>at[x.s+'-'+x.b]=i);
  const walk=last=>{const o=[];S.secs.forEach((s,i)=>{const r=runs(s),n=s.play,push=(a,z,p)=>{for(let j=a;j<=z;j++)o.push({i:at[i+'-'+j],s:i,b:j,p,of:n})},N=s.bars.length-1;
      if(!r.length||n<2){for(let p=last?n:1;p<=n;p++)push(0,N,p);return}
      const a=r[0].a-1,z=r[r.length-1].z,pick=p=>r.find(e=>e.v.split(',').map(Number).includes(p))||(p==n?(r.length>1?r[r.length-1]:null):r[0]);
      for(let p=last?n:1;p<=n;p++){push(0,a,p);const e=pick(p);if(e)push(e.a,e.z,p)}push(z+1,N,n)});return o};
  const A=walk(false),B=walk(true),out=[];let L=A,k=0,mode='';
  while(k<L.length&&out.length<4000){const x=L[k],b=F[x.i].bar,j=b.jp;out.push(x);
    if(mode){if(j=='fine'&&mode=='f')break;if(j=='tc'&&mode=='c'){const q=B.findIndex(y=>F[y.i].bar.sg=='coda'&&y.i>x.i),q2=q<0?B.findIndex(y=>F[y.i].bar.sg=='coda'):q;if(q2>=0){mode='x';k=q2;continue}}}
    else if(/^d[cs]/.test(j||'')&&x.p==x.of){mode=j[2]||'x';L=B;k=j[1]=='s'?Math.max(0,B.findIndex(y=>F[y.i].bar.sg=='segno')):0;continue}
    k++}
  return out;
}
const DV={ppp:.3,pp:.4,p:.52,mp:.66,mf:.8,f:.95,ff:1.1,fff:1.22,sfz:1.2,fp:.95};
function song(){                   // the whole chart as notes in seconds
  const F=flat(),old=CX,seq=road(F).map(x=>({...x,n:x.i+1})),hits=[],clicks=[];let T0=0,act=null,last=[],end=-1,lp=null,vol=.8;
  for(const g of seq){const x=F[g.i];cx(x);const n=TOT(),r=x.src.r,b=x.bar,ev=bar(x.src.c).ev,spt=60/Math.min(300,Math.max(20,+x.q||100))/beatT(x.t),ar=x.rep?{}:b.ar||{},ch=t=>{let a=act;for(const e of ev)if(e.t<=t&&!e.bad)a=e.nc?null:e.c;return a};
    const E=r?evs(r,end==T0&&lp?lp:null):null,ferm=Object.keys(ar).filter(k=>ar[k].includes('f')).map(k=>{const t=+k,e=E&&E.find(e=>e.t==t);return{z:e?t+e.d:Math.min(n,t+U()),x:beatT(x.t)}});
    const sec=t=>T0+(t+ferm.reduce((a,f)=>a+(t>=f.z?f.x:0),0))*spt,dy=(b.dy||[]).slice().sort((a,b)=>a.t-b.t),v0=vol;let vEnd=vol;dy.forEach(d=>{const w=DV[d.v]??.8;vEnd=d.v=='sfz'?vEnd:d.v=='fp'?DV.p:w});
    const vAt=t=>{let v=v0;for(const d of dy)if(d.t<=t)v=d.v=='sfz'?(d.t==t?1.2:v):d.v=='fp'?(d.t==t?.95:DV.p):DV[d.v];return v*(b.hp?1+(b.hp=='c'?.3:-.28)*t/n:1)};vol=b.hp&&!dy.length?Math.min(1.2,Math.max(.3,v0*(b.hp=='c'?1.3:.72))):vEnd;
    Object.assign(g,{t0:T0,len:sec(n)-T0});const hit=(t,d,m,v,a='',k='h')=>({k,t:sec(t),d:(sec(t+d)-sec(t))*(a.includes('s')?.45:a.includes('t')?1:.97),m,v:v*vAt(t)*(a.includes('a')?1.22:a.includes('m')?1.3:1)});
    const cuts=[...new Set([0,...ev.map(e=>e.t)])],pad=(v,bass)=>cuts.forEach((t,q)=>{const c=ch(t);if(!c)return;const w=voice(c),d=(cuts[q+1]??n)-t,l=[bass?w.b:null,...w.h].map((m,i)=>m==null?null:hit(t,d,m,m<52?v*1.05:v,ar[t]||'',i?'h':'b')).filter(Boolean);hits.push(...l)});
    if(!r){pad(.78,true);lp=null}
    else{if(r.m=='n')pad(.38,r.f!='b');E.forEach(e=>{if(isR(e.v)){last=[];return}if(e.in&&last.length){const d=sec(e.t+e.d)-sec(e.t);last.forEach(h=>h.d+=d);return}
      const a=ar[e.t]||'';if(r.m=='n')last=[hit(e.t,e.d,midi(pit(e.v)),1.05,a,r.f=='b'?'m':'n')];else{const c=ch(e.t);if(!c){last=[];return}const w=voice(c);last=[w.b,...w.h].map((m,i)=>hit(e.t,e.d,m,.82,a,i?'h':'b'))}hits.push(...last)});
      const l=E[E.length-1];lp=isR(l.v)?null:l.v}
    const[tn,td]=mt(x.t),G=GRP();if(G){let t=0;G.forEach((k,i)=>{for(let j=0;j<k;j++)clicks.push({t:sec(t+j*U()),h:!i&&!j?2:j?0:1});t+=k*U()})}else for(let i=0;i<tn;i++)clicks.push({t:sec(i*U()),h:i?1:2});
    act=ch(n-1);T0+=g.len;end=T0}
  CX=old;return{seq,hits:hits.sort((a,b)=>a.t-b.t),clicks,end:T0};
}
let AC,OUT,BUF={},LD={},PL=null,tok=0;
function wake(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;c.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(c)}if(AC.state!='running')AC.resume()?.catch?.(()=>{});
  try{if(navigator.audioSession)navigator.audioSession.type=TU.on?'play-and-record':'playback'}catch{}}      // on an iPad or iPhone, plays even when the silent switch is on
function load(s,tell){             // a few recorded notes of one instrument; the ones between are tuned from the nearest
  if(LD[s])return LD[s];const N=SDT[s].n,o={};let k=0;
  const get_=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);return r.arrayBuffer()},Z=SDT[s].b,all_=Z&&get_(`sounds/${s}.mp3`);let at=0;const cuts=N.map((_,i)=>Z&&[at,at+=Z[i]]);
  LD[s]=Promise.all(N.map(async(m,i)=>{const a=Z?(await all_).slice(...cuts[i]):await get_(`piano/${m}.mp3`),b=await new Promise((y,n)=>{const p=AC.decodeAudioData(a,y,n);if(p&&p.catch)p.catch(n)}),d=b.getChannelData(0);let q=0;while(q<d.length&&Math.abs(d[q])<.004)q++;o[m]={b,o:Math.max(0,q/b.sampleRate-.002)};tell&&tell(++k/N.length)})).then(()=>{BUF[s]=o;for(const x of Object.keys(BUF).filter(x=>x!=s&&x!=snd()).slice(0,-1)){delete BUF[x];delete LD[x]}});
  LD[s].catch(()=>{delete LD[s]});return LD[s];
}
function strike(m,when,dur,v,out,s=snd()){const B=BUF[s];if(!B)return;const N=SDT[s].n;let i=0;N.forEach((n,j)=>{if(Math.abs(n-m)<Math.abs(N[i]-m))i=j});const k=N[i],q=B[k],l=SDT[s].l[i],n=AC.createBufferSource(),g=AC.createGain();n.buffer=q.b;n.playbackRate.value=2**((m-k)/12);if(l){n.loop=true;n.loopStart=q.o+l[0];n.loopEnd=q.o+l[0]+l[1]}
  g.gain.setValueAtTime(v,when);g.gain.setTargetAtTime(0,when+Math.max(.06,dur-.03),REL[s]||.09);n.connect(g);g.connect(out);n.start(when,q.o);n.stop(when+dur+.9)}
function tick(when,h,out){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=[980,1175,1760,760][h];g.gain.setValueAtTime([.16,.32,.5,.1][h],when);g.gain.exponentialRampToValueAtTime(.001,when+.05);o.connect(g);g.connect(out);o.start(when);o.stop(when+.06)}
const pst8=t=>{$('state').textContent=t},ico=on=>{$('pages').classList.toggle('on',on);$('go').innerHTML=(on?'<svg class="i" viewBox="0 0 24 24"><path d="M6 6h12v12H6z" fill="currentColor"/></svg>':'<svg class="i" viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>')+`<span>${on?'Stop':'Play'}</span>`};
async function play(){
  if(PL||tok&1)return stop();metro(false);if(PT.v)pStop();if(TU.on)mic(false);wake();const me=++tok,I=snd(),nm_=SN[I].toLowerCase();ico(true);pst8(`Loading ${nm_}…`);
  try{await load(I,f=>me==tok&&pst8(`Loading ${nm_} ${Math.round(f*100)}%`))}catch{if(me==tok){stop();pst8(`The ${nm_} couldn't load. Check your connection and press Play again.`)}return}
  if(me!=tok)return;const g=song(),k=Math.max(0,g.seq.findIndex(q=>q.s==cur.s&&q.b==cur.b)),out=AC.createGain();out.connect(OUT);
  const a=g.seq[k],from=a.t0,own=g.clicks.filter(c=>c.t>=from-1e-6&&c.t<from+a.len-1e-6),count=$('click').checked?a.len:0,lead=own.map(c=>({t:c.t-count,h:c.h})),t0=AC.currentTime+.15+count-from;
  PL={...g,snd:I,t0,out,from,i:g.hits.findIndex(h=>h.t>=from-1e-6),ck:[...(count?lead:[]),...g.clicks.filter(c=>c.t>=from-1e-6)],c:0,k:-9};if(PL.i<0)PL.i=g.hits.length;pump();PL.id=setInterval(pump,60);PL.r=requestAnimationFrame(follow);
}
function pump(){const p=PL;if(!p)return;const now=AC.currentTime,lim=now+(document.hidden?2.5:.4),w=t=>p.t0+t;while(p.i<p.hits.length&&w(p.hits[p.i].t)<lim){const h=p.hits[p.i++];const m=part(p.snd,h.k,h.m);if(m!=null)strike(m,Math.max(now,w(h.t)),h.d,h.v,p.out,p.snd)}
  while(p.c<p.ck.length&&w(p.ck[p.c].t)<lim){const c=p.ck[p.c++];if($('click').checked&&w(c.t)>=now-.01)tick(Math.max(now,w(c.t)),c.h,p.out)}if(now-p.t0>p.end)stop()}
function follow(){const p=PL;if(!p)return;const x=AC.currentTime-p.t0;if(x<p.from)pst8('Count-in…');else{let k=Math.max(0,p.k);while(k<p.seq.length-1&&x>=p.seq[k].t0+p.seq[k].len)k++;const q=p.seq[k];if(k!=p.k){p.k=k;pst8(`Bar ${q.n} of ${flat().length}`+(q.of>1?`, time ${q.p} of ${q.of}`:''))}line(q,Math.min(1,(x-q.t0)/q.len),p)}p.r=requestAnimationFrame(follow)}
function line(q,f,p){const r=$('pages').querySelector(`[data-b="${q.s}-${q.b}"]`);if(!r)return;const v=r.ownerSVGElement;let l=$('now');if(!l||l.ownerSVGElement!=v){l&&l.remove();l=document.createElementNS('http://www.w3.org/2000/svg','g');l.id='now';l.innerHTML='<rect fill="#e8472f" fill-opacity=".16"/><rect width="2" fill="#c42e18"/>';v.appendChild(l);p.on=null}
  const[a,b]=l.children,x=+r.getAttribute('x'),w=+r.getAttribute('width');if(p.on!=r){p.on=r;for(const k of['x','y','width','height'])a.setAttribute(k,r.getAttribute(k));b.setAttribute('y',r.getAttribute('y'));b.setAttribute('height',r.getAttribute('height'));seen(r)}b.setAttribute('x',x+f*w)}
function stop(){tok+=tok&1?1:0;const p=PL;PL=null;if(p){clearInterval(p.id);cancelAnimationFrame(p.r);p.out.gain.setTargetAtTime(0,AC.currentTime,.04);setTimeout(()=>p.out.disconnect(),400)}const l=$('now');l&&l.remove();ico(false);where()}

$('snd').innerHTML=Object.entries(SN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('snd').onchange=async e=>{const v=e.target.value,on=PL||tok&1,q=PL&&PL.seq[Math.max(0,PL.k)];stop();if(q)cur={s:q.s,b:q.b};edit(()=>S.snd=v);if(on){resetN();return play()}   // while it plays, carry on from the same bar
  wake();pst8(`Loading ${SN[v].toLowerCase()}…`);try{await load(v);if(snd()!=v||PL||tok&1)return;where();const w=voice({r:T(),q:isMin(S.key)?'m':'',b:null});[['b',w.b],...w.h.map(m=>['h',m])].forEach(([k,m])=>{const p=part(v,k,m);if(p!=null)strike(p,AC.currentTime+.02,.9,.7,OUT,v)})}catch{if(snd()==v&&!PL){where();toast(`${SN[v]} couldn't load. Check your connection.`)}}};
