// ---------- keeping songs safe: the device first, then the person's own private space when the page runs inside Claude
// clS is what the person is told: none (not in Claude), wait, on, no. CW is whether writing works: new, yes, no.
let CL=null,clS=window.claude?.use?'wait':'none',CW='new',clR=false,SY={},SYL='',clB=false,clT=0,clW=1500,liT=3000,unl=null;const S_BIG=new Set();
const sigS=m=>`${m.at}|${m.fa||0}`,libD=()=>({folders:LB.folders.map(f=>({id:f.id,name:f.name,na:f.na||1})).sort((a,b)=>a.id<b.id?-1:1),del:LB.fd}),libS=(d=libD())=>JSON.stringify([d.folders.map(f=>[f.id,f.name,f.na]),Object.entries(d.del).sort()]);
const dirty=()=>!!CL&&(LB.songs.some(m=>SY[m.id]!=sigS(m))||Object.keys(LB.del).some(i=>SY[i]&&SY[i]!='x')||SYL!=libS());
function saveMsg(){const e=$('saved'),k=$('keep'),bad=BADK.size||!LS,big=LB.songs.filter(m=>S_BIG.has(m.id));let t=clS=='on'?S&&ID&&S_BIG.has(ID)?'Too big for your account. Save a song file.':dirty()?'Saving…':'Saved to your account':bad?'Not saved. Use Save song file.':clS=='none'?'Saved on this device':clS=='wait'?'Saved for now':BL?'Not kept here. Copy it to the new app.':'Only until you close. Save a song file.';if(e.textContent!=t)e.textContent=t;e.classList.toggle('warn',/file|Not kept/.test(t));
  const ios=!mouse0&&/iP(ad|hone)|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,home=navigator.standalone||matchMedia('(display-mode:standalone)').matches;let m='',b=false;
  if(clS=='on'){b=!!big.length;m=b?`Too big for your account, so keep a file of: ${big.slice(0,3).map(s=>s.title||'Untitled').join(', ')}${big.length>3?' and more':''}.`:'Your songs are saved to your own Claude account. Only you can see them.'}else if(clS=='no'){m=BL?'Songs can’t be kept in this link, and they go when Safari closes. Copy them and paste them in the new app.':'This link can’t keep your songs after you close it. Tap Save all songs before you leave.';b=true}else if(clS=='none'&&ios&&!home)m='Add this page to your Home Screen, so Safari never clears your songs.';
  $('kp').textContent=clS=='on'?'Songs are kept in your own Claude account. Save a file now and then as a backup.':BL?'Songs can’t be kept in this link. Move them to the new app.':'Songs are kept on this device only. Save a file now and then so you never lose them.';$('bkall').textContent=BL?'Copy my songs':'Save all my songs';
  k.hidden=!m||!LB.songs.length&&clS!='no';k.classList.toggle('warn',b);if($('keepm').textContent!=m)$('keepm').textContent=m;$('keepb').textContent=BL?'Copy my songs':'Save all songs';$('keepb').hidden=!b||!LB.songs.length}
const mouse0=matchMedia('(hover:hover) and (pointer:fine)').matches;
const kick=ms=>{if(!CL||CW=='no')return;clearTimeout(clT);clT=setTimeout(push,ms??1200)};
const gone_=c=>c=='revoked'||c=='not_granted'||c=='capability_disabled';
async function push(){                // sends only what changed, one thing at a time; one bad song never stops the others
  if(!CL||!clR||clB||CW=='no')return;clB=true;const C=CL;let again=false;
  const send=async(id,d,then)=>{try{await C.doc(id).set(d);if(C!=CL)return false;CW='yes';clS='on';clW=1500;then();return true}catch(e){const c=e?.code;if(C!=CL)return false;
    if(c=='invalid_argument'&&CW=='yes'){if(id.slice(0,2)=='s-'){S_BIG.add(id.slice(2));SY[id.slice(2)]=d.del?'x':`${d.at}|${d.fa}`}return true}
    if(c=='invalid_argument'||c=='quota_exceeded'||gone_(c)){CW='no';clS='no';if(gone_(c))CL=null;if(c=='quota_exceeded')setTimeout(()=>{if(CL&&CW=='no'){CW='new';push()}},120000);return false}
    again=true;clW=Math.min(clW*2,15000);return false}};
  run:{for(const m of LB.songs.slice()){const g=sigS(m),at=m.at;if(SY[m.id]==g)continue;const j=get(SK(m.id));if(j==null)continue;const d={at,fa:m.fa||0,f:m.f||null,json:j};
      if(new Blob([JSON.stringify(d)]).size>255000){S_BIG.add(m.id);SY[m.id]=g;continue}if(m.sn!=at){m.sn=at;putL()}if(!await send('s-'+m.id,d,()=>{S_BIG.delete(m.id);SY[m.id]=g;const n=songOf(m.id);if(n&&!(n.sy>=at)){n.sy=at;putL()}}))break run}
    for(const i of Object.keys(LB.del))if(SY[i]&&SY[i]!='x'&&!songOf(i)&&!await send('s-'+i,{del:LB.del[i]},()=>{SY[i]='x';S_BIG.delete(i)}))break run;
    const d=libD(),l=libS(d);if(l!=SYL)await send('lib',{folders:d.folders,del:{...d.del}},()=>{SYL=l})}
  clB=false;saveMsg();if(CL&&CW!='no'&&(again||dirty()))kick(again?clW:400)}
function keepBoth(id,s,at,f){         // two devices changed the same song: the older version stays as a song of its own. Its id is fixed, so it is only ever made once
  const n=`${id}-${at.toString(36)}`.slice(-60);if(songOf(n)||LB.del[n])return;s.title=((s.title||'Untitled')+' (other version)').slice(0,80);put_(SK(n),JSON.stringify(s));LB.songs.push({id:n,f:f||null,lf:f||null,fa:0,at:now_(),...metaOf(s)});toast(`"${s.title.replace(/ \(other version\)$/,'')}" was changed in two places. Both versions are kept.`)}
function pull(snap){                  // the newest copy of each song wins, whichever device it came from
  liT=3000;join_(libOf());const before=JSON.stringify([LB.folders,LB.songs.map(m=>[m.id,m.at,m.f]),LB.del,LB.fd]);let open_=false,lib=false;
  for(const q of snap.docs){const d=q.data();if(!d)continue;
    if(q.id=='lib'){lib=true;const fd={};for(const[i,v]of Object.entries(d.del||{}))if(st_(v))fd[i]=+v;const fs=(Array.isArray(d.folders)?d.folders:[]).filter(f=>f&&typeof f.id=='string').map(f=>{const name=String(f.name||'Project').slice(0,40);return{id:f.id,name,ln:name,na:st_(f.na)||1}});SYL=libS({folders:fs.slice().sort((a,b)=>a.id<b.id?-1:1),del:fd});join_({folders:fs,songs:[],del:{},fd});continue}
    if(q.id.slice(0,2)!='s-')continue;const i=q.id.slice(2),m=songOf(i);
    if(d.del){const t=st_(d.del);seen_(t);SY[i]='x';if(m&&m.sy&&m.at>m.sy&&m.at!=m.sn&&t>=m.at)m.at=now_();else if(!m||t>=m.at){LB.del[i]=Math.max(LB.del[i]||0,t);if(m){LB.songs=LB.songs.filter(x=>x!=m);drop_(SK(i))}}continue}
    const at=st_(d.at),fa=st_(d.fa);seen_(at,fa);SY[i]=`${at}|${fa}`;if(LB.del[i]>=at)continue;
    if(!m||at!=m.at){let s=null;try{s=valid(JSON.parse(d.json))}catch{}if(!s){if(m)SY[i]='';continue}
      if(!m){delete LB.del[i];put_(SK(i),JSON.stringify(s));LB.songs.push({id:i,f:d.f||null,lf:d.f||null,fa,at,sy:at,...metaOf(s)});continue}
      const mine=loadS(i),seen=at<=(m.sy||0)||at==m.sn,diff=mine&&!same_(mine,s);
      if(at>m.at){if(diff&&m.at>(m.sy||0))keepBoth(i,mine,m.at,m.f);put_(SK(i),JSON.stringify(s));Object.assign(m,metaOf(s),{at,sy:at});if(ID==i&&VIEW=='song')open_=true}
      else{if(!seen&&diff)keepBoth(i,s,at,d.f);m.sy=Math.max(m.sy||0,at)}}
    else m.sy=at;
    const n=songOf(i);if(fa>(n.fa||0)){n.f=n.lf=d.f||null;n.fa=fa}}
  putL();if(before!=JSON.stringify([LB.folders,LB.songs.map(m=>[m.id,m.at,m.f]),LB.del,LB.fd])){if(ID&&!songOf(ID)){const o=VIEW=='song';ID=null;if(o){nav('home');toast('That song was deleted on another device.')}}if(open_)fresh();if(VIEW=='home')home_();folders()}
  if(!snap.metadata.fromCache){clR=true;if(CW!='no')clS='on';if(!lib&&!LB.folders.length&&!Object.keys(LB.fd).length)SYL=libS();kick(50)}saveMsg()}
function fresh(){                     // the open song changed somewhere else; the person keeps their place, keyboard included
  const s=loadS(ID);if(!s)return;unpop();const a=document.activeElement,inB=a&&a==box(),i=a?.id,p=i&&'selectionStart'in a?[a.selectionStart,a.selectionEnd]:null;stop();past.push(JSON.stringify(S));next=[];tag='';S=s;fit();bt=null;all();
  const n=inB?box():i&&$(i);if(n&&n!=document.activeElement&&/^(INPUT|TEXTAREA)$/.test(n.tagName)){n.focus({preventScroll:true});try{p&&n.setSelectionRange(...p)}catch{}}}
function whose(id){                   // each Claude account on this device has its own songs. The first one takes over what was already here
  const o=get(BX+'-owner');if(!o)put_(BX+'-owner',id);const ns=!o||o==id?BX:`${BX}~${id}`;put_(BX+'-last',ns);if(ns==IX)return;IX=ns;ID=null;FV=null;past=[];next=[];readLib();nav('home')}
function listen(){if(!CL)return;try{unl?.()}catch{}unl=CL.onSnapshot(pull,e=>{if(gone_(e?.code)){CL=null;clS='no'}else{clR=false;setTimeout(listen,liT);liT=Math.min(liT*2,20000)}saveMsg()})}
async function cloud(){
  if(clS!='wait')return;setTimeout(()=>{if(clS=='wait'){clS='no';saveMsg()}},15000);
  try{const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]),id=u&&await u.id();if(id)whose(id);if(!db||!id){clS='no';return saveMsg()}CL=db.collection('data/users/'+id);listen()}catch{CL=null;clS='no'}saveMsg()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty())push()});addEventListener('online',()=>{clW=1500;kick(0)});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dirty()){clW=1500;kick(0)}});addEventListener('pagehide',()=>{if(dirty())push()});
$('keepb').onclick=()=>$('bkall').click();

// ---------- the PDF, shown before it is saved
let PV=0;
async function preview(){
  if(!window.jspdf)return toast('The PDF tool is still loading. Try again in a moment.');document.activeElement?.blur?.();stop();const me=++PV,b=$('pv-s'),p=lay();$('pv').hidden=false;shut_(true);$('pvp').innerHTML=p.map((x,i)=>svg(x,i,p.length)).join('');const miss=[...new Set($('pvp').textContent)].filter(c=>c.trim()&&c!='?'&&can(c)=='?');$('pvp').scrollTop=0;$('pvn').textContent=`${p.length} ${p.length==1?'page':'pages'}`;$('pvw').hidden=!miss.length;$('pvw').textContent=`The PDF can’t print ${miss.slice(0,8).join(' ')}${miss.length>8?' and more':''}. It will show ? there.`;b.disabled=true;b.textContent='Preparing…';$('pv-x').focus({preventScroll:true});info();
  const name=fname(S.title||'Lead sheet')+' lead sheet.pdf';try{const d=await pdf();if(me!=PV)return;b.disabled=false;b.textContent='Save PDF';b.onclick=async()=>{b.disabled=true;try{await saveAs(name,d,'PDF')}finally{b.disabled=false}}}catch{if(me!=PV)return;pvOff();toast('The PDF couldn\'t be made. Check your connection and try again.')}}
const pvOff=()=>{if($('pv').hidden)return;PV++;$('pv').hidden=true;shut_(false);$('pvp').innerHTML='';$('pdf').focus({preventScroll:true})};
$('pdf').onclick=preview;$('pv-x').onclick=pvOff;
const shut_=on=>{for(const e of $('pv').parentElement.children)if(e!=$('pv')&&e.id!='toast'&&!/^(SCRIPT|STYLE)$/.test(e.tagName))e.inert=on};   // nothing behind the preview can be typed in or tapped
addEventListener('keydown',e=>{if($('pv').hidden)return;e.stopImmediatePropagation();if(e.key=='Escape'){e.preventDefault();pvOff()}if(e.key=='Tab'){e.preventDefault();($('pv-x')==document.activeElement&&!$('pv-s').disabled?$('pv-s'):$('pv-x')).focus()}},true);
