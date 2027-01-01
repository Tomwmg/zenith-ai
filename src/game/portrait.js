/* 小辰怡 · 仅从已确认的观察计算画像，浏览、导入与空白档都不自动推断。 */
window.Portrait=(()=>{
'use strict';
const axes=[
 ['AWR','自知力','自我觉察',['优势认知','不足认知','情绪觉察','真实需求','自我反省'],['说清一次做得好的事和自己的贡献','辨认自己还做不到的一步','分清当时的情绪、身体感受与诱因','分辨自己的期待和外界的要求','回看自己的行为与最初动机'],/擅长|短板|局限|情绪|意识到|察觉|发现自己|真正想|反省/],
 ['JDG','判断力','独立取舍',['独立思考','事实辨别','深度分析','风险判断','决策取舍'],['提出不同意见并给出理由','区分看到的事实与个人推测','区分现象、原因和主要矛盾','预判代价和可能发生的意外','对照目标做取舍，说明放下了什么'],/判断|质疑|证据|利弊|分析|权衡|评估|决策|风险|取舍/],
 ['CTL','自制力','行为选择',['欲望控制','延迟满足','行为管理','情绪调节','习惯管理'],['在诱惑出现时按意愿决定是否继续','为更重要的事推迟一项即时享受','主动安排时间，给休息留出位置','在情绪波动时选择合适的反应','有意识地保持或改变一种习惯'],/约束|克制|延迟满足|抵制|控制住|管理时间|自律|节制/],
 ['ACT','行动力','把想法变为成果',['主动性','启动能力','计划落实','推进能力','结果交付'],['主动发现问题并采取行动','从决定走到具体的第一步','把想法拆成能执行的步骤并照着做','排除阻碍，把事情往前推进','完成约定内容并获得结果反馈'],/启动|做了|制定|行动|推进|完成|交付|提交|验收|实施|落实|达成|独立/],
 ['RES','坚韧性','在逆境中恢复',['困难应对','长期坚持','挫折承受','恢复能力','逆境成长'],['遇到具体困难时尝试解决或求助','为重要目标持续投入并保留休息','面对否定后继续做力所能及的事','从一次中断中重新开始','把一次失败的经验用在下一次尝试中'],/困难|坚持|受挫|挫折|重新开始|恢复|失败后|逆境|重拾/],
 ['DRV','进取心','自主探索',['好奇心','求知欲','成长意愿','挑战意愿','自我驱动'],['主动追问一个感兴趣的新问题','主动学习并验证新知识','把想改善的短板变成具体尝试','挑战稍有难度且有价值的事情','没有外部要求也主动推进'],/好奇|自学|探索|学习|挑战|钻研|主动研究|尝试新/],
 ['ADP','适应力','根据反馈改变',['开放性','认知更新','环境适应','策略调整','复盘改进'],['听取不同意见并理解理由','根据新证据修正原有看法','在环境变化后找到可行的安排','旧方法无效时换一条可行的路','复盘后改进做法并检查新结果'],/换了|修正|更新认知|适应|调整|复盘|改进|新方案|改变/],
 ['SOC','人际力','与人相处',['共情理解','沟通表达','合作能力','冲突处理','关系经营'],['听到对方的感受并核实理解','表达自己的需求和界限','与他人分工并共同推进','处理分歧同时维护合理界限','主动维护自己重视的关系'],/倾听|沟通|协调|协商|理解对方|合作|协作|分歧|冲突|陪伴|关系/]
].map(([code,name,label,parts,hints,match])=>({code,name,label,parts,hints,match}));
const kinds=['个人事实','价值偏好','人生方向','行为规律','重要约定','历史经验'];
const signs=[
 [0,'只记事实，暂不判断'],[3,'1–4 · 多次相反，影响明显'],[7,'5–8 · 有意识，常做不到'],
 [11,'9–12 · 熟悉条件下做到'],[15,'13–16 · 换场景也较稳定'],[18,'17–19 · 明显压力下仍做到'],[20,'20 · 长期经受多种考验']
];
const scenes=['工作','学习','家庭','个人生活','运动','其他'];
const clean=x=>String(x??'').trim(), e=esc, compact=x=>clean(x).replace(/[\s,.!?。，！？；、]/g,'').toLowerCase();
const textKey=x=>compact(x).slice(0,500);
const list=x=>Array.isArray(x)?x:[];
const getAxis=k=>axes.find(x=>x.code===k);
const day=x=>validDay(x)&&x<=today();
const tier=n=>n===null?'待观察':['严重不足','薄弱','偏弱','基础','一般','良好','优秀','卓越','杰出','极致'][Math.ceil(n/10)-1];
const dateOf=d=>d.toISOString().slice(0,10);
const span=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000;
const tip=s=>'<p class="muted">'+e(s)+'</p>';
const button=(label,act,index='',cls='act')=>'<button type="button" class="'+cls+'" data-pt="'+act+'" data-key="'+e(index)+'">'+e(label)+'</button>';
const select=(name,label,items,val='')=>'<label>'+label+'<select name="'+name+'">'+items.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return '<option value="'+e(v)+'" '+(String(val)===String(v)?'selected':'')+'>'+e(t)+'</option>'}).join('')+'</select></label>';
const area=(name,label,val='',placeholder='',req=false)=>'<label>'+label+'<textarea name="'+name+'" rows="2" maxlength="1000" placeholder="'+e(placeholder)+'" '+(req?'required':'')+'>'+e(val)+'</textarea></label>';
const factStamp=x=>[x.date,x.text,x.state||''].join('|');
const codeOf=(x)=>axes.find(a=>a.match.test(x))?.code||'ACT';
const originalId=x=>x.sourceId||'self:'+textKey(x.text);
function sources(s=S){
 const items=new Map();
 const add=(id,name,raw,date,stale=false,state='')=>{
  if(!id||!day(date)||!clean(raw)||items.has(id))return;
  items.set(id,{id,name:clean(name),text:clean(raw).slice(0,1000),date,stale:!!stale,state:String(state)});
 };
 for(const x of window.Flow?.sources?.(s)||[])add(x.id,x.name,x.text,x.date,x.stale,x.type+":"+x.version);
 for(const t of s.tasks)for(const v of list(t.events))if(!v.sourceId)add('action:'+t.id+':'+v.id,'行动 · '+t.name,v.text,v.date,v.valid===false,v.meters??'');
 for(const x of s.notes)add('note:'+x.id,'人生纪事',x.text,x.date);
 for(const x of s.attrs)if(!x.sourceId)add('attr:'+x.id,'测评 · '+x.name,x.name+' '+x.value+x.unit+'　'+x.source,x.date,x.type==='无效',x.type);
 for(const x of s.awards)if(!x.sourceId)add('award:'+x.id,'成就 · '+x.name,x.evidence,x.date,x.void||x.review);
 for(const x of list(s.proofs))if(!x.sourceId)add('proof:'+x.id,x.title,x.text,x.date,x.void);
 return items;
}
function valid(s){
 const unique=arr=>Array.isArray(arr)&&arr.every(x=>isObj(x)&&typeof x.id==='string'&&x.id)&&new Set(arr.map(x=>x.id)).size===arr.length;
 const texts=(v,keys)=>keys.every(k=>typeof v[k]==='string');
 const fields=v=>isObj(v)&&getAxis(v.code)&&scenes.includes(v.scene)&&validDay(v.date)&&texts(v,['text','reason','doubt','sourceId','sourceName','stamp','challenge'])&&!!clean(v.text)&&Array.isArray(v.scores)&&v.scores.length===5&&v.scores.every(k=>Number.isInteger(k)&&k>=0&&k<=20)&&validDay(v.saved);
 return (s.observations===undefined||unique(s.observations)&&s.observations.every(x=>fields(x)&&Array.isArray(x.past)&&x.past.every(fields)))&&
 (s.reflections===undefined||unique(s.reflections)&&s.reflections.every(x=>validDay(x.date)&&validDay(x.start)&&['week','month','year'].includes(x.unit)&&texts(x,['fact','change','next'])));
}
function classify(s=S){
 const src=sources(s),seen=new Set(),words=new Set();
 return list(s.observations).slice().reverse().map(v=>{
  const ref=src.get(v.sourceId),mark=v.code+'|'+originalId(v),word=v.code+'|'+textKey(v.text);
  const why=v.challenge?'本人有异议':v.sourceId&&(!ref||ref.stale||v.stamp!==factStamp(ref))?'来源有变化':seen.has(mark)||words.has(word)?'重复依据':'';
  if(!why){seen.add(mark);words.add(word)}
  return {...v,why}
 });
}
function summary(s=S,all=classify(s)){
 return axes.map(a=>{
   const notes=all.filter(x=>x.code===a.code);
   const active=notes.filter(x=>!x.why&&x.scores.some(Boolean));
   const parts=a.parts.map((name,i)=>{
    const sample=active.map(x=>x.scores[i]).filter(Boolean);
    return {name,n:sample.length,value:sample.length?sample.reduce((t,v)=>t+v,0)/sample.length:null}
   });
   const done=parts.filter(t=>t.n),n=done.length;
   const score=n<3?null:Math.round(done.reduce((t,v)=>t+v.value,0)*5/n);
   const dates=[...new Set(active.map(x=>x.date))].sort();
   const contexts=new Set(active.map(x=>x.scene));
   const confidence=active.length<1?'未知':dates.length<2||active.length<3?'低':active.length>=5&&contexts.size>=2&&span(dates[0],dates.at(-1))>=90?'高':'中';
   const compare=active.length>1?active.filter(x=>x.scene===active[0].scene).sort((x,y)=>y.date.localeCompare(x.date)):[];
   let delta='';
   if(compare.length>1){
    const [z,y]=compare;
    const matches=z.scores.filter((x,i)=>x&&y.scores[i]);
    if(matches.length&&z.date!==y.date){
     const diffs=z.scores.map((x,i)=>x&&y.scores[i]?x-y.scores[i]:0);
     const changed=z.scores.some((x,i)=>Boolean(x)!==Boolean(y.scores[i]));
     delta=changed?'两次观察的覆盖项不同，补充资料本身不代表进步。':
       z.scene+' · '+y.date+' 至 '+z.date+'，两次观察有 '+matches.length+' 项可比，'+diffs.filter(x=>x>0).length+' 项较高、'+diffs.filter(x=>x<0).length+' 项较低。仅比较这两次记录。';
    }
   }
   const hi=done.slice().sort((a,b)=>b.value-a.value)[0];
   const lo=done.slice().sort((a,b)=>a.value-b.value)[0];
   const need=parts.find(v=>!v.n)||lo;
   const message=!active.length?'我还没有足够的依据。可以先说说最近发生的一件具体小事。':
     (hi.value>=13?'「'+hi.name+'」是目前较突出的表现。':'已观察到「'+hi.name+'」的具体表现。')+
     (lo.value<9?'「'+lo.name+'」曾遇到阻力，可以再看看当时的条件。':'')+
     (contexts.size===1?'当前只涉及'+active[0].scene+'，其他场景还需观察。':'');
   return {...a,parts,notes,active,n,score,confidence,message,delta,focus:a.hints[need?parts.indexOf(need):0]};
 })
}
function overview(rows=summary()){
 const rated=rows.filter(r=>r.score!==null).sort((a,b)=>b.score-a.score);
 const review=rows.reduce((t,r)=>t+r.notes.filter(x=>x.why).length,0);
 const lead=rated.length?'目前有依据的 '+rated.length+' 项中，'+rated[0].name+'的观察分为 '+rated[0].score+'，把握程度'+rated[0].confidence+'。':'目前没有覆盖至少三项的维度。我会先保留具体经历，等有足够依据再打分。';
 const weak=rated.filter(a=>a.n===5&&a.confidence!=='低'&&a.score<60).at(-1);
 const extra=weak?'可继续观察'+weak.name+'，例如'+weak.focus+'。':'';
 return lead+extra+(review?'有 '+review+' 条观察需要复核。':'');
}
function tabs(tab){
 return '<div role="group" class="pc-tabs" aria-label="精灵面板">'+[['chat','对话'],['portrait','她眼中的我'],['memory','长期记忆'],['review','周期复盘']].map(([key,label])=>'<button type="button" data-pt="tab" data-key="'+key+'" aria-pressed="'+(tab===key)+'">'+label+'</button>').join('')+'</div>'
}
function go(tab='portrait',key){
 if(tab==='chat'){openPanel('小辰怡');return}
 if(lastPanel!=='小辰怡'||!overlay.open)openPanel('画像');
 show(tab,key);
}
function nav(b){
 if(b.dataset.key==='chat'&&$('#askLan'))return;
 go(b.dataset.key)
}
function mount(tab,html,click,form){
 $('#panelTitle').textContent=spiritName();
 page.restoreDesk=()=>show(tab);
 page.innerHTML=tabs(tab)+'<section class="pc-stage">'+html+'</section>';
 $('.sheet').scrollTop=0;
 page.querySelectorAll('[data-pt="back"],[data-pt="cancel"]').forEach(b=>b.dataset.deskBack='');
 page.onclick=ev=>{
  const b=ev.target.closest('button[data-pt]');if(!b)return;
  if(b.dataset.pt==='tab')nav(b);
  else click?.(b.dataset.pt,b.dataset.key,b)
 };
 page.onsubmit=ev=>{
  ev.preventDefault();const d=Object.fromEntries([...new FormData(ev.target)].map(([k,v])=>[k,clean(v)]));
  form?.(d,ev.target)
 };
 page.onchange=page.oninput=null;
}
function chart(rows,key){
 const polar=(i,r)=>[50+Math.sin(i*Math.PI/4)*r,50-Math.cos(i*Math.PI/4)*r].map(x=>+x.toFixed(2));
 const at=i=>polar(i,32*rows[i].score/100);
 const active=rows.findIndex(x=>x.code===key);
 let svg='<svg viewBox="0 0 100 100" aria-hidden="true">';
 for(let n=5;n>=1;n--)svg+='<polygon fill="currentColor" fill-opacity=".028" stroke="currentColor" stroke-opacity=".4" stroke-width=".27" points="'+rows.map((x,i)=>polar(i,6.4*n).join(',')).join(' ')+'"/>';
 rows.forEach((x,i)=>{const [a,b]=polar(i,32);svg+='<path d="M50 50 L'+a+' '+b+'" stroke="'+(active===i?'var(--gold)':'currentColor')+'" stroke-width="'+(active===i?.54:.25)+'" opacity=".7"/>'});
 if(rows.every(x=>x.n>=3))svg+='<polygon points="'+rows.map((r,i)=>at(i).join(',')).join(' ')+'" fill="var(--jade)" fill-opacity=".21"/>';
 rows.forEach(({score,n},i)=>{
  if(score===null)return;
  const [a,b]=at(i),j=(i+1)%8;
  if(rows[j].score!==null)svg+='<path d="M'+a+' '+b+' L'+at(j).join(' ')+'" stroke="var(--jade)" stroke-width=".7"/>';
  svg+='<circle cx="'+a+'" cy="'+b+'" r="1.48" fill="'+(n===5?'var(--jade)':'var(--ink)')+'" stroke="var(--jade)" stroke-width=".7"/>';
 });
 return '<div class="pc-orbit" role="group" aria-label="认知八维，选择维度">'+svg+'</svg>'+rows.map((x,i)=>{
  const [a,b]=polar(i,i%2?43:42);
  return '<button type="button" class="pc-node" data-pt="axis" aria-pressed="'+(i===active)+'" data-key="'+x.code+'" style="left:'+a+'%;top:'+b+'%"><span>'+x.name+'</span><b>'+(x.score===null?'—':x.score+(S.baseline||x.n===5?'':'*'))+'</b></button>'
 }).join('')+'</div>'
}
const guide='<details><summary>评分逻辑与把握程度</summary>'+tip('每个维度有 5 个观察项，每项 1 至 20 分。先记录事实，选取相符的表现，保存前可以修正建议值。')+
 '<ul>'+signs.slice(1).map(([v,x])=>'<li>'+x+'，参考 '+v+' 分</li>').join('')+'</ul>'+
 tip('同一事件在同一维度只算一次。每项取有效独立事件的均值。覆盖不足 3 项留空，3 至 4 项按已知均值乘 5 暂估，5 项相加。最后取整，不计算八维总分。')+
 tip('1 至 2 次或证据都在同一天，把握低。至少 3 次且涉及 2 天，把握中。至少 5 次、跨 2 类场景且跨度 90 天以上，把握高。把握仅反映样本覆盖，不能证明判断一定准确。')+
 tip('认知等级按每 10 分一档，从 1 分起依次为严重不足、薄弱、偏弱、基础、一般、良好、优秀、卓越、杰出、极致。与人物测评等级分开。')+
 tip('主动休息不自动扣分。你可以纠正事实、保留异议或移除观察。精灵的判断只用于反馈，不影响战力、成就、称号与境界。')+'</details>';
function scoreLine(v){
 return v.scores.map((n,i)=>n?getAxis(v.code).parts[i]+' '+n:'').filter(Boolean).join(' · ')||'仅记事实'
}
function trail(v){
 return '<div class="pc-trail"><b>'+e(v.saved)+'　'+e(v.change||'初次记录')+'</b><p>'+e(v.text)+'</p>'+tip(scoreLine(v))+
 (v.reason?tip('依据　'+v.reason):'')+(v.doubt?tip('其他解释　'+v.doubt):'')+(v.challenge?tip('异议　'+v.challenge):'')+'</div>'
}
function record(x,i){
 return '<article class="card pc-note"><div class="pc-meta">'+e([x.date,x.scene,x.sourceName].filter(Boolean).join('　'))+'</div>'+
 (x.why?'<span class="pill">'+e(x.why)+' · 暂停计分</span>':'')+'<p>'+e(x.text)+'</p>'+tip(scoreLine(x))+
 (x.reason?'<p class="l-reason"><b>判断依据</b>　'+e(x.reason)+'</p>':'')+(x.doubt?tip('其他解释　'+x.doubt):'')+(x.challenge?tip('本人异议　'+x.challenge):'')+
 (x.past.length?'<details><summary>修订记录 · '+x.past.length+'</summary>'+trail(x)+x.past.slice().reverse().map(trail).join('')+'</details>':'')+
 '<div class="pc-links">'+button('更正与复核','edit',i,'actionlink')+button(x.challenge?'修改异议':'有不同看法','challenge',i,'actionlink')+button('移除','remove',i,'danger')+'</div></article>'
}
// Future topic under the eight-axis portrait. No score, save field or unlock action.
const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/></svg>';
const choiceLink='<button type="button" data-pt="autonomy" class="pc-choice-link" aria-label="人生自主度，待开启，查看拓展说明">'+lock+'<strong>人生自主度</strong><span>待开启</span><b aria-hidden="true">›</b></button>';
function autonomy(code,scrollY=0){
 const topics=[
  ['身体与精力','想休息时能停下来吗？想运动时还有精力吗？','<path d="M2 12h5l3-8 4 16 3-8h5"/>'],
  ['时间安排','这周有没有一个晚上，能由自己决定怎么过？','<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'],
  ['谋生选择','能拒绝不合适的工作，或换一种方式谋生吗？','<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18M12 11v3"/>']
 ];
 const list=topics.map(([name,prompt,icon])=>'<li><svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg><div><strong>'+name+'</strong><p>'+prompt+'</p></div></li>').join('');
 mount('portrait','<article class="pc-choice">'+button('‹ 返回八维认知','back','','actionlink')+
  '<div class="pc-choice-banner"><div class="pc-choice-tag">八维认知 · 拓展主线</div><div class="pc-choice-title"><h3 tabindex="-1">人生自主度</h3><span>'+lock+'待开启</span></div>'+
  '<div class="pc-choice-voice"><span class="petFace" aria-hidden="true"></span><p>“你想过的生活里，有多少事是你自己能决定的？”</p></div></div>'+
  '<h4>以后想和你一起回看的事</h4><ul>'+list+'</ul>'+
  '<footer><h4>为什么先不打分？</h4><p>同样是空出两小时，可能是主动留给家人，也可能是累得只能休息。只看时长，很难知道你有多少选择。</p>'+
  '<p>你可以和我聊一次真实的取舍。我们先从自知力、判断力、行动力等维度回看，不另计分，也不影响境界或战力。</p></footer></article>',
  k=>{
   if(k!=='back')return;
   portrait(code);
   $('.sheet').scrollTop=scrollY;
   page.querySelector('[data-pt=autonomy]')?.focus({preventScroll:!!code})
  });
 page.restoreDesk=()=>autonomy(code,scrollY);
 page.querySelector('.pc-choice h3').focus({preventScroll:true})
}
function portrait(key){
 const rows=summary(),a=rows.find(x=>x.code===key)||rows.find(x=>x.notes.some(v=>v.why))||rows.find(x=>x.notes.length)||rows[0];
 const options=sources();
 const lead=[...options.values()].reverse().filter(x=>!x.stale&&!rows.some(r=>r.notes.some(n=>x.id===n.sourceId))).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const score=a.score===null?'待观察':a.score+' <small>/ 100'+(S.baseline||a.n===5?'':' · 暂估')+'</small>';
 const hint=lead?'<div class="pc-lead"><span class="petFace"></span><div><b>从最近的记录开始</b>'+tip(lead.name+' · '+lead.text.slice(0,42))+'</div>'+button('用这条记录观察','source',lead.id)+'</div>':'';
 const fits=a.parts.map((v,i)=>'<button type="button" data-pt="part" data-key="'+i+'" class="pc-part" aria-label="'+v.name+'，'+(v.n?v.n+' 条依据':'待观察')+'，添加观察"><span>'+v.name+'</span><span class="pc-track"><i style="width:'+(v.value||0)*5+'%"></i></span><strong>'+(v.n?+v.value.toFixed(1):'—')+'</strong></button>').join('');
 mount('portrait','<div class="pc-split"><div>'+chart(rows,a.code)+'<div class="pc-meta pc-center" >'+(S.baseline?'点维度查看评分依据':'— 待观察　* 暂估　·　点维度查看依据')+'</div>'+choiceLink+'</div><div class="card pc-detail"><div class="row"><h3>'+a.name+' <small>'+a.code+'</small></h3><strong class="pc-score">'+score+'</strong></div><div class="pc-meta">覆盖 '+a.n+' / 5　·　把握'+a.confidence+'　·　'+(a.score!==null?'Lv.'+Math.ceil(a.score/10)+' '+tier(a.score):'每项 20 分')+'</div><div class="pc-parts">'+fits+'</div><p>'+e(a.message)+'</p>'+tip('下次观察　'+a.focus)+'<div class="actions">'+button('＋ 记录观察','add','','act chosen')+'</div></div></div>'+hint+
   '<div class="pc-head"><h4>'+a.name+' · 观察依据</h4><span class="pill">'+a.active.length+' 条参与评分</span></div>'+(a.delta?tip(a.delta):'')+'<div class="stack">'+(a.notes.map(record).join('')||tip('还没有确认过的观察。只写下愿意保留的内容，不会保存聊天全文。'))+'</div>'+guide,
   (k,v,b)=>{
    const x=a.notes[v];
    if(k==='autonomy')return autonomy(a.code,$('.sheet').scrollTop);
    if(k==='axis')portrait(v);
    if(k==='part')observe({code:a.code,part:+v});
    if(k==='source')observe({sourceId:v});
    if(k==='add')observe({code:a.code});
    if(k==='edit')observe({id:x.id});
    if(k==='challenge')challenge(x);
    if(k==='remove'&&confirm('移除这条观察及其修订记录？将清除本档回退副本，原始事件另行保留。')){
     if(commit('移除一条精灵观察',d=>{d.observations=d.observations.filter(z=>z.id!==x.id)},'',today(),true)){Spirit.reset();portrait(a.code);notice('已移除并重新计算')}
    }
 });
 page.restoreDesk=()=>portrait(a.code);
}
function challenge(x){
 mount('portrait','<form class="stack"><h3>保留不同的看法</h3><div class="card">'+tip(x.text)+tip(scoreLine(x))+'</div>'+area('reason','我的补充',x.challenge,'当时有哪些情况被忽略了？',true)+tip('提交后，这条观察暂停计分。更正并重新确认后才恢复。')+'<div class="actions">'+button('返回','back')+'<button class="act chosen">提交异议</button></div></form>',
  ()=>portrait(x.code),v=>{
   if(!v.reason||v.reason===x.challenge)return notice('请写下新的看法');
   if(commit('保留一条画像异议',d=>{const row=d.observations.find(z=>z.id===x.id),{past,...old}=row;past.push(old);Object.assign(row,{challenge:v.reason,saved:today(),change:'提出异议'})})){
    Spirit.reset();portrait(x.code);notice('已暂停这条观察的评分')
   }
 });
}
function observe(seed={}){
 if(lastPanel!=='小辰怡'||!overlay.open)openPanel('画像');
 const backFromNote=$('#askLan')?()=>openPanel('小辰怡'):page.querySelector('.pc-stage')?page.restoreDesk:null;
 const old=list(S.observations).find(x=>x.id===seed.id),all=sources();
 const ref=all.get(old?.sourceId||seed.sourceId),current=ref&&!ref.stale?ref:null;
 const fresh=old&&current&&old.stamp!==factStamp(current);
 const content=fresh?current.text:old?.text||current?.text||clean(seed.text).slice(0,1000);
 const code=old?.code||getAxis(seed.code)?.code||codeOf(content);
 const date=current?.date||old?.date||(day(seed.date)?seed.date:today());
 const records=[...all.values()].filter(v=>!v.stale).sort((a,b)=>b.date.localeCompare(a.date));
 const choices=[['','自己描述'],...records.map(v=>[v.id,v.date+' · '+v.name+' · '+v.text.slice(0,22)])];
 const r=old?.reason||'';
 const scores=old?.scores||[0,0,0,0,0];
 const changed=old?.sourceId&&!current;
 mount('portrait','<form class="stack" id="pc-form"><div><h3>'+(old?'更正与复核':'写下一条观察')+'</h3>'+tip('把实际发生的事与精灵的看法分开。只有你确认的文字才会进入画像。')+'</div>'+
  (changed?'<p class="warning">来源已失效。请重新关联有效记录，或另写观察。</p>':'')+
  (fresh?'<p class="warning">原始记录已改动。下方已载入最新内容，请复核原判断。</p>':'')+
  select('ref','观察来源',choices,current?.id||'')+
  '<div class="grid2"><label>发生日期<input type="date" name="date" value="'+date+'" max="'+today()+'" required></label>'+select('scene','当时的场景',scenes,old?.scene||seed.scene||'个人生活')+'</div>'+
  area('text','发生了什么',content,'描述自己采取的行动、当时条件和实际结果',true)+
  select('axis','观察维度',axes.map(a=>[a.code,a.name+' · '+a.label]),code)+
  '<div id="pc-prompts"></div>'+area('reason','评分依据',r,'哪些行为支持这个判断？有评分时需填写')+area('doubt','其他解释或反例',old?.doubt,'例如时间、精力、客观限制，或刻意休息')+
  (old?area('change','这次为什么修改？','','说明更正原因，或记录为何恢复评分',true):'')+
  '<div class="actions">'+button('取消','back')+'<button class="act chosen">'+(old?'确认修订':'确认观察')+'</button></div></form>'+guide,
  (k,v)=>{
   if(k==='back'){if(backFromNote)backFromNote();else portrait(code)}
   if(k==='suggest')suggest();
   if(k==='duplicate')observe({id:v});
  },save);
 const form=$('#pc-form'),f=form.elements;
 const checkDate=()=>{f.date.readOnly=!!f.ref.value};checkDate();
 const labels=[0,...Array.from({length:20},(_,i)=>i+1)].map(x=>[x,x?x+' 分 · '+(x<=4?'反复受阻':x<=8?'时有困难':x<=12?'日常可做':x<=16?'稳定表现':x<=19?'承压做到':'长期验证'):'待观察']);
 function prompts(preset){
  const a=getAxis(f.axis.value);
  $('#pc-prompts').innerHTML='<div class="pc-nudge">'+button('精灵试评','suggest')+'<span class="muted">只选有事实依据的项。其他留空。</span></div><div class="card pc-sheet">'+a.parts.map((n,i)=>select('item'+i,'<b>'+n+'</b><small>'+a.hints[i]+'</small>',labels,preset?.[i]||0)).join('')+'</div><div class="pc-meta" id="pc-live" aria-live="polite"></div>';
  preview()
 }
 function preview(){
  const a=getAxis(f.axis.value),n=values().filter(Boolean).length;
  $('#pc-live').textContent='这条观察涉及 '+n+' 项 · '+(n?'请核对事实与评分依据。':'可只保存事实，不自动加分或扣分。');
  f.reason.required=!!n;
 }
 const values=()=>[0,1,2,3,4].map(i=>+f['item'+i].value);
 function suggest(){
   const a=getAxis(f.axis.value),txt=clean(f.text.value);
   if(!txt)return notice('先写下实际经历');
   const patterns=[
    [/擅长|优势/,/短板|局限|不足/,/意识到.*(情绪|焦虑|担心|累)/,/真正想|内心.*需要/,/反省|意识到自己/],
    [/质疑|独立判断/,/核实|查证/,/分析.*原因/,/风险|预判/,/取舍|权衡/],
    [/克制|抵制/,/延迟满足/,/按计划/,/冷静|平静下来/,/养成.*习惯/],
    [/主动/,/开始|第一步/,/制订|拆解|按计划/,/推进|排除/,/验收通过|交付|提交|完成|已核对/],
    [/求助|克服/,/坚持/,/受挫后|面对失败/,/重新开始|重拾/,/吸取教训|失败后改/],
    [/追问|探索/,/自学|学习|研究/,/尝试改进/,/挑战/,/主动/],
    [/倾听|不同意见/,/修正|改变观点/,/适应/,/调整|换了/,/复盘|改进/],
    [/倾听|理解对方/,/表达|沟通/,/协作|合作/,/协商|协调/,/陪伴|联系/]
   ];
   const hits=patterns[axes.indexOf(a)].flatMap((x,i)=>x.test(txt)?[i]:[]);
   const note=$('#pc-live');
   if(!hits.length||/不|没|未|放弃|无法|如果|计划要|希望|将会|想要|打算|假如|准备|应该|[?？]/.test(txt)){
    note.textContent='我还无法确定实际表现。可以补充你亲自做了什么，或先只记事实。';return
   }
   const existing=summary().find(x=>x.code===a.code).active.filter(x=>x.id!==old?.id&&(!f.ref.value||x.sourceId!==f.ref.value)&&textKey(x.text)!==textKey(txt));
   const suggested=hits.filter(i=>!values()[i]);
   for(const i of suggested){
    const matching=existing.filter(x=>x.scores[i]>=9);
    const repeated=matching.some(x=>x.scene!==f.scene.value&&x.date!==f.date.value)&&matching.length>=2;
    f['item'+i].value=repeated?'15':'11'
   }
   const names=hits.map(i=>a.parts[i]).join('、');
   if(!f.reason.value.trim())f.reason.value='这次「'+txt.slice(0,64)+'」让我注意到'+names+'。还要结合其他场景核实。';
   preview();note.textContent='从措辞看，值得核对「'+names+'」。单次暂建议 11 分，另有两次且跨场景可建议 15 分。请核实每一项。'
 }
 prompts(scores);
 if(Number.isInteger(seed.part))f['item'+seed.part]?.focus();
 f.axis.onchange=()=>{prompts(f.axis.value===old?.code?scores:null);f.reason.value=f.axis.value===old?.code?r:''};
 f.ref.onchange=()=>{
   const ref=all.get(f.ref.value);checkDate();f.text.value=ref?.text||'';f.date.value=ref?.date||today();
   if(!old&&!seed.code)f.axis.value=codeOf(f.text.value);
   prompts(null);f.reason.value=''
 };
 form.onchange=ev=>{if(ev.target.name?.startsWith('item'))preview()};
 function save(d){
   if(!d.text||!day(d.date)||old&&!d.change)return notice('请补充事实、日期和修订依据');
   if(values().some(Boolean)&&!d.reason)return notice('有评分时，请说明依据');
   const ref=all.get(d.ref);if(changed&&!ref)return notice('请关联一份有效的来源');
   const entry={id:old?.id||uid(),code:d.axis,text:d.text,date:ref?.date||d.date,scene:d.scene,sourceId:ref?.id||'',sourceName:ref?.name||'本人自述',stamp:ref?factStamp(ref):'',scores:values(),reason:d.reason,doubt:d.doubt,challenge:'',saved:today(),change:d.change||''};
   const repeated=list(S.observations).find(x=>x.id!==entry.id&&x.code===entry.code&&(originalId(x)===originalId(entry)||textKey(x.text)===textKey(entry.text)));
   if(repeated){
    $('#pc-live').innerHTML='这件事已经记过。'+button('复核原观察','duplicate',repeated.id,'actionlink');
    $('#pc-live').scrollIntoView({block:'center'});return
   }
   if(commit(old?'修订精灵观察':'确认精灵观察',draft=>{
    const records=draft.observations??=[];
    let past=[];
    if(old){
     const {past:prev,...v}=records.splice(records.findIndex(x=>x.id===old.id),1)[0];past=prev.concat(v)
    }
    records.push({...entry,past})
   },'',entry.date)){
    Spirit.reset();portrait(entry.code);notice(old?'已重新核对观察':'已记录，战力不受影响')
   }
 }
}
function memory(idx=-1){
 const x=S.memories[idx];
 const groups=kinds.map(kind=>{
   const records=S.memories.map((v,i)=>({...v,i})).reverse().filter(v=>(kinds.includes(v.kind)?v.kind:'价值偏好')===kind);
   return '<details '+(records.length?'open':'')+'><summary>'+kind+' · '+records.length+'</summary>'+records.map(v=>'<div class="pc-trail"><p>'+e(v.text)+'</p><div class="pc-links">'+tip(v.date)+button('编辑','edit',v.i,'actionlink')+button('移除','remove',v.i,'danger')+'</div></div>').join('')+(records.length?'':tip('尚未确认相关记忆'))+'</details>'
 }).join('');
 mount('memory','<form class="card stack" id="pc-memory"><h3>'+(x?'更正一条记忆':'精灵的长期记忆')+'</h3>'+tip('只保留你确认的内容，供后续建议参考。短期变化可在资源面板单独记录。')+select('kind','类别',kinds,x?.kind||kinds[1])+area('text','记住这件事',x?.text,'希望精灵记住的偏好或约定',true)+'<div class="actions">'+(x?button('取消','cancel'):'')+'<button class="act chosen">'+(x?'确认更正':'请精灵记住')+'</button></div></form>'+groups,
  (k,v)=>{
   if(k==='edit')memory(+v);
   if(k==='cancel')memory();
   if(k==='remove'&&confirm('移除记忆并清除这份档案的回退副本？手动备份和其他独立记录不受影响。')){
    if(commit('移除一条长期记忆',d=>d.memories.splice(+v,1),'',today(),true)){Spirit.reset();memory();notice('已移除')}
   }
  },d=>{
   if(!d.text)return notice('请写下真实内容');
   if(S.memories.some((v,i)=>idx!==i&&textKey(v.text)===textKey(d.text)))return notice('这条已经记下了');
   if(commit(x?'更正一条长期记忆':'确认一条长期记忆',v=>{
    const row={id:x?.id||uid(),kind:d.kind,text:d.text,date:today()};
    if(x)v.memories[idx]=row;else v.memories.push(row)
   })){Spirit.reset();memory();notice('记住啦')}
  });
}
const modes={week:'周',month:'月',year:'年'};
function range(unit,date){
 const d=new Date(date+'T00:00:00Z');
 if(unit==='week')d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 else if(unit==='month')d.setUTCDate(1);
 else d.setUTCMonth(0,1);
 const start=dateOf(d);
 d.setUTCDate(d.getUTCDate()-1);
 const previous=dateOf(d);
 d.setUTCDate(d.getUTCDate()+1);
 if(unit==='week')d.setUTCDate(d.getUTCDate()+7);
 else if(unit==='month')d.setUTCMonth(d.getUTCMonth()+1);
 else d.setUTCFullYear(d.getUTCFullYear()+1);
 const next=dateOf(d);d.setUTCDate(d.getUTCDate()-1);
 return {start,previous,next,end:dateOf(d)}
}
function review(unit='week',date=today()){
 const {start,end,previous,next}=range(unit,date);
 const inRange=x=>x.date>=start&&x.date<=end&&x.date<=today();
 const facts=[...sources().values()].filter(x=>inRange(x)&&!x.stale).sort((a,b)=>b.date.localeCompare(a.date));
 const checks=S.tasks.flatMap(t=>[...new Map(list(t.reviews).map(r=>[r.key,r])).values()].filter(r=>!r.stale&&inRange(r)).map(r=>({...r,name:t.name})));
 const count=k=>checks.filter(r=>r[k]==='达成').length;
 const updates=classify().filter(r=>!r.why&&r.saved>=start&&r.saved<=end);
 const label=modes[unit]+'复盘',past=list(S.reflections).slice().reverse();
 const saved=past.find(x=>x.unit===unit&&x.start===start);
 const obstacle=checks.find(r=>r.task==='达成'&&r.benefit!=='达成');
 const question={week:'哪件事值得保留？下周先做什么？',month:'原来的问题改善了吗？哪些做法值得换一换？',year:'这一年的进步与愿景一致吗？下一年最重要的方向是什么？'}[unit];
 const advice=obstacle?'「'+obstacle.name+'」已交付，收益仍是'+obstacle.benefit+'。先核对真实变化，再决定是否继续投入。':
  !facts.length&&!checks.length?'这段时间没有可核对的行动或复盘。可以先回忆一件确实发生的事，空白不会扣分。':
  !checks.length?'已有实际记录，还缺验收。挑一件看得出变化的事，核对原本希望解决的问题。':
  checks.some(r=>r.goal==='未达成')?'有目标还未达到。先调整一次做法，再用相同标准比较结果。':'从一项已经核验的结果出发，看看下次可以保留哪一步。';
 const modeButtons=Object.entries(modes).map(([u,n])=>'<button type="button" class="act" data-pt="mode" data-key="'+u+'" aria-pressed="'+(unit===u)+'">'+n+'复盘</button>').join('');
 const history=past.map((x,i)=>'<div class="pc-trail">'+button(x.start+' · '+modes[x.unit]+'复盘','history',i,'actionlink')+'<p>'+e(x.fact)+'</p>'+tip(x.change)+tip('下一步　'+x.next)+'</div>').join('');
 const logs=facts.map(x=>'<div class="pc-trail"><span class="pc-meta">'+e(x.date+' · '+x.name)+'</span><p>'+e(x.text)+'</p>'+button('作为观察依据','observe',x.id,'actionlink')+'</div>').join('');
 const lines=checks.map(r=>'<p>'+e(r.name+' · 交付'+r.task+' / 目标'+r.goal+' / 收益'+r.benefit+' / 成长'+(r.growth||'待核实'))+'</p>').join('');
 const vision=Quest.pathInfo?.()?.vision;
 mount('review','<div class="actions compact">'+modeButtons+'</div><div class="pc-period">'+button('‹ 上期','prev')+'<strong>'+start+' 至 '+end+'</strong>'+(next<=today()?button('下期 ›','next'):'<span class="pill">本期</span>')+'</div>'+
  '<section class="card"><h3>'+label+' · 精灵的回看</h3>'+tip('验收 '+checks.length+' 项　交付达成 '+count('task')+'　目标达成 '+count('goal')+'　收益达成 '+count('benefit'))+
  '<p>'+e(advice)+'</p>'+((unit!=='week'&&vision)?tip('当前愿景　'+vision.slice(0,180)):'')+tip('本期确认或修订 '+updates.length+' 条有效观察。'+question)+'</section>'+
  '<details><summary>查看依据 · '+facts.length+' 条记录 / '+checks.length+' 项验收</summary>'+lines+logs+'</details>'+
  '<form id="pc-review" class="stack">'+area('fact','实际发生了什么',saved?.fact,'用一个事实或结果来描述',true)+area('change','我的收获与阻力',saved?.change,'包括仍无法判断的事')+area('next','下一个选择',saved?.next,'继续、调整、暂停，或先休息',true)+'<div class="actions">'+button('查看任务 ›','tasks')+'<button class="act chosen">'+(saved?'保存新版复盘':'保存'+label)+'</button></div></form>'+
  '<details><summary>历史复盘 · '+past.length+'</summary>'+history+'</details>',
  (k,v)=>{
   if(k==='mode'&&v!==unit)review(v);
   if(k==='prev')review(unit,previous);
   if(k==='next'&&next<=today())review(unit,next);
   if(k==='history')review(past[v].unit,past[v].start);
   if(k==='observe')observe({sourceId:v});
   if(k==='tasks')openPanel('任务');
  },d=>{
   if(!d.fact||!d.next)return notice('请记录实际情况和下一步选择');
   if(saved&&['fact','change','next'].every(k=>saved[k]===d[k]))return notice('本期已经保存过这次复盘');
   if(commit(spiritName()+' · '+label,s=>(s.reflections??=[]).push({id:uid(),date:today(),start,unit,...d}))){
    review(unit,date);notice('复盘已保存，可以在历史记录中查看')
   }
  });
 page.restoreDesk=()=>review(unit,date);
}
function show(tab='portrait',key){
 if(tab==='autonomy')autonomy();
 else if(tab==='memory')memory();
 else if(['review','week','month','year'].includes(tab))review(tab==='review'?'week':tab);
 else portrait(key)
}
return {show,go,observe,valid,summary,sources,overview,tabs,nav,axes};
})();
