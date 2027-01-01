/* 自在极意 · 任务。行动、验收、真实变化各自留痕，周期视图不产生写入。 */
(()=>{
'use strict';
const kinds=['主线','支线','日常'],levels=['C','B','A'],frequencies={day:'每天',week:'每周',month:'每月'},statuses=['待核实','观察中','达成','未达成'];
const dayMs=86400000, dt=x=>Date.parse(x+'T00:00:00Z'), plus=(x,n)=>new Date(dt(x)+n*dayMs).toISOString().slice(0,10);
const dateOK=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(dt(x))&&x===plus(x,0);
const week=x=>plus(x,-((new Date(dt(x)).getUTCDay()+6)%7));
const period=(t,x=today())=> t.type!=='日常'?'all': t.cycle==='week'?week(x):t.cycle==='month'?x.slice(0,7)+'-01':x;
const periodDate=(t,x=today())=> t.due&&x>t.due?t.due:x;
const current=t=>period(t,periodDate(t));
const labelPeriod=(t,p)=>p==='all'?'本轮':t.cycle==='week'?p+' 起一周':t.cycle==='month'?p.slice(0,7):p;
const arr=x=>Array.isArray(x)?x:[];
const str=x=>typeof x==='string'?x.trim():'';
const count=x=>Number.isInteger(+x)&&+x>=1&&+x<=9999?+x:1;
const hasText=x=>!!str(x);
const flatten=x=>str(x).toLowerCase().replace(/[\s，。,.！!、]/gu,'');
const byId=(id,s=S)=>arr(s.tasks).find(t=>t.id===id);
const growth=['待核实','有提升','未见提升','不适用'];
function growthResult(r,s=S){
 if(!r||r.stale||!growth.includes(r.growth))return '待核实';
 if(r.reference&&window.Flow?.referenceChanged(s,r))return '待核实';
 return r.growth
}

// 旧档按标题只读提取。资料里常同时保留摘要与原文，每个栏目只取一次。
function profilePath(source){
 const columns={长期愿景:[],近期目标:[]};
 let key='';
 for(const line of str(source).split(/\r\n?|\n/)){
   const head=line.match(/^\s*【([^】]+)】\s*[：:]?\s*(.*)$/u);
   if(head)key=head[1].trim();
   if(Object.hasOwn(columns,key))columns[key].push(head?head[2]:line.trim());
 }
 return {vision:columns.长期愿景.join('\n').trim(),goals:columns.近期目标.map(v=>
  v.replace(/^(?:[（(]?[一二三四五六七八九十百零〇\d]+(?:[、）)]|[.．](?!\d))|[-*•·])\s*/u,'').trim()
 ).filter(hasText)};
}
const goalKey=v=>str(v).normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[。.!！]+$/u,'');
function sourceGoals(titles){
 const seen=new Set(),ids=new Set(),goals=[];
 for(const title of titles){
   const key=goalKey(title);
   if(!key||seen.has(key))continue;
   seen.add(key);
   // 参照标题给只读条目一个稳定的本地编号，资料调序时不串联任务。
   let code=0;
   for(const c of key)code=(Math.imul(code,31)+c.codePointAt(0))>>>0;
   let id='p'+code.toString(36);
   while(ids.has(id))id+='x';
   ids.add(id);goals.push({id,title})
 }
 return goals;
}
function pathInfo(s=S){
 const saved=s?.questPath||{},p=s?.profile||{};
 const basic=profilePath(p.basic),material=profilePath(p.material);
 const vision=typeof saved.vision==='string'?saved.vision:basic.vision||material.vision||str(p.vision);
 const goals=Array.isArray(saved.goals)?saved.goals.map(({id,title})=>({id,title})):
  sourceGoals(basic.goals.length?basic.goals:material.goals);
 const selected=goals.some(g=>g.id===saved.selected)?saved.selected:goals[0]?.id||'';
 return {vision,goals,selected}
}
function validPath(path){
 if(path===undefined)return true;
 if(!path||typeof path!=='object'||Array.isArray(path)||!Array.isArray(path.goals)||
    typeof path.selected!=='string'||(path.vision!==undefined&&typeof path.vision!=='string'))return false;
 const ids=new Set(),keys=new Set();
 for(const goal of path.goals){
   const key=goalKey(goal?.title);
   if(!key||!hasText(goal.id)||ids.has(goal.id)||keys.has(key))return false;
   ids.add(goal.id);keys.add(key)
 }
 return !path.selected||ids.has(path.selected)
}
// 浏览不记修订。明确选定或关联时固定近期目标 ID，愿景仍默认读取人物资料。
function chooseGoal(d,id){
 if(!id)return;
 const {goals}=pathInfo(d);
 if(!goals.some(g=>g.id===id))throw Error('近期目标已变动，请重新选择');
 d.questPath={...d.questPath,goals,selected:id}
}
function valid(s){
 if(!Array.isArray(s?.tasks)||!validPath(s.questPath))return false;
 const ids=new Set();
 return s.tasks.every(t=>{
   if(!t||!hasText(t.id)||ids.has(t.id)||!hasText(t.name)||!kinds.includes(t.type)||!levels.includes(t.difficulty)||count(t.total)!==t.total||!hasText(t.status))return false;
   if(t.goalId!=null&&typeof t.goalId!=='string')return false;
   if(t.targetMeters!=null&&(!t.swim||!legalMeters(t.targetMeters)))return false;
   ids.add(t.id);
   if(t.due&&!dateOK(t.due)||t.started&&!dateOK(t.started)||t.type==='日常'&&!Object.hasOwn(frequencies,t.cycle))return false;
   if(!Array.isArray(t.events)||!Array.isArray(t.reviews)||!Array.isArray(t.changes))return false;
   if(!t.legacy&&(['criteria','action','goal','benefit','risk','due','check'].some(k=>typeof t[k]!=='string')||typeof t.swim!=='boolean'||typeof t.distinct!=='boolean'||(t.swim&&!t.distinct)))return false;
   if(!t.legacy&&(!['待接取','进行中','已暂停','已结束','已放弃'].includes(t.status)||t.status!=='待接取'&&t.status!=='已放弃'&&!t.started))return false;
   if(!t.legacy&&(!t.started&&(t.events.length||t.reviews.length)||t.started&&!hasText(t.criteria)))return false;
   const eIds=new Set();
   return t.events.every(e=>{
      if(!e||!hasText(e.id)||eIds.has(e.id)||!dateOK(e.date)||!hasText(e.text)||typeof e.valid!=='boolean'||(t.swim&&(!Number.isFinite(e.meters)||e.meters<0||(e.valid&&e.meters<swimLimit(t))))||e.date<t.started)return false;
      if(e.sourceId!=null&&!hasText(e.sourceId))return false;
      if(e.continuous!=null&&(!t.swim||typeof e.continuous!=='boolean'||e.continuous&&!(e.meters>0)))return false;
      eIds.add(e.id);
      return Array.isArray(e.history)&&e.history.every(h=>h&&typeof h.text==='string');
    })&&t.reviews.every(r=>r&&dateOK(r.date)&&(r.key==='all'||dateOK(r.key))&&[r.task,r.goal,r.benefit].every(x=>statuses.includes(x))&&Array.isArray(r.ids)&&r.ids.every(id=>eIds.has(id))&&hasText(r.note)&&
      (r.growth==null||growth.includes(r.growth))&&(!['有提升','未见提升'].includes(r.growth)||hasText(r.comparison))&&
      ['reference','referenceVersion','comparison'].every(k=>r[k]==null||typeof r[k]==='string'))&&t.changes.every(c=>c&&typeof c.text==='string');
 });
}
// Interpret one concrete schedule only. Distances and dates are never the frequency.
function parseFrequency(text){
 const x=str(text).normalize('NFKC').replace(/\s+/g,'').replace(/两/g,'二');
 const unit=/(?:每(?:个)?|一(?:个)?|1(?:个)?)(星期|礼拜|周|月)|每(天|日)/g;
 const hits=Array.from(x.matchAll(unit));
 const per=x.match(/(\d{1,4}|[一二三四五六七八九十]+)(次|天|日|回|场)\/(日|天|周|月|星期|礼拜)/);
 if(hits.length+(per?1:0)!==1)return null;
 const marker=hits[0],freq=marker?.[1]||marker?.[2]||per?.[3];
 const cycle=['日','天'].includes(freq)?'day':freq==='月'?'month':'week';
 const target=marker?x.slice(marker.index+marker[0].length):x;
 if(/[\d一二三四五六七八九十][-~至到或、.]+[\d一二三四五六七八九十]+[次天日回场]/.test(target))return null;
 const pairs=Array.from(target.matchAll(/(\d+|[一二三四五六七八九十]+)(次|天|日|回|场)(?!内)/g));
 if(pairs.length!==1)return null;
 const [,value,measure]=pairs[0];
 let n=+value;
 if(!Number.isInteger(n)){
  const digit=v=>'零一二三四五六七八九'.indexOf(v);
  if(value.length===1&&value!=='十')n=digit(value);
  else if(/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(value)){
   const [a,b]=value.split('十');n=(a?digit(a):1)*10+(b?digit(b):0)
  }
 }
 if(!Number.isInteger(n)||n<1||n>9999)return null;
 const distinct=/天|日/.test(measure)||(/游泳|泳池|泳馆|泳程|蛙泳|自由泳/.test(x)&&cycle!=='day'&&n<=(cycle==='week'?7:31));
 if(distinct&&n>({day:1,week:7,month:31})[cycle])return null;
 return {type:'日常',cycle,total:n,distinct}
}
// 存量泳程任务沿用原来的千米线，新任务把门槛存入任务本身。
// 计次看最长连续距离。累计、训练与千米成就的口径彼此独立。
const swimLimit=t=>Number(t.targetMeters??1000);
const legalMeters=n=>Number.isInteger(n)&&n>=1&&n<=1000000;
const waterText=t=>/游泳|泳程|泳池|泳馆|自由泳|蝶泳|蛙泳|仰泳|游了|游完|游进|连续游|游\s*\d/.test(t);
function hanMeters(text){
 if(/^\d/.test(text))return +text;
 const digit=x=>'零一二三四五六七八九'.indexOf(x);
 const nums={十:10,百:100,千:1000,万:10000};
 let sum=0,d=null,last=Infinity;
 for(const c of text){
  if(nums[c]){
   if(last<=nums[c])return NaN;
   last=nums[c];sum+=(d??1)*last;d=null
  }else {
   const v=digit(c);if(v<0||d>0)return NaN;d=v
  }
 }
 return d&&last>10&&Number.isFinite(last)&&!text.includes('零')?NaN:sum+(d??0)
}
function swimRead(raw){
 const x=str(raw).normalize('NFKC').toLowerCase().replace(/两/g,'二').replace(/(?<=\d),(?=\d\d\d(?:\D|$))/g,'').replace(/\s+/g,'');
 // “分两次，每次五百米” describes two equal legs of one workout. “每次五百米”
 // on its own is a common goal or recurring schedule, not a measured result.
 const splitTimes=/分(?:成|了)?(?:\d+|[一二三四五六七八九十几多]+)次/.test(x);
 const repeatGoal=/每次/.test(x)&&
   (!splitTimes||/目标|计划|要求|门槛|标准|任务|预计|预定|想分|要分|拟分|每(?:个)?(?:天|日|周|月|星期|礼拜)/.test(x))&&
   !/实际|最终|已经|完成了|(?:刚刚|今天|昨天|这次)(?:我)?游了/.test(x);
 const list=[];
 // A missed distance is never a measurement. Keep a separately stated actual
 // result, e.g. “没到一千米，实际连续游了八百米”.
 const missed=/(?:没(?:有)?|未|并非|不(?:是)?|非)(?:能|曾)?(?:一次性|一口气|独立)?(?:连续|游(?:泳)?(?:到|满|够|完|过|出|足)?|达(?:到|标)?|到|满|够|及|超过|完成|足)|少于|低于|差点|差一点|差些|还差|仍差|差了|没过/;
 const seen=/(\d+(?:\.\d+)?|[零一二三四五六七八九十百千万]+)(公里|千米|米|公尺|km|m)(?![a-z])/g;
 let last=0;
 for(const r of x.matchAll(seen)){
  const prefix=x.slice(last,r.index),tail=x.slice(r.index+r[0].length);
  last=r.index+r[0].length;
  const val=hanMeters(r[1])*(/^(?:公里|千米|km)$/.test(r[2])?1000:1);
  if(!legalMeters(val)||/(?:池长|水深|跑|步行|骑行|步行了|走了|跑了|跑步|距离泳馆|[-.])$/.test(prefix)||/^(?:长的?)?(?:泳池|池子)/.test(tail))continue;
  // Each distance has its own role. A target can mention “连续”, too.
  const clause=prefix.split(/[,。;!、]/).at(-1);
  const denied=missed.test(clause)||/^(?:也|都|还|的目标)?(?:没(?:有)?|未|不)(?:能)?(?:到|满|够|达|完成|游|足)/.test(tail);
  const target=/目标|计划|打算|想游|准备|门槛|要求|标准|应游|还差|差了|还剩|剩下|至少|争取|预定|预计/.test(clause)||
    /^(?:是|为|的)(?:原定)?(?:目标|计划|门槛|要求)/.test(tail);
  const total=/累计|累积|总计|合计|总共|一共|总距离|总里程|总量|总泳程|共游|共计|共$/.test(clause);
  const continuous=/(?:最长(?:一段)?(?:连续)?|单次最长|一口气|不间断|连续|单趟)(?:游(?:泳|了|进|完|出)?|距离|泳程|是|为|达到|完成|达|:|最远|也|只有|仅|了|最少){0,4}$/.test(clause);
  const each=/(?:每[段组趟]|各)(?:游了?|是|为|:)?$/.test(clause)||splitTimes&&/每次(?:游了?|是|为|:)?$/.test(clause);
  const performed=continuous||each||/实际|最终|游了|游完了|完成了|只游|实测/.test(clause);
  const gap=/(?:还差|仍差|差了)(?:大约|约)?$/.test(clause);
  list.push({val,target,total,continuous,each,denied,performed,gap})
 }
 const actual=list.filter(r=>!r.target&&!r.denied),denied=missed.test(x);
 const blocked=repeatGoal||!!list.length&&!actual.length||denied&&(!list.some(r=>r.denied)||!actual.some(r=>r.performed))||
   /想要|想游|打算|明天|后天|如果|怎么|能否|要去|准备|下次|希望|请(?!帮我记录|记录|帮我登记|登记|帮我记下|记下)|麻烦(?!帮我记)|建议|安排|应该|能不能|他人|别人|朋友|同事|他游|她游|好不好|可不可以|是不是|是否|还没(?!到|满|游|达)|不想|[?？]|(?:^|[,。!、])(?:去游|游泳|游)(?:\d|[一二三四五六七八九十百千])/.test(x)||
   /计划|目标|要求|门槛/.test(x)&&!/实际|最终|游了|完成了|最长|只游|一口气|连续游完/.test(x);
 const clean=x.replace(/(?:全程|中途)?(?:没(?:有)?|未(?:曾)?|无|不)(?:休息|停下|中断|停歇|停|歇|分段|间断)/g,'');
 const split=splitTimes||actual.some(r=>r.total)||/累计|累积|总计|总共|一共|合计|分段|分组|分开|多次|歇|休息|休整|补游|中断|停了|停下|停过|暂停|中途停|间隔|间歇|(?:\d+|[一二三四五六七八九十几多]+)[段组趟]|[×x*+]/.test(clean);
 const labeled=actual.filter(r=>r.continuous&&!r.total),parts=actual.filter(r=>r.each&&!r.total);
 let meters=null;
 if(split||actual.length>1){
  if(labeled.length===1)meters=labeled[0].val;
  else if(!labeled.length&&parts.length===1)meters=parts[0].val
 }else meters=actual[0]?.val??null;
 if(blocked||actual.some(r=>r.total&&r.val<meters)||list.some(r=>r.denied&&!r.gap&&meters>=r.val)||/(?:大约|差不多|大概|将近)\d/.test(x))meters=null;
 return {blocked,split,meters,denied,list:list.map(r=>r.val)}
}
function swimGoal(text){
 if(!waterText(text))return null;
 const row=swimRead(text);
 return !row.denied&&!row.split&&row.list.length&&new Set(row.list).size===1?row.list[0]:null
}
// 成绩可以低于任务门槛。没有明确确认连续距离的行动留在日历里，不进入纪录或成就。
const swimRecord=(t,v)=>t.swim&&!t.legacy&&!!t.started&&v.date>=t.started&&v.date<=today()&&
 (v.valid||v.continuous===true)&&v.meters>0;
function swimMismatch(text,meters){
 const q=swimRead(text);
 if(q.denied&&q.meters==null)return '未达到的距离不能当成绩。请填写实际最长连续泳程。';
 if(q.blocked)return '请只记录本人已经完成的泳程。';
 if(q.split&&q.meters==null)return '请写明最长连续距离，例如“分段共 1000 米，最长连续 600 米”。';
 if(q.meters!=null&&q.meters!==meters)return '最长距离与描述不一致，请核对连续泳程。';
 if(q.list.length&&q.meters==null)return '请核对实际最长连续泳程。';
 return ''
}
function blank(data={}){
 const type=kinds.includes(data.type)?data.type:'主线';
 const limit=+data.targetMeters||swimGoal([data.name,data.criteria].join(' '));
 const swim=data.swim===true||(data.swim==null&&!!limit);
 return {
  id:uid(),name:str(data.name).slice(0,60),type,difficulty:levels.includes(data.difficulty)?data.difficulty:'B',
  status:'待接取',created:today(),started:'',due:dateOK(data.due)?data.due:'',
  cycle:Object.hasOwn(frequencies,data.cycle)?data.cycle:'day',total:count(data.total),
  swim,...(swim?{targetMeters:limit||1000}:{}),distinct:swim||data.distinct===true,
  goalId:str(data.goalId),action:str(data.action).slice(0,500),criteria:str(data.criteria).slice(0,500),goal:str(data.goal).slice(0,500),
  benefit:str(data.benefit).slice(0,500),risk:str(data.risk).slice(0,500),check:'',events:[],reviews:[],changes:[]
 };
}
function importTask(d,name,entry,date){
 if(!entry||!hasText(name))return;
 const kind=kinds.find(n=>str(entry.说明).includes(n))||'支线',lvl=str(entry.说明).match(/(?:主线|支线|日常)[ ·]*([ABC])/);
 const t=blank({name,type:kind,difficulty:lvl?.[1],criteria:entry.说明});
 t.legacy=true;t.created=date||'未知';t.status=entry.任务||'待核实';t.legacyGoal=str(entry.目标);t.legacyBenefit=str(entry.收益);t.criteria=str(entry.说明);
 (d.tasks||=[]).push(t);
}
// 当前有效事件是唯一进度来源，所有日常任务根据本地日期计算周期。
const reviewFor=(t,key)=>arr(t.reviews).filter(r=>r.key===key).at(-1);
function duringPause(t,day){
 let paused=false;
 for(const c of arr(t.changes)){
  if(c.kind==='pause'&&c.date<day)paused=true;
  if(c.kind==='resume'&&c.date<=day)paused=false;
 }
 return paused;
}
const acceptedTask=t=>!!t.started&&!t.legacy&&t.status!=='待接取';
const eligible=(t,e)=>acceptedTask(t)&&!duringPause(t,e.date)&&e.valid===true&&(!t.swim||e.meters>=swimLimit(t))&&e.date>=t.started&&e.date<=today()&&(!t.due||e.date<=t.due);
function progress(t,key=current(t)){
 if(!acceptedTask(t))return {n:0,done:0,review:null,result:null,complete:false};
 const entries=arr(t.events).filter(e=>eligible(t,e)&&period(t,e.date)===key);
 const n=t.distinct?new Set(entries.map(e=>e.date)).size:entries.length;
 const review=reviewFor(t,key);
 const result=review&&!review.stale?review:null;
 return {n,done:Math.min(n,t.total),review,result,complete:n>=t.total&&result?.task==='达成'};
}
// An adjustment changes the current plan, never the historical review.
function plan(t,r){
 const recent=arr(t.changes).at(-1);
 const adjusted=!!r&&recent?.afterReview===t.reviews.lastIndexOf(r);
 return {check:adjusted?t.check:r?.check??t.check,next:adjusted&&recent.changedAction?t.action:str(r?.next)}
}
function inspect(t,s=S){
 const pg=progress(t),r=pg.result,daily=t.type==='日常',over=!!(t.due&&t.due<today());
 const {check,next:planned}=plan(t,r);
 let status=t.status;
 if(!t.legacy&&status==='进行中'){
   status=pg.complete?(daily&&!over?'本期完成':'已完成'):pg.done>=t.total?'待验收':over?'已到期':status;
 }
 if(status==='已结束'&&pg.complete&&!daily)status='已完成';
 const next= t.legacy?'查看原存档摘要':status==='待接取'?'先核对条件，再决定是否接取。':status==='已暂停'?t.restart||'确认目前能否恢复。':
   status==='已放弃'||status==='已结束'?t.reason||'已收尾。':
   pg.review?.stale?(pg.done<t.total&&t.action?t.action+' · ':'')+'行动有更正，请重新核对验收结果。':
   status==='已到期'?'补录期限内的事实，或调整后续计划。':
   planned?planned:
   r&&(r.task==='未达成'||r.goal==='未达成'||r.benefit==='未达成'||r.benefit==='达成')?suggestion(r):
   pg.done>=t.total&&!pg.complete?'行动已达标。核对交付后，可再补充实际效果。':
   pg.complete?suggestion(r):t.action||t.criteria;
 return {id:t.id,name:t.name,type:t.type,closed:t.status==='已结束'||t.status==='已放弃',difficulty:t.difficulty,status,done:pg.done,total:t.total,next,
 goalId:str(t.goalId),goal:t.goal,benefit:t.benefit,criteria:t.criteria,swim:t.swim,...(t.swim?{targetMeters:swimLimit(t)}:{}),due:t.due,check,legacy:!!t.legacy,
 result:{task:r?.task||'待核实',goal:r?.goal||'待核实',benefit:r?.benefit||'待核实',growth:growthResult(r,s)}};
}
const summary=(s=S)=>arr(s.tasks).map(t=>inspect(t,s));
function main(s=S){
 const {selected}=pathInfo(s);
 const all=summary(s).filter(t=>!t.legacy&&!t.closed&&(!selected||t.goalId===selected));
 const priority=t=>['进行中','已到期','待验收'].includes(t.status)?0:t.status==='已暂停'?1:t.status==='待接取'?2:3;
 const score=t=>priority(t)*10+(t.id===s.questFocus?0:kinds.indexOf(t.type)+1);
 return all.sort((a,b)=>score(a)-score(b))[0]||null;
}
function swimDays(s=S){
 return [...new Set(arr(s.tasks).filter(t=>t.swim&&!t.legacy).flatMap(t=>arr(t.events).filter(e=>swimRecord(t,e)&&e.meters>=1000).map(e=>e.date)))].sort()
}
// 以接取日为第一天，按完整七天滚动核对。在第十二周结束前只提示进度。
function streak(s=S){
 let best={weeks:0,passed:false,id:''};
 for(const t of arr(s.tasks)){
  if(!acceptedTask(t))continue;
  const start=dt(t.started),offset=date=>Math.floor((dt(date)-start)/(7*dayMs));
  const days=new Set(t.events.filter(e=>eligible(t,e)).map(e=>e.date));
  const totals=new Map();
  for(const day of days){const n=offset(day);totals.set(n,(totals.get(n)||0)+1)}
  const endAt=periodDate(t),keys=new Set([offset(endAt),...totals.keys()]);
  const reviews=new Map();
  for(const r of t.reviews)reviews.set(r.key,r);
  const accepted=new Set();
  for(const r of reviews.values()){
    if(r.stale||r.task!=='达成'||r.date>today())continue;
    const until=r.date<endAt?r.date:endAt;
    const complete=Math.floor(((dt(until)-start)/dayMs+1)/7)-1;
    if(complete>=11){accepted.add(complete);keys.add(complete)}
  }
  for(const end of keys){
    let n=0;
    for(let i=0;i<12;i++)if((totals.get(end-i)||0)>=2)n++;
    const passed=n>=10&&accepted.has(end);
    if((passed&&!best.passed)||(passed===best.passed&&n>best.weeks))best={weeks:n,passed,id:t.id};
  }
 }
 return best
}
function suggestion(r){
 if(!r)return '按约定记录一次行动。';
 if(r.benefit==='达成')return '收益已出现。核对能否持续，以及是否还需要后续投入。';
 if(r.task==='未达成')return '先查时间、前置条件和执行障碍，再缩小下一步。';
 if(r.goal==='未达成')return '核对执行质量和衡量口径。原方法无效时先换路。';
 if(r.goal==='达成'&&r.benefit==='未达成')return '目标已达，收益仍有缺口。先找出抵消收益的环节，暂停加量。';
 if(r.benefit==='未达成')return '核对投入是否仍值得，再决定换路或收尾。';
 if(r.task==='达成'&&r.goal==='待核实'&&r.benefit==='待核实')return '交付已确认。等看到实际变化，再补充目标与收益。';
 if([r.task,r.goal,r.benefit].includes('观察中'))return '等观察期结束再查一次，暂不增加投入。';
 return '补足尚未核实的证据，再决定下一步。';
}


// 所有事件均绑定在本次挂载的容器，离开面板后自动失效。
const e=x=>esc(x==null?'':String(x));
const svg=(key,cl='')=>`<svg class="icon q-ico ${cl}" aria-hidden="true"><use href="#${key}"/></svg>`;
const command=(key,text,style='act',id='')=>`<button type="button" class="${style}" data-q="${key}" data-qval="${e(id)}">${text}</button>`;
const tag=(x,colour='')=>`<span class="q-tag ${colour}">${e(x)}</span>`;
const cap=(x,y='')=>`<div class="q-cap">${e(x)}${y?'<span>'+e(y)+'</span>':''}</div>`;
const back=(id='')=>command(id?'detail':'list','‹　'+(id?'任务详情':'全部任务'),'q-back',id);
const note=x=>`<div class="muted q-note">${e(x)}</div>`;
const actions=x=>`<div class="actions">${x}</div>`;
const submit=(text,alt='',primary=true)=>`<button type="submit" class="act${primary?' chosen':''}" value="${e(alt)}">${e(text)}</button>`;
const buttons=(str,id)=>actions((id?command('detail','取消','act',id):command('list','取消'))+str);
const field=(name,title,value='',hint='',type='text',opts='')=>`<label>${e(title)}<input name="${name}" type="${type}" value="${e(value)}" placeholder="${e(hint)}" ${opts}></label>`;
const area=(name,title,value='',hint='',opts='')=>`<label>${e(title)}<textarea name="${name}" rows="2" maxlength="500" placeholder="${e(hint)}" ${opts}>${e(value)}</textarea></label>`;
const select=(name,title,value,items)=>`<label>${e(title)}<select name="${name}">${Object.entries(items).map(([k,v])=>`<option value="${e(k)}"${k===value?' selected':''}>${e(v)}</option>`).join('')}</select></label>`;
const check=(name,title,value)=>`<label class="q-checkbox"><input type="checkbox" name="${name}"${value?' checked':''}><span>${e(title)}</span></label>`;
const dl=rows=>`<dl class="q-fields">${rows.filter(a=>a[1]).map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
const wrap=x=>`<div class="q-pair">${x}</div>`;
const section=(title,content,open=false)=>`<details class="q-fold"${open?' open':''}><summary>${title}</summary><div class="q-fbody">${content}</div></details>`;
const selected=(t,s=S)=>main(s)?.id===t.id;
const normalized=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,typeof v==='string'?v.trim():v]));
// Navigation state lives only on the active view, never on the saved character.
function captureNav(){
 const h=document.querySelector('#content>.qs');if(!h)return null;
 const id=h.querySelector('[data-task-detail]')?.dataset.taskDetail;
 if(!h.qList&&!id)return h.qPrev||null;
 const folds=[...h.querySelectorAll('details')];
 return {list:h.qList||h.qPrev?.list,id,prev:id?h.qPrev:null,y:document.querySelector('.sheet').scrollTop,folds:folds.map(x=>x.open)}
}
function restoreNav(state){
 if(!state)return false;
 const v=state.list;
 if(state.id&&byId(state.id)){
   render(state.id);
   const h=document.querySelector('#content>.qs');h.qPrev=state.prev;syncBack(h)
 }else list(v?.filter,v?.goal,0,v?.expanded);
 document.querySelectorAll('#content>.qs details').forEach((el,i)=>{if(state.folds?.[i]!==undefined)el.open=state.folds[i]});
 document.querySelector('.sheet').scrollTop=state.y||0;
 return true
}
function syncBack(h){
 const b=h.querySelector('.q-back');if(!b)return;
 b.toggleAttribute('data-desk-back',!!h.qPrev);
 const label=(h.qPrev?h.qPrev.id:b.dataset.q==='detail')?'任务详情':'任务列表';
 b.textContent='‹　'+label;
 if(h.qPrev)b.setAttribute('data-desk-back','返回'+label)
}
function mount(html,onClick,onSave){
 const page=document.querySelector('#content'),prev=captureNav();
 page.innerHTML='<div class="qs stack">'+html+'</div>';
 const host=page.firstElementChild;
 if(!host.querySelector('.q-path')){
   host.qPrev=host.querySelector('[data-task-detail]')&&prev?.id?prev.prev:prev;
   syncBack(host)
 }
 const pane=document.querySelector('.sheet');if(pane)pane.scrollTop=0;
 host.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-q]');if(!b)return;
   const act=b.dataset.q,id=b.dataset.qval;
   if((act==='list'||act==='detail')&&!host.qList){
     if(host.qExternal&&pages.length)return openPanel(pages.pop(),true);
     if(restoreNav(host.qPrev))return
   }
   if(act==='list')list('全部',id);
   else if(act==='detail')render(id);
   else if(act==='new')editor({goalId:id});
   else if(act==='assign')assignGoal(byId(id));
   else if(act==='editPath')editPath(id);
   else if(act==='lan')openPanel('小辰怡');
   else if(act==='flow'){openPanel('联动');if(id)Flow.show(id)}
   else if(act==='ach'){openPanel('成就');window.Honor?.detail?.('a29')}
   else if(onClick)onClick(act,id,b);
 });
 if(onSave)host.querySelector('form').addEventListener('submit',ev=>{
   ev.preventDefault();const form=ev.target;
   const result=normalized(Object.fromEntries(new FormData(form)));
   onSave(result,ev.submitter?.value,form);
 });
 return host;
}
function save(t,label,mutate,proof='',date=today(),message='',freshId=''){
 if(byId(t.id)!==t){notice('档案内容已变动，请重新打开任务。');return}
 if(commit(label+' · '+t.name,d=>mutate(byId(t.id,d),d),proof,date)){
  const feedback=window.Training?.last(S);
  render(t.id,freshId,feedback);
  if(feedback)document.querySelector('#receipt')?.classList.remove('show');
  else if(message)notice(message)
 }
}
function strip(t,info){
 const n=info.done,total=t.total,days=t.distinct?'天':'次',pct=Math.round(n/total*100);
 const ticks=total<=12?Array.from({length:total},(_,i)=>'<i class="'+(i<n?'q-hit':'')+'"></i>').join(''):'';
 return `<div class="q-meter" aria-label="已达 ${n}，目标 ${total}"><span class="q-seg">${ticks||`<progress max="100" value="${pct}"></progress>`}</span><span><b>${n}</b> / ${total} ${days}</span></div>`
}
function cycleLabel(t){
 return t.type==='日常'?frequencies[t.cycle]+' · '+labelPeriod(t,current(t)):'';
}
function flags(t,info,focus=false){
 const urgency=t.due&&t.due<=today()&&['进行中','待验收','已暂停','已到期'].includes(info.status);
 return `<div class="q-flags">${focus?svg('quest'):''}${tag(t.type+' · '+t.difficulty,'q-gold')}${tag(info.status,urgency?'q-warn':'q-jade')}${t.legacy?tag('原档摘要'):''}${cycleLabel(t)?tag(cycleLabel(t)):''}${t.due?tag((urgency&&t.due<today()?'已过期 · ':'至 ')+t.due,urgency?'q-warn':''):''}${info.check&&info.check!==t.due?tag(info.check+' 复查',info.check<=today()?'q-warn':''):''}</div>`
}
function card(t,info,focus=false,inside=false){
 let head=`${flags(t,info,focus)}<div class="q-name">${e(t.name)}</div>`;
 if(!t.legacy){
   if(acceptedTask(t))head+=strip(t,info);
   if(!inside)head+=`<div class="q-tail">${focus?'<strong>下一步</strong>':''}${e(info.status==='待接取'?t.action||t.criteria||info.next:info.next)}</div>`;
 }
 if(inside)return `<div class="q-card q-top" data-sport="${e(window.Training?.sport(t)||'general')}">${head}</div>`;
 return `<button data-sport="${e(window.Training?.sport(t)||'general')}" class="q-card q-link${focus?' q-top':''}" type="button" data-q="detail" data-qval="${e(t.id)}">${head}${svg('next','q-chevron')}</button>`
}
const bucket=t=>t.legacy?'旧档':t.status==='待接取'?'候选':t.status==='已暂停'?'暂停': ['已完成','已结束','已放弃'].includes(t.status)?'归档':'当前';
const goalSelect=(goals,id)=>select('goalId','关联近期目标',id,Object.fromEntries([['','暂不关联'],...goals.map((g,i)=>[g.id,(i+1)+' · '+g.title])]));
const orderMark=i=>String(i+1).padStart(2,'0');
function editPath(returnId=''){
 const path=pathInfo(),initial=path.goals;
 const fromTask=!initial.length&&returnId&&byId(returnId);
 const row=g=>`<div class="q-goal-row" data-gid="${e(g?.id||'')}">
 <label><span>近期目标</span><textarea name="title" rows="2" placeholder="这段时间希望看到什么变化？">${e(g?.title)}</textarea></label>
 ${command('removeGoal','移除','q-text q-warning')}</div>`;
 const html=`${back(returnId)}<h3>编辑愿景与目标</h3>
 <form class="stack">
 <label>长期愿景<textarea name="vision" rows="4" placeholder="几年后，你想过怎样的生活？">${e(path.vision)}</textarea></label>
 <div class="stack q-goal-rows">${initial.length?initial.map(row).join(''):row()}</div>
 ${command('addGoal','＋ 添加近期目标','act')}
 ${fromTask?check('linkFirst','将「'+fromTask.name+'」关联到第一个新目标',true):note('这里的更改只保存到任务簿。移除目标会解除关联，任务、行动和验收记录都会保留。')}
 ${buttons(submit('保存愿景与目标'),returnId)}</form>`;
 const host=mount(html,(act,id,b)=>{
   const rows=host.querySelector('.q-goal-rows');
   if(act==='addGoal'){
     rows.insertAdjacentHTML('beforeend',row());
     rows.lastElementChild.querySelector('textarea').focus()
   }
   if(act==='removeGoal')b.closest('.q-goal-row').remove();
 },(data,_,form)=>{
   const goals=[],seen=new Set();
   for(const node of form.querySelectorAll('.q-goal-row')){
     const input=node.querySelector('textarea'),title=input.value.trim(),key=goalKey(title);
     if(!title&&!node.dataset.gid)continue;
     if(!key||seen.has(key)){
       input.focus();notice(key?'已有相同的近期目标，请合并或改名。':'请填写目标，或点击移除。');return
     }
     seen.add(key);goals.push({id:node.dataset.gid||uid(),title})
   }
   const link=fromTask&&data.linkFirst;
   if(link&&!goals.length)return notice('请填写要关联的近期目标，或取消勾选关联。');
   const ids=new Set(goals.map(g=>g.id));
   const selected=ids.has(path.selected)?path.selected:goals[0]?.id||'';
   const removed=initial.filter(g=>!ids.has(g.id));
   const affected=S.tasks.filter(t=>removed.some(g=>g.id===t.goalId)).length;
   if(removed.length&&!confirm('移除 '+removed.length+' 条目标'+(affected?'，将 '+affected+' 项任务转为未关联':'')+'？原任务和记录会保留。'))return;
   const changed=JSON.stringify(goals)!==JSON.stringify(initial);
   if(!changed&&data.vision===path.vision){notice('内容没有变化。');return}
   if(commit('调整愿景与近期目标',d=>{
     d.questPath={...d.questPath,goals,selected};
     if(data.vision!==path.vision)d.questPath.vision=data.vision;
     if(link)byId(returnId,d).goalId=selected;
     for(const t of d.tasks)if(removed.some(g=>g.id===t.goalId))t.goalId='';
   },'近期目标共 '+goals.length+' 条')){
     if(returnId)render(returnId);else list();
     notice(link?'目标已保存，任务已关联。':'愿景与近期目标已保存。')
   }
 });
}
function assignGoal(t){
 if(!t)return list();
 const {goals}=pathInfo();
 if(!goals.length)return editPath(t.id);
 mount(`${back(t.id)}${cap('关联近期目标')}<h3>${e(t.name)}</h3><form class="stack">
 ${goalSelect(goals,t.goalId)}${note('选择“暂不关联”可解除关联。任务的验收标准、进度和收益记录都会保留。')}
 ${buttons(submit('保存关联'),t.id)}</form>`,null,({goalId})=>{
   if(goalId===str(t.goalId)){notice('关联没有变化。');return}
   save(t,goalId?'关联近期目标':'解除目标关联',(task,d)=>{
     chooseGoal(d,goalId);task.goalId=goalId
   },'保留原任务和验收约定',today(),goalId?'已关联近期目标。':'已解除关联。')
 })
}
function attachTask(goal){
 const tasks=S.tasks.filter(t=>t.goalId!==goal.id);
 const {goals}=pathInfo();
 const label=t=>t.name+' · '+inspect(t).status+' · '+(goals.find(g=>g.id===t.goalId)?.title||'未关联');
 const choices=Object.fromEntries([['','请选择任务'],...tasks.map(t=>[t.id,label(t)])]);
 const cancel=command('list','取消','act',goal.id);
 mount(`${command('list','‹　返回任务簿','q-back',goal.id)}${cap('关联已有任务')}<h3>${e(goal.title)}</h3>
 <form class="stack">${select('taskId','已有任务','',choices)}
 ${note('每项任务关联一个近期目标。改换目标会保留验收标准、行动和记录。')}
 ${actions(cancel+submit('确认关联'))}</form>`,null,({taskId})=>{
   const t=tasks.find(t=>t.id===taskId);
   if(!t){notice('请先选择一项任务。');return}
   const old=goals.find(g=>g.id===t.goalId);
   if(old&&!confirm('要把「'+t.name+'」从「'+old.title+'」转到「'+goal.title+'」吗？'))return;
   if(commit('关联近期目标 · '+t.name,d=>{
     chooseGoal(d,goal.id);byId(taskId,d).goalId=goal.id
   },'关联已有任务')){list();notice('任务已关联。')}
 })
}
function goalButton(g,i,tasks,active){
 const done=tasks.filter(t=>!t.legacy&&['已完成','本期完成'].includes(t.status)).length;
 const pending=tasks.filter(t=>!t.legacy&&t.status==='待接取').length;
 const status=done?done+' 已验收':pending?pending+' 待接取':'';
 const meta=!tasks.length?'可添加任务':tasks.length===1?e(tasks[0].status):tasks.length+' 项任务'+(status?'<span>'+status+'</span>':'');
 return `<button type="button" class="q-goal" aria-pressed="${active}" data-q="goal" data-qval="${e(g.id)}">
 <span class="q-index">${orderMark(i)}</span><span class="q-goal-title" title="${e(g.title)}">${e(g.title)}</span>
 <span class="q-goal-meta">${meta}</span></button>`;
}
function list(filter='全部',goalId='',scroll=0,expanded=false){
 const {vision,goals,selected}=pathInfo();
 const goal=goals.find(g=>g.id===(goalId||selected))||goals.find(g=>g.id===selected);
 const all=summary(),p=main(),sections=['当前','候选','暂停','归档','旧档'];
 const ids=new Set(goals.map(g=>g.id));
 const loose=all.filter(t=>!ids.has(t.goalId));
 const linked=goal?all.filter(t=>t.goalId===goal.id):all;
 const tabs=['全部',...sections.filter(k=>linked.some(t=>bucket(t)===k))];
 if(!tabs.includes(filter)||tabs.length<=2)filter='全部';
 const visible=linked.filter(t=>filter==='全部'||bucket(t)===filter);
 const items=tasks=>tasks.slice().sort((a,b)=>Number(b.id===p?.id)-Number(a.id===p?.id)||sections.indexOf(bucket(a))-sections.indexOf(bucket(b))||kinds.indexOf(a.type)-kinds.indexOf(b.type)).map(t=>{
   const html=card(byId(t.id),t,t.id===p?.id);
   return t.id===tracked?.id&&quick?'<div class="q25-follow">'+html+quick+'</div>':html
 }).join('');
 const stage=(n,title,extra='')=>`<div class="q-stage"><span class="q-number" aria-hidden="true">${n}</span><h3>${title}</h3>${extra}</div>`;
 const long=vision.length>42||vision.split('\n').length>1;
 const top=`<section class="q-vision">
 ${stage('一','长期愿景',(long?command('expandVision',expanded?'收起':'展开全文','q-text'):'')+command('editPath','编辑愿景与目标','q-text'))}
 <div class="q-vision-copy${long&&!expanded?' q-clamp':''}">${e(vision||'以后想过怎样的生活？可以从一个心愿写起。')}</div>
 </section>`;
 const pinned=goal?.id===selected;
 const choice=goal&&goals.length>1?(pinned?tag('追踪目标 '+orderMark(goals.indexOf(goal)),'q-gold'):command('pinGoal','设为追踪目标','q-text')):'';
 const chooser=goals.length>1?`<div class="l-goal-picker"><label><span>切换目标</span><select aria-label="切换近期目标" id="l-goal-pick">${goals.map((g,i)=>`<option value="${e(g.id)}"${goal===g?' selected':''}>${orderMark(i)}　${e(g.title)}</option>`).join('')}</select></label></div>`:'';
 const grid=goals.length?`<div class="q-goals">${goals.map((g,i)=>goalButton(g,i,all.filter(t=>t.goalId===g.id),goal===g)).join('')}</div>`:command('editPath','＋ 添加近期目标','act q-add-goal');
 const middle=`<section class="q-goal-step">${stage('二','近期目标',choice+chooser)}${grid}</section>`;
 // The active goal already shows its full text. Give the tracked task a direct entry point.
 const tracked=p&&visible.find(t=>t.id===p.id);
 const quick=tracked&&['进行中','待验收'].includes(tracked.status)?command('quick',tracked.status==='待验收'?'验收任务':'记录行动','act chosen',tracked.id):'';

 const attach=goal&&linked.length<all.length?command('attach','关联已有任务','q-text q-attach'):'';
 const bottom=stage('三',goal&&!pinned?'关联任务':'当前任务',attach+command('new','＋ 新任务',quick?'act':'act chosen',goal?.id||''));
 const filters=`<div class="q-nav">${tabs.map(k=>command('filter',k,'q-filter'+(filter===k?' active':''),k)).join('')}</div>`;
 const help=section('如何看待一次行动',`<p>点击目标可以浏览关联任务。设为追踪目标后，首页和精灵会同步切换。遇到突发情况可暂停或调整。</p><p>任务看交付，目标看问题改善，收益看实际所得，成长看前后对照。没有证据时保留待核实。选择一条成果，能带入考核、成就、收入和精灵的观察。</p>`);
 const empty=goal?note('这个目标还没有任务。可以先写下一个能动手做的小步骤。'):note('还没有任务。可以先写下下一步行动，或和精灵一起梳理。');
 const content=linked.length?(tabs.length>2?filters:'')+items(visible):empty;
 const other=goal&&loose.length?section('未关联任务 · '+loose.length,items(loose),!linked.length):'';
 const journey=`<div class="q-path">${top}${middle}<section class="q-now stack">${bottom}${content}</section></div>`;
 const hints=(window.Training?.entry()||'')+command('flow','已有成果 ›','q-text')+command('lan','找'+e(spiritName())+'聊聊 ›','q-text');
 const host=mount(journey+other+'<div class="l-tasklinks">'+hints+(window.Reference?.link('任务','难度与验收标准')||'')+'</div>'+help,(act,v)=>{
   const y=document.querySelector('.sheet')?.scrollTop||0;
   if(act==='filter')list(v,goal?.id,y,expanded);
   if(act==='goal')list('全部',v,y,expanded);
   if(act==='expandVision')list(filter,goal?.id,y,!expanded);
   if(act==='quick'){
     const task=byId(v);
     if(!task||main()?.id!==v){notice('追踪任务已变化，请重新打开任务簿。');return}
     if(inspect(task).status==='待验收')review(task,current(task));else entry(task);
   }
   if(act==='attach')attachTask(goal);
   if(act==='pinGoal'&&goal&&commit('选定当前目标',d=>chooseGoal(d,goal.id),'任务簿')){
     list(filter,goal.id,y,expanded);notice('已设为追踪目标。')
   }
 });
 const pane=document.querySelector('.sheet');
 if(pane&&scroll)pane.scrollTop=scroll;
 host.qList={filter,goal:goal?.id,expanded};
 const picker=host.querySelector('#l-goal-pick');
 if(picker)picker.onchange=()=>list('全部',picker.value,pane?.scrollTop||0,expanded);
 if(goalId)host.querySelector('.q-goal[aria-pressed="true"]')?.focus({preventScroll:true})
}
function render(id,freshId='',feedback=null){
 const t=id&&byId(id);
 if(!t){list();return}
 const info=inspect(t),pg=progress(t),currentView=current(t),self=selected(t);
 const draft=t.status==='待接取',running=t.status==='进行中',paused=t.status==='已暂停',closed=!draft&&!running&&!paused;
 const canLog=running&&!pg.complete;
 const {goals}=pathInfo(),goal=goals.find(g=>g.id===t.goalId);
 const assign=command('assign',goal?'调整关联':goals.length?'关联近期目标':'添加近期目标','q-text',t.id);
 const trail=`<div class="q-goal-context"><div>${goal?'近期目标 · '+e(goal.title):'未关联近期目标'}</div>${assign}</div>`;
 let html=`<div class="q-bar">${command('list','‹　任务列表','q-back',goal?.id||'')}${(running||paused)&&!t.legacy?self?tag('主界面追踪','q-jade'):command('focus','追踪此任务','q-text'):''}</div>`+card(t,info,self,true)+'<div data-training-result data-task-detail="'+e(t.id)+'" hidden></div>'+trail;
 if(t.legacy){
   mount(html+dl([['原记录',t.created],['目标',t.legacyGoal],['收益',t.legacyBenefit],['说明',t.criteria]])+note('保留导入时的状态。需要继续时可按原说明另开一轮。')+actions(command('round','按此另开一轮','act chosen')),key=>{if(key==='round')editor({...t,name:t.name+' · 新一轮'})});return;
 }
 const r=pg.result||{};
 const actline=`<div class="q-nudge">${svg('star')}<div>${e(info.next)}</div></div>`;
 const rgrid=`<div class="q-checks">${[['任务',r.task],['目标',r.goal],['收益',r.benefit],['成长',info.result.growth]].map(([key,v])=>`<div>${key}<strong class="${v==='达成'||v==='有提升'?'q-ok':v==='未达成'?'q-no':''}">${e(v||'待核实')}</strong></div>`).join('')}</div>`;
 const standards=dl([['下一步',!draft&&info.next===t.action?'':t.action],['验收标准',t.criteria],['阶段目标',t.goal],['预期收益',t.benefit],['停止信号',t.risk],['接取日期',t.started]]);
 let core='';
 if(draft)core=command('accept','接取任务','act chosen')+command('draft','编辑候选');
 if(paused)core=command('resume','恢复任务','act chosen');
 if(canLog)core+=command('log','记录行动','act'+(pg.done>=t.total?'':' chosen'));
 if(!draft&&(!closed||t.reviews.length))core+=command('review',pg.complete?'补充复盘':pg.done>=t.total?'验收任务':'记录复盘','act'+(pg.done>=t.total&&!pg.complete?' chosen':''));
 // A completed milestone can lead to a different task under the same goal.
 if(pg.complete&&t.type!=='日常'){
   const next=main();
   const follow=next&&next.id!==t.id&&next.goalId===t.goalId&&['进行中','待接取','待验收'].includes(next.status);
   core+=follow?command('continue','查看下一项','act chosen',next.id):command('follow','新建后续任务','act chosen')
 }
 if(closed||pg.complete)core+=command('round','另开一轮');
 if(!draft&&!feedback)html+=actline;
 if((running||paused)&&!pg.complete){
   const change=arr(S.temporary).find(a=>a.text&&!a.ended&&(!a.until||a.until>today()));
   if(change)html+=note('近期安排 · '+change.text+'。如有冲突，可先暂停或调整。');
 }
 if(draft)html+=standards;
 if(draft&&t.type!=='主线'&&!self&&['进行中','待验收','已到期','已暂停'].includes(main()?.status))html+=note('接取后仍追踪原任务。要切换首页，接取后点「追踪此任务」。');
 if(feedback?.kind!=='report')core+=window.Training?.entry(t)||'';
 if(core)html+=actions(core);
 const fresh=t.events.find(ev=>ev.id===freshId);
 if(fresh)html+=testLink(t,fresh);
 if(!draft&&pg.result)html+=rgrid;
 if(!draft&&!feedback&&!pg.review&&canLog&&pg.done<t.total)html+=note('还差 '+(t.total-pg.done)+(t.distinct?' 天':' 次')+' 达标。验收时可先确认交付，效果稍后补。');
 if(r.reference&&Flow.referenceChanged(S,r))html+=note('成长依据已变动，请重新对照。交付、目标和收益仍以原复盘为准。');
 if(pg.result)html+='<div class="q-earn"><div>关联本次成果<small>查看到账、留证、成就与精灵观察</small></div>'+command('flow','查看与关联 ›','q-text',Flow.reviewId(t,r))+'</div>';
 if(t.swim&&!draft){
   const days=swimDays();
   html+=`<div class="q-earn"><div>${e('千米常客 · '+Math.min(3,days.length)+' / 3 天')}<small>${days.length>=3?'去成就面板核对游泳阶位与证据。':'连续千米的达标日跨任务去重。'}</small></div>${command('ach','核对成就 ›','q-text')}</div>`
 }
 if(!draft){
   if(t.events.length)html+=section('行动记录　'+t.events.length,eventsView(t,freshId),t.events.length<=4);
   html+=section('验收约定与边界',standards+note('原标准从接取时锁定。若需改目标或考核口径，请另开一轮。'),!t.events.length);
   if(t.reviews.length)html+=section('验收与复盘记录　'+t.reviews.length,reviewsView(t),true);
   if(t.changes.length)html+=section('调整记录　'+t.changes.length,arr(t.changes).slice().reverse().map(c=>`<div class="q-event">${cap(c.date)}<p>${e(c.text)}</p></div>`).join(''))
 }
 const alter=running&&!pg.complete?command('adjust','调整安排')+command('pause','暂停任务'):'';
 html+=`<div class="q-inline">${alter}${!draft&&!pg.complete&&!closed?command('round','另开一轮','q-text'):''}${!closed?command('end',draft?'放弃候选':pg.complete||t.type==='日常'?'结束任务':'放弃任务','q-text q-warning'):''}${closed?command('lan','找'+e(spiritName())+'聊聊 ›','q-text'):''}</div>`;
 mount(html,(k,v)=>{
   if(k==='focus'){
    if(goals.length&&!goal){assignGoal(t);notice('请先将这项任务关联到要追踪的目标。');return}
    save(t,'追踪任务',(_,d)=>{chooseGoal(d,goal?.id);d.questFocus=t.id},'本人选择主界面追踪项',today(),info.status==='已暂停'?'恢复后优先追踪。':'已同步当前目标和追踪偏好。')
   }
   if(k==='accept') accept(t);
   if(k==='draft')editor(t,t);
   if(k==='continue')render(v);
   if(k==='follow')editor({goalId:goal?.id||'',type:t.type},null,null,t);
   if(k==='round')editor({...t,name:(t.name.slice(0,53)+' · 新一轮'),due:'',action:t.action},null,t);
   if(k==='log')entry(t);
   if(k==='test'||k==='challenge')openTest(t,v,k==='challenge');
   if(k==='correct')entry(t,{},t.events.find(a=>a.id===v));
   if(k==='review')review(t,v||currentView);
   if(['resume','pause','end','adjust'].includes(k))modify(t,k)
 })
}
// Task evidence never changes a score by itself. Always open the normal confirmation form.
function testMatch(t,ev){
 const context=t.name+' '+ev.text,swim=t.swim||/游泳|泳池|泳馆|泳程|蛙泳|仰泳|蝶泳|自由泳|游进|游了/.test(context);
 if(swim)return {skill:'swim',label:t.swim?'游泳　'+ev.meters+' 米':'游泳技能'};
 const parse=window.Results?.parse;
 const extract=str=>parse?.(str)?.rows||[];
 const rows=extract(ev.text);
 if(rows.length===1)return rows[0];
 const name=t.name.replace(/(?:每周|每月|每日|每天|训练|练习|挑战|测试|测评|记录)/g,'');
 const named=rows.length?[]:extract(name+' '+ev.text);
 if(named.length===1)return named[0];
 const items=LIB.attrs.items.filter(p=>p.id!=='STR-01'&&flatten(context).includes(flatten(p.name).replace(/^标准/,'')));
 if(items.length===1&&!rows.length)return {item:items[0]};
 const skill=Assess.library().find(s=>s.name&&context.includes(s.name));
 if(skill)return {skill:skill.id,label:skill.name+'技能'};
 if(rows.length||items.length||/训练|锻炼|健身|跑步|球|测评|实测|考核|记忆|跳绳|心算|平衡/.test(context))return {};
 return null
}
function testLink(t,ev){
 if(!eligible(t,ev))return '';
 const match=testMatch(t,ev);
 if(!match)return '';
 const {item,skill,value,label}=match,id=Flow.eventId(t,ev);
 const existing=item?arr(S.attrs).some(r=>r.sourceId===id&&Attr29.effective(r.itemId)===Attr29.effective(item.id)&&r.type!=='无效'):
    skill&&(Flow.linkedStep(S,id)||Object.values(S.skills.find(s=>s.id===skill)?.proof||{}).some(p=>p.sourceId===id&&p.pass));
 const target=skill&&!existing&&Flow.challengeTarget(S,id,ev.date,skill);
 const step=target?command('challenge','核对挑战第 '+target.next+' 档 ›','q-text',ev.id):'';
 const text=label||(item?item.name+(value!=null?'　'+value+' '+item.unit:''):'按本次训练留证');
 return `<div class="q24-bridge" data-sport="${e(window.Training?.sport(t)||'general')}"><div><b>${e(text)}</b><small>${e(ev.date)} · ${existing?'已有关联依据':'核对标准后再计分'}</small></div><div class="q-inline">${step}${existing?command('flow','查看依据 ›','q-text',id):command('test',skill?'核对技能 ›':'转为考核 ›','q-text',ev.id)}</div></div>`
}
function openTest(t,eventId,step=false){
 const ev=t.events.find(x=>x.id===eventId);
 if(!ev||byId(t.id)!==t||!eligible(t,ev))return notice('这条训练已变动，请重新核对行动。');
 const sourceId=Flow.eventId(t,ev),source=Flow.source(S,sourceId);
 if(!source||source.stale)return notice('这条依据需要核对，请先查看关联成果。');
 const text=(t.swim?'最长连续游进 '+ev.meters+' 米。':'')+ev.text;
 const {item,value,skill}=testMatch(t,ev)||{};
 const confirmSkill=id=>Assess.linkProof(id,{date:ev.date,text,sourceId});
 const confirmMetric=(id,n='')=>Assess.record(id,n,ev.date,text,sourceId);
 if(step){
   if(!Flow.challengeTarget(S,sourceId,ev.date,skill))return notice('这条记录暂时不能用于挑战，请核对计划和日期。');
   return Assess.openChallenge(skill,{date:ev.date,source:text.slice(0,800),sourceId})
 }
 if(skill)return confirmSkill(skill);
 if(item)return confirmMetric(item.id,value);
 const options=[...LIB.attrs.items.filter(t=>t.id!=='STR-01').map(t=>['metric:'+t.id,t.name+'（'+t.unit+'）']),...Assess.library().map(sk=>['skill:'+sk.id,'技能 · '+sk.name])];
 const host=mount(back(t.id)+cap('带入训练记录',ev.date)+'<h3>'+e(t.name)+'</h3><p>'+e(text)+'</p>'+
 select('project','选择符合这次训练的项目','',Object.fromEntries([['','请选择项目'],...options]))+
 note('日期和原始依据将一起带入。核对项目标准后，再决定是否登记。')+
 actions(command('continue','核对考核标准','act chosen')),k=>{
    if(k!=='continue')return;
    const key=host.querySelector('select').value;
    if(!key)return notice('请选择一个项目。');
    if(key.startsWith('skill:'))return confirmSkill(key.slice(6));
    const id=key.slice(7),row=window.Results?.parse?.(ev.text)?.rows?.find(r=>r.item.id===id);
    confirmMetric(id,row?.value)
   })
}

function eventsView(t,freshId){
 if(!t.events.length)return note('还没有行动记录。实际发生后再来登记。');
 const seen=new Set(),keys=new Set();
 return t.events.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(ev=>{
   const k=period(t,ev.date),duplicate=eligible(t,ev)&&t.distinct&&seen.has(ev.date);
   if(eligible(t,ev))seen.add(ev.date);
   const status=duplicate?'同日留档':eligible(t,ev)?'已计入':'仅留档';
   const old=k!==current(t)&&!keys.has(k);keys.add(k);
   return `<div class="q-event"><div class="q-bar"><span>${e(ev.date)}　${tag(status,status==='已计入'?'q-jade':'')}</span><div class="q-inline">${command('flow','关联成果 ›','q-text',Flow.eventId(t,ev))}${command('correct','更正','q-text',ev.id)}</div></div><p>${e(t.swim?'连续 '+ev.meters+' 米 · ':'')}${e(ev.text)}</p>${arr(ev.history).length?section('更正经过',ev.history.map(h=>`<p>${e(h.date)}　${e(t.swim?h.meters+' 米 · ':'')}${e(h.text)}<br>${e(h.reason)}</p>`).join('')):''}${ev.id===freshId?'':testLink(t,ev)}${old?command('review','复核 '+e(labelPeriod(t,k)),'q-text',k):''}</div>`
 }).reverse().join('')
}
function reviewsView(t){
 return t.reviews.slice().reverse().map(r=>`<div class="q-event">${cap(r.date+' · '+labelPeriod(t,r.key),r.stale?'依据已更正':r!==reviewFor(t,r.key)?'历史记录':'当前结论')}<p>${e('任务'+r.task+' · 目标'+r.goal+' · 收益'+r.benefit+' · 成长'+(r.growth||'待核实'))}</p><p>${e(r.note)}</p>${r.comparison?note('前后对照　'+r.comparison):''}${r.reference?note(Flow.referenceChanged(S,r)?'成长依据已变动，需重新核实。':'依据　'+Flow.reference(S,r.reference).name):''}${r.next?note(r.next):''}${r.check?note(r.check+' 复查'):''}${!r.stale&&r.key!==current(t)&&r===reviewFor(t,r.key)?command('flow','关联成果 ›','q-text',Flow.reviewId(t,r)):''}</div>`).join('')
}


// 接取是明确选择。已接取的口径留在原轮，换标准时创建独立轮次。
function canStart(t){
 if(!hasText(t.criteria)||!flatten(t.criteria)){notice('先写清怎样算完成，再接取。');return false}
 if(t.due&&t.due<today()){notice('计划期限已过，先调整安排。');return false}
 if(t.distinct&&t.type==='日常'&&t.cycle==='day'&&t.total>1){notice('每天按日期去重时只能计一天。可改成每周。');return false}
 if(t.distinct&&t.type==='日常'&&t.cycle==='week'&&t.total>7){notice('每周最多只能有七个不同日期。');return false}
 if(t.distinct&&t.type==='日常'&&t.cycle==='month'&&t.total>31){notice('每月最多只能有三十一个不同日期。');return false}
 if(t.distinct&&t.type!=='日常'&&t.due&&plus(today(),t.total-1)>t.due){notice('剩余天数不足以完成不同日期的要求，请调整期限。');return false}
 return true;
}
// Saving a draft or accepting a side quest must not displace an active tracked task.
function start(t,d){
 const tracked=main(d);
 if(t.goalId&&!d.questPath)chooseGoal(d,pathInfo(d).selected);
 t.started=today();t.status='进行中';
 if(t.type!=='主线'&&tracked&&tracked.id!==t.id&&['进行中','待验收','已到期','已暂停'].includes(tracked.status))return;
 chooseGoal(d,t.goalId);
 if(t.goalId||!pathInfo(d).goals.length)d.questFocus=t.id
}
function accept(t){
 if(!canStart(t))return;
 save(t,'接取任务',(task,d)=>start(task,d),t.criteria,today(),'已接取，今天起按约定记录。')
}
function editor(seed={},original=null,previous=null,follow=null){
 const frequency=seed.total==null?parseFrequency(seed.name):null;
 const t=original||blank({...frequency,...seed}),uidRef=original?.id||previous?.id||follow?.id||'';
 const title=original?'编辑候选':previous?'另开一轮':follow?'新建后续任务':'新任务';
 const compact=!!(t.goal||t.benefit||t.risk);
 const {goals}=pathInfo();
 const notes=follow?note('接续「'+follow.name+'」。请为下一步单独约定验收标准。'):previous?note('原任务和验收标准会保留，旧记录不带入新一轮。'):note('可以先保存候选。接取后按当时的验收标准推进。');
 const changes=arr(S.temporary).filter(x=>!x.ended&&(!x.until||x.until>today())).map(x=>str(x.text)).filter(Boolean);
 const base=`${back(uidRef)}<h3>${title}</h3>${notes}${changes.length?note('近期安排有变化 · '+changes.join(' · ')):''}<form class="stack">
 ${field('name','任务名称',t.name,'写下想做成的一件事','text','required maxlength="60"')}
 ${goals.length?goalSelect(goals,t.goalId):''}
 ${wrap(select('type','种类',t.type,{'主线':'主线 · 阶段方向','支线':'支线 · 局部问题','日常':'日常 · 周期重复'})+select('difficulty','难度',t.difficulty,{'C':'C · 简单','B':'B · 普通','A':'A · 困难'}))}
 <div id="q24-auto" class="q24-auto" role="status" hidden></div><div class="q-cycle">${select('cycle','多久重新计次',t.cycle,frequencies)}${note('每周从周一开始。新周期重新计数，不追加上期欠量。')}</div>
 ${field('action','眼前一步',t.action,'现在最小的可行行动','text','maxlength="500"')}
 ${area('criteria','验收标准 · 接取前填写',t.criteria,'要做到什么，留下什么记录才算一次？')}
 ${wrap(field('total','需要完成几次',t.total,'','number','required min="1" max="9999" step="1"')+field('due','截止日 · 可选',t.due,'','date'))}
 <div class="q-toggles">${check('distinct','同日只计一次',t.distinct)}<div class="q-swim-option">${check('swim','按连续泳程计次',t.swim)}</div></div>
 <div class="q-swim-hint">${field('targetMeters','每次最少连续游进 · 米',swimLimit(t),'','number','min="1" step="1" max="1000000" required')}${note('最长连续距离达到这里的门槛才计一次，同日只计一次。千米成就单独按连续 1,000 米核对。')}</div>
 ${section('阶段目标、预期收益与停止信号',area('goal','阶段目标',t.goal,'当前基线、预期变化、核对日期')+area('benefit','预期收益',t.benefit,'目标达成后，希望生活有哪些变化？')+area('risk','投入边界与停止信号',t.risk,'什么情况下需要停下来复盘？'),compact)}
 ${buttons(submit('保存候选','draft',false)+submit('接取任务','start'),uidRef)}
 </form>`;
 const host=mount(base,null,(data,choice,form)=>{
   const task=blank({...data,distinct:!!data.distinct,swim:!!data.swim});
   if(task.swim){
    const stated=[swimGoal(task.name),swimGoal('游泳 '+task.criteria)].filter(Boolean);
    if(!legalMeters(+data.targetMeters)||stated.some(n=>n!==task.targetMeters))return notice('请核对任务名称、验收标准和每次的最少连续距离。')
   }
   if(!task.name||!flatten(task.name)){form.elements.namedItem('name').focus();notice('先给任务起个名字。');return}
   if(choice==='start'&&!canStart(task))return;
   if(S.tasks.some(other=>other.id!==original?.id&&!other.legacy&&flatten(other.name)===flatten(task.name)&&!['已放弃','已结束'].includes(other.status))){
      notice('已有同名任务。请继续原任务，或用日期区分不同轮次。');return
   }
   if(original&&original!==byId(original.id)){notice('原候选已变动，请重新打开。');return}
   if(original){task.id=original.id;task.created=original.created}
   if(previous||follow)task.parentId=(previous||follow).id;
   if(original?.parentId)task.parentId=original.parentId;
   const started=choice==='start',label=(started?'接取任务':original?'调整候选':'保存候选')+' · '+task.name;
   if(commit(label,d=>{
    if(started)start(task,d);
    else if(task.goalId&&!d.questPath)chooseGoal(d,pathInfo(d).selected);
    if(original)d.tasks[d.tasks.findIndex(x=>x.id===original.id)]=task;
    else (d.tasks||=[]).push(task)
   },task.criteria||task.action||'候选任务',today())){
     render(task.id);notice(started?'已接取，今天起按约定记录。':'已保存候选，接取后开始。')
   }
 });
 const form=host.querySelector('form');
 let limitEdited=false;
 form.addEventListener('input',ev=>{
  if(['targetMeters','swim'].includes(ev.target.name))limitEdited=true;
  if(limitEdited||!['name','criteria'].includes(ev.target.name))return;
  const meters=swimGoal([form.elements.namedItem('name').value,form.elements.criteria.value].join(' '));
  form.elements.swim.checked=!!meters;
  if(meters)form.elements.targetMeters.value=meters
 });
 const show=()=>{
   const swim=form.elements.swim.checked;
   form.elements.targetMeters.disabled=!swim;
   if(swim)form.elements.distinct.checked=true;
   form.elements.distinct.disabled=swim;
   host.querySelector('.q-cycle').hidden=form.elements.type.value!=='日常';
   host.querySelector('.q-swim-hint').hidden=!swim;
   host.querySelector('.q-swim-option').hidden=!swim&&!/泳|千米|游完/.test(['name','criteria','action','goal'].map(k=>form.elements.namedItem(k).value).join(' '));
 };
 if(!original&&!previous&&!seed.name){
   const status=host.querySelector('#q24-auto');
   let touched=false,proposed=false;
   form.addEventListener('input',ev=>{
     if(['cycle','distinct','swim','type','total'].includes(ev.target.name)){
       touched=true;status.hidden=true
     }
     if(ev.target.name!=='name'||touched)return;
     const parsed=parseFrequency(ev.target.value);
     if(!parsed&&!proposed)return;
     const v=parsed||t;
     for(const k of ['type','cycle','total'])form.elements[k].value=v[k];
     form.elements.distinct.checked=v.distinct;
     proposed=!!parsed;status.hidden=!parsed;
     if(parsed)status.textContent='按名称带入 '+frequencies[v.cycle]+' '+v.total+(v.distinct?' 天，同日只计一次':' 次')+'。可直接调整。'
   })
 }
 form.addEventListener('input',show);form.addEventListener('change',show);show()
}
const deliveryNote=(t,n,verdict)=>'核对 '+n+' / '+t.total+(t.distinct?' 天':' 次')+' 的行动记录，交付'+verdict+'。';
function entry(t,data={},before=null){
 const keyName=before?'更正行动':'记录行动',pg=progress(t);
 if(!before&&(t.status!=='进行中'||pg.complete)){
   notice(pg.complete?'本期已验收。修正旧数据请点行动记录中的更正。':'先接取或恢复这项任务。');return
 }
 const value=before||data,max=periodDate(t);
 const initial=dateOK(value.date)&&value.date<=max?value.date:max===today()?max:'';
 const canDeliver=!before&&t.type!=='日常'&&!t.swim&&t.total===1&&!pg.n&&!pg.review&&window.Training?.sport(t)==='general';
 const sourceId=value.sourceId;
 const prechecked=before?(before.valid||!!before.continuous):data.valid!==false;
 const dd=field('date','实际发生日',initial,'','date',`required min="${e(t.started)}" max="${e(max)}"`);
 const fields= t.swim?wrap(dd+field('meters','最长连续距离 · 米',value.meters??'','','number','min="0" step="any" max="1000000" required')):dd;
 const html=`${back(t.id)}${cap(t.name)}<h3>${keyName}</h3>
 ${dl([['原标准',t.criteria]])}
 <form class="stack q24-entry" data-sport="${e(window.Training?.sport(t)||'general')}">${fields}
 ${max<today()?note('期限已过。只可补录 '+max+' 当天或之前的行动。要继续推进，请返回任务详情调整期限。'):''}
 ${t.swim?note('只填中途没有休息的最长一段。连续游满 '+swimLimit(t)+' 米才计次，未达标的训练也会保留。'):''}
 ${area('text','行动与证据',value.text||'','如实写下结果和核对依据','required')}
 ${check('valid',t.swim?'已确认记录为一次有效的独立连续泳程':'本次行动符合约定，可以计入进度',prechecked)}
 <div class="q-preview" aria-live="polite"></div>
 ${canDeliver?'<div class="q28-deliver">'+check('confirmTask','同时确认任务已交付',false)+note('仅确认交付。目标、收益和成长留到复盘时核对。')+'</div>':''}
 ${before?field('reason','更正原因','','说明原记录与实际情况的差异','text','required maxlength="250"'):''}
 ${buttons(submit(before?'确认更正':'保存行动'),t.id)}
 </form>`;
 const draft=data=>({
  id:before?.id||'',date:data.date,text:str(data.text),valid:!!data.valid&&(!t.swim||+data.meters>=swimLimit(t)),
  ...(sourceId?{sourceId}:{}),
  ...(t.swim?{meters:+data.meters,continuous:!!data.valid&&+data.meters>0}:{}),history:before?.history||[]
 });
 const effect=ev=>{
   const key=period(t,ev.date),affected=[key];
   if(before)affected.push(period(t,before.date));
   const events=before?t.events.map(a=>a.id===ev.id?ev:a):t.events.concat(ev);
   const measured=progress({...t,events},key);
   const duplicate=t.events.some(a=>a.id!==ev.id&&a.date===ev.date&&flatten(a.text)===flatten(ev.text)&&(!t.swim||a.meters===ev.meters));
   const repeatDay=t.distinct&&t.events.some(a=>a.id!==ev.id&&a.date===ev.date&&eligible(t,a));
   const stale=!!before&&t.reviews.some(r=>affected.includes(r.key)&&!r.stale);
   const afterSwim=t.swim?swimDays({...S,tasks:S.tasks.map(a=>a.id===t.id?{...a,events}:a)}).length:0;
   const summary=duplicate?'这条记录已存在，不会重复计入。':!ev.valid?(ev.continuous?'已确认连续泳程，未达 '+swimLimit(t)+' 米，仅记训练。':'本次只留档。'):repeatDay?'当天已经达标，新增记录只留档。':'';
   const impact=t.swim?' 千米达标日共 '+afterSwim+' 天。':'';
   const info=summary+labelPeriod(t,key)+'进度 '+progress(t,key).done+' → '+(duplicate?progress(t,key).done:measured.done)+' / '+t.total+'。'+impact+(stale?' 相关验收将转待核实，请重新核对。':'')+(before&&t.swim&&afterSwim<swimDays().length?' 需复查关联成就。':'');
   return {affected,duplicate,stale,info,measured};
 };
 const host=mount(html,null,(data,_,form)=>{
   const ev=draft(data);
   if(!before&&sourceId&&t.events.some(x=>Flow.eventId(t,x)===sourceId))return notice('这条成果已登记过，请在行动记录中更正。');
   if(!dateOK(ev.date)||ev.date<t.started||ev.date>max||ev.date>today()){notice('请选择接取后，且未超过期限的已发生日期。');return}
   if(duringPause(t,ev.date)&&ev.valid){notice('任务在该日暂停，可取消计入进度仅作留档。');return}
   if(!ev.text||!flatten(ev.text)){notice('请补充本次实际结果与依据。');return}
   if(ev.continuous){const error=swimMismatch(ev.text,ev.meters);if(error)return notice(error)}
   if(before&&ev.date===before.date&&ev.valid===before.valid&&ev.text===before.text&&(!t.swim||ev.meters===before.meters&&ev.continuous===!!(before.continuous||before.valid))){notice('内容没有变化，无需更正。');return}
   if(before&&!data.reason){notice('请写明这次修正的原因。');return}
   const out=effect(ev);
   if(out.duplicate){notice('同一条行动已登记，请核对原记录。');return}
   if(before){
     if(!confirm(out.info+'\n保留原记录并确认更正吗？'))return;
     const {history,...old}=before;ev.history=arr(history).concat({...old,corrected:today(),reason:data.reason})
   }else ev.id=uid();
   const deliver=canDeliver&&data.confirmTask==='on';
   if(deliver&&(!eligible(t,ev)||out.measured.done!==t.total))return notice('行动未计入进度，暂不能确认交付。');
   save(t,deliver?'记录行动并确认交付':keyName+(t.swim?' · '+ev.meters+' 米':''),task=>{
     if(before){
       task.events[task.events.findIndex(a=>a.id===ev.id)]=ev;
       for(const r of task.reviews)if(out.affected.includes(r.key))r.stale=true
     }else task.events.push(ev);
     if(deliver)task.reviews.push({
       key:'all',date:today(),ids:[ev.id],task:'达成',goal:'待核实',benefit:'待核实',growth:'待核实',
       note:deliveryNote(task,1,'达成'),check:task.check||'',next:''
     })
   },(before?'更正原因 '+data.reason+'。':'')+ev.text,ev.date,
   before?'已更正，进度已重算。':out.measured.done>=t.total?'已登记，可以核对验收。':'已保存行动记录。',ev.id)
 });
 const f=host.querySelector('form');
 const preview=()=>{
   const a=normalized(Object.fromEntries(new FormData(f)));
   const ev=draft(a);
   const validDay=dateOK(ev.date)&&ev.date>=t.started&&ev.date<=max;
   const out=validDay?effect(ev):null;
   if(canDeliver){
     const input=f.elements.confirmTask;
     input.disabled=!ev.valid||!validDay||!eligible(t,ev)||out.duplicate;
     if(input.disabled)input.checked=false;
     f.querySelector('button[type=submit]').textContent=input.checked?'保存并确认交付':'保存行动'
   }
   const mismatch=ev.continuous&&swimMismatch(ev.text,ev.meters);
   const msg=mismatch||(!validDay?'请选择 '+t.started+' 至 '+max+' 的实际发生日。':duringPause(t,ev.date)&&ev.valid?'该日任务暂停，取消计入进度可仅作留档。':t.swim&&!a.meters?'先写下实际连续泳程。':!flatten(ev.text)?'当前进度 '+progress(t,period(t,ev.date)).done+' / '+t.total+'，填入实际结果后预览变化。':out.info);
   host.querySelector('.q-preview').textContent=msg;
 };
 f.addEventListener('input',preview);preview()
}


function review(t,key){
 const pg=progress(t,key),prev=pg.result||{};
 const {check:checkDate,next:nextPlan}=key===current(t)?plan(t,pg.result):prev;
 const names=Object.fromEntries(statuses.map(k=>[k,k]));
 const enough=pg.done>=t.total;
 const evidence=t.events.filter(ev=>period(t,ev.date)===key&&eligible(t,ev));
 const options=Object.fromEntries(statuses.filter(k=>k!=='达成'||enough).map(k=>[k,k]));
 const quick=enough&&!pg.complete&&!prev.task;
 const automatic=verdict=>deliveryNote(t,pg.done,verdict);
 const html=`${back(t.id)}${cap('验收与复盘',labelPeriod(t,key))}<h3>${e(t.name)}</h3>
 <section class="q24-progress" data-sport="${e(window.Training?.sport(t)||'general')}">
 ${strip(t,pg)}<p>${e(t.criteria)}</p>
 ${evidence.length?section('核对行动依据 · '+evidence.length+' 条',evidence.map(ev=>`<p>${e(ev.date)}　${e(t.swim?ev.meters+' 米 · ':'')}${e(ev.text)}</p>`).join('')):''}
 </section>
 ${enough?'':note('有效进度不足，暂不能确认交付。可以先记录变化。')}
 <form class="stack q24-review">
 <div class="q24-verdict">${select('task','任务交付',prev.task||(quick?'达成':'待核实'),options)}
 ${note(quick?'只确认本次交付。目标、收益和能力变化都可以以后补。':pg.complete?'已确认交付。现在可以只补充有变化的部分。':'按原标准核对交付。未核实的效果可以稍后补充。')}</div>
 <details class="q-fold q24-more"${quick?'':' open'}><summary>目标、收益与成长</summary>
 <div class="q-fbody">
 ${dl([['阶段目标',t.goal],['预期收益',t.benefit],['停止信号',t.risk]])}
 <div class="q24-three">
 ${select('goal','目标改善',prev.goal||'待核实',t.goal?names:{'待核实':'待核实','观察中':'观察中'})}
 ${select('benefit','实际收益',prev.benefit||'待核实',t.benefit?names:{'待核实':'待核实','观察中':'观察中'})}
 ${select('growth','能力变化',growthResult(prev),Object.fromEntries(growth.map(x=>[x,x])))}
 </div>
 ${section('成长依据 · 成绩、技能或作品',select('reference','关联已有依据',prev.reference||'',Object.fromEntries([['','自行描述对照或暂不关联'],...Flow.references(S).map(row=>[row.id,row.name])]))+
 area('comparison','对比基线与本次表现',prev.comparison||'','同等条件下，之前如何、现在如何？')+note('有提升或未见提升时需写明前后对照。这里不直接调整能力等级。'),!!prev.reference||!!prev.comparison)}
 ${area('note','实际变化或补充说明',prev.note===automatic(prev.task)?'':(prev.note||''),'实际获得了什么？只确认交付时可不填。')}
 <div class="q-preview" aria-live="polite"></div>
 ${section('下一步安排 · 可选',field('next','接下来',nextPlan||'','保留、暂停、补证，或尝试另一条路','text','maxlength="500"')+field('check','下次复查',checkDate>=today()?checkDate:'','','date','min="'+today()+'"'),!!nextPlan||!!checkDate)}
 </div></details>
 ${buttons(submit('保存复盘'),t.id)}
 </form>`;
 const host=mount(html,null,data=>{
  if(!enough&&data.task==='达成'){notice('有效次数不足，请先核对行动。');return}
  if(['有提升','未见提升'].includes(data.growth)&&!data.comparison){
   more.open=true;form.elements.comparison.closest('details').open=true;form.elements.comparison.focus();
   return notice('请写明前后对照，或保留待核实。')
  }
  const concrete=['goal','benefit'].some(k=>['达成','未达成'].includes(data[k])&&data[k]!==prev[k]);
  if(!data.note&&(concrete||['goal','benefit','task'].some(k=>data[k]==='未达成')||!evidence.length)){
   more.open=true;form.elements.note.focus();return notice('用一句话写下实际结果或遇到的阻碍。')
  }
  if(!data.note)data.note=automatic(data.task);
  if(data.reference)data.referenceVersion=data.reference===prev.reference&&!Flow.referenceChanged(S,prev)?prev.referenceVersion:Flow.reference(S,data.reference)?.version||'';
  const r={...data,key,date:today(),ids:evidence.map(a=>a.id)};
  if(pg.result&&['task','goal','benefit','growth','comparison','reference','referenceVersion','note','next','check'].every(k=>(r[k]||'')===(prev[k]||''))){
    notice('结论和证据没有变化，不会重复结算。');return
  }
  if(prev.task==='达成'&&r.task!=='达成'&&!confirm('将之前通过的任务改为'+r.task+'吗？原结论仍保留在验收记录。'))return;
  const label='任务'+r.task+' · 目标'+r.goal+' · 收益'+r.benefit+' · 成长'+r.growth;
  save(t,label,task=>{task.reviews.push(r)},r.note,r.date,label)
 });
 const form=host.querySelector('form'),more=form.querySelector('.q24-more');
 form.elements.task.onchange=()=>{more.open=true};
 form.elements.growth.onchange=()=>{if(['有提升','未见提升'].includes(form.elements.growth.value))form.elements.comparison.closest('details').open=true};
 const update=()=>{
  const data=Object.fromEntries(new FormData(form));
  form.querySelector('button[type=submit]').textContent=quick&&data.task==='达成'&&!more.open?'确认任务达标':data.task==='达成'&&!pg.complete?'确认交付并保存复盘':'保存复盘';
  host.querySelector('.q-preview').textContent=suggestion(data)
 };
 form.addEventListener('change',update);more.addEventListener('toggle',update);update()
}
function modify(t,kind){
 const checkDate=inspect(t).check;
 const pause=kind==='pause',end=kind==='end',resume=kind==='resume',draft=t.status==='待接取',canStop=progress(t).complete||t.type==='日常'&&!draft;
 const title=end?(draft?'放弃候选':canStop?'结束任务':'放弃任务'):resume?'恢复任务':pause?'暂停任务':'调整安排';
 const desc=pause?'暂时停止，保留此前的进度。恢复前再确认可用时间。':resume?'确认当前条件允许再恢复，暂停期间不补派欠量。':end?'已有结果和证据会保留。以后可以另开一轮。':'可以调整下一步和未来期限。更换验收口径请另开一轮。';
 let extra='';
 if(!end){
   extra+=pause?field('restart','恢复条件',t.restart||'','什么时候值得重新开始？','text','maxlength="500"'):field('action','下一步行动',t.action,'先做最有用的一小步','text','maxlength="500"');
   if(!pause)extra+=field('due','调整期限 · 可选',t.due,'','date');
   extra+=field('check','下次复查 · 可选',checkDate>=today()?checkDate:'','','date','min="'+today()+'"')
 }
 mount(`${back(t.id)}${cap(t.name)}<h3>${title}</h3>${note(desc)}<form class="stack">
 ${area('reason',end?'收尾原因':'情况发生了什么变化？','',pause?'什么情况影响了原计划？':'简述决定依据','required')}
 ${extra}
 ${buttons(submit('确认'+title.slice(0,2)),t.id)}</form>`,null,data=>{
    if(!data.reason){notice('请简单写明原因。');return}
    if(data.due&&data.due!==t.due&&data.due<today()){notice('调整后的日期应为今天或以后。');return}
    if((kind==='adjust'||resume)&&data.due&&data.due===t.due&&t.due<today()){notice('原期限已过，请修改期限或清空后继续。');return}
    if(!pause&&!end&&data.due&&t.events.some(ev=>ev.date>data.due)){notice('新期限早于已有记录。请另开一轮。');return}
    if(kind==='adjust'&&t.due===data.due&&t.action===data.action&&checkDate===data.check){notice('安排没有变化。');return}
    let changes=[title,data.reason];
    if(!pause&&!end){
      if(t.action!==data.action)changes.push('行动从「'+(t.action||'未填')+'」改为「'+(data.action||'未填')+'」');
      if(t.due!==data.due)changes.push('期限从 '+(t.due||'未定')+' 调至 '+(data.due||'未定'));
    }
    if(data.check)changes.push(data.check+' 复查');
    if(data.restart)changes.push('恢复条件为'+data.restart);
    const text=changes.join(' · ');
    save(t,title,task=>{
      if(pause){task.status='已暂停';task.restart=data.restart}
      else if(end){task.status=canStop?'已结束':'已放弃';task.reason=data.reason;task.check=''}
      else {task.action=data.action;task.due=data.due;if(resume){task.status='进行中';task.restart=''}}
      if(!end)task.check=data.check;
      const r=progress(t).result,afterReview=t.reviews.lastIndexOf(r);
      const last=task.changes.at(-1);
      const changedAction=!!r&&((!pause&&!end&&t.action!==data.action)||(last?.afterReview===afterReview&&last.changedAction));
      task.changes.push({date:today(),text,kind,afterReview,changedAction:!!changedAction});
    },text,today(),'已保存这次变更。')
 })
}
function fromOutside(){
 const h=document.querySelector('#content>.qs');
 if(!h)return;
 h.qPrev=null;syncBack(h);
 if(!pages.length||!h.querySelector('form'))return;
 h.qExternal=true;
 const b=h.querySelector('.q-back');if(b)b.textContent='‹　返回'+({联动:'成果详情',小辰怡:spiritName(),技能:'技能'}[pages.at(-1)]||'上一页')
}
function focus(id){openPanel('任务');render(id);fromOutside()}
function create(input={}){openPanel('任务');editor({goalId:pathInfo().selected,...input});fromOutside()}
// Start from the home quick action, with the same checks and review editor as in the task list.
function acceptFromScene(id){
 const t=byId(id);
 if(!t||inspect(t).status!=='待验收')return t?focus(id):openPanel('任务');
 openPanel('任务');review(t,current(t));fromOutside()
}
function record(id,input={}){
 openPanel('任务');
 const t=byId(id);
 if(!t){notice('没有找到可记录的任务。');return}
 if(t.legacy||t.status!=='进行中'||progress(t).complete){
   render(id);notice('这项任务当前不能新增行动。请先核对状态。');return
 }
 entry(t,input);fromOutside()
}
function actionDays(s,since=''){
 const days=new Set();
 for(const t of arr(s.tasks))if(!t.legacy&&t.status!=='已放弃')for(const e of arr(t.events))if(e.date>since&&eligible(t,e))days.add(e.date);
 return days.size
}
window.Quest={acceptFromScene,captureNav,restoreNav,ops:{blank,parseFrequency,swimLimit,swimGoal,swimRead,swimMismatch,swimRecord,legalMeters,canStart,start,duringPause,period,progress,flatten,chooseGoal,current,eligible},actionDays,render,focus,main,summary,pathInfo,create,record,swimDays,streak,importTask,valid};
})();
