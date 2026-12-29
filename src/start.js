// ---------- start
function start(d){
  try{const f=JSON.parse(get(PF)||'null');if(Array.isArray(f))font(f[0],f[1]);else font('stage','stage')}catch{font('stage','stage')}
  if(window.claude)IX=get(BX+'-last')||BX;readLib();setTimeout(cloud,0);
  if(!get(BX+'-moved')){           // the one sheet kept by the first version becomes a song; the old copy is left alone
    try{const o=get(OLD),s=o&&valid(JSON.parse(o));if(s&&!(s.title=='Sample song'&&!s.artist))addSong(s)}catch{}put_(BX+'-moved','1');wLib()}
  ico(false);let ask_=0;try{ask_=+sessionStorage.getItem(TK+'-ask')||0;sessionStorage.removeItem(TK+'-ask')}catch{}if(d?.id&&LB.songs.some(s=>s.id==d.id)&&d.v=='song'){openSong(d.id,d.cur);if(Date.now()-ask_<180000)tools('t')}else nav(d?.v=='set'?'set':'home');
}
window.claude?.hot?.snapshot?.(()=>({v:VIEW,id:ID,cur}));
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else{let d=window.claude?.hot?.data;if(!d)try{d=JSON.parse(sessionStorage.getItem(BX+'-at'))}catch{}start(d??{})}
saveMsg();
