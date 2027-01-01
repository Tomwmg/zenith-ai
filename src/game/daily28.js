// Scene actions display current values only. Search indexes live in the open
// dialog, and resolve IDs through the original task, assessment and award views.
window.Daily28=(()=>{
 'use strict';
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s　·—、，,。_-]+/g,'');
 function index(s){
  const a=[];
  function add(type,label,info,area,go,also=''){
   a.push({type,label,info,area,go,name:norm(label),also:norm(also)})
  }
  const tracked=Quest.main(s);
  if(tracked&&['进行中','待验收'].includes(tracked.status)){
   const review=tracked.status==='待验收';
   add('当前任务',review?'验收任务':'记录行动',tracked.name,'任务',()=>review?Quest.acceptFromScene(tracked.id):Quest.record(tracked.id,{date:today()}),review?'验收主线':'记行动 打卡 记录任务')
  }
  add('任务','新建任务','','任务',()=>Quest.create(),'添加任务 创建任务 新任务');
  add('成就','待核成就','','成就',()=>Honor.achievements('待核'),'待确认 待复核');
  const goals=new Map(Quest.pathInfo(s).goals.map(g=>[g.id,g.title]));
  for(const t of Quest.summary(s).filter(t=>!t.legacy).sort((x,y)=>Number(y.id===tracked?.id)-Number(x.id===tracked?.id)||Number(x.closed)-Number(y.closed))){
   add(t.type+'任务',t.name,t.status,'任务',()=>Quest.focus(t.id),goals.get(t.goalId))
  }
  for(const sk of Assess.library(s))add('技能',sk.name,'查看阶位','技能',()=>Assess.skillDetail(sk.id));
  for(const [code,label] of Object.entries(LIB.attrs.attributes)){
   add('属性',label,code,'属性',()=>Assess.detail(code),code)
  }
  for(const t of LIB.attrs.items){
   if(t.id==='STR-01')continue;
   add('考核',t.name,LIB.attrs.attributes[t.attribute]||'','属性',()=>Assess.record(t.id,'',today(),''),t.id+(t.id==='END-05'?' 标准俯卧撑 STR-01':'')+(t.id==='INT-05'?' 瑞文 智力推理':'')+(t.id==='STR-05'?' 杠铃卧推':'') )
  }
  for(const c of Honor.directory(s))add('成就',c.name,'达标条件','成就',()=>Honor.detail(c.id));
  return a
 }
 function search(a,q){
  q=norm(q);if(!q)return [];
  const weight=x=>x.name===q?0:x.name.startsWith(q)?1:x.name.includes(q)?2:x.also.includes(q)?3:4;
  return a.filter(x=>weight(x)<4).sort((x,y)=>weight(x)-weight(y)).slice(0,14)
 }
 function status(){
  const slot=$('#day28-status'),diary=$('#day28-write');
  if(!window.S||!slot)return;
  const logged=S.daily?.some(r=>r.date===today());
  const title=logged?'今日日记':'写日记';
  if(diary.lastElementChild.textContent!==title)diary.lastElementChild.textContent=title;
  diary.title=logged?'今天已有记录，查看或补充':'记录今天的睡眠、精力与自主时间';
  const sync=window.SaveLink?.status(),k=sync?.canApply?'changed':sync?.state;
  const state=({ready:'已同步',pending:'同步中',changed:'有新进度',offline:'连接中断',conflict:'进度冲突',other:'仅本地'})[k]||'已保存';
  const label=state+' · r'+S.rev;
  if(slot.lastElementChild.textContent!==label)slot.lastElementChild.textContent=label;
  slot.dataset.sync=k||'local';
  slot.title=(sync?.message||'当前存档已保存在本机')+' · 存档管理'
 }
 document.addEventListener('linkchange',status);
 return {index,search,status}
})();
