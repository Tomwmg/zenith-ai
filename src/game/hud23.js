// Shared by both themes. All labels come from the same read-only home snapshot.
window.WorldHud=(()=>{
 const identity=$('#hudLeft .identity'),name=identity.querySelector('b'),title=identity.querySelector('small');
 const place=identity.querySelector('.place'),q=$('#currentQuest'),goal=q.querySelector('.mission-goal');
 const card=$('#hudLeft .idcard');
 const toggle=$('#radarToggle'),plot=$('#mapStats'),rail=$('#questDock'),mainAction=$('#missionAct');
 const compact=matchMedia('(max-height:475px) and (min-aspect-ratio:1/1), (max-width:360px) and (max-height:650px)');
 const key=()=>KEY+'radar.'+(compact.matches?'compact':'normal');
 function expand(v){
  toggle.setAttribute('aria-expanded',String(v));toggle.title=v?'收起八维属性':'展开八维属性';
  plot.hidden=!v;measure()
 }
 function preferred(){const saved=db.get(key());expand(saved===null?!compact.matches:saved==='1')}
 const guide=$('#people .guide'),bubble=guide.querySelector('.bubble'),nav=$('#play .sections');
 function measure(){
  const h=Math.max($('#hudLeft').offsetHeight,rail.offsetTop+rail.offsetHeight-$('#hudLeft').offsetTop);
  game.style.setProperty('--hh-height',Math.ceil(h)+'px');
  // Base the clearance on the fixed layout box, never on the animated sprite.
  const w=guide.offsetWidth,x=guide.offsetLeft,y=guide.offsetTop;
  const right=x+Math.max(w,w*.48+bubble.offsetWidth/2);
  const gap=game.clientHeight>500?18:9;
  const dx=right+gap-rail.offsetLeft,dy=rail.offsetTop+rail.offsetHeight+gap-y;
  const room=nav.offsetTop-gap-y-Math.max(w,bubble.offsetTop+bubble.offsetHeight);
  let tx=0,ty=0;
  if(dx>0&&dy>0){
   if(dy<=room)ty=dy;
   else tx=-dx
  }
  guide.style.translate=tx||ty?Math.floor(tx)+'px '+Math.ceil(ty)+'px':''
 }
 if('ResizeObserver' in window){
  const ro=new ResizeObserver(measure);
  for(const el of [$('#hudLeft'),rail,game,guide,bubble,nav])ro.observe(el)
 }
 toggle.onclick=()=>{expand(plot.hidden);db.set(key(),plot.hidden?'0':'1')};
 compact.addEventListener?.('change',preferred);preferred();
 const axis=event=>{
  const el=event.target.closest('[data-home-axis]');if(!el)return;
  event.preventDefault();event.stopImmediatePropagation();openPanel('属性');Assess.detail(el.dataset.homeAxis)
 };
 plot.addEventListener('click',axis,true);
 plot.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' ')axis(ev)});
 $('#missionOpen').onclick=()=>q.click();
 mainAction.onclick=()=>{
  const current=Quest.main();if(!current)return q.click();
  if(current.status==='待验收')return Quest.acceptFromScene(current.id);
  if(current.status==='进行中')return Quest.record(current.id,{date:today()});
  Quest.focus(current.id)
 };
 function summary(text){
  const clean=text.trim().replace(/[。！；]+$/,'');
  if(clean.length<=17)return clean;
  // Use one complete action phrase when the goal includes both background and outcome.
  const first=clean.split(/[。；]/)[0],parts=first.split(/[，,]/);
  const action=parts.find(x=>x.length<=17&&/^(逐步|恢复|尝试|改善|理清|完成|建立|减少|提高|保持|找到|实现|养成|学会|掌握|确保|提升|拥有|安排|解决)/.test(x));
  return action||parts[0]||clean
 }
 function showIdentity(s,p){
  const v=p.live||p.best;
  const state=p.ready&&s.tier?'可突破':v?p.stage:'';
  const nameText=name.textContent;
  name.classList.toggle('short-id',nameText.length===1);
  name.title=nameText;
  title.title=title.textContent;
  const full=v?Forms.title(v.index):'待评定';
  place.innerHTML='<span class="realm-title">'+esc(full)+'</span>'+(state?'<strong class="hud-phase">'+esc(state)+'</strong>':'');
  const label=[s.name,'人物面板',title.textContent,full,state].filter(Boolean).join(' · ');
  card.setAttribute('aria-label',label);card.title=label;
 }
 function showTask(task,selected){
  goal.hidden=!task?.goalId||!selected;
  if(!goal.hidden){
   const text=summary(selected.title);
   goal.innerHTML='<span>目标</span><span>'+esc(text)+'</span>';
   q.setAttribute('aria-label',task.name+' · 目标 '+selected.title)
  }else goal.replaceChildren();
  const next=q.querySelector('.mission-next'),note=task?.status==='待验收'?'核对完成情况和实际效果':task?.next?.trim()||'';
  next.hidden=!note||note===task?.name;
  next.lastElementChild.textContent=note;
  const canAct=['待验收','进行中'].includes(task?.status);
  mainAction.hidden=!canAct;
  mainAction.innerHTML=canAct?(task.status==='待验收'?icon('paper')+'验收任务':'<span aria-hidden="true">＋</span>记录行动'):'';
  const detail=$('#missionOpen');
  const detailLabel=task?'任务详情':selected?'查看任务':'找'+spiritName()+'聊聊';
  detail.title=detailLabel;
  detail.innerHTML='<span>'+esc(detailLabel)+'</span>'+icon('next');
  rail.classList.toggle('no-task',!task);
  rail.classList.toggle('act-now',canAct);
  if(task)q.setAttribute('aria-label','查看任务详情 · '+task.name+' · '+task.status+' · '+task.done+' / '+task.total+(selected?' · 目标 '+selected.title:''));

 }
 return {identity:showIdentity,task:showTask}
})();
