// ---------- small helpers: menus, questions, messages, saving files
let popE=null;
const unpop=()=>{if(popE){const b=popE.b;popE.e.remove();popE=null;b?.setAttribute?.('aria-expanded','false')}};
function pop(btn,items){           // a small glass menu beside a button
  unpop();const e=document.createElement('div');e.className='pop';e.setAttribute('role','menu');items.filter(Boolean).forEach(([l,f,c])=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=l;if(c)b.className=c;b.onclick=()=>{unpop();f()};e.append(b)});document.body.append(e);
  const r=btn.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight;e.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w>8?r.right-w:r.left))+'px';e.style.top=Math.max(8,r.bottom+h+8<innerHeight?r.bottom+6:Math.min(r.top-h-6,innerHeight-h-8))+'px';popE={e,b:btn};btn.setAttribute('aria-expanded','true');e.firstChild.focus({preventScroll:true});
}
addEventListener('pointerdown',e=>{if(popE&&!popE.e.contains(e.target))unpop()},true);
addEventListener('keydown',e=>{if(!popE)return;const l=[...popE.e.children],i=l.indexOf(document.activeElement);if(e.key=='Escape'||e.key=='Tab'){const b=popE.b;unpop();b.focus?.()}else if(e.key=='ArrowDown'||e.key=='ArrowUp')l[md(i+(e.key=='ArrowDown'?1:-1),l.length)].focus();else return;e.preventDefault()},true);
function ask(title,val,ok,fn,o={}){ // one question in a small window; fn returns a message if the answer won't do
  const d=document.createElement('div');d.className='dlg';d.innerHTML=`<form class="g" role="dialog" aria-modal="true" aria-labelledby="dt"><h2 id="dt">${esc(title)}</h2><input id="dv" value="${esc(val||'')}" maxlength="60" autocomplete="off" aria-describedby="de" aria-label="${esc(title)}"><p id="de" aria-live="polite">${esc(o.hint||'')}</p><div><button type="button" class="q">Cancel</button><button class="go">${esc(ok)}</button></div></form>`;document.body.append(d);
  const i=d.querySelector('input'),back=document.activeElement,end=()=>{d.remove();back?.focus?.({preventScroll:true})},no=()=>{end();o.cancel&&o.cancel()};i.focus();i.select();d.querySelector('.q').onclick=no;d.onpointerdown=e=>{if(e.target==d)no()};d.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')no()};
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const m=fn(i.value);if(typeof m=='string'){const p=$('de');p.textContent=m;p.className='bad';i.focus()}else end()};
}
let tT;function toast(m,undo){const t=$('toast');t.innerHTML='';const s=document.createElement('span');s.textContent=m;t.append(s);if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{t.hidden=true;undo()};t.append(b)}t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,undo?9000:4500)}
let dl,dp=window.claude?.use?claude.use('downloads').then(d=>dl=d,()=>dl=null):null;
async function saveAs(filename,data,what){
  try{if(dp){if(dl===undefined)await dp;if(!dl)return toast(`${what} can't be saved in this view. Open the page while signed in to Claude.`);await dl.save({filename,data});toast(`${what} saved.`)}
    else{const f=typeof File=='function'?new File([data],filename,{type:data.type}):null;if(f&&!mouse&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(x){if(x?.name=='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast(`${what} saved.`)}
  }catch(x){if(x?.name=='AbortError')return;toast(x?.code=='declined'?`${what} not saved.`:x?.code=='rate_limited'?'A save is already open. Finish that one first.':x?.code=='host_unavailable'?'This app can\'t save files. Open the page in a browser.':`${what} couldn't be saved. Try again.`)}
}
const fname=s=>(String(s).replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/ +/g,' ').trim()||'Untitled').slice(0,70);

// ---------- songs kept on this device
const OLD='lead-sheet-maker-1',BX='setudio-arranger',SK=id=>IX+':'+id;let IX=BX,mem={},LS=true;const BADK=new Set();   // IX: where this person's songs are kept. BADK: what the device had no room for
const get=k=>{if(BADK.has(k))return mem[k]??null;try{const v=localStorage.getItem(k);return v??mem[k]??null}catch{LS=false;return mem[k]??null}},drop_=k=>{delete mem[k];BADK.delete(k);try{localStorage.removeItem(k)}catch{}};
function put_(k,v){mem[k]=v;try{localStorage.setItem(k,v);BADK.delete(k);for(const b of[...BADK])try{localStorage.setItem(b,mem[b]);BADK.delete(b)}catch{}return true}catch{if(LS&&!BADK.size)toast('This device has no room left for songs. Use Save song file so you don\'t lose this one.');BADK.add(k);return false}}
// every change gets a later stamp than any seen before, on any device, so a wrong clock can't make an old copy win
let HL=0;const st_=v=>(v=+v)>0&&v<9e12?v:0,seen_=(...l)=>l.forEach(v=>{if(st_(v)>HL)HL=v}),now_=()=>HL=Math.max(Date.now(),HL+1);
let LB={folders:[],songs:[],del:{},fd:{}},ID=null,VIEW='home',FV=null,FO_=false;   // del, fd: when a song or a project was deleted
const songOf=id=>LB.songs.find(s=>s.id==id),foldOf=id=>LB.folders.find(f=>f.id==id),same_=(a,b)=>{const j=x=>JSON.stringify(x,(k,v)=>k=='id'?undefined:v);return j(a)==j(b)};
const libOf=()=>{let d={};try{d=JSON.parse(get(IX)||'{}')||{}}catch{}const ok=v=>typeof v=='string'&&v,ds=o=>{const q={};for(const[k,v]of Object.entries(o||{}))if(st_(v))q[k]=+v;return q};return{folders:(Array.isArray(d.folders)?d.folders:[]).filter(f=>f&&ok(f.id)).map(f=>{const name=String(f.name||'Project');return{...f,name,ln:name,na:st_(f.na)||1}}),songs:(Array.isArray(d.songs)?d.songs:[]).filter(s=>s&&ok(s.id)&&get(SK(s.id))!=null).map(s=>({...s,at:st_(s.at)||1,fa:st_(s.fa),f:s.f||null,lf:s.f||null})),del:ds(d.del),fd:ds(d.fd)}};
function join_(D){                   // the newest of each thing wins: name, project, place, deletion
  for(const k of['del','fd'])for(const i in D[k])LB[k][i]=Math.max(LB[k][i]||0,D[k][i]);
  for(const s of D.songs){const m=songOf(s.id);if(!m){LB.songs.push(s);continue}if(s.at>m.at)Object.assign(m,metaOf(s),{at:s.at});if(s.fa>(m.fa||0)){m.f=m.lf=s.f;m.fa=s.fa}m.sy=Math.max(m.sy||0,s.sy||0);m.sn=Math.max(m.sn||0,s.sn||0)}
  for(const f of D.folders){const m=foldOf(f.id);if(!m)LB.folders.push(f);else if(f.na>(m.na||0)){m.name=m.ln=f.name;m.na=f.na}}
  for(const s of LB.songs)seen_(s.at,s.fa);for(const f of LB.folders)seen_(f.na);seen_(...Object.values(LB.del),...Object.values(LB.fd));
  LB.songs=LB.songs.filter(s=>{if(LB.del[s.id]>=s.at)return false;delete LB.del[s.id];return true});LB.folders=LB.folders.filter(f=>{if(LB.fd[f.id]>=(f.na||1))return false;delete LB.fd[f.id];return true})}
function readLib(){LB={folders:[],songs:[],del:{},fd:{}};join_(libOf());       // a song that is still stored but missing from the list is put back, as the oldest copy there is
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith(IX+':'))continue;const id=k.slice(IX.length+1);if(LB.del[id]||songOf(id))continue;const s=loadS(id);if(s)LB.songs.push({id,f:null,lf:null,fa:0,at:1,...metaOf(s)})}}catch{}}
const putL=()=>{join_(libOf());put_(IX,JSON.stringify(LB))};   // another tab may have changed the list since this one read it
function wLib(){for(const s of LB.songs)if((s.f||null)!==(s.lf||null)){s.lf=s.f||null;s.fa=now_()}for(const f of LB.folders)if(f.name!==f.ln){f.ln=f.name;f.na=now_()}putL();kick();saveMsg()}
const nidS=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),metaOf=s=>({title:s.title,artist:s.artist,key:s.key,tempo:s.tempo,time:s.time});
const store=()=>{if(!ID)return;put_(SK(ID),JSON.stringify(S));let m=songOf(ID);if(!m)LB.songs.push(m={id:ID,f:null,lf:null,fa:0});Object.assign(m,metaOf(S),{at:now_()});wLib()};
const loadS=id=>{try{return valid(JSON.parse(get(SK(id))))}catch{return null}};
function addSong(s,f=null,id=nidS()){const at=now_();LB.songs.push({id,f,at,...metaOf(s)});put_(SK(id),JSON.stringify(s));wLib();try{navigator.storage?.persist?.()}catch{}return id}
function openSong(id,c){const s=loadS(id);if(!s)return toast('That song couldn\'t be opened.');stop();$('toast').hidden=true;setZ(1);toolsOff();if(open)setOpen(false);if(PEN)pen(false);S=s;ID=id;cur=c||{s:0,b:0};past=[];next=[];bt=null;bmS='';fit();$('det').hidden=true;$('facts').setAttribute('aria-expanded',false);nav('song');all();$('write').scrollTop=0;$('roll').scrollTop=0;saveMsg()}
function newSong(){const id=addSong(blank(),FV);openSong(id);$('title').focus()}
const songFile=(kind,name,songs,x={})=>saveAs(`${fname(name)} ${kind=='song'?'song':'project'}.json`,new Blob([JSON.stringify({app:'Setudio Arranger',v:2,kind,name,...x,songs})],{type:'application/json'}),kind=='song'?'Song file':'Project file');
const songsFile=(kind,name,l)=>{const g=l.map(m=>[m,loadS(m.id)]).filter(x=>x[1]),fs=new Set(l.map(m=>m.f));songFile(kind,name,g.map(x=>x[1]),{folders:LB.folders.filter(f=>kind=='all'||fs.has(f.id)).map(f=>({id:f.id,name:f.name})),meta:g.map(([m])=>({id:m.id,f:m.f||null}))})};
const saveSong=id=>{const s=id==ID&&S?S:loadS(id);s&&songFile('song',s.title||'Untitled',[s])};
$('file').onchange=async e=>{const l=[...e.target.files];e.target.value='';let n=0,bad=0,had=0,last=null;const id_=v=>typeof v=='string'&&/^[\w-]{4,60}$/.test(v)?v:null;
  for(const f of l){try{const d=JSON.parse(await f.text()),raw=Array.isArray(d.songs)?d.songs:[d],M=Array.isArray(d.meta)&&d.meta.length==raw.length?d.meta:null,good=raw.map((s,i)=>[valid(s),M?.[i]]).filter(x=>x[0]);if(!good.length)throw 0;let fo=FV;
      const box={};if(M)for(const g of Array.isArray(d.folders)?d.folders:[]){const i=id_(g?.id);if(!i)continue;const nm=String(g.name||'Project').slice(0,40);if(!foldOf(i))LB.folders.push({id:i,name:nm,na:now_()});box[i]=i}else if(d.kind=='project'){fo=nidS();LB.folders.push({id:fo,name:String(d.name||'Project').slice(0,40),na:now_()})}
      for(const[s,m]of good){const i=M&&id_(m?.id),to=M?box[m?.f]||null:fo;if(i&&songOf(i)){if(same_(loadS(i),s)){had++;continue}s.title=((s.title||'Untitled')+' (from file)').slice(0,80);last=addSong(s,to)}else last=addSong(s,to,i||undefined);n++}wLib()}catch{bad++}}
  if(n==1&&!bad&&!had)openSong(last);else nav('home');toast(n||had?[n&&`${n} ${n==1?'song':'songs'} opened.`,had&&`${had} already here.`,bad&&`${bad} ${bad==1?'file wasn\'t':'files weren\'t'} a song file.`].filter(Boolean).join(' '):'That isn\'t a Setudio Arranger song file.')};

// ---------- moving between the pages
function nav(v){if(VIEW=='song'&&v!='song'){stop();toolsOff();full_(false);document.activeElement?.blur?.();if(PEN)pen(false)}if(VIEW!=v)$('toast').hidden=true;VIEW=v;$('app').dataset.view=v;for(const[k,q]of[['home','n-home'],['set','n-set']])$(q).setAttribute('aria-current',v==k&&!(k=='home'&&FV)?'page':'false');if(v!='song')pvOff();if(v=='home')home_();if(v=='set')setUI();folders();try{sessionStorage.setItem(BX+'-at',JSON.stringify({v,id:ID}))}catch{}}
function folders(){$('n-proj').setAttribute('aria-expanded',FO_);$('fl').hidden=!FO_||VIEW=='song';$('fl').innerHTML=LB.folders.map(f=>`<button data-f="${esc(f.id)}" aria-current="${FV==f.id&&VIEW=='home'?'page':'false'}"><span>${esc(f.name)}</span><small>${LB.songs.filter(s=>s.f==f.id).length}</small></button>`).join('')+`<button data-new="1">${ic('plus')}New project</button>`}
$('n-home').onclick=$('logo').onclick=()=>{FV=null;$('find').value='';nav('home')};$('n-set').onclick=()=>nav('set');
$('n-proj').onclick=()=>{if(VIEW=='song'){FO_=true;return nav('home')}FO_=!FO_;folders()};
const newFolder=cb=>ask('Name the project','','Create',v=>{if(!v.trim())return'Type a name first.';const f={id:nidS(),name:v.trim().slice(0,40),na:now_()};LB.folders.push(f);wLib();FO_=true;cb(f)},{hint:'For example an album, a show or a client'});
$('fl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.new)return newFolder(f=>{FV=f.id;nav('home')});FV=b.dataset.f;$('find').value='';nav('home')};
const ago=t=>{if(t<1e6)return'Recovered';const d=Math.floor((Date.now()-t)/6e4),D=Math.floor((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);return d<1?'Just now':d<60?`${d} min ago`:D<1?'Today':D<2?'Yesterday':D<7?`${D} days ago`:new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
function home_(){
  if(FV&&!LB.folders.some(f=>f.id==FV))FV=null;const q=$('find').value.trim().toLowerCase(),f=LB.folders.find(f=>f.id==FV);let l=LB.songs.slice().sort((a,b)=>b.at-a.at);if(q)l=l.filter(s=>`${s.title} ${s.artist}`.toLowerCase().includes(q));else if(f)l=l.filter(s=>s.f==f.id);
  $('hh').textContent=q?'Search':f?f.name:'Recent songs';$('fm').hidden=!f||!!q;
  $('cards').innerHTML=l.map(s=>{const p=LB.folders.find(f=>f.id==s.f);return`<article class="card" data-id="${esc(s.id)}"><button class="opn" aria-label="Open ${esc(s.title||'Untitled')}"><span class="k">${KS.has(s.key)?pretty(s.key):''}</span><span class="bpm">${s.tempo?esc(s.tempo)+' BPM':''}<br>${esc(s.time||'')}</span><span class="tt">${esc(s.title||'Untitled')}</span><span class="ar">${esc(s.artist||'No artist yet')}</span><span class="ag">${ago(s.at)}${p&&!f?`, in ${esc(p.name)}`:''}</span></button><button class="sq mr" aria-label="More for ${esc(s.title||'Untitled')}" aria-haspopup="true">${ic('more')}</button></article>`}).join('');
  $('none').hidden=!!l.length;$('none').innerHTML=q?'<p>No song has that name.</p>':f?'<p>This project is empty. Tap New song to add one.</p>':'<p>No songs yet. Tap New song to start, or look at the sample first.</p><button id="smp">Open the sample song</button>';const b=$('smp');if(b)b.onclick=()=>openSong(addSong(valid(sample())));
}
$('find').oninput=()=>home_();$('ns').onclick=newSong;$('of').onclick=()=>$('file').click();
const delSong=id=>{const m=LB.songs.find(s=>s.id==id),d=get(SK(id));if(!m)return;LB.songs=LB.songs.filter(s=>s.id!=id);LB.del[id]=now_();drop_(SK(id));wLib();if(ID==id)ID=null;nav('home');toast(`"${m.title||'Untitled'}" deleted.`,()=>{put_(SK(id),d);LB.songs.push({...m,at:now_()});wLib();if(VIEW=='home')home_();folders()})};
const dup=id=>{const s=loadS(id),m=LB.songs.find(s=>s.id==id);if(!s)return;s.title=((s.title||'Untitled')+' copy').slice(0,80);return addSong(s,m.f)};
const into=(id,f)=>{const m=songOf(id);if(!m||f&&!foldOf(f.id))return toast('That was changed in another window. Try again.');m.f=f?f.id:null;wLib();if(VIEW=='home')home_();folders();if(f)toast(`Moved to ${f.name}.`)};
const moveTo=(id,b)=>pop(b,[...LB.folders.map(f=>[f.name,()=>into(id,f)]),LB.songs.find(s=>s.id==id).f&&['Take out of its project',()=>into(id,null),'line'],['New project…',()=>newFolder(f=>into(id,f))]]);
const songMenu=(id,b)=>pop(b,[['Make a copy',()=>{const n=dup(id);if(VIEW=='song')openSong(n);else{home_();folders()}toast('Copy made.')}],['Move to a project…',()=>moveTo(id,b)],['Save song file',()=>saveSong(id)],['Delete song',()=>delSong(id),'bad']]);
$('cards').onclick=e=>{const c=e.target.closest('.card');if(!c)return;e.target.closest('.mr')?songMenu(c.dataset.id,e.target.closest('.mr')):openSong(c.dataset.id)};
$('fm').onclick=e=>{const id=FV,f=foldOf(id);if(!f)return nav('home');const l=LB.songs.filter(s=>s.f==id),lost=()=>{nav('home');toast('That project was changed in another window.')};pop(e.currentTarget,[['Rename project',()=>ask('Rename the project',f.name,'Rename',v=>{if(!v.trim())return'Type a name first.';const f=foldOf(id);if(!f)return void lost();f.name=v.trim().slice(0,40);wLib();nav('home')})],l.length&&['Save project file',()=>songsFile('project',f.name,LB.songs.filter(s=>s.f==id))],['Delete project, keep its songs',()=>{const f=foldOf(id);if(!f)return lost();const l=LB.songs.filter(s=>s.f==id),was=l.map(s=>s.id);LB.folders=LB.folders.filter(x=>x!=f);LB.fd[id]=now_();l.forEach(s=>s.f=null);wLib();FV=null;nav('home');toast(`Project "${f.name}" deleted. Its songs are still here.`,()=>{LB.folders.push({...f,na:now_()});LB.songs.forEach(s=>{if(was.includes(s.id)&&!s.f)s.f=id});wLib();nav('home')})},'bad']])};
$('bk').onclick=()=>{FV=LB.songs.find(s=>s.id==ID)?.f||null;nav('home')};$('smore').onclick=e=>songMenu(ID,e.currentTarget);
addEventListener('storage',e=>{if(ID&&e.key==SK(ID)&&e.newValue&&VIEW=='song'&&e.newValue!=JSON.stringify(S))return fresh();if(e.key==IX&&e.newValue){join_(libOf());if(ID&&!songOf(ID)){const o=VIEW=='song';ID=null;if(o){nav('home');return toast('That song was deleted in another window.')}}if(VIEW=='home')home_();folders()}});

// ---------- settings
const PF=BX+'-fonts';
function font(u,s){if(FD.sets[u])FU=u;if(FD.sets[s])FS=s;$('app').dataset.f=FU;document.body.dataset.f=FU}
function setUI(){const mk=(id,on,sh)=>{$(id).innerHTML=Object.entries(FD.sets).map(([k,f])=>`<button data-k="${k}" aria-pressed="${k==on}" class="f-${k}"><b>${sh?'C&nbsp; Am7&nbsp; F/A&nbsp; Gsus4':f.n}</b><small>${sh?f.n:{stage:'Strong and compact',modern:'Clean and friendly',classic:'Like a printed music book',hand:'Like a player’s own chart'}[k]}</small></button>`).join('')};mk('fa',FU);mk('fs',FS,1)}
$('fa').onclick=$('fs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=e.currentTarget.id=='fa';a?font(b.dataset.k,FS):font(FU,b.dataset.k);put_(PF,JSON.stringify([FU,FS]));setUI();$(a?'fa':'fs').querySelector(`[data-k="${b.dataset.k}"]`).focus()};
$('bkall').onclick=()=>{LB.songs.length?songsFile('all','All my songs',LB.songs):toast('There are no songs to save yet.')};$('bkopen').onclick=()=>$('file').click();
if(!window.claude)TIPS[TIPS.length-1][1].splice(1,0,['Make it an app','On an iPad or iPhone, open this page in Safari, tap Share, then <b>Add to Home Screen</b>. It then opens full screen, works without internet, and keeps its songs apart from Safari’s.']);
TIPS.forEach(([h,l],i)=>$('tips').insertAdjacentHTML('beforeend',`<details${i?'':' open'}><summary>${h}</summary><dl>${l.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>`));

