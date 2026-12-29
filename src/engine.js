// ---------- time inside a bar: 840 ticks to a quarter note, so halves, thirds, fifths, sixths and sevenths all land exactly
const Q=840;let CX={t:'4/4',k:'C'};           // the time signature and key of the bar being worked on
const mt=s=>s.split('/').map(Number),TSOK=s=>{const m=/^(\d{1,2})\/(2|4|8|16)$/.exec(s||'');return!!m&&+m[1]>0&&+m[1]<=24};
const U=()=>4*Q/mt(CX.t)[1],beats=()=>mt(CX.t)[0],TOT=()=>beats()*U(),T=()=>rel(CX.k);
const CMP=()=>{const[n,d]=mt(CX.t);return d>=8&&n%3==0},V=()=>CMP()?3*U():U(),GB=()=>TOT()/V();   // the grid's beat: a dotted one in 6/8, 9/8, 12/8
const NORM=()=>CMP()?[1,3,6,12]:[1,2,4,8,16];
const SPL=()=>{const d=mt(CX.t)[1];return CMP()?(d==8?[1,3,6,12,2,4,5,7]:[1,3,6,2]):d==2?[1,2,4,8,16,3,5,6,7]:d==4?[1,2,4,8,3,5,6,7]:d==8?[1,2,4,3]:[1,2]};
const tup=n=>{const N=NORM();if(N.includes(n))return null;const m=CMP()&&n==2?3:Math.max(...N.filter(x=>x<n));return{n,base:V()/m}};
const VN={5040:'Dotted whole',3360:'Whole',2520:'Dotted half',1680:'Half',1260:'Dotted quarter',840:'Quarter',630:'Dotted 8th',420:'8ths',315:'Dotted 16th',210:'16ths',105:'32nds'},TN={2:'Duplet',3:'Triplet',4:'Quadruplet',5:'Quintuplet',6:'Sextuplet',7:'Septuplet'};
const splitName=n=>{const t=tup(n);return t?TN[n]:VN[V()/n]};
const GRP=()=>{const[n,d]=mt(CX.t);if(d<8)return null;if(n%3==0)return Array(n/3).fill(3);if(n<5)return n==4?[2,2]:[n];let k=Math.floor(n/3);while((n-3*k)%2)k--;const a=Array(k).fill(3),b=Array((n-3*k)/2).fill(2);return n==7?[...b,...a]:[...a,...b]};
const gAt=t=>{const g=GRP(),u=U();let a=0;for(let i=0;i<g.length;i++){if(t<a+g[i]*u)return{i,o:t-a,n:g[i]*u};a+=g[i]*u}return{i:g.length,o:0,n:u}};
const SUBN=[[0,''],[.25,'e'],[.5,'&'],[.75,'a'],[.125,'+1'],[.375,'+3'],[.625,'+5'],[.875,'+7']];
const sub=o=>{const u=U(),f=SUBN.find(s=>s[0]*u==o);return f?f[1]:o*3==u?'t2':o*3==2*u?'t3':'~'+o},pname=t=>Math.floor(t/U())+1+sub(t%U());
function ptick(s){const m=s.match(/^(\d{1,2})(e|&|a|\+[1357]|t[23]|~\d+)?$/i);if(!m||+m[1]<1||+m[1]>beats())return null;const u=U(),x=(m[2]||'').toLowerCase(),o=x[0]=='~'?+x.slice(1):x=='t2'?u/3:x=='t3'?2*u/3:SUBN.find(k=>k[1]==x)[0]*u;return o>=u||o%1?null:(m[1]-1)*u+o}
const HOLD=/^[.\/]$/,NCH=/^n\.?c\.?$/i;
// what people really type: commas, bars or dashes between chords, a space inside one chord, the letter o for diminished
const tidy_=s=>s.replace(/(^|\s)[1-7](?:-[1-7]){2,}(?=\s|$)/g,m=>m.replace(/-/g,' ')).replace(/(^|\s)([A-Ga-g][#b♯♭]?) +minor +(?=\d)/gi,'$1$2m').replace(/\bno[ -]?chord\b/gi,'NC').replace(/△/g,'Δ').replace(/[|,;，、](?![^(]*\))/g,' ').replace(/\s[–—-]+\s/g,' ').replace(/[–—]/g,'-').replace(/([A-Ga-g1-7][^\s-]*)-(?=[A-G](?![A-Z]))/g,'$1 ')
  .replace(/(^|\s)([A-Ga-g][#b♯♭]?)o(?=7|\/|\s|$)/g,'$1$2°').replace(/(^|\s)([A-Ga-g][#b♯♭]?) +(major|maj|minor|min|dim|aug|sus)(?=\d|\s|$|\/|\()/gi,'$1$2$3').replace(/(^|\s)([A-Ga-g][#b♯♭]?(?:maj|min|m|M|dim|sus|add)) +(\d+)(?=\s|$)/g,'$1$2$3').replace(/(^|\s)([A-Ga-g][#b♯♭]?)major(?=\s|$)/gi,'$1$2').replace(/(^|\s)([A-Ga-g][#b♯♭]?)minor(?=\d|\s|$|\/)/gi,'$1$2m');
const toks=s=>tidy_(s).replace(/\bn\.? ?c\b\.?/gi,'NC').replace(/…/g,'...').replace(/[–—]/g,'-').replace(/\s*@\s*/g,'@').replace(/\./g,' . ').trim().split(/\s+/).filter(Boolean);
const cut=x=>{const i=x.lastIndexOf('@');return i<0?[x,null]:[x.slice(0,i),x.slice(i+1)]};
function bar(s){                   // chord text -> {ev:[{t,x,c|nc|bad}],rep,err}, t in ticks
  const n=beats(),u=U(),k=toks(s),o={ev:[],rep:false,err:''};
  if(!k.length)return o;if(k.length==1&&k[0]=='%'){o.rep=true;return o}
  const free=k.filter(x=>!x.includes('@')),held=free.some(x=>HOLD.test(x)),L=Math.min(free.length,n);if(free.length>n)o.err=`"${s.trim()}" has more than ${n} beats`;
  const add=(x,t)=>{o.ev=o.ev.filter(e=>e.t!=t);if(NCH.test(x))return o.ev.push({t,x:'NC',nc:1});const c=chord(x,T());if(c)o.ev.push({t,x,c});else{o.ev.push({t,x,bad:x});o.err=`"${x}" isn't a chord I know. It prints as typed.`}};
  free.slice(0,n).forEach((x,i)=>HOLD.test(x)||add(x,(held?i:Math.ceil(i*n/L))*u));
  k.forEach(x=>{if(!x.includes('@'))return;const[a,p]=cut(x),t=ptick(p);if(t==null)o.err=`"${x}" points to a beat this bar doesn't have`;else add(a,t)});
  o.ev.sort((a,b)=>a.t-b.t);return o;
}
const clean1=s=>toks(s).map(x=>{if(HOLD.test(x)||x=='%')return x;const[a,p]=cut(x),e=p==null?'':'@'+p.toLowerCase();if(NCH.test(a))return'NC'+e;const c=chord(a,T());return(c?text(c):a)+e}).join(' ');
function ser(l){                   // [{t,x}] -> the simplest text that means the same
  const u=U();l=l.slice().sort((a,b)=>a.t-b.t);if(!l.length)return'';
  const same=s=>{const e=bar(s).ev;return e.length==l.length&&e.every((v,i)=>v.t==l[i].t)},a=l.map(x=>x.x).join(' ');if(same(a))return a;
  if(l.every(x=>x.t%u==0)&&l[0].t==0){const h=Array(beats()).fill('.');l.forEach(x=>h[x.t/u]=x.x);const f=h.join(' '),g=f.replace(/( \.)+$/,'');return same(g)?g:f}
  return l.map(x=>x.t?x.x+'@'+pname(x.t):x.x).join(' ');
}

// ---------- rhythm. b.r={m:'s' slashes|'n' notes, f:'t'|'b' clef, b:[[cell..] per grid beat]}; cell: x or a pitch = hit, - = hold, r = rest
const isR=v=>v=='r',PIT=/^([A-G])(b|#)?(\d)$/;
function evs(r,carry,v=V()){       // cells -> [{t,d,v,in}]
  const o=[];r.b.forEach((c,i)=>c.forEach((w,j)=>{const d=v/c.length,t=i*v+j*d,l=o[o.length-1];
    if(w=='-'){if(l)l.d+=d;else if(carry&&(r.m=='s'||PIT.test(carry)))o.push({t,d,v:carry,in:1});else o.push({t,d,v:r.m=='s'?'x':'r'})}
    else if(w=='r'||(r.m=='n'&&!PIT.test(w))){if(l&&isR(l.v))l.d+=d;else o.push({t,d,v:'r'})}else o.push({t,d,v:w})}));return o;
}
function cellsOf(ev,keep){         // events -> cells, with the coarsest split that fits
  const u=V(),b=[],sp=SPL();for(let i=0;i<GB();i++){const a=i*u,cuts=ev.filter(e=>e.t>a&&e.t<a+u).map(e=>e.t-a),n=[keep&&keep[i],...sp].find(k=>sp.includes(k)&&cuts.every(c=>c%(u/k)==0))||Math.max(...sp.filter(k=>!tup(k))),st=u/n;
    b.push(Array.from({length:n},(_,j)=>{const t=a+j*st,s=ev.find(e=>e.t>=t&&e.t<t+st);if(s)return s.in&&t==0?'-':s.v;const h=ev.find(e=>e.t<t&&e.t+e.d>t);return!h||isR(h.v)?'r':'-'}))}return b;
}
const merge=ev=>{const o=[];ev.sort((a,b)=>a.t-b.t).forEach(e=>{const l=o[o.length-1];if(l&&isR(l.v)&&isR(e.v))l.d+=e.d;else o.push({...e})});return o};
function place(ev,t,d,v){const z=t+d,o=[];for(const e of ev){const b=e.t+e.d;if(b<=t||e.t>=z){o.push(e);continue}if(e.t<t)o.push({...e,d:t-e.t});if(b>z)o.push({t:z,d:b-z,v:'r'})}o.push({t,d,v});return merge(o)}
const cx=x=>{CX={t:x.t,k:x.k}};
function flat(){                   // every bar in print order, with its time, key and tempo, and % and ties worked out
  const o=[],old=CX;let t=S.time,k=S.key,q=S.tempo;S.secs.forEach((s,i)=>s.bars.forEach((b,j)=>{const p=o[o.length-1];if(b.t)t=b.t;if(b.k)k=b.k;if(b.q)q=b.q;const rep=b.c.trim()=='%',x={s:i,b:j,bar:b,rep,src:rep&&p?p.src:b,carry:p&&p.last||null,last:null,t,k,q};
    if(b.r&&!rep){cx(x);x.ev=evs(b.r,x.carry);const l=x.ev[x.ev.length-1];x.last=isR(l.v)?null:l.v}o.push(x)}));CX=old;return o;
}
function dflt(c){                  // a plain bar as a rhythm: each chord held until the next
  const n=TOT(),e=bar(c).ev,h=e.length&&e[0].t==0?e:[{t:0},...e];return h.map((x,i)=>({t:x.t,d:(h[i+1]?h[i+1].t:n)-x.t,v:x.nc?'r':'x'}));
}
const mids=()=>{const[n,d]=mt(CX.t),q=n*4/d;return q==4?[2]:q==5||q==6&&d==4?[3]:q>4?Array.from({length:Math.ceil(q/2)-1},(_,i)=>2*i+2):[]};
function longest(t,rem,rest,sp){   // longest single note value that may start at t and keep the beats readable
  const v=V(),n=TOT(),u=U(),d=mt(CX.t)[1],inTup=e=>e%v&&sp[Math.floor(e/v)];
  if(d>=8){const g=gAt(t),o=t%u,L6=6*u;for(const L of[2*L6,L6,3*u,2*u,1.5*u,u,.75*u,.5*u,.25*u]){if(L>rem||L%105||L>5040||inTup(t+L))continue;
      if(L==2*L6?t==0&&n==L&&!rest:L==L6?CMP()&&!rest&&(n%L6?t%(3*u)==0:t%L6==0):L==3*u?g.o==0&&g.n==L:L==2*u?g.o==0||(g.o==u&&!rest&&g.n==3*u):L==1.5*u?o==0&&!rest&&g.o+L<=g.n:L==u?o==0:L==.75*u?o==0&&!rest:t%L==0)return L}return 105}
  const o=t%Q,M=mids().map(m=>m*Q),cross=e=>M.some(m=>t<m&&e>m),strong=x=>x==0||x==n||M.includes(x);
  for(const L of[5040,3360,2520,1680,1260,840,630,420,315,210,105]){if(L>rem)continue;const e=t+L;if(inTup(e))continue;const x=cross(e);
    if(L==5040?t==0&&n==L&&!rest:L==3360?t==0&&!rest&&n!=5040:L==2520?!rest&&(t==0&&n<=5*Q||strong(t)&&strong(e)):L==1680?o==0&&!x&&!(rest&&n==3*Q):L==1260?o==0&&!x&&!rest:L==840?o==0||(o==420&&!rest&&!x):L==630?o==0&&!rest:L==420?o%420==0||(o==210&&!rest):L==315?o%420==0&&!rest:L==210?o%210==0:true)return L}return 105;
}
const WR1=new Set([5040,3360,2520,1680,1260,840,630,420,315,210,105]);
function items(r,ev){              // events -> written notes and rests, tied where a sound needs more than one. L sounds, W is the written value
  const v=V(),n=TOT(),sp=r.b.map(c=>tup(c.length)),o=[];if(ev.length==1&&isR(ev[0].v))return[{t:0,L:n,W:n,v:'r',full:1}];
  for(const e of ev){let t=e.t,m=e.d,k=0;while(m>0.01){const q=t%v,b=Math.floor(t/v),tu=sp[b];let L,W,g=null;if(tu&&(q>0||m<v)){const c=v/tu.n,z=Math.round(Math.min(m,v-q)/c),p=[6,4,3,2,1].find(p=>p<=z&&WR1.has(tu.base*p));L=p*c;W=tu.base*p;g={n:tu.n,b}}else W=L=longest(t,m,isR(e.v),sp);
    m-=L;o.push({t,L,W,at:e.t,v:e.v,tu:g,tie:m>0.01&&!isR(e.v),cont:k>0,in:!k&&!!e.in});t+=L;k++}}
  return o;
}
const FO='FCGDAEB',kalt=l=>{const f=FIF[nm(T())]??0,i=FO.indexOf(LET[l]);return f>0?(i<f?1:0):6-i<-f?-1:0};
const pit=s=>{const m=s.match(PIT);return{l:LET.indexOf(m[1]),a:m[2]=='b'?-1:m[2]?1:0,o:+m[3]}},pst=p=>nm(p)+p.o,midi=p=>12*(p.o+1)+NAT[p.l]+p.a;
const posOf=(p,f)=>(f=='b'?26:38)-(p.o*7+p.l),atPos=(k,f)=>{const d=(f=='b'?26:38)-k,l=md(d,7);return{l,a:kalt(l),o:Math.floor(d/7)}};
function accid(its){const st={};its.forEach(i=>{i.ac='';if(isR(i.v))return;const p=pit(i.v),k=p.l+'/'+p.o,w=st[k]??kalt(p.l);if(i.cont||i.in)return;if(p.a!=w)i.ac=p.a<0?'flat':p.a>0?'sharp':'nat';st[k]=p.a})}

// ---------- drawing one bar of rhythm or notes
const WD={105:8.2,210:8.8,315:9.4,420:11,630:12.4,840:15,1260:18,1680:20,2520:24,3360:28,5040:32},wOf=i=>(WD[i.W]||24)*(i.tu?.9:1)+(i.ac?6.4:0);
function spread(its,x,av){const s=its.reduce((a,i)=>a+wOf(i),0),k=Math.min(1,av/s),ex=Math.max(0,av-s),n=its.reduce((a,i)=>a+i.L,0);if(its[0].full){its[0].x=x+av/2-2.5;its[0].e=x+av;return t=>x+t/TOT()*av}
  let a=x;its.forEach(i=>{i.x=a+(i.ac?6.4*k:0);a+=wOf(i)*k+ex*i.L/n;i.e=a});return t=>{const i=its.find(i=>t<i.t+i.L)||its[its.length-1];return i.x+(t-i.t)/i.L*(i.e-i.x)}}
const beamN=i=>({630:1,420:1,315:2,210:2,105:3})[i.W]||0,dotted=i=>[5040,2520,1260,630,315].includes(i.W);
function tie(x,z,y,up,c){const h=up?-4.2:4.2,g=up?1.1:-1.1,q=(z-x)*.25,f=n=>n.toFixed(2);P.push(['c',`M${f(x)} ${f(y)}C${f(x+q)} ${f(y+h)} ${f(z-q)} ${f(y+h)} ${f(z)} ${f(y)}C${f(z-q)} ${f(y+h+g)} ${f(x+q)} ${f(y+h+g)} ${f(x)} ${f(y)}Z`,c])}
function drawR(y,r,its,sel){       // returns the highest and lowest points used
  const s=r.m=='s',v=V(),d8=mt(CX.t)[1]>=8,HW=1.18*SP;let top=y,bot=y+4*SP;const ex=(a,b)=>{top=Math.min(top,a);bot=Math.max(bot,b)};
  its.forEach(i=>{if(isR(i.v))return;i.p=s?4:posOf(pit(i.v),r.f);i.y=y+i.p*SP/2;i.n=beamN(i)});
  const gid=i=>i.tu?'t'+i.tu.b:d8?gAt(i.t).i:Math.floor(i.t/Q),G=[],n4=TOT()==4*Q||TOT()==2*Q;                        // beam groups
  const whole=a=>{const q=its.filter(i=>i.t>=a&&i.t<a+2*Q);return!d8&&n4&&q.length==4&&q.every(i=>i.W==420&&!i.tu&&!isR(i.v))};
  its.forEach((i,k)=>{if(isR(i.v)||!i.n)return;const l=its[k-1],g=G[G.length-1];if(l&&g&&g[g.length-1]==l&&(gid(l)==gid(i)||(i.t%(2*Q)==Q&&whole(i.t-Q))))g.push(i);else G.push([i])});
  its.forEach(i=>{if(!isR(i.v)&&!i.n)G.push([i])});
  for(const g of G){const dn=s||g.reduce((a,i)=>a+i.p,0)/g.length<=4,n=Math.max(...g.map(i=>i.n)),len=(s?2.7:3.3)*SP+(n>1?(n-1)*2.4:0);
    let end=dn?Math.max(...g.map(i=>i.y+(s?SP:0)))+len:Math.min(...g.map(i=>i.y))-len;if(!s)end=dn?Math.max(end,y+2*SP):Math.min(end,y+2*SP);
    g.forEach((i,k)=>{const c=sel===i.at?'#c42e18':'#000',a=i.x;i.dn=dn;i.end=end;
      if(s){const open=i.W>=1680,sm=i.W<=315,dx=sm?3.4:6,w=open?4.6:sm?2.3:2.6,q=[[a,y+3*SP],[a+dx,y+SP],[a+dx+w,y+SP],[a+w,y+3*SP]];P.push([open?'q':'p',q,c]);i.r=a+dx+w}
      else{P.push(['g',i.W>=3360?'h1':i.W>=1680?'h2':'h4',a,i.y,SP,c]);i.r=a+HW;for(let q=-2;q>=i.p;q-=2)ln(a-1.8,y+q*SP/2,a+HW+1.8,y+q*SP/2,.6);for(let q=10;q<=i.p;q+=2)ln(a-1.8,y+q*SP/2,a+HW+1.8,y+q*SP/2,.6);
        if(i.ac)P.push(['g',i.ac,a-(i.ac=='flat'?4.7:5.4),i.y,SP,c]);ex(i.y-SP/2,i.y+SP/2)}
      if(dotted(i))P.push(['o',i.r+2.4,s?y+1.5*SP:i.p%2?i.y:i.y-SP/2,.95]);
      i.sx=dn?a+(s?.45:.4):a+HW-.4;if(i.W<3360){ln(i.sx,s?y+3*SP:i.y+(dn?.7:-.7),i.sx,end,.85);ex(end-1,end+1)}
      if(g.length==1&&i.n)P.push(['g',(dn?'d':'u')+[0,8,16,32][i.n],i.sx-.4,end,SP]);});
    if(g.length>1)for(let l=1;l<=n;l++){const by=dn?end-2.1-(l-1)*3.2:end+(l-1)*3.2;let k=0;while(k<g.length){if(g[k].n<l){k++;continue}let z=k;while(z+1<g.length&&g[z+1].n>=l)z++;
        let a=g[k].sx-.4,b=g[z].sx+.4;if(z==k){if(k&&(k==g.length-1||g[k].t%420))a-=4.6;else b+=4.6}P.push(['f',a,by,b-a,2.1]);k=z+1}}
  }
  its.forEach(i=>{if(!isR(i.v))return;const W=i.W,n=i.full||W>=3360?'r1':W>=1680?'r2':W>=840?'r4':W>=420?'r8':W>=210?'r16':'r32';P.push(['g',n,i.x,n=='r1'?y+SP:y+2*SP,SP,sel===i.at&&sel!=null?'#c42e18':'#000']);if(!i.full&&dotted(i))P.push(['o',i.x+(W>=1260?7.2:6.6),y+1.5*SP,.95])});
  for(const b of new Set(its.filter(i=>i.tu).map(i=>i.tu.b))){const q=its.filter(i=>i.tu&&i.tu.b==b),h=q.find(i=>!isR(i.v));if(!h)continue;const dn=h.dn,all=G.some(g=>q.every(i=>g.includes(i))),a=q[0].x,z=q[q.length-1].x+4,m=(a+z)/2;
    const e=dn?Math.max(...q.map(i=>i.end||0)):Math.min(...q.map(i=>i.end||999)),ty=dn?e+7.4:e-2.4;tx(m,ty,h.tu.n,7,{b:1,a:'m'});if(!all){const by=ty-2.4,k=dn?-2.4:2.4;if(m-4>a)ln(a,by,m-4,by,.6);if(z>m+4)ln(m+4,by,z,by,.6);ln(a,by,a,by+k,.6);ln(z,by,z,by+k,.6)}ex(ty-6,ty+1)}
  its.forEach((i,k)=>{if(i.tie){const n=its[k+1];tieTo(i,n,y,s);ex(i.dn?i.y-9:y,i.dn?y:i.y+9)}});
  return{top:s?Math.min(top,y-3.4*(its.some(i=>i.tie||i.in||i.out)?1:0)):top,bot};
}
const tY=(i,y,s)=>s?y+SP-1.2:i.y+(i.dn?-SP*.75:SP*.75);
const tieTo=(i,n,y,s)=>tie(i.r-(s?1.5:1.6),n.x+(s?5:1.6),tY(i,y,s),s||i.dn);
const ARO='stmaf',ARG={s:['stac',.34],t:['ten',1.35],m:['marc',.95],a:['acc',1.35],f:['ferm',2.42]};   // drawn from the note outwards
function arts(y,its,ar,s,x0){      // staccato, tenuto, marcato, accent and fermata; returns the highest point used
  let top=y;for(const[k,v]of Object.entries(ar)){const t=+k,i=its?its.find(i=>i.at==t&&!i.cont&&!isR(i.v))||its.find(i=>i.at==t):null;if(its&&!i)continue;const cxx=its?(isR(i.v)?i.x+2.4:s?i.x+4.4:i.x+.59*SP):x0(t)+4.4;
    let h=its&&!s&&!isR(i.v)?Math.min(y,i.dn?i.y-SP*.6:(i.end??y)):its&&s?y+SP*.4:y+SP*.4;h-=2.6;for(const c of ARO)if(v.includes(c)){const[g,w]=ARG[c];const hh={s:1.4,t:.8,m:4.6,a:4.4,f:7}[c];P.push(['g',g,cxx-w*SP/2,h,SP]);h-=hh+1.8}top=Math.min(top,h)}
  return top;
}
