// ---------- notes, keys, chords
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],md=(a,n)=>((a%n)+n)%n;
const MAJ=['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F','Gb'],MIN=['Am','Em','Bm','F#m','C#m','G#m','D#m','Bbm','Fm','Cm','Gm','Dm','Ebm'];
const FIF={C:0,G:1,D:2,A:3,E:4,B:5,'F#':6,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6};
const PCM=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'],PCN=['Cm','C#m','Dm','Ebm','Em','Fm','F#m','Gm','G#m','Am','Bbm','Bm'];
const note=s=>({l:LET.indexOf(s[0]),a:s[1]=='b'?-1:s[1]=='#'?1:0}),pc=n=>md(NAT[n.l]+n.a,12);
const at=(t,d,a)=>{const l=md(t.l+d,7),p=md(pc(t)+NAT[d]+a,12);let x=md(p-NAT[l]+6,12)-6;if(Math.abs(x)>1){const nm=(x<0?'C Db D Eb E F Gb G Ab A Bb B':'C C# D D# E F F# G G# A A# B').split(' ')[p];return note(nm)}return{l,a:x}};
const nm=n=>LET[n.l]+(n.a<0?'b':n.a>0?'#':'');
const deg=(t,n)=>{const d=md(n.l-t.l,7);return{d,a:md(pc(n)-pc(t)-NAT[d]+6,12)-6}};
const isMin=k=>k.endsWith('m'),rel=k=>isMin(k)?at(note(k),2,-1):note(k);   // number 1 is the major key or the relative major
const keyName=k=>k.replace('m','').replace('b','♭').replace('#','♯')+(isMin(k)?' minor':' major');
const QOK=/^([Mm]aj|MAJ|[Mm]in|MIN|[Mm]a|MA|[Mm]i|MI|dim|aug|sus|add|alt|no|omit|m|M|\+|-|°|ø|Δ|\d|\(|\)|#|b|♭|♯|,|\/(?=\d))*$/;
const tidy=q=>q.replace(/♭/g,'b').replace(/♯/g,'#').replace(/^(min|Min|MIN|mi|Mi|MI|-)/,'m').replace(/^(maj|Maj|MAJ|ma(?!d)|Ma|MA|M(?=7|9|1|$)|Δ7?)/,m=>m[0]=='Δ'?'maj7':'maj').replace(/^maj$/,'').replace(/^m\(?(maj|Maj|MAJ|ma|Ma|MA|M|Δ)(7|9|11|13)\)?$/,'m(maj$2)');
function chord(s,t){               // text -> {r,q,b} or null
  let m=s.match(/^([b#♭♯]?)([1-7])(.*?)(?:\/([b#♭♯]?)([1-7]))?$/),A=x=>/[b♭]/.test(x||'')?-1:/[#♯]/.test(x||'')?1:0;
  if(m&&QOK.test(m[3]))return{r:at(t,m[2]-1,A(m[1])),q:tidy(m[3]),b:m[5]?at(t,m[5]-1,A(m[4])):null};
  m=s.match(/^([A-Ga-g])([b#♭♯]?)(.*?)(?:\/([A-Ga-g])([b#♭♯]?))?$/);
  if(!m||!QOK.test(m[3]))return null;
  return{r:{l:LET.indexOf(m[1].toUpperCase()),a:A(m[2])},q:tidy(m[3]),b:m[4]?{l:LET.indexOf(m[4].toUpperCase()),a:A(m[5])}:null};
}
const PCD=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[3,1],[4,0],[5,-1],[5,0],[6,-1],[6,0]].map(([d,a])=>({d,a})),OKN=new Set(['0/0','1/0','2/0','3/0','4/0','5/0','6/0','0/1','1/-1','2/-1','3/1','4/-1','4/1','5/-1','6/-1']);
const text=c=>nm(c.r)+c.q+(c.b?'/'+nm(c.b):'');
const numb=(c,t)=>{const f=n=>{let x=deg(t,n);if(!OKN.has(x.d+'/'+x.a))x=PCD[md(pc(n)-pc(t),12)];return(x.a<0?'♭'.repeat(-x.a):'♯'.repeat(x.a))+(x.d+1)};const mi=/^m(?!aj)/.test(c.q);return{m:f(c.r)+(mi?'-':''),s:(mi?c.q.slice(1):c.q).replace(/b/g,'♭').replace(/#/g,'♯'),b:c.b?'/'+f(c.b):''}};
