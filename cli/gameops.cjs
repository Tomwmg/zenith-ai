'use strict';
// The same rules as the browser, evaluated on in-memory objects only.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const file=p=>fs.readFileSync(path.join(__dirname,'..','src',p),'utf8');
const load=p=>JSON.parse(file(p));
function engine(){
 const env={crypto:webcrypto,LIB:{attrs:load('attributes.json'),skills:load('skill-data.json')}};
 env.window=env;
 vm.createContext(env,{codeGeneration:{strings:false,wasm:false}});
 for(const name of ['core','attrs29','assess','quest','honor','flow','portrait','forms','standing29','demo-cards','rank','baseline','results','daybook']){
  vm.runInContext(file('game/'+name+'.js'),env,{filename:name+'.js'});
 }
 env.Forms=vm.runInContext("Forms",env);
 return env
}
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
const text=(v,max=500)=>{
 ensure(typeof v==='string'&&v.trim()&&v.trim().length<=max,'请填写 1 至 '+max+' 字的有效内容');
 return v.trim()
};
const keys=(row,allowed)=>ensure(Object.keys(row).every(k=>allowed.includes(k)),'操作中包含不支持的字段');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pick=(row,list)=>Object.fromEntries(list.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));
const compact=x=>x.replace(/[\s,.!?。，！？；、]/g,'').toLowerCase();
function nickname(value){
 ensure(typeof value==='string'&&!/[\u0000-\u001F\u007F]/u.test(value)&&!value.trim().startsWith('--'),'请提供有效昵称。');
 return text(value,20)
}
// Share defaults and allowed artwork with the browser. Never return an uploaded photo.
function preferences(s={},config=engine().Customize){
 return {name:s.name,custom:config.read(s),appearanceMode:s.appearance?.mode||'hero'}
}
// Match the blank profile in the browser. Do not carry example data into a real save.
function createCharacter(name='行者'){
 const e=engine();
 const d=e.blank(nickname(name));
 d.baseline={version:1,attrs:{},skills:Object.fromEntries(
  e.Assess.library(d).map(k=>[k.id,{rank:1,note:'默认起点，不表示拥有资格证。'}])
 )};
 e.Honor.sync(d);
 e.writeEvent(d,'确认起点','本人确认',e.today());
 return e.checked(d)
}
function operate(cur,op){
 const e=engine();
 e.safeTree(op);ensure(object(op),'需要提供操作');
 const s=e.S=e.checked(cur);
 const {Quest:q,Baseline:base,Rank,Portrait,today}=e;
 const k=op.kind,allow=(...fields)=>keys(op,['kind',...fields]);
 let changed=false,warning='';
 e.notice=x=>{warning=x};
 e.commit=(label,mutate,evidence='',date=today())=>{
  ensure(s.tier?.version===2&&!s.example,'仅支持 2.0 及以上个人档');
  ensure(!changed,'一次操作只能登记一条修订');
  const d=structuredClone(s);mutate(d);
  if(same(d,s))return false;
  e.Honor.sync(d);
  e.writeEvent(d,'对话 · '+label,evidence,date,s);
  e.checked(d);e.S=d;changed=true;return true
 };
 const done=result=>({ok:true,result:{...result,rev:e.S.rev,changed},...(changed?{next:e.S}:{})});
 const duplicate=()=>done({message:'同一条记录已存在，未重复写入'});
 const attributes=()=>Object.fromEntries(base.attrs(s).map(v=>[v.code,v.score]));
 const taskBrief=t=>t?pick(t,['id','name','type','status','done','total','due']):null;
 if(k==='status'){
  allow();
  const p=Rank.power(s),main=q.main(s);
  return done({name:s.name,today:today(),realm:p.live?e.Forms.title(p.live.index):'待评定',realmLevel:p.live?p.live.index+1:null,power:p.value,
   title:s.titles.find(t=>t.id===s.equipped)?.name||null,attributes:attributes(),skillPoints:base.points(s),
   main:taskBrief(main),taskCount:s.tasks.length,achievements:e.Honor.eligible(s).count})
 }
 if(k==='view'){
  allow('section','limit','id','field');
  const n=op.limit===undefined?10:op.limit;
  ensure(Number.isInteger(n)&&n>=1&&n<=100,'记录条数限 1 至 100');
  const recent=rows=>(rows||[]).slice(-n).reverse();
  if(op.id!==undefined)ensure(['tasks','challenges'].includes(op.section),'只能指定任务或挑战技能编号');
  if(op.field!==undefined)ensure(op.section==='profile','只可指定人物资料字段');
  switch(op.section){
   case 'custom':return done({...preferences(s,e.Customize),options:e.Customize.options,defaults:e.Customize.defaults});
   case 'tasks':{
    const summaries=q.summary(s);
    if(op.id!==undefined)ensure(s.tasks.some(t=>t.id===op.id),'找不到这项任务');
    return done({path:q.pathInfo(s),main:taskBrief(q.main(s)),tasks:summaries.map((t,i)=>{
     const row=s.tasks[i];return {...t,...pick(row,['started','risk','action','cycle','distinct','restart']),events:recent(row.events).map(v=>({...v,sourceId:e.Flow.eventId(row,v)})),reviews:recent(row.reviews)}
    }).filter(t=>op.id===undefined||t.id===op.id)})
   }
   case 'power':{
    const p=Rank.power(s),v=p.live||p.best;
    return done({model:8,highest:e.Forms.title(p.highest),realm:e.Forms.title(p.index),power:p.value,route:p.route,
     peak:p.peak,topItem:v.core,rawAbility:v.rawAbility,ability:v.ability,rawTotals:v.rawTotals,units:v.units,totals:v.totals,gap:p.gap,achievementLevel:p.proof?p.proofIndex+1:null,qualification:p.proof?.title||null,nextPaths:p.nextPaths.map(x=>pick(x,['lane','title','detail','projected','eligible','meetsPower','targetYuan','alternative','otherSkill','id','step','challenge','remaining','level'])),leads:v.leads,candidate:p.ready?e.Forms.title(p.best.index):null,
     next:p.hint,breakdown:p.found.map(t=>({kind:t.kind,title:t.title,points:e.Standing29.display(t.points),weight:t.weight,units:t.part,gain:t.gain,estimated:!!t.estimated,main:!!t.main})),
     excluded:p.excluded.map(t=>pick(t,['title','reason'])),review:p.waiting})
   }
   case 'challenges':{
    const list=e.Assess.library(s).filter(sk=>op.id===undefined||op.id===sk.id);
    ensure(op.id===undefined||list.length,'找不到这项技能，请先用 abilities 核对编号。');
    const skills=list.map(sk=>{
     const v=e.Assess.challengeStatus(s,sk.id);
     return {name:sk.name,...v,...(op.id?{nextRankItems:sk.levels[v.from]?.items||[]}:{})}
    }).filter(v=>op.id||v.allowed||v.planned||v.from||v.inherited);
    return done({skills})
   }
   case 'abilities':return done({attributes:attributes(),
     pendingReviews:recent(e.Assess.pendingReviews(s)).map(x=>pick(x,['id','date','itemId','name','value','unit'])),
     reviewedTests:recent(s.attrs.filter(x=>x.oralReview)).map(x=>pick(x,['id','date','itemId','name','value','unit','oralReview'])),
     tests:recent(e.Assess.history(s)).map(x=>{
     const row=pick(x,['date','code','name','itemId','value','unit','bodyWeight','score','status','method']);
     const itemId=e.Attr29.effective(x.itemId);
     return itemId===x.itemId?row:{...row,originalItemId:x.itemId,itemId,code:itemId.split('-')[0]}
    }),
     skills:base.skills(s).map(t=>({name:t.name,id:t.id,group:t.group,standalone:t.standalone!==false,groupReason:t.groupReason,level:e.Assess.scale().ranks[t.displayRank],rank:t.displayRank,points:t.displayPoints,verifiedRank:t.currentRank,recordedRank:t.rank,review:t.review}))});
   case 'resources':return done({current:s.resources,history:recent(s.resourceHistory),temporary:recent(s.temporary)});
   case 'diary':return done({days:recent((s.daily||[]).slice().sort((a,b)=>a.date.localeCompare(b.date))),week:e.Daybook.roll(e.Daybook.week(s)),activity:e.Daybook.activity(s)});
   case 'records':return done({records:recent(s.events).map(v=>pick(v,['rev','date','saved','label','evidence']))});
   case 'memory':return done({memories:recent(s.memories)});
   case 'notes':return done({notes:recent(s.notes)});
   case 'profile':{
    if(op.field!==undefined)ensure(typeof op.field==='string'&&Object.hasOwn(s.profile,op.field),'无此资料项');
    return done({profile:op.field?pick(s.profile,[op.field]):s.profile})
   }
   case 'portrait':return done({portrait:Portrait.summary(s).map(v=>pick(v,['code','name','score','confidence','message','parts','focus']))});
   case 'achievements':return done({titles:s.titles,awards:s.awards.map(x=>({...x,reality:e.Honor.reality?.(s,x.id)})),equipped:s.equipped,proofs:recent(s.proofs)});
   default:throw Error('请指定可读取的面板')
  }
 }
 if(k==='customize'){
  const config=e.Customize,fields=Object.keys(config.defaults);
  allow('name',...fields);
  ensure(Object.keys(op).length>1,'请至少指定一项要修改的个人设置。');
  const name=Object.hasOwn(op,'name')?nickname(op.name):s.name;
  const custom={...s.custom};
  for(const key of fields){
   if(!Object.hasOwn(op,key))continue;
   if(op[key]===null)delete custom[key];
   else custom[key]=op[key]
  }
  config.validate(custom);
  e.commit('调整个人设置',d=>{
   d.name=name;
   if(Object.keys(custom).length)d.custom=custom;
   else delete d.custom;
   if(Object.hasOwn(op,'hero')&&(op.hero!==null||d.appearance))d.appearance={...d.appearance,mode:'hero'}
  });
  return done(preferences(e.S,config))
 }
 const date=Object.hasOwn(op,'date')?op.date:today();
 ensure(e.validDay(date)&&date<=today(),'请给出有效且不晚于今天的日期');
 if(k==='evidence'){
  const facts=['title','own','check','validation','compare','peer','reach','legacy'];
  allow('text','skill','skillId','field','role','achievement','date','external','frontier','audit',...facts);
  for(const key of facts)if(op[key]!==undefined)text(op[key],1600);
  for(const key of ['external','frontier'])if(op[key]!==undefined)ensure(typeof op[key]==='boolean','请明确是否已有对应材料。');
  if(op.audit!==undefined)ensure(object(op.audit)&&Object.entries(op.audit).every(([k,v])=>k==='version'?v===1:typeof v==='string'&&v.length<=1600),'请逐项填写对应层级的核验材料。');
  for(const [key,max] of [['skill',7],['achievement',10]])if(op[key]!==undefined)
   ensure(Number.isInteger(op[key])&&op[key]>=1&&op[key]<=max,'请提供有效的目标阶位或实绩层次。');
  if(op.role!==undefined)ensure(['独立完成','主导结果','关键协作','一般参与','分工待核'].includes(op.role),'请先核对实际分工。');
  if(op.field!==undefined)text(op.field,100);
  if(op.skillId!==undefined)ensure(e.Assess.library(s).some(sk=>sk.id===op.skillId),'请先核对技能编号。');
  return done(Rank.reviewEvidence(text(op.text,2000),op,s))
 }
 if(k==='challenge'){
  const check=op.action==='check';
  allow('id','action','confirmed',...(check?['step','source','sourceId','eventTag','date']:op.action==='plan'?['tests','reviewer']:[]));
  ensure(op.confirmed===true,'须本人明确确认预设、通过复核或撤回。单次训练不自动授分。');
  const id=text(op.id,100);
  const when=check&&!op.date&&op.sourceId?e.Flow.source(s,text(op.sourceId,300))?.date:date;
  const change=e.Assess.challengeChange(s,id,{...op,date:when});
  const before=Rank.power(s).value;
  e.commit(change.label,change.apply,change.evidence,change.date);
  const p=Rank.power(e.S);
  return done({message:change.label,challenge:e.Assess.challengeStatus(e.S,id),before,power:p.value,realm:e.Forms.title(p.index),next:p.hint})
 }
 if(k==='reviewTest'){
  allow('id','decision');
  const row=s.attrs.find(x=>x.id===op.id),state=e.Attr29.oralState(row);
  ensure(state&&['continuous','training'].includes(op.decision),'请核对旧口述记录编号和判定。');
  if(state===op.decision)return duplicate();
  ensure(e.Assess.reviewTest(op.id,op.decision),'请先核对原始成绩和来源。');
  const p=Rank.power(e.S);
  return done({id:row.id,decision:op.decision,power:p.value,realm:e.Forms.title(p.index)})
 }
 if(k==='test'){
  allow('text');
  const report=e.Results.respond(text(op.text,1400));
  ensure(report,'请明确已完成的测试、成绩和单位');
  return done({message:report.text})
 }
 if(k==='note'||k==='memory'){
  const mem=k==='memory';
  allow('text','date',...(mem?['category']:[]));
  const body=text(op.text,mem?1000:2400),kind=op.category===undefined?'个人事实':op.category;
  ensure(compact(body),'请填写有效内容');
  if(mem)ensure(['个人事实','价值偏好','人生方向','行为规律','重要约定','历史经验'].includes(kind),'记忆类别不支持');
  const field=mem?'memories':'notes';
  const signature=x=>mem?compact(x).slice(0,500):compact(x);
  if(s[field].some(x=>(mem||x.date===date)&&signature(x.text)===signature(body)))return duplicate();
  e.commit(mem?'确认一条长期记忆':'人生纪事',d=>d[field].push({id:e.uid(),date,text:body,...(mem?{kind}:{})}),mem?'':body,date);
  return done({date,section:field})
 }
 if(k==='day'){
  const ranges={sleep:[0,24,10],pain:[0,10,1],energy:[1,5,1],free:[0,1440,1]};
  const fields=[...Object.keys(ranges),'note'];allow('date',...fields);
  const patch=pick(op,fields);
  ensure(Object.keys(patch).length,'至少填写一项日常数据');
  for(const [key,x] of Object.entries(patch)){
   if(key==='note'){patch.note=text(x,600);continue}
   const [min,max,mult]=ranges[key];
   ensure(Number.isFinite(x)&&x>=min&&x<=max&&Number.isInteger(x*mult),'请核对日记数值及精度')
  }
  const old=s.daily?.find(d=>d.date===date);
  if(old&&Object.entries(patch).every(([k,v])=>old[k]===v))return duplicate();
  const record={date,sleep:null,pain:null,energy:null,free:null,note:'',...old,...patch};
  e.commit('日记 · '+date,d=>{d.daily=[...(d.daily||[]).filter(v=>v.date!==date),record]},'日记中可查看和更正。',date);
  return done({date,fields:Object.keys(patch)})
 }
 if(k==='resources'){
  allow('date','values');
  const fields=['cash','income','assets','debt','reserve','expense','hours','side','workHours','held','savingPlan','earmarked'],values=op.values;
  ensure(object(values)&&Object.keys(values).length,'请给出资源快照中的数值');keys(values,fields);
  for(const [name,v] of Object.entries(values)){
   ensure(Number.isFinite(v)&&Number.isSafeInteger(Math.round(v*100))&&(name==='side'||v>=0)&&(!['hours','workHours'].includes(name)||v<=168)&&Math.abs(Math.round(v*100)/100-v)<1e-8,'请核对资源金额或每周时长')
  }
  const prev=[...s.resourceHistory,s.resources].filter(v=>v.asof&&v.asof<=date&&v.asof.slice(0,7)===date.slice(0,7)).sort((a,b)=>a.asof.localeCompare(b.asof)).at(-1);
  // A new month cannot inherit unconfirmed recurring income. Never clear earlier values silently.
  const older=!!s.resources.asof&&date<s.resources.asof;
  const source=prev||(!older?s.resources:null);
  const row={...Object.fromEntries(fields.map(key=>[key,null])),week:'',note:'',windowText:'',...e.Flow.fundCarry(source),...pick(prev||{},[...fields,'week','note','windowText']),...values,asof:date};
  const warning=e.Flow.balanceCheck(row);ensure(!warning,warning);
  if(prev?.asof===date&&Object.entries(values).every(([k,v])=>prev[k]===v))return duplicate();
  row.fundDates=e.Flow.fundDates(source,row);
  for(const k of Object.keys(row.fundDates))if(Object.hasOwn(values,k))row.fundDates[k]=date;
  e.commit('资源快照 · '+date,d=>{
   if(!older)Object.assign(d.resources,row);
   d.resourceHistory.push(row);d.resourceHistory.sort((a,b)=>a.asof.localeCompare(b.asof))
  },'本人提供的资源快照',date);
  return done({date,fields:Object.keys(values),historical:older,carried:e.Flow.balanceNote(row)})
 }
 const ops=q.ops;
 const snapshot=id=>done({task:q.summary(e.S).find(row=>row.id===id)});
 if(k==='task'){
  allow('name','action','criteria','goal','benefit','risk','goalId','type','difficulty','total','distinct','cycle','due','targetMeters');
  for(const f of ['name','action','criteria','goal','benefit','risk'])if(['name','action','criteria'].includes(f)||Object.hasOwn(op,f))text(op[f],f==='name'?60:500);
  for(const [key,values] of Object.entries({type:['支线','主线','日常'],difficulty:['A','B','C'],cycle:['day','week','month'],distinct:[true,false]})){
   if(Object.hasOwn(op,key))ensure(values.includes(op[key]),'不支持的任务类型、难度或周期')
  }
  ensure(!Object.hasOwn(op,'total')||Number.isInteger(op.total)&&op.total>0&&op.total<=9999,'请核对任务次数');
  ensure(!Object.hasOwn(op,'due')||e.validDay(op.due)&&op.due>=today(),'任务期限不能早于今天');
  const path=q.pathInfo(s);
  if(Object.hasOwn(op,'goalId'))ensure(path.goals.some(g=>g.id===op.goalId),'近期目标不存在');
  const freq=ops.parseFrequency?.(op.name)||ops.parseFrequency?.(op.criteria)||ops.parseFrequency?.([op.name,op.criteria].join('，'));
  const meterText=op.name+' '+op.criteria;
  const swimTargets=[ops.swimGoal(op.name),ops.swimGoal(meterText),...(/游泳|泳程|泳池|泳馆|游完|游了|连续游/.test(meterText)?[ops.swimGoal('游泳 '+op.criteria)]:[])].filter(Boolean);
  const targetMeters=Object.hasOwn(op,'targetMeters')?op.targetMeters:swimTargets[0];
  if(targetMeters!==undefined){
   ensure(ops.legalMeters(targetMeters)&&swimTargets.every(n=>n===targetMeters)&&!ops.swimRead(meterText).split,'请核对任务名称与验收标准中的连续泳程，分段总量不能作连续计次');
   ensure(op.distinct!==false,'同日多次游泳仅记一个达标日')
  }
  const row=ops.blank({type:'支线',goalId:path.selected,...freq,...op,targetMeters});
  if(freq)ensure(row.total===freq.total&&row.cycle===freq.cycle&&row.type===freq.type,'文字里的频率与任务周期或次数不一致，请核对');
  ensure(ops.flatten(row.name)&&ops.flatten(row.criteria),'请给出明确任务名和验收标准');
  if(s.tasks.some(t=>!t.legacy&&!['已放弃','已结束'].includes(t.status)&&ops.flatten(t.name)===ops.flatten(row.name)))return done({message:'存在同名任务，未写入'});
  e.commit('保存候选 · '+row.name,d=>{if(row.goalId&&!d.questPath)ops.chooseGoal(d,path.selected);d.tasks.push(row)},row.criteria);
  return snapshot(row.id)
 }
 ensure(['progress','accept','review'].includes(k),'操作不支持');
 const t=s.tasks.find(x=>x.id===op.id);
 ensure(t&&!t.legacy,'找不到可更新的任务');
 const edit=(label,fn,reason)=>e.commit(label+' · '+t.name,d=>fn(d.tasks.find(x=>x.id===t.id),d),reason,date);
 if(k==='accept'){
  allow('id');ensure(t.status==='待接取','只能接取候选任务');ensure(ops.canStart(t),warning||'还不能接取此任务');
  edit('接取任务',ops.start,t.criteria);return snapshot(t.id)
 }
 ensure(t.status==='进行中'&&t.started,'请先接取或恢复这项任务');
 if(k==='progress'){
  allow('id','date','text','valid',...(t.swim?['meters']:[]));
  const body=text(op.text);
  ensure(ops.flatten(body)&&typeof op.valid==='boolean','需要行动证据，并明确是否符合计次标准');
  ensure(date>=t.started&&(!t.due||date<=t.due)&&(!op.valid||!ops.duringPause(t,date)),'不在有效任务日期内');
  let swim={};
  if(t.swim){
   const q=ops.swimRead(body),meters=op.meters===undefined?q.meters:op.meters,min=ops.swimLimit(t);
   const error=ops.swimMismatch(body,meters);
   if(error)throw Error(error);
   ensure(Number.isFinite(meters)&&meters>=0&&meters<=1000000&&(!op.valid||meters>=min),'请核对最长连续距离，达到 '+min+' 米才能计次');
   swim={meters,continuous:op.valid||meters>0&&meters<min&&q.meters===meters}
  }
  if(t.events.some(v=>v.date===date&&ops.flatten(v.text)===ops.flatten(body)&&(!t.swim||v.meters===swim.meters)))return duplicate();
  ensure(!ops.progress(t).complete&&!ops.progress(t,ops.period(t,date)).complete,'本期已验收，不再新增行动');
  edit('记录行动',task=>task.events.push({id:e.uid(),date,text:body,valid:op.valid,history:[],...swim}),body);
  return snapshot(t.id)
 }
 allow('id','task','goal','benefit','growth','comparison','next','check','note');
 const key=ops.current(t),pg=ops.progress(t,key),prev=pg.result||{};
 const fields=['task','goal','benefit','growth','comparison','next','check','reference','referenceVersion'];
 const row={task:'待核实',goal:'待核实',benefit:'待核实',growth:'待核实',...pick(prev,fields),...pick(op,fields),note:text(op.note),key,date,
  ids:t.events.filter(x=>ops.period(t,x.date)===key&&ops.eligible(t,x)).map(x=>x.id)};
 ensure(Object.hasOwn(op,'task')&&(!pg.complete||op.task==='达成'),'需明确任务结论，已通过的任务请在任务面板中更正');
 for(const tag of ['task','goal','benefit'])ensure(['待核实','观察中','达成','未达成'].includes(row[tag])&&(tag==='task'||t[tag]||['待核实','观察中'].includes(row[tag])),'请核对交付、目标与收益');
 ensure(row.task!=='达成'||pg.done>=t.total,'有效次数不足，不能判定已达成');
 ensure(['待核实','有提升','未见提升','不适用'].includes(row.growth),'请核对能力变化结论');
 if(Object.hasOwn(op,'comparison'))row.comparison=text(op.comparison);
 if(Object.hasOwn(op,'next'))row.next=text(op.next);
 if(Object.hasOwn(op,'check'))ensure(e.validDay(op.check)&&op.check>=today(),'复核日期不可早于今天');
 if(['有提升','未见提升'].includes(row.growth))ensure(row.comparison&&(!op.growth||op.growth===prev.growth||op.comparison),'判断能力变化需要前后对照');
 if(pg.result&&[...fields,'note'].every(k=>row[k]===prev[k])&&same(row.ids,prev.ids))return duplicate();
 edit('任务复盘',task=>task.reviews.push(row),row.note);
 return snapshot(t.id)
}
module.exports={engine,createCharacter,operate,preferences};
