(()=>{
 refreshPrefs();
 const prior=db.get(KEY+'personal');
 if(prior){
  try{const b=read(prior);if(b&&!b.cur.example)personal=b.cur.id}catch{notify('存档需要核对，已保留原档。请打开我的存档。')}
 }
 updateDoor();
 window.SaveLink?.start();
 $('#currentQuest').onclick=()=>{const m=Quest.main();m?Quest.focus(m.id):openPanel(Quest.pathInfo?.(S)?.goals.length?'任务':'小辰怡')};
 $('#panelBack').onclick=()=>PanelDesk.back();
 overlay.addEventListener('close',()=>{if(overlay.open)return;$('#receipt').classList.remove('show');pages=[];lastPanel='';page.replaceChildren()});
 // In a second browser tab a local slot may advance while a form is open.
 // Defer switching until the editor closes. Paired slots use SaveLink's verifier.
 let changed='';
 function takeLocal(){
  if(!changed||overlay.open)return;
  const id=changed;changed='';
  if(S?.id!==id||SaveLink.linked(id))return;
  try{
   const latest=read(id);
   if(!latest){
    if(personal===id)personal='';
    setCurrent(null,false);showWorld(false);notify('这份档案已从另一页移除。可在设置中查看其他存档。');return
   }
   if(latest.stamp===branchStamp)return;
   if(S.events[0]?.id!==latest.cur.events[0]?.id)throw Error();
   setCurrent(latest,false);
   notify('另一页已更新 · r'+S.rev)
  }catch{notify('未能核对另一页的进度，请在设置中打开我的存档。')}
 }
 overlay.addEventListener('close',takeLocal);
 window.addEventListener('storage',e=>{
  if(!S||e.key!==SLOT+S.id||SaveLink.linked(S.id))return;
  changed=S.id;
  if(!overlay.open){takeLocal();return}
  notice('另一页更新了此档。当前输入已保留，关闭面板后读取新进度。');
  if(lastPanel==='档案')archive()
 });
 let currentDay=today();
 const tick=()=>{if(currentDay!==today()){currentDay=today();if(S&&on)syncHome()}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();Spirit.check()}});
 setInterval(tick,60000);
})();
