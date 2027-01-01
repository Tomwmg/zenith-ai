// Daily use, assessment history and an opt-in, previewable local review.
window.Daybook=(()=>{
'use strict';
const e=x=>esc(x), rows=(s=S)=>s.daily||[];
const fields=[['sleep','昨晚睡眠','小时',24,.1],['pain','头痛强度','0–10',10,1],['energy','白天精力','1–5',5,1],['free','自主时间','分钟',1440,1]];
function valid(s){
 const a=rows(s);
 return (s.daily===undefined||Array.isArray(s.daily))&&a.every(d=>d&&validDay(d.date)&&typeof d.note==='string'&&d.note.length<=600&&fields.every(([k,,,m,t])=>d[k]==null||Number.isFinite(d[k])&&d[k]>=(k==='energy'?1:0)&&d[k]<=m&&(t!==1||Number.isInteger(d[k]))))&&new Set(a.map(d=>d.date)).size===a.length&&
 [s.resources,...s.resourceHistory].every(r=>(r.fundDates==null||typeof r.fundDates==='object'&&!Array.isArray(r.fundDates)&&Object.entries(r.fundDates).every(([k,v])=>['assets','cash','held','debt'].includes(k)&&validDay(v)&&v<=r.asof))&&(r.savingPlan==null||Number.isFinite(r.savingPlan)&&r.savingPlan>=0&&r.savingPlan<1e14)&&(r.windowText==null||typeof r.windowText==='string'&&r.windowText.length<=320))
}
const clean=n=>Number(n.toFixed(1));
const entrance=()=>'<div class="actions db-actions">'+btn('写日记','日记')+btn('查看近七日','复盘')+btn('测评清单','清单')+'</div>';
const recorded=(d,include=false)=>[...fields.map(([k,l,u])=>d[k]==null?'':l+' '+d[k]+(k==='pain'?'/10':k==='energy'?'/5':u)),include&&d.note].filter(Boolean).join('　');
function edit(date=today(),draft=null){
 const todayEntry=date===today();
 const d=rows().find(v=>v.date===date)||{};
 const recent=rows().slice().sort((a,b)=>b.date.localeCompare(a.date));
 page.innerHTML='<div class="stack db-root"><div class="row"><h3>'+(todayEntry?'今天过得怎么样？':'回顾 '+e(date))+'</h3>'+btn('查看近七日','复盘')+'</div>'+
  '<form id="dayform" class="stack card"><label>记录日期<input name="date" type="date" value="'+e(date)+'" max="'+today()+'" required></label>'+
  '<div class="grid2">'+fields.map(([k,n,u,m,t])=>'<label>'+n+'（'+u+'）<input type="number" inputmode="'+(t===1?'numeric':'decimal')+'" min="'+(k==='energy'?1:0)+'" max="'+m+'" step="'+t+'" value="'+e(d[k])+'" placeholder="'+(k==='pain'?'无头痛填 0':k==='energy'?'1 很低，5 充沛':'可留空')+'" name="'+k+'"></label>').join('')+'</div>'+
  '<label>'+(todayEntry?'今天':'这天')+'发生了什么？<textarea name="note" rows="2" maxlength="600" placeholder="一句话也可以">'+e(d.note)+'</textarea></label>'+
  ''+(draft?'<p class="db-prefill">已按你的话填入'+fields.filter(([k])=>draft[k]!=null).map(([,l])=>l).join('、')+'。保存后才会更新日记。</p>':'')+'<p class="muted">填任意一项即可。同日再记可修改原记录，空白不算零。日记不会自动结算任务。</p><div class="actions"><button type="submit" class="act chosen">'+(d.date?'更新这一天':'保存这一天')+'</button><button type="button" class="act" id="day-cancel" data-leave-form>取消</button></div></form>'+
  (recent.length?'<h4>最近记录</h4>'+recent.map(x=>'<button class="card db-row" data-db-day="'+x.date+'"><strong>'+x.date+'</strong><span>'+e(recorded(x,true))+'</span><b>编辑 ›</b></button>').join(''):'')+'</div>';
 const f=$('#dayform');
 $('#day-cancel').onclick=()=>PanelDesk.back();
 page.restoreDesk=()=>edit(date);
 let dirty=false;
 const leave=()=>!dirty||confirm('放弃刚才未保存的修改，查看另一日？');
 f.oninput=()=>{
  dirty=[...f.elements].some(el=>el.name&&el.name!=='date'&&el.value!==el.defaultValue);
  if(dirty)$('#day-cancel').textContent='取消'
 };
 if(draft)for(const [key] of fields)if(draft[key]!=null){
  const el=f.elements[key];el.value=draft[key];el.dispatchEvent(new Event('input',{bubbles:true}));
 }
 f.elements.date.onchange=()=>{const v=f.elements.date.value;if(validDay(v)&&v<=today()&&leave())edit(v);else f.elements.date.value=date};
 $$('[data-db-day]').forEach(b=>b.onclick=()=>{if(leave())edit(b.dataset.dbDay)});
 f.onsubmit=ev=>{
  ev.preventDefault();
  const a=readForm(f);
  if(!validDay(a.date)||a.date!==date||date>today())return notice('请核对记录日期');
  for(const [k] of fields)a[k]=a[k]===''?null:Number(a[k]);
  if(!a.note&&!fields.some(([k])=>a[k]!=null))return notice('至少填一项');
  if(d.date&&d.note===a.note&&fields.every(([k])=>(d[k]??null)===a[k]))return notice('记录未变，已经保存过了');
  if(commit('日记 · '+date,s=>{s.daily=[...rows(s).filter(x=>x.date!==date),a]},'日记中可查看和更正。',date)){
   edit(date);$('#day-cancel').textContent='完成';notice('已保存 · '+date)
  }
 };
 $('.sheet').scrollTop=0
}
const week=(s=S)=>rows(s).filter(x=>x.date>=today(-6)&&x.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));
// Daily health summaries keep their own denominators. The calendar counts each
// local date once, even when an action also becomes a formal assessment.
// The seven-day calendar includes actual effort, even when the target was missed.
// A skill checked in several boxes on one day is a single assessed skill.
function skillTests(s){
 const library=new Map(Assess.library(s).map(k=>[k.id,k.name])),items=new Map();
 for(const sk of s.skills||[]){
  if(!library.has(sk.id))continue;
  const proofs=[...Object.values(sk.proof||{}),...(sk.steps03||[]).flatMap(t=>t.checks||[])];
  for(const p of proofs)if(p?.date)items.set(sk.id+'|'+p.date,{id:sk.id,name:library.get(sk.id),date:p.date})
 }
 return Array.from(items.values())
}
function activity(s=S){
 const days=Array.from({length:7},(_,i)=>({date:today(i-6),diary:false,actions:0,tests:0}));
 const dates=new Map(days.map(d=>[d.date,d])),seen=new Set();
 for(const d of week(s))if(dates.has(d.date))dates.get(d.date).diary=true;
 for(const t of s.tasks)if(!t.legacy)for(const v of t.events){
   const d=dates.get(v.date);if(!d)continue;
   const id=Flow.eventId(t,v);if(!seen.has(id)){d.actions++;if(t.swim||/游泳|泳程|健身|跑步|训练|攀岩|羽毛球|篮球/.test(t.name))d.tests++;seen.add(id)}
 }
 // Reclassified training counts as activity on its original date only.
 // It is intentionally absent from comparable measurements and records.
 const training=(s.attrs||[]).filter(r=>Attr29.oralState(r)==='training');
 for(const v of [...Assess.history(s),...training,...skillTests(s)]){
   const d=dates.get(v.date);if(d)d.tests++
 }
 const count=fn=>days.filter(fn).length;
 return {days,recorded:count(d=>d.diary||d.actions||d.tests),actions:count(d=>d.actions),tests:count(d=>d.tests),diary:count(d=>d.diary)}
}
function activityText(s=S){
 const w=activity(s);
 return '近七日已记录 '+w.recorded+' 天。任务行动 '+w.actions+' 天，训练与测评 '+w.tests+' 天，日记 '+w.diary+' 天。'
}
function roll(a){
 return fields.map(([k,l,u])=>{
  const v=a.map(x=>x[k]).filter(Number.isFinite),n=v.length;
  if(!n)return '';
  const sum=v.reduce((s,n)=>s+n,0);
  if(k==='pain')return '头痛 '+v.filter(x=>x>0).length+' / '+n+' 个记录日，最高 '+Math.max(...v)+'/10';
  if(k==='free')return '自主时间合计 '+sum+' 分钟（'+n+' 天）';
  return (k==='sleep'?'睡眠':'精力')+'平均 '+clean(sum/n)+(k==='sleep'?u:'/5')+'（'+n+' 天）'
 }).filter(Boolean)
}
function attributeLine(s=S){
 return Baseline.attrs(s).map(x=>x.name+' '+(x.needsRetest?'待复测':x.score==null?'—':Attr29.shown(x.score))).join('　')
}
function skillLine(s=S){
 return Baseline.skills(s).filter(x=>x.displayRank).map(x=>x.name+' '+x.displayRank+'阶'+Assess.scale().ranks[x.displayRank]).join('、')
}
function list(){
 const a=Baseline.attrs(S),sk=Baseline.skills(S).filter(x=>x.displayRank||x.review),r=S.resources;
 const checklist=a.filter(x=>!x.testsCount).length, count=sk.filter(x=>x.estimated||x.review).length;
 const pending=['reserve','cash','assets','debt','hours','workHours','earmarked','side'].filter(k=>r[k]==null);
 const one=(key,id,title,sub,value)=>'<button class="db-row card" data-db-'+key+'="'+e(id)+'"><strong>'+e(title)+'</strong><span>'+e(sub)+'</span><b>'+e(value)+' ›</b></button>';
 page.innerHTML='<div class="db-root stack"><div class="heroBand"><div><h3>测评与补充</h3><p>八维有记录 '+(8-checklist)+'/8　·　技能已核 '+sk.filter(x=>x.currentRank).length+'/'+sk.length+'　·　资源可补 '+pending.length+' 项</p></div></div>'+
 '<p class="muted">属性默认从 10 分开始。一项代表项目即可计分，同方向取最高。属性与技能分别核对，训练和个人纪录另存。</p>'+
 '<div class="row"><h4>八维属性</h4><button class="actionlink" data-panel="小辰怡">向精灵口述成绩 ›</button></div>'+
 '<div class="db-pairs">'+a.map(x=>one('attr',x.code,x.name,x.needsRetest?'待复测 · 旧参考分停用':x.count?'已定分 · '+x.count+' 个方向':x.testsCount?'有记录 · 查看成绩':'未实测',x.needsRetest?'复测':x.score==null?'去测':Attr29.shown(x.score)+'分')).join('')+'</div>'+
 '<details data-db-skills><summary>技能 · '+count+' 项可核对</summary>'+(sk.length?'':'<p class="muted">还没有已定级的技能，可在技能面板选择一门参加考核。</p>')+sk.map(x=>one('skill',x.id,x.name,x.linkReview&&x.currentRank?'高阶待核，显示已核等级':x.review?'记录有改动':x.estimated?'按经历或起点设置':'有考核记录',x.displayRank?x.displayRank+'阶':'复核')).join('')+'<button class="actionlink" data-panel="技能">查看全部技能 ›</button></details>'+
 '<details><summary>资源 · '+pending.length+' 项可补充</summary><p>'+pending.map(k=>resourceNames[k]).join('、')+'</p><p class="muted">无负债请填 0，金额或工时未知可留空。代存款只计一次。</p><button class="act" id="db-res">更新快照</button></details>'+
 (S.baseline?'<details><summary>查看当前值的依据</summary>'+[...a,...sk].filter(x=>x.estimated).map(x=>'<p><b>'+e(x.name)+'</b>　'+e(x.note)+'</p>').join('')+'</details>':'')+
 '<p class="muted">测完后告诉精灵日期、项目、成绩和单位，清单会自动更新。</p></div>';
 rememberSections();
 $$('[data-db-attr]').forEach(b=>b.onclick=()=>{openPanel('属性');Assess.detail(b.dataset.dbAttr)});
 $$('[data-db-skill]').forEach(b=>b.onclick=()=>{openPanel('技能');Assess.skillDetail(b.dataset.dbSkill)});
 $('#db-res').onclick=()=>{openPanel('资源');resources('edit')}
}
function review(){
 const s=S,a=week(s),p=Rank.power(s),m=Quest.main(s),resource=s.resources;
 const main=p.live||p.best;
 const brief=main?Forms.title(main.index)+'　'+(p.live?'战力':'试算')+' '+main.value.toFixed(2):'';
 const summary=roll(a),status=summary.join('　·　');
 const w=activity(s);
 const marks=w.days.map(({date:day,diary,actions,tests},i)=>{
  const detail=[actions&&'行动 '+actions+' 次',tests&&'训练与测评 '+tests+' 项',diary&&'有日记'].filter(Boolean).join(' · ');
  const hint=day+' '+(detail||'无记录');
  return '<button type="button" data-db-date="'+day+'" aria-controls="db-detail" aria-expanded="false" class="'+(detail?'l-logged':'')+'" title="'+hint+'" aria-label="'+hint+'，查看详情"><i></i>'+(i===6?'今天':day.slice(5).replace('-','/'))+'<b>'+[actions,tests,diary].map(x=>'<u class="'+(x?'tr-dot':'')+'"></u>').join('')+'</b></button>'
 }).join('');
 const breakdown='<div class="tr-legend">'+['任务行动 '+w.actions+' 天','训练与测评 '+w.tests+' 天','日记 '+w.diary+' 天'].map(v=>'<span>'+v+'</span>').join('')+'</div>';
 const groups=[['activity','七日记录天数'],['goals','愿景与当前任务'],['abilities','战力、属性与技能'],['daily','身体与时间统计'],['note','日记原文'],['money','资金快照']];
 page.innerHTML='<div class="stack db-root"><section class="card l-week"><div class="row"><h3>近七日 · 已记录 '+w.recorded+' 天</h3>'+btn('写日记','日记')+'</div><p class="muted">'+today(-6)+' 至 '+today()+'　·　点日期查看或补记</p><div class="l-days">'+marks+'</div>'+breakdown+'<div id="db-detail" aria-live="polite" hidden></div><p class="db-sum">'+e(summary.length?'近七日统计　'+status:a.length?'近七日的日记没有数值记录。':'睡眠、精力等统计只使用日记中填写的数值。')+'</p></section>'+
 '<section class="card"><div class="row"><h4>当前任务</h4>'+(m?'<button type="button" class="actionlink" id="db-main">任务详情 ›</button>':btn('选择任务','任务'))+'</div><p>'+e(m?m.name+' · '+m.status+'　'+m.done+'/'+m.total:'本周可以先选一件事')+'</p>'+(m?'<p>'+e(m.next)+'</p>':'')+'</section>'+
 '<div class="row"><h4>精灵的长期观察</h4><button class="act" id="db-pc">周复盘 ›</button></div>'+
 '<section class="card stack l-export"><h3>导出七日摘要</h3>'+(window.LinkUI?.html()||'')+'<p class="muted">只勾选需要带出的内容。预览文字可以直接修改。</p>'+
 '<div class="db-options">'+groups.map(([id,t])=>'<label><input type="checkbox" data-group="'+id+'"'+(id==='activity'?' checked':'')+'>'+t+'</label>').join('')+'</div>'+
 '<form id="db-export-form"><textarea id="db-preview" rows="7" aria-label="准备带出的复盘摘要"></textarea></form><div class="actions"><button class="act chosen" id="db-copy">复制摘要</button><button class="act" id="db-download">导出文本</button></div>'+
 '<p class="muted">复制和导出只使用当前预览文字。</p></section></div>';
 window.LinkUI?.refresh();
 if(m)$('#db-main').onclick=()=>Quest.focus(m.id);
 $('#db-pc').onclick=()=>Portrait.go('week');
 // Open a date in place. The diary and the evidence links keep the normal panel back stack.
 const detail=$('#db-detail'),days=$$('[data-db-date]');
 days.forEach(tab=>tab.onclick=()=>{
  const day=tab.dataset.dbDate,opening=tab.getAttribute('aria-expanded')!=='true';
  days.forEach(b=>b.setAttribute('aria-expanded',String(b===tab&&opening)));
  detail.hidden=!opening;detail.replaceChildren();if(!opening)return;
  const diary=a.find(x=>x.date===day),summary=diary&&recorded(diary,true);
  const links=[];
  for(const t of s.tasks)if(!t.legacy){
   const items=t.events.filter(v=>v.date===day),n=items.filter(v=>Quest.ops.eligible(t,v)).length;
   if(items.length){
    const label=t.swim?' · '+items.map(v=>v.meters+' 米').join('、'):'';
    const credited=t.distinct?Number(n>0):n;
    links.push([t.name+label+' · '+items.length+' 次记录，'+(credited?'计入 '+credited+' 次':'仅记录，未计次'),()=>Quest.focus(t.id)])
   }
  }
  for(const v of Assess.history(s).filter(x=>x.date===day)){
   const item=LIB.attrs.items.find(x=>x.id===Attr29.effective(v.itemId));
   if(item)links.push([(v.name||item.name)+' · '+v.value+' '+item.unit+(v.status==='独立专项'?' · 专项':v.calibrated?' · 可比':v.eligible?' · 低于起评线':' · 训练'),()=>{openPanel('属性');Assess.detail(item.attribute)}])
  }
  for(const v of skillTests(s).filter(x=>x.date===day))links.push([v.name+' · 技能考核',()=>{openPanel('技能');Assess.skillDetail(v.id)}]);
  const label=diary?'编辑日记':day===today()?'写日记':'补记这天';
  detail.innerHTML='<div class="row"><h4>'+day+'</h4><button type="button" class="actionlink" data-leave-form id="db-day-edit">'+label+' ›</button></div>'+
   (summary?'<p>'+e(summary)+'</p>':links.length?'':'<p class="muted">这一天还没有记录。</p>')+
   links.map(([label],i)=>'<button type="button" data-leave-form data-dbe="'+i+'" class="actionlink">'+e(label)+' ›</button>').join('');
  $('#db-day-edit').onclick=()=>{openPanel('日记');edit(day)};
  $$('[data-dbe]').forEach(b=>b.onclick=links[b.dataset.dbe][1])
 });
 const preview=$('#db-preview');
 for(const el of [$('#db-main'),$('#db-pc')])if(el)el.dataset.leaveForm='';
 function generate(){
  const keys=new Set($$('[data-group]:checked').map(b=>b.dataset.group));
  const lines=['自在极意 · 近七日复盘　'+today(-6)+' 至 '+today()];
  if(keys.has('activity'))lines.push(activityText(s));
  if(keys.has('goals')){
   const path=Quest.pathInfo(s);lines.push(path.vision?'长期愿景　'+path.vision:'',...path.goals.map(x=>'近期目标　'+x.title));
   if(m)lines.push(m.name+' · '+m.status+' · '+m.done+'/'+m.total+'　'+(m.next||''),['task','goal','benefit','growth'].map((k,i)=>['交付','目标','收益','成长'][i]+' '+(m.result?.[k]||'无记录')).join('，'));
   else lines.push('暂无当前任务。')
  }
  if(keys.has('abilities'))lines.push(brief,'当前属性　'+attributeLine(s),'当前技能　'+skillLine(s),'没有原始成绩时按系统起点或个人经历设置。');
  if(keys.has('daily'))lines.push(...(summary.length?summary:['无日常数字记录']));
  if(keys.has('note'))lines.push(...a.filter(x=>x.note).map(x=>x.date+'　'+x.note));
  if(keys.has('money'))lines.push('资金快照　'+(resource.asof||''),...Object.keys(resourceNames).filter(k=>resource[k]!=null&&!['workHours','hours'].includes(k)).map(k=>resourceNames[k]+' '+resource[k]+' 元'));
  preview.defaultValue=preview.value=lines.filter(Boolean).join('\n');
  $('#db-download').disabled=$('#db-copy').disabled=lines.filter(Boolean).length===1
 }
 preview.oninput=()=>{$('#db-download').disabled=$('#db-copy').disabled=!preview.value.trim()};
 $$('[data-group]').forEach(b=>b.onchange=()=>{
  if(preview.value!==preview.defaultValue&&!confirm('重新生成摘要会覆盖你手动编辑的文字。继续吗？')){b.checked=!b.checked;return}
  generate()
 });generate();
 $('#db-download').onclick=()=>downloadFile('自在极意-近七日复盘-'+today()+'.txt',preview.value,'text/plain');
 $('#db-copy').onclick=async()=>{try{await navigator.clipboard.writeText(preview.value);notice('已复制七日摘要')}catch{preview.focus();preview.select();notice('已选中摘要，可手动复制')}}
}
return {edit,review,list,valid,week,activity,activityText,roll,attributeLine,skillLine,entrance};
})();
