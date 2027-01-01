window.Spirit=(()=>{
let history=[],ticket=0,pending=false,cmd='',mode='聊近况';
const reset=()=>{history=[];ticket++;pending=false;cmd='';mode='聊近况'};
// The in-page companion is offline. AI agents opt in through the separate CLI.
const check=()=>{},extract=async()=>({});
const action=(title,fn)=>({title,fn}),go=(title,p)=>action(title,()=>openPanel(p)),talk=(text,...actions)=>({text,actions:actions.filter(Boolean)});
const mainLink=t=>t&&action('查看任务',()=>Quest.focus(t.id));
function directions(s=S){
 const p=Rank.power(s),t=Quest.main(s),a=p.nextPaths.find(x=>x.lane==='S')||p.nextPaths.find(x=>x.lane==='A');
 const plan=Quest.pathInfo(s),goal=plan.goals.find(x=>x.id===plan.selected);
 const primary=t?'「'+t.name+'」'+(t.status==='进行中'?'，'+(t.next||t.action||'记录一次实际进展。'):' · '+t.status+'。'+(t.next||'')):goal?'围绕「'+goal.title+'」挑一个今天可以做的小步骤。':'先选一件你想改变的事，定下怎么验证效果。';
 const step=a?a.title+'，试算 '+a.projected.toFixed(2)+' 战力。'+(a.challenge?a.detail:'先查历史材料能覆盖哪些条件。'):'可以复测一项实际使用的能力，或核对旧项目的结果。';
 return talk('人生主线　'+primary+'\n实力成长　'+step+'\n境界突破　'+p.hint+'\n精力有限时，先照顾主线。',mainLink(t)||go('查看主线','任务'),go('实力成长','战力'),go('境界突破','境界'))
}
function briefing(recent=false){
 const m=Quest.main(),h=Honor.summary(),changes=activeTemps(),who=S.name+'，';
 const recap=recent&&window.Training?.last(S);
 if(recap)return talk(recap.say,recap.tid&&action('查看任务',()=>Quest.focus(recap.tid)),recap.kind==='report'?go('查看战报','战报'):recap.kind==='test'?action('个人纪录',()=>{openPanel('战报');Training.reports('records')}):go('查看近七日','复盘'));
 if(S.temporary.some(x=>!x.ended&&x.until&&x.until<=today()))return talk(who+'上次的临时安排到了复查日。我已停止沿用，你现在恢复原来的节奏了吗？',action('核对安排',()=>{openPanel('资源');resources('tempo')}),mainLink(m));
 if(changes.length)return talk(who+'我记得现在有一个变化。'+changes.at(-1).text+'。先核对原计划还能不能做，必要时暂停或换时间。',mainLink(m),go('看看时间','资源'));
 if(m){
  const line=({'已完成':m.result.benefit==='未达成'?'交付已经完成，真实收益还没拿到。先找出挡住收益的那个环节。':m.next,'待验收':'记录齐啦。现在分别确认交付、目标、实际收益和能力变化。','已暂停':'等条件恢复，再决定何时继续。','待接取':'还没接取。可以先调整它的范围。','已到期':'已到期。先补齐实际结果，看看要不要换方案。'})[m.status]||m.next;
  return talk(who+'「'+m.name+'」'+m.status+'，进度 '+m.done+' / '+m.total+'。'+line,mainLink(m),m.status==='待验收'?action('验收任务',()=>Quest.acceptFromScene(m.id)):m.status==='进行中'&&action('记录行动',()=>Quest.record(m.id,{date:today()})))
 }
 if(h.review)return talk(who+'有 '+h.review+' 项成就的依据发生变化，先核对一下再结算。',action('复核成就',()=>{openPanel('成就');Honor.achievements('待核')}),mainLink(m));
 if(h.pending)return talk(who+'有 '+h.pending+' 项成就可能已达标。先核实实际成果，再领取。',action('核对成就',()=>{openPanel('成就');Honor.achievements('待核')}),mainLink(m));
 const path=Quest.pathInfo?.(S),current=path?.goals.find(x=>x.id===path?.selected);
 const vision=current?.title||S.profile.vision;
 if(path?.goals.length>1&&!current)return talk(who+'你写下了 '+path.goals.length+' 个近期目标。先看看它们和长期愿景的关系，再挑一件这周有精力做的事。',go('查看愿景与目标','任务'),go('看看我的水平','人物'),go('查看评定标准','标准'));
 return talk(who+(vision?'你想「'+vision.slice(0,90)+'」。可以先挑一件这周做得到、做完能看到变化的小事。':'最近有什么想改变的？你可以先讲讲情况，也可以先选一项能力试一试。'),vision&&action('拟一份计划',()=>ask(vision,'拟任务')),go('看看任务','任务'),go('试一次考核','属性'))
}
function suggestTask(text){
 const frequency=Quest.ops.parseFrequency?.(text);
 const name=text.replace(/^(?:帮我|请|我)?(?:想要|想|要|准备|希望|计划|制定|新增任务|创建任务|拟任务|给我一个任务|接取主线|设个任务|新建任务|任务)[：:，、\s]*/,'').replace(/[，。；？!]+$/,'').slice(0,30)||'试出一个可行的安排';
 const limit=text.match(/(\d+)\s*分钟/)?.[1]||(/半小时/.test(text)?30:0);
 const minutes=limit?Math.min(+limit,15):10;
 const base={goalId:Quest.pathInfo?.(S)?.selected||'',type:/日常|每天|每周/.test(text)?'日常':/支线/.test(text)?'支线':'主线',cycle:/每周/.test(text)?'week':'day',name,difficulty:'C',action:'先用一个可用时段尝试「'+name+'」的一小步，记录实际投入和困难。',criteria:'留下一次实践的结果、用时和一个改进点。',goal:'找到下一次可以重复的做法。',benefit:'判断这件事是否适合当前的生活节奏。',risk:S.profile.limits||''};
 if(/读书|阅读|看书/.test(text))Object.assign(base,{name:'找回阅读节奏',action:'选一本想读的书，找一段不受打扰的时间读 '+minutes+' 分钟。',criteria:'完成一次阅读，记下起止页和一句自己的理解。',goal:'试出一段能专心阅读的时间。',benefit:'让阅读自然融入生活，不挤占休息。'});
 if(/游泳|泳池|泳馆|泳程|游完|连续游/.test(text)){
  const meters=Quest.ops.swimGoal(text),split=Quest.ops.swimRead(text);
  if(meters)Object.assign(base,{name:meters===1000?'千米泳程记录':'连续游泳 '+meters+' 米',difficulty:'B',total:/三次|3次|三天|3天/.test(text)?3:1,swim:true,targetMeters:meters,action:'核对场地和时段，游完记下最长连续距离。',criteria:'不同日期分别记录最长连续泳程，每次至少 '+meters+' 米。',goal:'核对连续游进的稳定性。',benefit:'找到能长期保留的训练时段。'});
  else if(split.split&&split.list.length)Object.assign(base,{name,swim:false,action:'按计划分段，分开记录每一段的距离。',criteria:text+'。核对各段实际距离，累计距离不作为连续泳程。',goal:'按计划完成分段练习。'});
  else Object.assign(base,{name:'找到可持续的游泳时段',action:'核对附近泳馆的工作日晚场和往返时间，选一个符合安排的时段。',criteria:'留下一份场次记录，标明可行的时段或不合适的原因。',goal:'确认一周内有没有合适的泳馆时段。',benefit:'在保留生活节奏的前提下，试着恢复运动。'})
 }
 if(frequency){
   Object.assign(base,frequency);
   const cycle=({day:'每天',week:'每周',month:'每月'})[frequency.cycle],times=cycle+' '+frequency.total+' '+(frequency.distinct?'天':'次');
   if(base.swim==null&&/游泳|泳馆|泳池|泳程/.test(text))Object.assign(base,{
    name:cycle+'游泳 '+frequency.total+' 次',action:'选好下水的时段，游完后记下日期和实际泳程。',
    criteria:'每次完成游泳后，记录实际泳程或时长。',goal:'建立可持续的游泳节奏。',benefit:'看看哪些时段能长期留给自己。'});
   if(base.swim)base.distinct=true;
   base.criteria=times+'达标。'+(base.distinct?'同一天最多计一次。':'')+base.criteria
 }
 return base
}
function taskReply(d,note=''){
 return talk((note?note+'\n':'')+'「'+d.name+'」\n'+d.action+'\n验收　'+d.criteria+'\n目标　'+d.goal+'\n预期收益　'+d.benefit,action('核对任务草稿',()=>Quest.create(d)),go('查看现有任务','任务'))
}
function receipt(text){
 history.push(talk(text));paint()
}
function setCurrentScore(text){
 if(!S.baseline)return;
 const m=text.match(/^(?:请|帮我|请帮我)?(?:把|将)?(?:我的)?(力量|敏捷|耐力|柔韧|智力|记忆|感知|反应)(?:分数|属性|成绩)?(?:改成|改为|设成|设为|修正为|调整为|更新为|测得|测了|测出|是|为|[：:])\s*(\d+(?:\.\d)?)\s*分[。！!]?$/);
 if(!m)return;
 const row=Baseline.attrs(S).find(x=>x.name===m[1]),v=+m[2];
 if(!row||v>100)return talk('属性按 0 到 100 分填写。');
 const view=action('查看'+row.name,()=>{openPanel('属性');Assess.detail(row.code)});
 if(!row.estimated)return talk('这项已有原始成绩。可以直接说出新的项目和成绩，或在记录中更正原始值。',view);
 if(row.score===v)return talk('当前'+row.name+'已经是 '+v+' 分。',view);
 const prev=S.baseline.attrs[row.code],id=S.id;
 if(!commit('调整当前值 · '+row.name,s=>{s.baseline.attrs[row.code]={score:v,note:'本人口述的属性分。'}},text))return talk('没有保存，请检查存档状态。');
 const rev=S.rev;
 return talk('已更新'+row.name+'　'+row.score+' → '+v+' 分。手动值仅用于展示，不改变战力。',view,action('撤销此次修改',()=>{
  if(S.id!==id||S.rev!==rev)return notice('有更新的记录，请在属性页修正');
  if(commit('撤销当前值修改 · '+row.name,s=>{if(prev)s.baseline.attrs[row.code]=prev;else delete s.baseline.attrs[row.code]}))receipt('已恢复'+row.name+' '+row.score+' 分。')
 }))
}
// A diary message can launch a draft, never a write. Only consume complete,
// unambiguous fields. The existing form supplies any fields left unmentioned.
function diaryReply(text){
 const input=text.normalize('NFKC').replace(/\s+/g,'').replace(/[。!]+$/,'');
 const match=input.match(/^(?:(?:帮我|请帮我|请)?(?:写日记|记日记|登记日记|日记|记一下|记录|记下|补记|补录|写下)[:,，]?)?(.+)$/);
 if(!match)return;
 const short=/^(?:写日记|写个日记|记日记|日记|记录今天|记今天|记录睡眠|记录头痛|记录精力|记录自主时间)[?]?$/.test(input);
 if(short)return talk('睡眠、头痛、精力和自主时间，想记哪项都可以。',go('写日记','日记'));
 const compact=match[1].replace(/^我/,'');
 const dated=compact.match(/^(今天|昨天(?!晚上)|前天|\d{4}-\d{2}-\d{2})[:,，]?/);
 const date=dated?({'今天':today(),'昨天':today(-1),'前天':today(-2)}[dated[1]]||dated[1]):today();
 if(!validDay(date)||date>today())return;
 const content=compact.slice(dated?.[0].length||0);
 const open=draft=>{openPanel('日记');Daybook.edit(date,draft)};
 if(/^(?:写日记|写个日记|记日记|日记)$/.test(content)||(!content&&dated&&input.includes('记')))return talk('可以查看或补记 '+date+' 的日记。',action('写日记',()=>open()));
 const pieces=content.split(/[,、;。]/),draft={},labels=[];
 for(let v of pieces){
  const prefix=v.match(/^(今天|昨天(?!晚上)|前天)/);
  if(prefix&&prefix[1]!==((dated&&dated[1])||'今天'))return;
  if(prefix)v=v.slice(prefix[0].length);
  const sleep=v.match(/^(?:昨晚|昨天晚上)?(?:睡了|睡眠|睡觉|睡)(?:时间)?[:为]?([0-9]+(?:\.[0-9])?)小时(半)?$/);
  const pain=v.match(/^(?:头痛|头疼)(?:强度)?[:为]?(\d+)(?:分|\/10)?$/);
  const none=/^(?:没有头痛|没头痛|无头痛|头不疼|头不痛)$/.test(v);
  const energy=v.match(/^(?:白天)?精力[:为]?(\d+)(?:分|\/5)?$/);
  const free=v.match(/^(?:自主|自由|可支配)时间[:为]?(\d+)(分钟|小时)$/);
  let key,value,label;
  if(sleep&&!(dated&&/昨晚|昨天晚上/.test(v)&&date!==today())){
   key='sleep';value=Number(sleep[1])+(sleep[2]?0.5:0);label='睡眠 '+value+' 小时';
   if(value>24||sleep[2]&&sleep[1].includes('.'))return
  }else if(pain||none){
   key='pain';value=none?0:Number(pain[1]);label='头痛 '+value+'/10';if(value>10)return
  }else if(energy){
   key='energy';value=Number(energy[1]);label='精力 '+value+'/5';if(!value||value>5)return
  }else if(free){
   key='free';value=Number(free[1])*(free[2]==='小时'?60:1);label='自主时间 '+value+' 分钟';if(value>1440)return
  }else return;
  if(Object.hasOwn(draft,key))return;
  draft[key]=value;labels.push(label)
 }
 const before=S.daily?.find(x=>x.date===date);
 const replaced=before&&Object.keys(draft).some(k=>before[k]!=null&&before[k]!==draft[k]);
 return talk(date+' · '+labels.join('，')+'。'+(replaced?'当天已有不同的数值，请核对改动。':'')+'还未保存。',action('核对日记',()=>open(draft)))
}
function respond(text,m){
 const t=Quest.main(),a=Assess.summary(),h=Honor.summary(),date=text.match(/\d{4}-\d\d-\d\d/)?.[0]||today(/前天|前晚/.test(text)?-2:/昨天|昨晚|昨日/.test(text)?-1:0);
 const attr=Object.entries(LIB.attrs.attributes).find(([k,v])=>text.includes(v)||text.toUpperCase().includes(k));

 if(m==='拟任务')return null;
 if(/个性化|换形象|精灵性格|角色设定|界面主题|(?:改|换|设置).{0,8}(?:昵称|名字|外观|形象|精灵|皮肤|背景|主题)/u.test(text)){
  return talk('这里可以预览并保存个性化设定。也可以在 Codex 或 Claude Code 里打开项目，直接告诉 AI 你的偏好。',go('打开个性化','化身'))
 }
 // Short follow-ups like “分两次，每次五百米” describe the tracked swim.
 // Treat them as a draft only, never as an athletics score.
 const segments=t?.swim&&/^(?:我|今天|昨天|刚才|分了?|[一二三四五六七八九十两\d]+次|每次|[，、,。\s])*(?:每次|各)[零一二三四五六七八九十百千万两\d\s.]+(?:米|公里|km|m)[。！\s]*$/i.test(text);
 const hasSwimDistance=(/游|泳/.test(text)||segments)&&/米|公里|km|\d\s*m\b/i.test(text);
 if(hasSwimDistance&&!/拟任务|新建任务|发布任务|想游|制定计划|任务草稿/.test(text)){
  const trials=Quest.summary(S).filter(x=>x.swim&&['进行中','待验收','已到期'].includes(x.status));
  const target=trials.find(x=>x.id===t?.id)||(trials.length===1?trials[0]:null);
  if(target){
   const q=Quest.ops.swimRead(text),min=Quest.ops.swimLimit(target);
   if(q.denied&&q.meters==null)return talk('目前没有登记泳程。未达标也可以记训练，请告诉我实际最长连续游了多少米。',mainLink(target));
   if(q.blocked)return talk('目前没有登记泳程。完成后告诉我日期和实际连续距离。',mainLink(target));
   if(!validDay(date)||date>today())return talk('请先核对实际游泳日期，尚未登记。',mainLink(target));
   const n=q.meters,msg=n==null?'请补充最长连续距离，累计里程不能代替。':(q.split?'按分段记录，':'')+'最长一段 '+n+' 米，'+(n>=min?'达到 '+min+' 米的门槛。':'未达 '+min+' 米，仍可保留本次训练。');
   return talk('「'+target.name+'」　'+date+'。'+msg+'请先核对。',action('核对泳程',()=>Quest.record(target.id,{date,text,meters:n??'',valid:n!=null})),mainLink(target))
  }
 }

 if(/阶内挑战|预设三档/.test(text)){
  const list=Assess.library(S),named=list.filter(k=>text.includes(k.name)).sort((x,y)=>y.name.length-x.name.length);
  const rows=(named.length?named.slice(0,1):list.filter(k=>a.skills.some(r=>r.id===k.id&&(r.currentRank||Assess.priorSkill(S,r)))))
   .map(k=>({...Assess.challengeStatus(S,k.id),name:k.name})).filter(v=>named.length||v.allowed||v.planned||v.inherited)
   .sort((x,y)=>Number(!!y.next)-Number(!!x.next));
  if(!rows.length)return talk('通过一项正式技能考核后，就能预设三档阶内挑战。',go('看技能','技能'));
  const label=v=>v.name+' · '+(v.next?'核对第 '+v.next+' 档':v.allowed?'预设挑战':'查看考核');
  const detail=v=>v.name+(v.from?' '+v.from+' 阶。':'。')+(!v.allowed?v.reason:v.next?'已通过 '+v.count+' 档。下一档要求「'+v.tests[v.next-1]+'」，由「'+v.reviewer+'」复核。本阶累计可加 '+v.steps[v.next-1]+' 原始点。':'先约定三档不同的标准和复核方式，逐档提供独立成绩。');
  const p=Rank.power(),route=p.nextPaths.find(x=>x.lane==='S');
  const path=route?.challenge?route:route?.otherSkill?.challenge?route.otherSkill:null;
  const goal=path&&rows.slice(0,3).some(v=>v.id===path.id)?path.title+'后预计 '+path.projected.toFixed(2)+' 战力。':'';
  const show=v=>{if(v.allowed||v.planned)return Assess.openChallenge(v.id);openPanel('技能');Assess.skillDetail(v.id,v.from)};
  return talk(p.hint+goal+'\n'+rows.slice(0,3).map(detail).join('\n')+'\n普通训练只作依据，核验通过后才计分。',...rows.slice(0,3).map(v=>action(label(v),()=>show(v))),rows.length>3&&go('全部技能','技能'))
 }
 if(/^(?:帮我)?(?:预审实绩|评估经历|核对实绩)[：:，, ]/.test(text)){
  const story=text.replace(/^.*?(?:预审实绩|评估经历|核对实绩)[：:，, ]+/,'');
  const sk=Assess.library(S).filter(k=>story.includes(k.name)).sort((x,y)=>y.name.length-x.name.length)[0];
  const r=Rank.reviewEvidence(story,{skillId:sk?.id},S);
  return talk(r.message+'\n本次只预审，未登记成绩或实绩。',go('核对技能','技能'),action('核对代表作',()=>{openPanel('境界');Rank.edit({text:story.slice(0,800)})}))
 }
 if(/^(?:我的|看看|帮我看看)?(?:成长路线|三条路线|成长方向|今天应该做什么|我今天应该做什么|今天优先做什么|成长建议|怎么变强)[？?！!。]*$/.test(text))return directions();
 if(/历史实力评定|历史能力评定|历史项目核验|核对历史项目|历史成果核验/.test(text)){
   const p=Rank.power(),x=p.nextPaths.find(t=>t.lane==='S');
   return talk('从做过的项目开始。选两次不同场景的交付，分别回顾实际结果、本人负责的部分、一次异常处理和验收依据。先核对它们证明了哪些技能。前三境按战力认定，四境起再核对相应实绩。无需上传内部资料。',x?.id&&action('核对技能',()=>{openPanel('技能');Assess.skillDetail(x.id,x.level)}),action('核对实绩',()=>{openPanel('境界');Rank.edit({index:Math.min(9,p.index+1)})}),go('已有成果','联动'))
 }
 if(/巅峰战力|历史最高战力|战力巅峰/.test(text))return talk(Power.line(Rank.power()),go('成长轨迹','成长'));
 if(/^(?:查看|打开|看下|看看|回看)?(?:我的|最近的)?(?:战报|阶段战报|训练战报|个人纪录|个人记录)[。？！?!]?$/.test(text))return talk('可以按任务回看已验收的阶段，也可以对比同一项目的最好成绩。',go('阶段战报','战报'),action('个人纪录',()=>{openPanel('战报');Training.reports('records')}));
 if(Quest.ops.parseFrequency?.(text)&&!/已经|上周|过去|上个月|做到了|能不能|应该|合适|[?？]/.test(text))return taskReply(suggestTask(text),'按你给的频率拟好了，接取前可以调整。');
 if(/^(?:(?:查看|复核|核对|打开)(?:我的)?)?(?:旧口述(?:成绩)?|单次成绩|待复核(?:的)?(?:测评|成绩))[?？。]?$/.test(text)){
  const rows=Assess.pendingReviews(S);
  return talk(rows.length?'有 '+rows.length+' 条旧口述需核对单次成绩，涉及'+[...new Set(rows.map(r=>r.name))].join('、')+'。确认前不计分，累计完成的可以转成训练。':'没有待复核的旧口述成绩。',action('查看测评记录',()=>{openPanel('属性');Assess.logs('')}))
 }
 const direct=diaryReply(text)||setCurrentScore(text)||window.Results?.respond(text);
 if(direct)return direct;
 if(/^(测评清单|待测项目|还有什么没测|哪些还没测|待补资料|有哪些没测)[？?。]?$/.test(text))return talk('这里能看到已有记录、实测分数和可补充的项目。平时直接报成绩即可。',go('打开测评清单','清单'));
 if(/^(?:(?:看下|看看|查看|打开|查询|回顾|复盘)(?:我的)?)?(?:(?:近|最近)(?:七|7)(?:天|日)(?:复盘|摘要|记录)?|导出复盘|发给\s*codex|给\s*codex\s*复盘)[。？?]?$/i.test(text))return talk(Daybook.activityText()+Daybook.roll(Daybook.week()).join('。'),go('查看近七日','复盘'),go('写日记','日记'));
 if(/^(?:看下|看看|查看|查询)?(?:我的|当前)?(?:人物)?(?:属性|属性值|八维|八维属性|属性面板)(?:是什么|多少|怎么样|如何)?[？?。]?$/.test(text))return talk(Daybook.attributeLine(),go('查看八维','属性'),go('测评清单','清单'));
 if(/^(?:查看|查询)?(?:我的|当前)?技能(?:分|收藏分|等级|面板|进度|有哪些)?[？?。]?$/.test(text))return talk('技能收藏分 '+Baseline.points(S)+'　·　收藏取前三个领域，技能战力每个领域取最高有效阶位，与属性分别计算。\n'+Daybook.skillLine(),go('查看技能','技能'),go('测评清单','清单'));
 if(attr&&new RegExp('^(我的|当前)?('+attr[0]+'|'+attr[1]+')(属性|分数|值|多少分|是多少|怎么样|呢|是多少分)?[？?。]?$','i').test(text)){
  const x=Baseline.attrs(S).find(r=>r.code===attr[0]);
  return talk(x.name+'　'+(x.score==null?(x.needsRetest?x.note:'还没有成绩'):Attr29.shown(x.score)+' 分 · Lv.'+x.level),action('查看该项',()=>{openPanel('属性');Assess.detail(x.code)}))
 }
 if(/人生自主|生活自主|自主度/.test(text)&&!/记住|忘记/.test(text))return talk('人生自主度是八维认知里的后续拓展，目前待开启。我可以和你回看一次具体选择，聊聊当时有什么余地、哪些限制来自环境。这里先不打分。',action('查看拓展说明',()=>Portrait.go('autonomy')),action('查看八维认知',()=>Portrait.go('portrait')));
 const dimension=Portrait.axes.find(z=>text.includes(z.name)&&!/^(请)?(帮我)?记住/.test(text));
 if(dimension||/画像|眼中的我|认知八维|八维认知|你怎么看我|你对我的(看法|评价|认知)|我做得怎样|我有哪些优点/.test(text)){
  const rows=Portrait.summary(),a=dimension&&rows.find(x=>x.code===dimension.code);
  return talk(a?a.name+' · '+(a.score===null?'待观察':a.score+' 分'+(!S.baseline&&a.n<5?'（暂估）':''))+' · 覆盖 '+a.n+'/5。'+a.message+'下次可关注：'+a.focus+'。':Portrait.overview(),action('查看观察依据',()=>Portrait.go('portrait',a?.code)),action('补充经历',()=>Portrait.observe({code:a?.code})))
 }
 if(/资源里程碑|非工资|谋生时间|自主时间|第二收入/.test(text)&&!/\d|记住/.test(text))return talk('这里可以核对实际收支、可动用储备和每周谋生时间。缺失的月份不作推算。',go('资源里程碑','里程碑'),go('资源快照','资源'));
 if(/经历联动|成果联动|记录一件事/.test(text))return talk('可以先记录经过，再选择要核对的任务、技能、收入和观察。',go('查看成果','联动'));
 if(/历史最高境界|最高到过哪一境|最高确认境界|巅峰境界/.test(text)){
   const p=Rank.power(S);
   return talk('当前'+(p.pending?'按现有记录可达':'境界')+'「'+Forms.title(p.index)+'」。'+(p.pending&&!p.highest?'还没有已确认的境界。':'历史最高确认「'+Forms.title(p.highest)+'」。')+'已达成的历史记录会保留，当前战力按现有依据计算。',go('成长轨迹','成长'),go('查看当前依据','战力'))
 }
 if(/成长轨迹|历史最高|战力曲线/.test(text))return talk('打开成长轨迹，查看同一套规则下的记录。',go('成长轨迹','成长'));
 if(/周复盘|月复盘|年复盘|年度复盘|复盘记录|复盘本|本周回顾|复盘一下|帮我复盘/.test(text)){
   const unit=/年/.test(text)?'year':/月/.test(text)?'month':'week';
   return talk('一起回看这段时间的记录，逐项核对做成了什么、真实变化和下一步。',action('查看复盘',()=>Portrait.go(unit)),go('近七日摘要','复盘'),mainLink(t))
 }
 if(/财富分|财富战力|资产战力|财富怎么|净资产怎么算|财富突破/.test(text)){
   const w=Rank.wealth(S);
   return talk('财富单项 '+w.value.toFixed(2)+'。'+w.note+(w.gapYuan>100?' 距下一财富档还差 '+w.gapYuan.toLocaleString('zh-CN')+' 元。':'')+' 同一笔存款只算一次。前三境按战力自动认定，四境起还需核实对应的现实成就。',go('核对快照','资源'),action('财富标准',()=>{openPanel('标准');Reference.show('资源')}))
 }
 if(/怎么突破|下一境|突破条件|如何突破|晋升建议|怎么晋升|如何晋升|晋升路线/.test(text)){
   const p=Rank.power(S),paths=p.nextPaths;
   const intro=p.hint;
   const advice=paths.length?'\n'+paths.map(v=>v.lane==='E'?'核对实绩　'+v.detail:'实力试算　'+v.title+'，预计 '+v.projected.toFixed(2)+'。'+(v.alternative?'\n组合试算　'+v.alternative.name+' '+v.alternative.rank+' 阶，再有一项未计入的属性实测 '+v.alternative.mark+' 分，预计 '+v.alternative.projected.toFixed(2)+'。':'')).join('\n')+(p.gap?.needsProof?'\n四境起需要同时满足战力和实绩条件。':''):'';
   return talk(intro+advice,go('查看战力明细','战力'),go('核对突破条件','境界'),action('历史实力评定',()=>ask('历史实力评定','快捷提问')))
 }
 if(/战力|战斗力/.test(text))return talk(Power.report(),go('查看战力明细','战力'),go('核对突破条件','境界'));
 if(/现实参照|现实对照|怎么评分|评定标准|评分标准|评估规则|等级标准|对标现实/.test(text))return talk('我把系统门槛和外部参照分开了。可以先看实测项目对应哪一级，再核对现实测法。',go('评定标准','标准'),action('现实参照',()=>{openPanel('标准');Reference.show('现实参照')}));
 if(/探测境界|我的战力|我的水平|什么水平|我的境界|什么境界|我的实力|战斗力多少|怎么突破|下一境|突破条件|如何突破/.test(text))return talk(Forms.report(),go('查看突破条件','境界'),action('八维雷达图',()=>{openPanel('人物');window.focusAxes?.()}),action('十境标准',()=>{openPanel('标准');Reference.show('境界')}));
 if(/十境|境界划分|有几(个|种)?境界|境界顺序|十种形态|十个境界/.test(text))return talk(Forms.list.map(([n,t,u],i)=>(i+1)+'　'+Forms.title(i)+' · '+Rank.gate(i)).join('\n'),go('查看突破条件','境界'),action('十境山水',()=>{openPanel('绘卷');art(5)}));

 if(/长期愿景|近期目标|我的目标/.test(text)&&!/任务草稿|拟任务/.test(text)&&!hasSwimDistance){
  const path=Quest.pathInfo(),g=path.goals.find(x=>x.id===path.selected);
  return talk('长期愿景　'+(path.vision||'待填写')+'\n近期目标　'+(g?.title||'待选择')+'\n当前任务　'+(t?t.name+' · '+t.status:'尚未接取'),go('查看愿景与目标','任务'))
 }
 const matchSkill=text.match(/^(?:新增|新建|添加|学习|想学|我想学|我想学习)?(?:一项|一门|一个)?(?:新)?技能[：: ]*([^，。,?？]{1,24})$/);
 if(matchSkill&&!/技能分|技能等级|技能面板|技能积分|技能考核|技能进度/.test(text)){
  const name=matchSkill[1].trim(),found=a.skills.find(k=>k.name===name);
  return found?talk('已有这项技能，可以继续核对晋级条件。',action('查看'+name,()=>{openPanel('技能');Assess.skillDetail(found.id)})):talk('为「'+name+'」开设七阶考核草案，或生成一组对应的成就。',action('生成七阶考核',()=>Assess.newSkill(name)),action('配套成就',()=>{openPanel('成就');Honor.generator(name)}))
 }
 if(/^(今天做什么|今日重点|帮我复盘|进度|当前主线|还差哪一步|我该做什么)[呢呀吗？?！!]*$/.test(text))return briefing();
 if(/^(请)?(帮我)?记住[：:，\s]*/.test(text)){
  const v=text.replace(/^(请)?(帮我)?记住[：:，\s]*/,'').trim();
  if(!v)return talk('想让我长期记住什么？',action('管理长期记忆',()=>Portrait.go('memory')));
  if(S.memories.some(n=>n.text===v))return talk('这条已经记下过，保留原记录。');
  return talk('这会作为长期偏好，影响以后的建议。确认要记住「'+v+'」吗？',action('记入长期记忆',()=>{if(S.memories.some(n=>n.text===v))return notice('已记过，无需重复');if(commit('补充一条长期偏好',d=>d.memories.push({id:uid(),kind:'价值偏好',text:v,date:today()}))){history.push(talk('记住啦。随时可以在长期记忆里查看或移除。'));paint()}}))
 }
 if(/你记得|长期记忆|忘记/.test(text))return talk(S.memories.map(v=>v.text).join('\n')||'目前没有单独保存的长期偏好。',action('管理长期记忆',()=>Portrait.go('memory')));
 if(/改错|记错|更正|弄错|上次.*错/.test(text)||!hasSwimDistance&&/实际只有/.test(text))return talk('先找到原始记录，核对更正后的成绩和受影响的进度。原来发生过的经历仍会留在修行录里。',mainLink(t),go('查看考核','属性'),go('查找足迹','日志'));
 if(/(?:出差|临时|没空|加班|暂停|场馆关闭|时间变了)/.test(text)&&!/怎么|如何|想咨询|假如|如果/.test(text)){
  return talk('时间有变化，可以先记下影响，再决定是否暂停。不会补派错过的进度，也不会影响已取得的成绩。',action('记录临时变化',()=>{openPanel('资源');resources('tempo',{text,until:/本周|这周/.test(text)?today(8-(new Date().getDay()||7)):''})}),mainLink(t))
 }
 const issues=[],rm=moneyExtract(text,issues);
 if((Object.keys(rm).length||issues.length)&&!/如果|假设|假如|想|希望|计划(?!存入)|[？?]|是否|举例|例如|比如|有人|朋友的|别人的|他的|她的/.test(text)){
  if(issues.length)return talk(issues[0]+' 本次未更新资源。',go('查看资源','资源'));
  const warning=Flow.balanceCheck(rm);
  return talk('资源快照草稿\n'+Object.entries(rm).map(([k,n])=>resourceNames[k]+' '+n.toLocaleString('zh-CN')+(['hours','workHours'].includes(k)?' 小时':' 元')).join('　')+'\n'+(warning||'请核对统计日期和数字，确认后再保存。'),action('核对快照',()=>{openPanel('资源');resources('edit',rm)}))
 }
 if(attr&&/测|考核|试[一试]|练习|挑战/.test(text))return talk('我可以按你现在的条件选一项'+attr[1]+'考核。临时换题会说明能不能正式计分。',action('按条件选题',()=>Assess.suggest(attr[0],text)),action('常规考核',()=>{openPanel('属性');Assess.detail(attr[0])}));
 const skill=text.match(/(?:新增|新建|学习|添加|考核|解锁|评估)(?:一个|一门|一项|下)?(?:新)?(?:技能)?[：: ]*([^。，,？?]{1,20})/);
 if(skill&&!/任务|成就/.test(text)){
  const name=skill[1].replace(/(?:这门|这项)?技能$/,'').trim(),known=Baseline.skills(S).find(v=>text.includes(v.name));
  if(known)return talk(known.name+'目前'+(known.displayRank?'第 '+known.displayRank+' 阶':'还没开始')+'。',action('核对条件',()=>{openPanel('技能');Assess.skillDetail(known.id)}));
  if(name)return talk('可以为「'+name+'」生成七阶综合考核草案。先确定用途与达标条件，确认后才加入技能库。',action('生成七阶考核',()=>Assess.newSkill(name)),action('配套成就',()=>{openPanel('成就');Honor.generator(name)}))
 }
 if(/属于成就|算成就|算不算成就|算不算一个成就|评定成就|新增成就/.test(text))return talk('先核实你做了什么、困难在哪、结果是否已发生，以及如何核对。若已有相同成果，只算同系列的差额。',action('核对这件事',()=>{openPanel('成就');Honor.create({name:'',description:text})}),go('查成就图鉴','成就'));
 if(/我的成就|成就分|千米常客/.test(text))return talk('确认过的成就有 '+h.count+' 项，共 '+h.points+' 分。还有 '+h.pending+' 项可核对。',go('查看成就','成就'));
 if(/我的境界|怎么突破|突破条件|修为/.test(text))return talk(Forms.report(),go('核对突破条件','境界'));
 if(/我的属性|属性值|八维/.test(text))return talk(Daybook.attributeLine(),go('测评属性','属性'));
 if(/技能分|我的技能/.test(text))return talk('技能收藏分 '+Baseline.points(S)+'。\n'+Daybook.skillLine(),go('技能考核','技能'));
 if(/修行录/.test(text)&&!text.includes('年鉴'))return talk('可以在修行录里按日期、标题或依据查找。',go('查看足迹','日志'));
 if(/年鉴/.test(text))return talk('我可以按发生年份整理足迹。没有记录的月份会保留空白。',action('查看年鉴',()=>{openPanel('日志');journal('year')}));
 if(t&&/^(记录行动|我?今天完成|我?刚刚完成|我?昨天完成|我?已完成)/.test(text))return talk('这条行动要计入「'+t.name+'」吗？请核对日期和证据，最终验收另做判断。',action('填写行动',()=>Quest.record(t.id,{date,text})),mainLink(t));
 if(/任务进度|我的任务/.test(text))return briefing();
 if(/^(你好|嗨|早上好)[呀啊吗呢！!。？?]*$/.test(text))return briefing();
 return null
}
async function ask(value,how='聊近况'){
 const original=value.trim();if(!original||pending)return;
 // Ignore an optional salutation for commands only. Keep names in player records untouched.
 const who=spiritName(),tail=original.startsWith(who)?original.slice(who.length):'';
 const addressed=/^(?:[，,、：:！!\s]|你好|你是|你叫|帮我|请|我的|今天|记住)/u.test(tail);
 const text=addressed?(tail.replace(/^[，,、：:！!\s]+/u,'')||who):original.replace(/^(?:小辰怡|小[岚兰])(?:[，,、：:！!\s]+|(?=你好|你是|你叫|帮我|请|我的|今天|记住))\s*/u,'')||original;
 const i=++ticket,archiveId=S.id;
 history.push({user:true,text:original});if(how!=='快捷提问'){mode='聊近况';cmd=''}
 const identity=/^(?:你好[，,\s]*)?(?:小辰怡|小[岚兰]|你是谁|你叫什[么麼](?:名字)?|你的名字(?:是什么)?|怎么称呼你)[呀啊吗呢在！!。？?，,\s]*$/u;
 let answer=how!=='拟任务'&&(identity.test(text)||text===who||text==='你好，'+who)?talk('我是'+who+'，你的系统精灵。'+(S.custom?.voice?'你给我的性格设定是「'+S.custom.voice+'」。':'')+'今天想一起看看哪件事？',action('今日重点',()=>ask('今天做什么')),go('看任务','任务')):respond(text,how);
 const plan=how==='拟任务'||/帮我安排|发布任务|制定计划|给我.*任务|新建任务|想要?开始|我想|拟.*任务|拆成任务/.test(text);
 if(!answer){
  const proposal=suggestTask(text);
  answer=plan?taskReply(proposal):talk('当前用的是离线规则助手，可以查进度、拟任务、记录变化或安排考核。想自由对话，可以在 Codex 或 Claude Code 里打开项目，按 README 启用共享档。',action('拟一份任务',()=>ask(text,'拟任务')),go('查看任务','任务'))
 }
 if(i!==ticket||S?.id!==archiveId)return;
 pending=false;history.push(answer);if(history.length>36)history.splice(0,2);paint()
}
function show(){
 if(!history.length)history.push(briefing(true));
 else if(history.at(-1)?.version!==S.rev&&!pending)history.push(briefing(true));
 history.at(-1).version=S.rev;paint()
}
function paint(){
 if(!overlay.open||lastPanel!=='小辰怡'||page.querySelector('.pc-stage'))return;
 const last=history.at(-1);
 last.version=S.rev;
 const buttons=[['今日重点','今天做什么'],['帮我拟任务',''],['按条件选测评 ›',null]];
 buttons.push(['探测境界','探测境界'],['成长路线','成长路线']);
 const recentText=history.slice().reverse().find(x=>x.user)?.text;
 const displayText=v=>v.text;
 page.innerHTML=Portrait.tabs('chat')+'<div class="l-spirit"><div class="lanbar"><span class="petFace"></span><div class="l-who"><h3>'+esc(spiritName())+'</h3><span class="pill" id="localAI">'+'离线规则助手'+'</span></div><div class="db-chat"><button data-panel="日记" class="actionlink">写日记 ›</button><button data-panel="复盘" class="actionlink">近七日 ›</button></div></div>'+
  (window.LinkUI?.html()||'')+
  '<div id="talklist" aria-live="polite">'+history.map(v=>'<div class="message'+(v.user?' mine':'')+'"><p>'+esc(displayText(v))+'</p>'+(v.model?'<small>本机生成 · 建议待核</small>':'')+'</div>').join('')+
  (pending?'<div class="message"><p class="breathe">'+esc(spiritName())+'正在本机思考…</p></div>':'<div class="l-replies actions compact">'+(last.actions||[]).map((a,i)=>'<button class="act '+(i?'':'chosen')+'" data-call="'+i+'">'+esc(a.title)+'</button>').join('')+'</div>')+
  (recentText&&!pending?'<div class="pc-shortcuts"><span>把我刚才的话</span><button class="actionlink" id="pc-to-flow">记为成果</button><button class="actionlink" id="pc-to-note">用于观察</button></div>':'')+
  '</div><div class="l-compose"><div class="quick">'+buttons.map(([n],i)=>'<button type="button" data-quick="'+i+'" class="pill">'+n+'</button>').join('')+'</div><form id="askLan" class="row"><textarea aria-label="和'+esc(spiritName())+'说话" name="text" maxlength="1400" rows="2" placeholder="'+(mode==='拟任务'?'想做什么？有哪些限制？':'聊聊近况，或告诉我今天完成了什么')+'">'+esc(cmd)+'</textarea><button class="act chosen" '+(pending?'disabled':'')+'>'+(pending?'思考中':mode==='拟任务'?'拟任务':'发送')+'</button></form><p class="muted fine">'+(mode==='拟任务'?'<button class="actionlink" id="chatMode">返回聊天</button>　':'')+'登记测评时保留本条原话，可撤销。'+(S.example?'当前为示例档。':'其余聊天仅留在本页。')+'</p><button type="button" class="actionlink" id="clearTalk">清空对话</button></div></div>';
 $$('.pc-tabs [data-pt]').forEach(b=>b.onclick=()=>Portrait.nav(b));
 if($('#pc-to-flow'))$('#pc-to-flow').onclick=()=>{openPanel('联动');Flow.create({name:recentText.slice(0,28),text:recentText,date:today()})};
 if($('#pc-to-note'))$('#pc-to-note').onclick=()=>Portrait.observe({text:recentText});
 window.LinkUI?.refresh();
 const talklist=$('#talklist'),newest=talklist.querySelectorAll('.message').item(history.length-1);
 // Prefer the newest reply, but keep its first line in view on a long response.
 if(newest)talklist.scrollTop=Math.max(0,newest.getBoundingClientRect().top-talklist.getBoundingClientRect().top-12);
 const form=$('#askLan'),area=form.elements.text;
 page.restoreDesk=null;
 area.oninput=()=>cmd=area.value;
 area.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey&&innerWidth>650){e.preventDefault();form.requestSubmit()}};
 form.onsubmit=e=>{e.preventDefault();ask(area.value,mode)};
 if($('#chatMode'))$('#chatMode').onclick=()=>{mode='聊近况';paint()};
 $$('[data-quick]').forEach(b=>b.onclick=()=>{
  if(pending)return notice('等'+spiritName()+'回答完这一条吧');
  const text=buttons[+b.dataset.quick][1];
  if(text===null){Assess.suggest();return}
  if(!text){mode='拟任务';paint();$('#askLan textarea').focus();return}
  ask(text,'快捷提问')
 });
 $$('[data-call]').forEach(b=>b.onclick=()=>last.actions[+b.dataset.call]?.fn());
 $('#clearTalk').onclick=()=>{if((history.length>1||cmd)&&!confirm('清空本页对话与未发送的输入？已保存的记录会保留。'))return;reset();show()};
}
return {reset,show,extract,check,skillIdeas:async()=>[],receipt,ready:()=>false}
})();
