function miniNav(x,pairs,action){
 const t=document.createElement('div');t.className='tabs';
 pairs.forEach(([id,l])=>{const b=document.createElement('button');b.textContent=l;b.classList.toggle('active',id===x);b.onclick=()=>action(id);t.append(b)});
 page.prepend(t);$('.sheet').scrollTop=0
}
// Capture only reading position, never edits or raw records.
function rememberSections(){
 const sections=[...page.querySelectorAll('details')];
 const store=()=>{
  const state=sections.map(d=>d.open);
  page.restoreDesk=()=>page.querySelectorAll('details').forEach((d,i)=>{if(i<state.length)d.open=state[i]})
 };
 for(const d of sections)d.addEventListener('toggle',()=>{if(d.isConnected)store()});
 store()
}
function player(view='overview'){
 page.restoreDesk=null;
 if(view==='memory'&&window.Portrait){openPanel('画像');Portrait.show('memory');return}
 if(view==='style'){openPanel('化身');return}
 const a=Assess.summary(S),h=Honor.summary(S);
 if(view==='overview'){
  Compass.overview(S,a,h);

 }else if(view==='details'){
  page.innerHTML='<form class="stack" id="profile">'+field('name','称呼',S.name,'称呼',20)+profileFields.map(([k,t,ph])=>field(k,t,S.profile[k],ph,k==='material'?18000:3000,true)).join('')+'<p class="muted">经历和身心自述只作为后续核对的依据。正式成绩请在对应面板记录。</p><div class="actions"><button class="act" type="button" id="profileBack" data-leave-form data-desk-back="返回人物总览">取消</button><button class="act chosen">保存人物资料</button></div></form>';
  $('#profileBack').onclick=()=>player();
  $('#profile').onsubmit=e=>{
   e.preventDefault();const {name,...p}=readForm(e.target);if(!name)return notice('请填写称呼');
   const changes=Object.entries(p).filter(([key])=>e.target.elements[key].value!==e.target.elements[key].defaultValue);
   if(commit('更新个人资料',d=>{d.name=name;for(const [key,value] of changes)d.profile[key]=value})){player();notice('人物资料已更新')}
  }
 }else{
  page.innerHTML='<div class="card"><h4>系统精灵会记住什么</h4><p>你确认过的偏好、约定和取舍会用于以后的建议。普通聊天仅在本次打开期间保留。出差等短期变化可在资源中设置。</p></div><div class="stack" id="memories">'+S.memories.map((v,i)=>'<div class="card"><p>'+esc(v.text)+'</p><div class="row"><span class="muted">'+esc(v.date)+'</span><button class="actionlink" data-forget="'+i+'">忘记这条</button></div></div>').join('')+'</div><form class="stack" id="newMemory">'+field('text','补充长期偏好','','希望精灵记住的偏好或约定',500,true)+'<button class="act chosen">请精灵记住</button></form>';
  $('#newMemory').onsubmit=e=>{
   e.preventDefault();const {text}=readForm(e.target);
   if(!text||S.memories.some(v=>v.text===text))return notice('请填写新的偏好');
   if(commit('补充一条长期偏好',d=>d.memories.push({id:uid(),date:today(),text}))){player('memory');notice('已记住')}
  };
  $$('[data-forget]').forEach(b=>b.onclick=()=>{
   if(!confirm('从长期记忆移除这条偏好，并清除本档的上一个回退副本？资料、旧档原文或已下载文件中的相同文字需要单独处理。'))return;
   if(commit('移除一条长期偏好',d=>d.memories.splice(+b.dataset.forget,1),'',today(),true)){Spirit.reset();player('memory');notice('已从长期记忆移除')}
  })
 }
 miniNav(view,[['overview','人物总览'],['details','我的资料']],player)
}
function resources(view='summary',seed={},returnTo=null){
 page.restoreDesk=null;
 const r=S.resources,months=Flow.coverage(r);
 const unit=k=>['hours','workHours'].includes(k)?' 小时':' 元';
 const show=k=>r[k]==null?'—':formatNum(r[k])+unit(k);
 const payments=S.payments||[];
 const limit=w=>w.gapYuan>100?'距下一财富档还差 '+formatNum(w.gapYuan)+' 元。':'';
 const mon=d=>String(d||'').slice(0,7);
 if(view==='summary'){
  const coverage=r.expense>0&&r.side!=null?r.side/r.expense*100:null;
  const metric=(label,value,caption)=>'<div class="card"><h4>'+label+'</h4><div class="bigNumber">'+value+'</div><p>'+caption+'</p></div>';
  const current=Flow.payments(S,today());
  const balance=r.income!=null&&r.expense!=null?r.income-r.expense:null;
  const after=balance!=null&&r.savingPlan!=null?balance-r.savingPlan:balance;
  const num=n=>formatNum(Math.round(n*100)/100)+' 元';
  const moneyRow=(name,amount)=>'<li><span>'+name+'</span><b>'+num(amount)+'</b></li>';
  const update='<button class="act chosen" id="editRes">更新快照</button>';
  const overview=after!=null?'<section class="heroBand db-money"><div class="l-res-net"><span>'+(r.savingPlan!=null?'储蓄后月度余量':'月度收支差额')+'</span><h3>'+num(after)+'</h3><small>'+esc(r.asof||'')+'</small></div>'+
    '<ul class="l-res-ledger">'+moneyRow('月收入',r.income)+moneyRow('生活支出',r.expense)+(r.savingPlan!=null?moneyRow('计划存入',r.savingPlan):'')+'</ul>'+update+'</section>':'';
  const w=Rank.wealth(S);
  const wealth='<section class="card"><div class="row"><h4>财富单项　'+w.value.toFixed(2)+'</h4><button class="actionlink" data-panel="战力">战力明细 ›</button></div>'+
    (w.net==null?'':'<p>'+(w.partial?'已知净资产下限':'个人净资产')+'　'+num(w.net)+'</p>')+
    '<p class="muted">'+esc(w.note+limit(w)+Flow.balanceNote(r))+'</p>'+Reference.link('资源','财富档位与计分')+'</section>';
  const figures=[
   r.held!=null&&metric('代存定期',show('held'),'与可动用储备分开记录'),
   r.savingPlan!=null&&!overview&&metric('每月计划存入',show('savingPlan'),'储蓄不计入生活支出'),
   months!=null&&metric('可用储备',formatNum(months)+' 个月','可动用 '+show('reserve')+' ÷ 每月 '+show('expense')),
   coverage!=null&&metric('非工资收入覆盖率',formatNum(Math.floor(coverage*10)/10)+'%','非工资净收入 '+show('side')),
   r.hours!=null&&metric('每周自主时间',show('hours'),'按最近一次快照'),
   r.workHours!=null&&metric('每周谋生工时',show('workHours'),'按月平均'),
   !overview&&r.income!=null&&metric('月收入',show('income'),'按最近一次快照'),
   !overview&&r.expense!=null&&metric('月均必要开支',show('expense'),'按最近一次快照')
  ].filter(Boolean);
  const measures=figures.length?'<div class="grid2 p-figures db-moneygrid">'+figures.join('')+'</div>':'';
  const schedule=r.windowText?'<section class="card db-window"><h4>一周时间参考</h4><p>'+esc(r.windowText)+'</p></section>':'';
  const extras=Object.keys(resourceNames).filter(k=>r[k]!=null&&!['held','savingPlan','workHours','hours','income','expense'].includes(k)&&(k!=='reserve'||months==null)&&(k!=='side'||coverage==null));
  const balances=extras.length?'<dl class="data l-balances">'+extras.map(k=>'<div><dt>'+resourceNames[k]+'</dt><dd>'+show(k)+'</dd></div>').join('')+'</dl>':'';
  page.innerHTML='<div class="l-resources stack">'+overview+(!overview?'<div class="row"><p class="muted">'+(r.asof?'最近快照　'+esc(r.asof):'按月记录收支和时间，保留每次变化。')+'</p>'+update+'</div>':'')+
   (measures||schedule?'<div class="l-res-data '+(figures.length===1&&schedule?'l-res-pair':'')+'">'+measures+schedule+'</div>':'')+wealth+balances+
   '<div class="row"><span class="muted">储备、收入与工时</span><button type="button" class="actionlink" data-panel="里程碑">资源里程碑 ›</button></div>'+
   '</div>'+
   '<details '+(payments.length?'open':'')+'><summary>到账明细 · 本月 '+current.rows.length+' 笔'+(current.rows.length?'　'+formatNum(current.total)+' 元':'')+'</summary>'+
   '<p class="muted">下方列出各月已核对的到账明细。请在更新快照时核对整月合计，修改明细不会覆盖已确认的快照。</p>'+
   payments.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(v=>'<button class="card p-payment" data-origin="'+esc(v.sourceId)+'"><span>'+esc(v.date)+'　'+esc(Flow.source(S,v.sourceId)?.name||v.note)+'</span><b>'+formatNum(v.net)+' 元 ›</b></button>').join('')+'<button class="actionlink" data-panel="联动">查找成果并核对到账 ›</button></details>'+
   (r.week||r.note?'<details><summary>日程与收支说明</summary><p class="verbatim">'+esc([r.week,r.note].filter(Boolean).join('\n\n'))+'</p></details>':'')+
   '<details><summary>金额与时间如何计算</summary><p class="muted">月度余量按收入减生活支出和计划存入计算。储蓄单列。现金、储备、代存和预留资金可能重叠，只有可动用储备计入保障月数。时间按快照更新。</p>'+Reference.link('资源','资源口径与计算规则')+'</details>'+
   '<details><summary>历次快照 · '+S.resourceHistory.length+'</summary>'+S.resourceHistory.slice().reverse().map((z,i,rows)=>'<div class="card"><h4>'+esc(z.asof)+(rows[i-1]?.asof===z.asof?' · 已被同日新版替代':'')+'</h4><p>'+Object.keys(resourceNames).filter(k=>z[k]!=null).map(k=>resourceNames[k]+' '+esc(z[k])+unit(k)).join(' · ')+'</p><p>'+esc(z.week)+' '+esc(z.note)+'</p>'+(rows[i-1]?.asof!==z.asof?'<button type="button" class="actionlink" data-past="'+esc(z.asof)+'">更正快照</button>':'')+'</div>').join('')+'</details>';
  rememberSections();
  function returnFromSummary(){
   const reopen=page.restoreDesk,y=$('.sheet').scrollTop;
   return ()=>{resources();reopen();$('.sheet').scrollTop=y}
  }
  $('#editRes').onclick=()=>resources('edit',{},returnFromSummary());
  $$('[data-origin]').forEach(b=>b.onclick=()=>{openPanel('联动');Flow.show(b.dataset.origin)});
  $$('[data-past]').forEach(b=>b.onclick=()=>resources('edit',{asof:b.dataset.past},returnFromSummary()));
 }else if(view==='edit'){
  const date=seed.asof||today();
  const snapshots=[...S.resourceHistory,r].filter(v=>v.asof).sort((a,b)=>a.asof.localeCompare(b.asof));
  const previous=asof=>snapshots.findLast(v=>v.asof<asof);
  const snapshot=asof=>snapshots.findLast(v=>mon(v.asof)===mon(asof)&&v.asof<=asof);
  const fixed=['expense','savingPlan','windowText','week'];
  const balanceSource=day=>snapshot(day)||(!r.asof||day>=r.asof?r:null);
  const initial=day=>snapshot(day)||Flow.fundCarry(balanceSource(day));
  const z={...initial(date),...seed};
  const input=k=>'<label>'+resourceNames[k]+'（'+unit(k).trim()+'）<input name="'+k+'" type="number" step="0.01" '+(k==='side'?'':'min="0" ')+'max="'+(unit(k)===' 小时'?168:99999999999999)+'" value="'+esc(z[k])+'" placeholder="未知留空"></label>';
  page.innerHTML='<form class="stack" id="resEdit"><h3>'+(seed.asof&&seed.asof<today()?'核对历史快照':'更新财务与时间快照')+'</h3><label>确认日期<input type="date" name="asof" value="'+esc(date)+'" max="'+today()+'" required></label>'+
  '<div class="row res-context"><span id="res-period" class="muted" role="status"></span><button class="actionlink" type="button" id="res-fixed" hidden>沿用上次固定安排</button></div>'+
  '<div class="grid2">'+['income','side','expense','reserve','workHours','hours'].map(input).join('')+'</div>'+
  '<div id="p-import"></div>'+
  '<p class="muted">月收入含非工资净收入，勿重复加总。净额可为负。可动用储备仅填实际可用且未预留的金额。代存款可用性不明时单独列示。</p>'+
  '<div class="grid2">'+['held','savingPlan','earmarked','cash','assets','debt'].map(input).join('')+'</div>'+
  '<p class="muted">总资产只填本人份额，包含代存、现金等各项资产。没有负债请填 0。未填总额时，按代存和可用现金中的较大项估算下限。月收入和计划存入不计战力。</p>'+
  '<button type="button" class="actionlink" id="res-wealth" hidden>沿用上次资产与负债</button>'+
  field('windowText','日程参考（不作为实际工时）',z.windowText,'工作日与周末各有哪些可支配时段？',320,true)+field('week','通常可以安排的时段',z.week,'可自由安排的时间段',1000,true)+field('note','统计期间、金额区间或备注',z.note,'记录统计时间和已计入的项目',2000,true)+
  '<div class="muted" id="res-net" role="status"></div><div class="actions"><button type="button" id="resBack" class="act" data-leave-form>取消</button><button class="act chosen">确认快照</button></div></form>';
  if(returnTo)$('#resBack').setAttribute('data-desk-back','');
  $('#resBack').onclick=()=>{if(returnTo)returnTo();else PanelDesk.back()};
  const f=$('#resEdit').elements;
  const edited=()=>Array.from(f).some(v=>v.name&&v.name!=='asof'&&v.value!==v.defaultValue);
  const copyLast=$('#res-fixed'),context=$('#res-period'),net=$('#res-net');
  const carry=$('#res-wealth'),funds=['assets','debt','held','cash'];
  carry.onclick=()=>{
   const old=previous(lastDate);if(!old)return;
   for(const k of funds)if(!f.namedItem(k).value&&old[k]!=null)f.namedItem(k).value=old[k];
   f.debt.dispatchEvent(new Event('input',{bubbles:true}));
   notice('已补入 '+old.asof+' 的资产与负债，请先核对再保存')
  };
  let lastDate=date;
  function feedback(){
   const old=previous(lastDate);
   carry.hidden=!old||!funds.some(k=>!f.namedItem(k).value&&old[k]!=null);
   copyLast.hidden=!old||!fixed.some(k=>!f.namedItem(k).value&&old[k]!=null&&old[k]!=='');
   const available=f.income.value!==''&&f.expense.value!=='',saving=f.savingPlan.value!=='';
   const balance=Number(f.income.value)-Number(f.expense.value)-Number(f.savingPlan.value);
   const history=r.asof&&lastDate<r.asof;
   const invalid=funds.find(k=>!f.namedItem(k).validity.valid);
   if(invalid){net.textContent=resourceNames[invalid]+'请填写非负金额，最多保留两位小数。';return}
   const fields=Object.fromEntries(funds.map(k=>[k,f.namedItem(k).value===''?null:Number(f.namedItem(k).value)]));
   const warning=Flow.balanceCheck(fields);
   if(warning){net.textContent=warning;return}
   fields.asof=lastDate;
   fields.fundDates=Flow.fundDates(balanceSource(lastDate),fields);
   const w=Rank.wealth({resources:fields});
   net.textContent=(available?(saving?'储蓄后月度余量':'月度收支差额')+' '+formatNum(Math.round(balance*100)/100)+' 元。':'')+
    (history?'仅更新历史，当前快照不变。':'财富单项预览 '+w.value.toFixed(2)+'。'+w.note+limit(w)+Flow.balanceNote(fields));
  }
  copyLast.onclick=()=>{
   const old=previous(lastDate);if(!old)return;
   for(const k of fixed)if(!f.namedItem(k).value)f.namedItem(k).value=old[k]??'';
   f.expense.dispatchEvent(new Event('input',{bubbles:true}));
   notice('仅沿用 '+old.asof+' 的固定安排，实际收入与工时请按当月确认')
  };
  $('#resEdit').addEventListener('input',feedback);
  function updateIncome(){
   const current=snapshot(lastDate),history=r.asof&&lastDate<r.asof;
   $('#resEdit h3').textContent=history?'核对历史快照':'更新财务与时间快照';
   context.textContent=lastDate.slice(0,7)+'　'+(!current?'本月尚无更早记录':current.asof===lastDate?'更新同日快照，旧版会保留':'沿用 '+current.asof+' 快照');
   feedback();
   const info=Flow.payments(S,f.asof.value);
   const box=$('#p-import');
   box.innerHTML=info.rows.length?'<div class="card"><h4>本月截至所选日到账 '+info.rows.length+' 笔</h4><p>合计 '+formatNum(info.total)+' 元。带入后替换非工资净收入，请核对其他收支。</p><button type="button" class="act">带入净额</button></div>':'';
   if(info.rows.length)box.querySelector('button').onclick=()=>{f.side.value=info.total;f.side.dispatchEvent(new Event('input',{bubbles:true}));f.side.focus()}
  }
  f.asof.onchange=()=>{
   const day=f.asof.value;
   if(!validDay(day)||day>today())return;
   if(day!==lastDate){
    const current=snapshot(day);
    if(mon(day)!==mon(lastDate)||current?.asof!==snapshot(lastDate)?.asof){
     if(edited()&&!confirm('切换日期会替换尚未保存的快照内容，确认切换？')){f.asof.value=lastDate;return}
     for(const k of [...Object.keys(resourceNames),'week','note','windowText']){
      const v=f.namedItem(k);v.value=initial(day)?.[k]??'';v.defaultValue=v.value
     }
    }
    lastDate=day
   }
   updateIncome()
  };
  updateIncome();
  $('#resEdit').onsubmit=e=>{
   e.preventDefault();const v=readForm(e.target);for(const k in resourceNames)v[k]=v[k]===''?null:Number(v[k]);
   if(!validDay(v.asof)||v.asof>today())return notice('请选择有效日期');
   const sameDate=r.asof===v.asof?r:S.resourceHistory.slice().reverse().find(h=>h.asof===v.asof);
   if(!Object.keys(resourceNames).some(k=>v[k]!=null)&&!v.week&&!v.windowText&&!v.note)return notice('请至少记录一项金额、时长或安排');
   const warning=Flow.balanceCheck(v);if(warning)return notice(warning);
   if(sameDate&&Object.keys(v).every(k=>(sameDate[k]??(k in resourceNames?null:''))===v[k]))return notice('这份快照已经存在');
   const older=r.asof&&v.asof<r.asof;
   v.fundDates=Flow.fundDates(balanceSource(v.asof),v);
   if(!older&&Rank.wealth(S).value>0&&Rank.wealth({resources:v}).net==null&&
    !confirm('新快照缺少资产或负债信息，保存后财富单项将按 0 点计算，旧快照保留。继续保存？'))return;
   if(commit(sameDate?'更新同日资源快照':older?'补录历史资源快照':'确认资源快照',d=>{if(!older)Object.assign(d.resources,v);d.resourceHistory.push(v);d.resourceHistory.sort((a,b)=>a.asof.localeCompare(b.asof))},sameDate?'沿用同日最后一次确认值，旧版留作回顾':'本人确认的资源与可用时段',v.asof)){if(returnTo)returnTo();else resources();notice(older?'已补录，当前快照未变':'快照已保存')}
  }
 }else if(view==='items'){
  const editing=r.items.find(x=>x.id===seed.id)||{};
  page.innerHTML='<div class="stack">'+(r.items.map((v,i)=>'<div class="row card"><div><strong>'+esc(v.name)+'　'+esc(v.qty)+' '+esc(v.unit)+'</strong><p class="muted">'+esc(v.note)+' · '+esc(v.date)+'</p></div><button data-item="'+i+'" class="act" data-leave-form>编辑</button></div>').join('')||'<p class="muted">可以记录可用场地、设备、物品或剩余次数。</p>')+
  '<form class="stack" id="resItem">'+field('name','物品名称',editing.name,'填写物品名称',50)+'<div class="grid2"><label>数量<input type="number" name="qty" min="0" step="any" required value="'+esc(editing.qty??1)+'"></label>'+field('unit','单位',editing.unit||'件','例如次、小时或件',12)+'</div>'+field('note','备注',editing.note,'使用范围或有效期限',400)+'<div class="actions">'+(editing.id?'<button class="act danger" id="delItem" type="button">移除物品</button><button type="button" id="cancelItem" class="act" data-leave-form data-desk-back>取消</button>':'')+'<button class="act chosen">'+(editing.id?'保存修改':'添加物品')+'</button></div></form></div>';
  $$('[data-item]').forEach(b=>b.onclick=()=>{resources('items',r.items[b.dataset.item]);$('#resItem input').focus()});
  if(editing.id){
   $('#delItem').onclick=()=>{if(confirm('移除这件物品？')&&commit('移除物品 · '+editing.name,d=>d.resources.items=d.resources.items.filter(x=>x.id!==editing.id)))resources('items')};
   $('#cancelItem').onclick=()=>resources('items')
  }
  $('#resItem').onsubmit=e=>{
   e.preventDefault();const v=readForm(e.target);v.qty=+v.qty;v.id=editing.id||uid();v.date=today();
   if(!v.name||!v.unit||!Number.isFinite(v.qty))return notice('请核对名称、数量和单位');
   if(r.items.some(x=>x.name===v.name&&x.unit===v.unit&&x.id!==v.id))return notice('同名物品已有记录，请直接修改');
   if(commit((editing.id?'调整物品 · ':'添加物品 · ')+v.name,d=>{if(editing.id)d.resources.items=d.resources.items.map(x=>x.id===v.id?v:x);else d.resources.items.push(v)},v.qty+' '+v.unit))resources('items')
  }
 }else{
  page.innerHTML='<div class="stack"><p class="muted">临时变化仅用于调整建议。到复查日自动停止沿用，已有任务可在任务面板中暂停。</p>'+S.temporary.filter(t=>!t.ended).map((v,i)=>'<div class="row card"><div><h4>'+esc(v.text)+'</h4><p class="muted">'+(v.until&&v.until<=today()?'到期 · 待复查':v.until?esc(v.until)+' 复查':'等我主动解除')+'</p></div><button class="act" data-leave-form data-end="'+i+'">解除</button></div>').join('')+'<form class="stack" id="temporary">'+field('text','现在有什么变化？',seed.text,'发生了什么变化，会影响哪些安排？',500,true)+'<label>复查日期（选填）<input name="until" type="date" min="'+today(1)+'" value="'+esc(seed.until||'')+'"></label><div class="actions"><button class="act chosen">确认临时变化</button></div></form></div>';
  $$('[data-end]').forEach(b=>b.onclick=()=>{if(commit('解除临时变化',d=>d.temporary.filter(t=>!t.ended)[+b.dataset.end].ended=today()))resources('tempo')});
  $('#temporary').onsubmit=e=>{
   e.preventDefault();const v=readForm(e.target);if(!v.text||S.temporary.some(t=>t.text===v.text&&!t.ended&&t.until===v.until))return notice('请填写新的变化');
   if(commit('记录临时变化',d=>d.temporary.push({...v,id:uid(),date:today()}))){resources('tempo');notice('已记录，原任务仍由你决定是否暂停')}
  }
 }
 if(view!=='edit')miniNav(view,[['summary','财务与时间'],['items','物品'],['tempo','临时变化']],resources);
 else $('.sheet').scrollTop=0
}
function journal(view='log',year=today().slice(0,4)){
 const ys=[...new Set(S.events.map(e=>e.date.slice(0,4)))].sort().reverse(),events=S.events.slice().reverse();
 const changes=v=>{
  const a=v.stats,b=S.events[v.rev-2]?.stats;if(!b||!a)return '';
  const calibration=a.model>=3&&a.model!==b.model;
  const parts=[['技能收藏分','skill'],['成就分','awards'],['境界','realm'],['完成任务','tasks']].filter(([,k])=>(!calibration||['awards','tasks'].includes(k))&&a[k]!==b[k]).map(([n,k])=>n+' '+(k==='realm'?Forms.record(b[k]):b[k])+' → '+(k==='realm'?Forms.record(a[k]):a[k]));
  if(a.model===2&&b.model!==2)parts.push('启用 2.0，战力重新核对');
  if(calibration)parts.push('启用 '+(a.model===8?'模型 08':a.model===7?'4.2':a.model===6?'4.1':a.model===5?'4.0':a.model===4?'3.0':'03')+' 版评定，旧战力另列'+(a.power==null?'':' · 当前 '+a.power.toFixed(2)));
  if(a.model>=3&&a.model===b.model&&a.power!==b.power)parts.push((a.model===3?'03 版战力 ':'战力 ')+(b.power?.toFixed(2)??'待评')+' → '+(a.power?.toFixed(2)??'待评')+(a.basis?' · '+a.basis:''));
  if(a.model===2&&b.model===2&&a.power!==b.power)parts.push('旧版战力 '+(b.power??'待评')+' → '+(a.power??'待评')+(a.basis?' · '+a.basis:''));
  if(!calibration)a.attr.forEach((x,i)=>{if(x!==b.attr?.[i])parts.push(Object.values(LIB.attrs.attributes)[i]+' '+(b.attr[i]??'未测')+' → '+(x??'未测'))});
  return parts.join('　')
 };
 const changeLine=x=>{
  const lines=changes(x).split('　').filter(Boolean);
  if(!lines.length)return '';
  const chips='<div class="l-deltas">'+lines.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>';
  return lines.length<=3?chips:'<details class="l-changes"><summary>查看 '+lines.length+' 项变化</summary>'+chips+'</details>'
 };
 const feed=(rows)=>!rows.length?'<p class="card muted">没有匹配的足迹，请试试别的关键词。</p>':'<div class="chronicle">'+rows.map(x=>'<div data-rev="'+x.rev+'"><span class="muted">'+esc(x.date)+'　·　r'+x.rev+(x.saved!==x.date?'　登记 '+esc(x.saved):'')+'</span><h4>'+esc(Forms.log(x.label))+'</h4>'+(x.evidence?'<p>'+esc(x.evidence)+'</p>':'')+changeLine(x)+'</div>').join('')+'</div>';
 if(view==='log'){
  page.innerHTML='<div class="tr-logbar"><div><h3>修行足迹</h3><p class="muted">共 '+events.length+' 条变更，按登记顺序排列</p></div><div><button type="button" class="act" id="writeResult" data-leave-form>＋ 记录成果</button><button type="button" class="act chosen" data-panel="日记">写日记</button></div></div><form id="addNote" class="stack"><details><summary>留下一段经历</summary><div class="stack"><label>发生日<input type="date" name="date" required max="'+today()+'" value="'+today()+'"></label>'+field('text','记下事实和你的选择','','一段值得留下的经历',2400,true)+'<button class="act chosen">写入修行录</button></div></details></form>'+
  (S.legacy?'<details><summary>迁入的原始存档 · '+esc(S.origin)+'</summary>'+S.legacy.记录.map(r=>'<p>'+esc(r.发生)+'　'+esc(r.摘要)+'　'+esc(r.依据)+'</p>').join('')+'<button class="act" id="oldDownload">导出原档</button></details>':'')+
  '<label class="l-search"><input id="searchNote" type="search" aria-label="查找足迹" placeholder="按日期、标题或依据查找足迹"></label><div id="logFeed">'+feed(events)+'</div>';
  $('#writeResult').onclick=()=>{openPanel('联动');Flow.create({},null,()=>{if(pages.length)openPanel(pages.pop(),true);else openPanel('日志')})};
  if(S.legacy)$('#oldDownload').onclick=()=>downloadFile('迁入原档.json',JSON.stringify(S.legacy,null,2));
  $('#searchNote').oninput=e=>$('#logFeed').innerHTML=feed(events.filter(x=>(x.date+x.label+Forms.log(x.label)+x.evidence).includes(e.target.value.trim())));
  $('#addNote').onsubmit=e=>{e.preventDefault();const v=readForm(e.target);if(!v.text||S.notes.some(t=>t.text===v.text&&t.date===v.date))return notice('请填写一段新的经历');
   if(commit('人生纪事',d=>d.notes.push({id:uid(),...v}),v.text,v.date))journal()}
 }else if(view==='week'){
  Daybook.review()
 }else if(view==='reports'){
  Training.reports('stages',true)
 }else{
  if(!ys.includes(year))year=ys[0];
  const rows=events.filter(x=>x.date.slice(0,4)===year).sort((a,b)=>b.date.localeCompare(a.date)),months=new Set(rows.map(x=>x.date.slice(5,7)));
  const latest=rows[0]?.stats;
  page.innerHTML='<div class="row"><h3>人生年鉴</h3><label>选择年份<select id="yr">'+ys.map(y=>'<option '+(year===y?'selected':'')+'>'+esc(y)+'</option>').join('')+'</select></label></div><p>共 '+rows.length+' 条记录，覆盖 '+months.size+' 个月。按事情发生日期归档。变动以当时登记的回执为准，已更正的项目请以最新面板为准。</p><div class="calendar">'+Array.from({length:12},(_,i)=>'<span class="'+(months.has(String(i+1).padStart(2,'0'))?'lit':'')+'">'+(i+1)+'</span>').join('')+'</div><div class="actions">'+btn('查看成长轨迹','成长')+'<button class="act" id="yearOut">导出年鉴</button></div>'+feed(rows);
  $('#yr').onchange=e=>journal('year',e.target.value);
  $('#yearOut').onclick=()=>downloadFile('自在极意-'+year+'-年鉴.txt','自在极意 · '+S.name+' · '+year+' 年\n有记录的月份 '+months.size+' / 12\n变动按当时登记的回执展示。后续更正以最新面板为准。\n\n'+rows.map(x=>[x.date+'  '+Forms.log(x.label)+'  r'+x.rev,x.evidence,changes(x)].filter(Boolean).join('\n')).join('\n\n'),'text/plain')
 }
 miniNav(view,[['log','足迹'],['week','近七日'],['reports','阶段战报'],['year','年鉴']],v=>journal(v,year));
 page.querySelector('.tabs').dataset.journal=view;
}
function guidebook(){
 page.innerHTML='<div class="heroBand"><div><h3>自在极意</h3><p>把想要的改变，拆成今天能做的一件事。</p></div></div>'+
 [['第一步','首次点「唤醒系统」后，可以先点「体验觉醒」，选跑步、做产品或写歌预览第一条主线，也可填写昵称建档。已有档案可点「继续修炼」。切换档案或导入备份，请打开右上角「设置 → 我的存档」。'],['场景风格','在设置里点「场景风格」，可在云上仙境与人间山水之间切换。界面偏好仅保存在这台设备当前浏览器。'],['我的形象','进入「设置 → 个性化」，可以修改昵称、角色设定、精灵名字和性格，切换主题与外观。自选图片为静态。AI 联动时，也可在项目对话中告诉 AI 你的偏好。'],['实力与形态','点「境界」逐级看战力门槛、实绩要求和现实参照。前三境按当前战力自动认定，四境起核对实绩。高境确认后保留，已解锁的山水可以回看。'],['查看战力','点战力条，查看属性、技能和个人净资产的贡献。同一表现可分别支持属性和技能。实绩用于核对四境及以上的晋升。趋势只比较本版战力。'],['看懂我的水平','点人物查看八维雷达图，选择对照等级。在评定标准里可查原始门槛、现实参照和十境证据。'],['愿景与目标','任务页可把长期愿景拆成近期目标，关联新任务或已有任务。任务计次和收益分开验收。'],['和精灵说话','试试问“我的战力”“十境怎么分”“你怎么看我”。系统精灵会展示判断依据，资料变化由你确认。'],['查看进度','点左侧八维图中的属性名查看考核，点右侧任务卡记录行动。任务交付、目标改善、实际收益、能力变化分别复盘。成就入口的亮点表示有待核事项。'],['关联成果','从任务行动或复盘进入「关联成果」，核对到账、技能、属性和成就。已确认的月度快照不会自动重复加上新收入。'],['资源里程碑','点「资源」中的「资源里程碑」，分别核对可动用储备、每周谋生时间和非工资净收入。'],['成长与观察','从人物进入「成长轨迹」或「她眼中的我」。在八维认知图下可查看「人生自主度」的拓展说明。这个主题待开启，目前不单独打分。'],['保存与恢复','设置里的“我的存档”可导出完整档、回退上次操作或载入个人档。请定期导出，尤其在清理浏览数据之前。'],['场景与快捷键','眼睛图标或 H 键可收起界面，再点眼睛图标或按 H 键恢复。Esc 关闭面板或返回启动页。在「修行绘卷」中点「十境山水」可预览各境风景，不影响存档。']].map(([t,v])=>'<h4>'+t+'</h4><p>'+v+'</p><hr class="sep">').join('')+btn('我的存档','档案')
}
