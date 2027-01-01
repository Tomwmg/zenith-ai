/* 可复用的一次成果。跨面板引用原始记录，不代替复盘、成绩、成就或战力核验。 */
window.Flow=(()=>{
'use strict';
const list=x=>Array.isArray(x)?x:[],filled=x=>typeof x==='string'&&!!x.trim(),e=x=>esc(x),dateOK=x=>validDay(x)&&x<=today();
const month=x=>String(x||'').slice(0,7),serial=x=>+x.slice(0,4)*12+(+x.slice(5,7)-1);
const amount=n=>Number.isFinite(n)?formatNum(n)+' 元':'待确认';
const eventId=(t,v)=>v.sourceId||'action:'+t.id+':'+v.id;
function reviewId(t,r){
 const ev=r.ids?.length===1&&t.events.find(x=>x.id===r.ids[0]);
 return ev?eventId(t,ev):'review:'+t.id+':'+r.key
}
// A review records an interpretation. Its revision is not a revision of the
// underlying action. Older saves appended ".reviewIndex" to action versions.
const actionRevision=v=>String(v).replace(/^(\d+)\.\d+$/,'$1');
const groupedVersion=parts=>JSON.stringify(['actions',...parts.sort(([a],[b])=>a===b?0:a<b?-1:1)]);
function sameVersion(id,stored,current){
 if(String(stored)===String(current))return true;
 if(id?.startsWith('action:'))return actionRevision(stored)===String(current);
 if(!id?.startsWith('review:'))return false;
 // 2.3 grouped versions were [reviewIndex, [sourceId, version], ...].
 // Keep all constituent checks. A review without actions is itself the source.
 try{
  const [index,...parts]=JSON.parse(stored);
  if(!/^\d+$/.test(index)||!parts.length||!parts.every(p=>Array.isArray(p)&&p.length===2&&typeof p[0]==='string'))return false;
  for(const p of parts)if(p[0].startsWith('action:'))p[1]=actionRevision(p[1]);
  return groupedVersion(parts)===current
 }catch{return false}
}
function unique(rows,fn,key='id'){
 const ids=new Set();
 return Array.isArray(rows)&&rows.every(x=>x&&filled(x[key])&&!ids.has(x[key])&&ids.add(x[key])&&fn(x))
}
function valid(s){
 const money=x=>Number.isFinite(x)&&Math.abs(x)<1e14;
 return (!('facts' in s)||unique(s.facts,v=>filled(v.name)&&filled(v.text)&&validDay(v.date)&&(!v.version||Number.isSafeInteger(v.version))))&&
  (!('payments' in s)||unique(s.payments,x=>money(x.net)&&validDay(x.date)&&filled(x.note),'sourceId'))&&
  [s.resources,...list(s.resourceHistory)].every(x=>(x.side==null||money(x.side))&&
    (x.workHours==null||Number.isFinite(x.workHours)&&x.workHours>=0&&x.workHours<=168)&&['held','earmarked'].every(k=>x[k]==null||money(x[k])&&x[k]>=0))
}
function referenced(s){
 const refs=[],links=checkSources(s);
 for(const r of window.Assess?.history?.(s)||[])refs.push({
   id:'metric:'+r.id,name:r.date+' · '+r.name+' '+r.value+(r.unit||''),date:r.date,sourceId:r.sourceId,
    version:JSON.stringify([r.itemId,r.type,r.value,r.date,r.source,r.version,...(r.bodyWeight!=null?[r.bodyWeight]:[]),...(r.method?[r.method]:[]),r.sourceId&&source(s,r.sourceId)?.version])});
 const names=new Map((window.Assess?.library?.(s)||[]).map(x=>[x.id,x.name]));
 for(const sk of list(s.skills))if(!sk.review){
  const groups=new Map();
  for(const [k,v] of Object.entries(sk.proof||{}))if(v?.pass&&!links(v)){
    const keys=groups.get(v.id)||[];keys.push([k,v.version]);groups.set(v.id,keys)
  }
  for(const [id,keys] of groups){
    const p=sk.proof[keys[0][0]];
    refs.push({id:'skill:'+sk.id+':'+id,name:p.date+' · '+(names.get(sk.id)||'技能')+' · '+p.source.slice(0,45),date:p.date,sourceId:p.sourceId,version:JSON.stringify([p.date,p.source,keys,p.sourceId&&source(s,p.sourceId)?.version])})
  }
 }
 for(const v of list(s.facts))refs.push({id:'fact:'+v.id,name:v.date+' · '+v.name,date:v.date,version:String(v.version||1)});
 for(const n of list(s.notes))refs.push({id:'note:'+n.id,name:n.date+' · '+n.text.slice(0,40),date:n.date,version:n.text});
 return refs.sort((a,b)=>b.date.localeCompare(a.date))
}
const reference=(s,id)=>referenced(s).find(v=>v.id===id);
function referenceChanged(s,r){
 if(!r.reference)return false;
 const current=reference(s,r.reference);
 if(!r.referenceVersion||!current)return true;
 if(current.version===r.referenceVersion)return false;
 if(!current.sourceId)return true;
 try{
  const before=JSON.parse(r.referenceVersion),after=JSON.parse(current.version);
  return !sameVersion(current.sourceId,before.pop(),after.pop())||JSON.stringify(before)!==JSON.stringify(after)
 }catch{return true}
}
function sources(s=S){
 const rows=new Map(),add=(id,name,date,text,type,version,stale=false,taskId='')=>{
   if(!rows.has(id))rows.set(id,{id,name,date,text,type,version:String(version),stale,taskId})
 };
 for(const v of list(s.facts))add('fact:'+v.id,v.name,v.date,v.text,'独立记录',v.version||1);
 for(const n of list(s.notes))add('note:'+n.id,n.text.slice(0,32),n.date,n.text,'修行录',n.id);
 for(const t of list(s.tasks)){
  if(t.legacy)continue;
  for(const a of t.events)if(!a.sourceId){
    add(eventId(t,a),t.name,a.date,(t.swim?'连续游进 '+a.meters+' 米。':'')+a.text,'任务行动',a.history?.length||0,!a.valid,t.id)
  }
 }
 for(const t of list(s.tasks)){
  if(t.legacy)continue;
  const reviews=new Map(t.reviews.map(r=>[r.key,r]));
  for(const r of reviews.values()){
   const id=reviewId(t,r),base=rows.get(id);
   if(base&&base.type!=='任务行动')continue;
   const text='交付'+r.task+' · 目标'+r.goal+' · 收益'+r.benefit+'。'+r.note;
   if(base&&base.taskId===t.id&&!r.stale){base.actionText=base.text;base.text+='\n'+text;base.type='任务复盘'}
   else if(!base){
    add(id,t.name,r.date,text,'任务复盘',t.reviews.indexOf(r),!!r.stale,t.id);
    const row=rows.get(id),members=t.events.filter(a=>r.ids.includes(a.id));
    row.related=[...new Set(members.map(a=>eventId(t,a)))];
    // A task may reuse a fact. Correcting that task revises the group,
    // without invalidating other independent references to the original fact.
    row.amendments=members.filter(a=>a.sourceId&&a.history?.length).map(a=>['action:'+t.id+':'+a.id,String(a.history.length)]);
   }
  }
 }
 // 多次行动的复盘要同时核对引用的原始记录。先收齐来源，再生成版本，避免受任务排序影响。
 for(const row of rows.values())if(row.related){
   const items=row.related.map(id=>rows.get(id));
   row.stale ||= items.some(v=>!v||v.stale);
   if(items.length&&!row.stale)row.version=groupedVersion([...items.map(v=>[v.id,v.version]),...row.amendments])
 }
 return Array.from(rows.values()).sort((a,b)=>b.date.localeCompare(a.date))
}
const source=(s,id)=>sources(s).find(z=>z.id===id);
function checkSources(s){
 let byId;
 return item=>{
  if(!item?.sourceId)return false;
  byId??=new Map(sources(s).map(x=>[x.id,x]));
  const v=byId.get(item.sourceId);
  return !v||v.stale||item.sourceVersion!=null&&!sameVersion(item.sourceId,item.sourceVersion,v.version)
 }
}
// 手工快照是整月的最终口径。到账记录单独按来源去重，只有本人核对后才能带入。
function payments(s,date){
 const rows=list(s.payments).filter(v=>month(v.date)===month(date)&&v.date<=date);
 return {rows,total:rows.reduce((n,v)=>n+Math.round(v.net*100),0)/100}
}
// Balance-sheet entries can remain in force on a new month. Flows, reserves
// and working hours always need their own observation for that month.
const fundKeys=['assets','debt','cash','held'];
const fundCarry=r=>Object.fromEntries(fundKeys.filter(k=>r?.[k]!=null).map(k=>[k,r[k]]));
function fundDates(before,row){
 return Object.fromEntries(fundKeys.filter(k=>row[k]!=null).map(k=>[k,
  before?.[k]===row[k]&&before?.asof?before.fundDates?.[k]||before.asof:row.asof]))
}
function balanceCheck(r){
 if(fundKeys.some(k=>r[k]!=null&&!Number.isSafeInteger(Math.round(r[k]*100))))return '金额过大，无法按分核算。请核对单位。';
 if(r.assets!=null&&(r.cash>r.assets||r.held>r.assets))return '总资产应包含本人现金和代存份额。请核对总额与明细。';
 return ''
}
function balanceNote(r){
 const carried=fundKeys.filter(k=>r[k]!=null&&r.fundDates?.[k]&&r.fundDates[k]!==r.asof);
 const title={assets:'总资产',cash:'现金',held:'代存',debt:'负债'};
 return carried.length?'沿用上次记录　'+carried.map(k=>title[k]+' '+r.fundDates[k]).join('、')+'。':''
}
const coverage=v=>v?.reserve!=null&&v.expense>0?Math.floor(Math.round(v.reserve*100)*100/Math.round(v.expense*100))/100:null;
function milestones(s=S){
 const byDay=new Map();
 for(const r of [...list(s.resourceHistory),s.resources])if(r?.asof&&dateOK(r.asof))byDay.set(r.asof,r);
 const ordered=[...byDay.values()].sort((a,b)=>a.asof.localeCompare(b.asof));
 const monthly=new Map(ordered.map(r=>[serial(r.asof),r])),latest=ordered.at(-1),asof=latest?.asof||'';
 function safe(target){
   const first=ordered.find(r=>coverage(r)>=target)?.asof||'';
   return {target,latest:coverage(latest),best:ordered.reduce((m,r)=>Math.max(m,coverage(r)||0),0),first,asof,current:coverage(latest)>=target,achieved:!!first}
 }
 function run(target,predicate){
   let first='',best=0,count=0,prior=-1;
   for(const [m,r] of monthly){
     if(prior+1!==m)count=0;
     count=predicate(r)?count+1:0;best=Math.max(best,count);prior=m;
     if(!first&&count>=target)first=r.asof
   }
   const current=prior===serial(today())&&count>=target;
   return {target,first,asof,latest:count,best,current,achieved:!!first}
 }
 const independent=r=>r.side!=null&&r.expense>0&&r.side>=r.expense;
 return {reserve12:safe(12),reserve24:safe(24),second:run(3,r=>r.side>0),solo:run(12,independent),
   time:run(12,r=>r.workHours!=null&&r.workHours<=20&&r.income!=null&&r.expense>0&&r.income>=r.expense)}
}
const action=(key,title,accent='')=>'<button type="button" class="act '+accent+'" data-flow="'+key+'">'+title+'</button>';
function mount(markup,handler){
 page.innerHTML='<section class="fl-root stack">'+markup+'</section>';
 const el=page.firstElementChild;
 el.onclick=ev=>{const b=ev.target.closest('[data-flow]');if(b)handler(b.dataset.flow)};
 $('.sheet').scrollTop=0;return el
}
// Rebuild from current evidence on return. Keep only selection IDs and search state.
function captureNav(){
 const host=document.querySelector('#content>.fl-root');
 if(!host)return null;
 if(host.querySelector('form'))return host.flPrev||null;
 const choices={};
 for(const el of host.querySelectorAll('select'))choices[el.id]=el.selectedOptions[0]?.dataset.id;
 return {id:host.dataset.entry||'',from:host.flFrom,query:host.querySelector('#fl-search')?.value||'',choices,y:$('.sheet').scrollTop}
}
function restoreNav(state){
 if(!state)return false;
 show(state.id,state.from);
 const q=document.querySelector('#fl-search');
 if(q){q.value=state.query||state.from?.query||'';q.oninput()}
 for(const el of document.querySelectorAll('#content>.fl-root select')){
   const opt=[...el.options].find(x=>x.dataset.id===state.choices?.[el.id]);
   if(opt)el.value=opt.value
 }
 $('.sheet').scrollTop=state.y||0;
 return true
}
function create(seed={},existing=null,onBack=null){
 const origin=captureNav();
 const fromChat=!existing&&!onBack&&seed.text&&pages.at(-1)==='小辰怡';
 const cancel=onBack||(fromChat?()=>openPanel(pages.pop(),true):()=>restoreNav(origin)||show());
 const title=onBack?'‹ 足迹':fromChat?'‹ 系统精灵':existing?'‹ 成果详情':origin?.query?'‹ 搜索结果':'‹ 成果列表';
 const h=mount('<div class="row"><h3>'+(existing?'更正成果':'记录成果')+'</h3>'+action('back',title)+'</div>'+
 '<form class="stack" id="flow-new">'+field('name','成果名称',String(seed.name||'').slice(0,60),'简要概括已完成的事',60)+
 '<label>发生日期<input type="date" name="date" max="'+today()+'" value="'+e(seed.date||today())+'" required></label>'+
 field('text','真实经过与个人贡献',String(seed.text||'').slice(0,2000),'当时遇到什么难题？你做了什么？有哪些可验证的结果？',2000,true)+
 '<p class="muted">已有任务行动或复盘可直接关联，无需再填。保存后可逐项核对，不会自动加分或记为收入。</p><button class="act chosen">'+(existing?'保存更正':'保存并查看关联')+'</button></form>',cancel);
 h.flPrev=origin;
 if(!onBack&&!fromChat)h.querySelector('[data-flow=back]').setAttribute('data-desk-back',title.replace('‹ ','返回'));
 const source=existing?origin?.from:onBack||fromChat?null:origin;
 h.querySelector('form').onsubmit=ev=>{
  ev.preventDefault();
  const v=readForm(ev.currentTarget);
  if(!v.name||!v.text||!dateOK(v.date))return notice('请核对名称、实际日期与经过');
  const id=existing?.id||uid();
  const prior=sources().find(x=>x.id!=='fact:'+id&&x.date===v.date&&x.text.replace(/\s/gu,'')===v.text.replace(/\s/gu,''));
  if(prior){notice('已有同日同内容的记录，请沿用原记录。');return show(prior.id,source)}
  if(existing&&v.text===existing.text&&v.date===existing.date&&v.name===existing.name)return notice('没有新的变化。');
  if(commit((existing?'更正':'记录')+'成果 · '+v.name,d=>{
    const next={id,...v,version:(existing?.version||0)+1};
    if(existing)d.facts[d.facts.findIndex(x=>x.id===id)]=next;
    else(d.facts||=[]).push(next)
  },v.text,v.date))show('fact:'+id,source)
 }
}
function payment(row){
 const p=list(S.payments).find(x=>x.sourceId===row.id);
 if(!p){
  const ids=new Set([row.id,...row.related||[]]);
  const overlaps=list(S.payments).some(x=>{
   const origin=source(S,x.sourceId);
   return ids.has(x.sourceId)||origin?.related?.some(k=>ids.has(k))
  });
  if(overlaps)return notice('同一笔成果已在行动或复盘中登记。请核对原到账记录。')
 }
 const origin=captureNav();
 const host=mount('<div class="row"><h3>非工资收入</h3>'+action('back','‹ 成果详情')+'</div><div class="card"><h4>'+e(row.name)+'</h4><p class="muted">'+e(row.text)+'</p></div>'+
 '<form id="flow-payment" class="stack"><div class="grid2"><label>实际到账日期<input name="date" type="date" required value="'+e(p?.date||today())+'" max="'+today()+'"></label>'+
 '<label>扣除成本后的净额（元）<input type="number" step=".01" required name="net" value="'+e(p?.net)+'" placeholder="只填实际金额"></label></div>'+
 field('note','核对依据',p?.note||'','写下到账与成本的核对依据',250)+
 '<p class="muted">每件成果只保留一条有效到账。更正会替换原净额。到账明细可带入整月快照，不会叠加到已确认的收入。</p>'+
 '<div class="actions">'+(p?action('void','撤销到账','danger'):'')+'<button class="act chosen">'+(p?'更正到账':'确认已到账')+'</button></div></form>',key=>{
   if(key==='void'){
    if(confirm('撤销此笔到账？已确认的月度快照仍须单独核对。')&&commit('撤销到账 · '+row.name,d=>d.payments=d.payments.filter(x=>x.sourceId!==row.id),p.note,p.date))restoreNav(origin)
   }else restoreNav(origin)
 });
 host.flPrev=origin;
 host.querySelector('[data-flow=back]').setAttribute('data-desk-back','返回成果详情');
 host.querySelector('form').onsubmit=ev=>{
  ev.preventDefault();const data=readForm(ev.currentTarget);
  if(!data.note||!dateOK(data.date)||!data.net||!Number.isFinite(+data.net))return notice('请核对到账日期、净额与依据');
  data.net=Number(data.net);data.sourceId=row.id;
  if(p&&p.date===data.date&&p.note===data.note&&p.net===data.net)return notice('该笔款项已登记');
  if(commit((p?'更正到账':'确认到账')+' · '+row.name,d=>{
    d.payments=list(d.payments).filter(x=>x.sourceId!==row.id);d.payments.push(data)
  },data.note+' · '+amount(data.net),data.date))restoreNav(origin)
 }
}
// A source can be carried into a check. Only the shared assessor can award credit.
function linkedStep(s,id){
 for(const row of s.skills){
  for(const plan of row.steps03||[]){
   const index=plan.checks.findIndex(v=>v.sourceId===id);
   if(index>=0&&!plan.retired)return {id:row.id,step:index+1}
  }
 }
 return null
}
function challengeTarget(s,id,date,skill){
 if(!skill||linkedStep(s,id)||s.skills.some(k=>Object.values(k.proof||{}).some(v=>v.pass&&v.sourceId===id)))return null;
 const v=Assess.challengeStatus(s,skill);
 return v.next&&date>=v.minimum?v:null
}
function show(id='',from=null){
 const all=sources(),row=id&&all.find(x=>x.id===id);
 if(!row){
  const host=mount('<div class="heroBand"><div><h3>成果库</h3><p>选择一项行动、复盘或独立记录，核对到账、考核与成就。</p></div></div>'+
  '<div class="row"><h4>可关联成果 · '+all.length+'</h4>'+action('new','＋ 记录成果','chosen')+'</div>'+
  (all.length?'<label>查找成果<input id="fl-search" placeholder="名称、日期或关键词"></label><div id="fl-result" class="stack"></div>':'<div class="empty">还没有记录。可以先记一项已经做成的事。</div>'),key=>key==='new'?create():show(key,captureNav()));
  const input=host.querySelector('#fl-search');
  if(input){
   const paint=()=>{
    const matches=all.filter(v=>(v.name+v.text+v.date).includes(input.value.trim()));
    host.querySelector('#fl-result').innerHTML=matches.map(v=>'<button class="card fl-row" data-flow="'+e(v.id)+'"><span class="muted">'+e(v.date)+' · '+v.type+(v.stale?' · 待复核':'')+'</span><strong>'+e(v.name)+'</strong><span class="fl-snippet">'+e(v.text)+'</span></button>').join('')||'<p class="muted">未找到相关记录</p>'
   };
   input.oninput=paint;paint()
  }
  return
 }
 const seed={text:row.text,sourceName:row.name,sourceId:row.id,date:row.date};
 const paid=list(S.payments).find(p=>p.sourceId===id);
 const tasks=Quest.summary().filter(t=>!t.closed&&!t.legacy&&t.status==='进行中'&&t.id!==row.taskId&&
   !S.tasks.find(k=>k.id===t.id).events.some(v=>eventId(t,v)===row.id));
 const links=S.tasks.filter(t=>t.id===row.taskId||t.events.some(v=>v.sourceId===row.id));
 const skills=Assess.library(),items=LIB.attrs.items.filter(t=>t.id!=='STR-01');
 const matched=window.Results?.parse?.(row.text)?.rows||[];
 const prefill=matched.length===1?matched[0].item.id:null;
 const choice=(key,title,data,button)=>'<div class="fl-pair"><label>'+title+'<select id="fl-'+key+'">'+data.map((v,i)=>'<option value="'+i+'" data-id="'+e(v.id)+'">'+e(v.name)+'</option>').join('')+'</select></label>'+action(key,button)+'</div>';
 const step=linkedStep(S,id),challenges=[];
 if(!row.stale&&!step)for(const sk of skills){
  if(!S.skills.find(k=>k.id===sk.id)?.steps03?.length)continue;
  const v=challengeTarget(S,id,row.date,sk.id);
  if(v)challenges.push({id:sk.id,name:sk.name+' · 第 '+v.next+' 档'})
 }
 const linked=[...(step?['已关联 · '+skills.find(k=>k.id===step.id)?.name+'阶内挑战第 '+step.step+' 档']:[]),...S.attrs.filter(v=>v.sourceId===id&&v.type!=='无效').map(v=>v.name+' '+v.value+v.unit+(v.bodyWeight?'（体重 '+v.bodyWeight+' kg）':'')),
  ...skills.filter(sk=>Object.values(S.skills.find(k=>k.id===sk.id)?.proof||{}).some(v=>v.sourceId===id)).map(k=>'已留证 · '+k.name),
  ...S.customAwards.filter(a=>a.sourceId===id).map(a=>'成就标准 · '+a.name)];
 const host=mount('<div class="row">'+action('list',from?.query?'‹ 搜索结果':from?'‹ 成果列表':'全部成果')+'<span class="pill">'+row.type+' · '+e(row.date)+'</span></div>'+
  '<div class="card marked"><h3>'+e(row.name)+'</h3><p class="verbatim">'+e(row.text)+'</p>'+
  (row.type==='独立记录'?action('edit','更正经过'):'')+links.map(t=>action('task-'+S.tasks.indexOf(t),'查看任务 · '+e(t.name)+' ›')).join('')+'</div>'+
  (row.stale?'<p class="warning">原行动未计入或依据已更正。先回到任务核实，再关联其他记录。</p>':'')+
  (linked.length?'<p class="positive">'+e(linked.join('　·　'))+'</p>':'')+
  (row.stale?'':'<div class="fl-group"><h4>与任务和考核关联</h4>'+
  (tasks.length&&row.type!=='任务复盘'?choice('task','正在进行的任务',tasks,'预填行动 ›'):'')+
  (challenges.length?choice('challenge','阶内挑战',challenges,'核对挑战 ›'):'')+
  choice('skill','技能',skills,'核对技能 ›')+choice('attr','属性项目',items,'预填考核 ›')+
  '<p class="muted">同一成果可分别核对属性与技能。各自达标后独立计分，同一项目不重复累计。</p></div>'+
  '<div class="fl-group fl25-purpose"><h4>更多用途</h4>'+action('rank','登记代表作 ›')+action('achievement','新建成就 ›')+action('portrait','添加观察 ›')+'</div>')+
  (row.stale&&!paid?'':'<div class="fl-group fl25-purpose"><div><h4>核对到账</h4>'+
   (paid?'<p class="positive">'+e(paid.date)+' · 已记净额 '+amount(paid.net)+'</p>':'<p class="muted">有实际收入时，再登记到账日期和净额。</p>')+
   '</div>'+action('pay',paid?'查看到账明细':'记录到账')+(paid?action('resources','编辑当月收支 ›'):'')+'</div>'),key=>{
   const selected=k=>+host.querySelector('#fl-'+k).value;
   if(key==='list')restoreNav(from)||show();
   if(key==='edit')create(row,S.facts.find(x=>'fact:'+x.id===id));
   if(key==='pay')payment(row);
   if(key==='resources'){
     const snapshot=[...S.resourceHistory,S.resources].findLast(x=>month(x.asof)===month(paid.date)&&x.asof>=paid.date);
     openPanel('资源');resources('edit',{asof:snapshot?.asof||paid.date})
   }
   if(key.startsWith('task-'))Quest.focus(S.tasks[+key.slice(5)].id);
   if(key==='task')Quest.record(tasks[selected(key)].id,{...seed,text:row.text.slice(0,500)});
   if(key==='challenge')Assess.openChallenge(challenges[selected(key)].id,{date:row.date,source:row.text.slice(0,800),sourceId:row.id});
   if(key==='skill')Assess.linkProof(skills[selected(key)].id,seed)
   if(key==='attr'){
    const project=items[selected(key)].id,hits=matched.filter(r=>r.item.id===project);
    Assess.record(project,hits.length===1?hits[0].value:undefined,row.date,row.text.slice(0,500),row.id)
   }
   if(key==='achievement'){openPanel('成就');Honor.create({name:row.name.slice(0,30),description:row.text.slice(0,500),sourceId:id})}
   if(key==='rank'){openPanel('境界');Rank.edit({...seed,title:row.name})}
   if(key==='portrait'){openPanel('画像');Portrait.observe(seed)}
  });
 const sel=host.querySelector('#fl-attr');
 if(sel&&prefill&&items.some(t=>t.id===prefill))sel.value=String(items.findIndex(t=>t.id===prefill));
 host.dataset.entry=row.id;
 host.flFrom=from;
 if(from)host.querySelector('[data-flow=list]').setAttribute('data-desk-back',from.query?'返回搜索结果':'返回成果列表')
}
return {challengeTarget,linkedStep,fundCarry,fundDates,balanceCheck,balanceNote,coverage,captureNav,restoreNav,valid,sources,source,checkSources,sameVersion,reference,referenceChanged,references:referenced,show,create,reviewId,eventId,milestones,payments};
})();
