// Read-only training feedback. No extra awards, counters or duplicate copies of evidence.
window.Training=(()=>{
 'use strict';
 const ops=Quest.ops,e=esc,format=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:3});
 let newest=null;
 const themes={
  swim:['泳程','M2 9q3-4 6 0t6 0 7 0M2 15q3-4 6 0t6 0 7 0M2 21q3-4 6 0t6 0 7 0'],
  run:['速度','M3 7h10m-12 5h8m-6 5h4M14 3l7 9-10 9m0-14 4 5-5 5'],
  strength:['力量','M2 10v4m3-9v14m3-12v10m8-10v10m3-12v14m3-9v4M8 12h8'],
  mind:['专注','M12 2l9 6v8l-9 6-9-6V8zM3 8l9 5 9-5M12 13v9M12 2v5l-4 3'],
  racket:['球场','M16 18a7 7 0 1 1 1-1Zm-5-1-8 5m6-16 10 9M6 10l9 9M16 4 6 14M19 8 10 17'],
  general:['行动','M4 13l5 5 11-12M4 6h4m-2-2v4m10 9h4m-2-2v4']
 };
 function sport(t){
  const v=[t.name,t.criteria,t.text].filter(Boolean).join(' ');
  if(t.swim||/游泳|泳池|泳程|泳馆|自由泳|蛙泳|蝶泳|仰泳/.test(v))return 'swim';
  if(/篮球|乒乓|羽毛球|网球|足球|拍球/.test(v))return 'racket';
  if(/跑步|步行|冲刺|长跑|短跑|慢跑|米跑|跳绳|骑行|折返跑|绕杆跑/.test(v))return 'run';
  if(/力量|俯卧撑|引体|深蹲|卧推|硬拉|纵跳|铅球|杠铃|哑铃|健身|攀岩|平板支撑|握力|负重/.test(v)||['STR','END','FLX','AGI'].includes(t.code))return 'strength';
  if(/记忆|学习|阅读|读书|背词|心算|速算|编程|专注|反应|词语/.test(v)||t.code)return 'mind';
  return 'general'
 }
 const glyph=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+themes[k][1]+'"/></svg>';
 const kind=(k,txt)=>'<span class="tr-icon">'+glyph(k)+'</span><span>'+e(txt)+'</span>';
 function metrics(s){
  const list=Assess.history(s).map(v=>{
   const current=Attr29.effective(v.itemId),item=LIB.attrs.items.find(t=>t.id===current);
   const key='test:'+current+':'+(current==='END-05'?'base06':v.protocolKey||v.version||'');
   const method=v.method==='special'?'独立专项':v.method==='game'?'系统考核':v.calibrated?'可比测评':v.eligible?'低于起评线':'训练记录';
   return {key,source:'test:'+v.id,date:v.date,name:current===v.itemId?v.name||item.name:item.name,calibrated:!!v.calibrated,protocol:method+(v.bodyWeight?' · 体重 '+format(v.bodyWeight)+' kg':''),value:v.value,unit:item.unit,lower:item.better==='lower',sport:sport(v),type:'test'}
  });
  for(const t of s.tasks)if(t.swim&&!t.legacy)for(const v of t.events)if(ops.swimRecord(t,v)){
   list.push({key:'swim',source:'swim:'+Flow.eventId(t,v),date:v.date,name:'最长连续泳程',value:v.meters,unit:'米',sport:'swim',type:'swim',tid:t.id})
  }
  return list.sort((a,b)=>a.date.localeCompare(b.date))
 }
 function bests(s=S){
  const best=new Map(),seen=new Set();
  for(const x of metrics(s)){
   if(seen.has(x.source))continue;seen.add(x.source);
   const old=best.get(x.key);
   if(!old||(x.lower?x.value<old.value:x.value>old.value))best.set(x.key,{...x,prior:old?.value,priorDate:old?.date})
  }
  return [...best.values()].sort((a,b)=>b.date.localeCompare(a.date))
 }
 const diff=x=>x.lower?x.prior-x.value:x.value-x.prior;
 const better=x=>x.prior!==undefined&&diff(x)>0;
 const amount=x=>format(x.value)+' '+x.unit;
 function values(x){
  const pb=better(x);
  return '<div class="tr-numbers">'+(pb?'<span class="tr-old">'+format(x.prior)+'</span><span class="tr-arrow">→</span>':'')+'<strong>'+format(x.value)+'</strong><span>'+e(x.unit)+'</span>'+(pb?'<b>'+(x.lower?'缩短 ':'增加 ')+format(diff(x))+' '+e(x.unit)+'</b>':'')+'</div>'
 }
 function reaction(x){
  if(x.late)return '这条是补录，已经按实际日期放回记录中。';
  if(better(x))return '新纪录！'+(x.lower?'用时比原来少了 ':'比上次最好成绩多了 ')+format(diff(x))+' '+x.unit+'。';
  if(x.prior===undefined)return '第一次记下'+x.name+'。下次就能对照这次的 '+amount(x)+' 了。';
  if(x.prior===x.value)return '追平了最好成绩，今天又做到了。';
  return '今天的成绩已记下。单次波动先看当天的状态和测试条件。'
 }
 function resultText(r){
  if(r.stale)return '行动有更正，这份战报需要重新核对。';
  if(r.goal==='未达成')return '交付完成了，目标还没改善。下次先改一种做法，看看有没有用。';
  if(r.benefit==='未达成')return '任务做完了，预期收益还没拿到。一起看看卡在了哪一步。';
  if(r.benefit==='达成'&&r.goal==='达成')return '这一轮既完成了目标，也拿到了预期收益。把有效的做法留下来吧。';
  if(r.goal==='达成')return '目标已经达成。等收益有了证据，再回来补记。';
  return '这一轮按约完成了。等实际效果出现，再回来补上。'
 }
 function stages(s=S){
  const all=[];
  for(const t of s.tasks)if(!t.legacy){
   const mostRecent=new Map();
   for(const r of t.reviews)mostRecent.set(r.key,r);
   for(const [key,r] of mostRecent){
    const win=r.task==='达成'?r:t.reviews.filter(v=>v.key===key&&v.task==='达成').at(-1);
    if(!win)continue;
    const withdrawn=win!==r,ids=new Set(win.ids),events=t.events.filter(v=>ids.has(v.id)).sort((a,b)=>a.date.localeCompare(b.date));
    const stale=withdrawn||!!win.stale||events.length!==ids.size||events.some(v=>!ops.eligible(t,v)||ops.period(t,v.date)!==key)||
      (t.distinct?new Set(events.map(v=>v.date)).size:events.length)<t.total;
    const title=key==='all'?'阶段任务':t.cycle==='month'?key.slice(0,7)+' 月':t.cycle==='week'?key+' 起一周':key;
    all.push({t,r:win,stale,withdrawn,key,events,title,theme:sport(t)})
   }
  }
  return all.sort((a,b)=>b.r.date.localeCompare(a.r.date))
 }
 const entry=t=>{
  if(t&&!t.reviews.some(r=>r.task==='达成'))return '';
  return '<button type="button" class="'+(t?'act':'q-text')+'" data-tr-report="'+e(t?.id||'')+'">'+(t?'查看战报':'阶段战报 ›')+'</button>'
 };
 const tracks=(from,n,total)=>{
  const pct=x=>Math.min(100,100*x/total).toFixed(3)+'%';
  return '<div class="tr-track" style="--tr-start:'+pct(from)+';--tr-end:'+pct(n)+';--tr-cells:'+(total>24?1:total)+'" aria-hidden="true"><i></i></div>'
 };
 function report(x,i,embedded){
  const {t,r,events,theme:k,stale,withdrawn}=x;
  const rows=events.map(a=>'<li><time>'+e(a.date)+'</time><span>'+(t.swim?'<b>'+format(a.meters)+' 米</b>　':'')+e(a.text)+'</span></li>').join('');
  const warn=withdrawn?'结论已更新':stale?'依据已更正':'已验收';
  const changed=r.reference&&Flow.referenceChanged(S,r);
  const result=[['交付',r.task],['目标',r.goal],['收益',r.benefit],['成长',changed?'需复核':r.growth||'待核实']];
  const action='<button type="button" class="actionlink" data-tr-task="'+e(t.id)+'">查看任务详情 ›</button>';
  const summary=stale?'<p class="warning">'+(withdrawn?'此为历史战报，当前任务结论已调整。':'原始行动已更正，请重新验收。')+'</p>':
   '<div class="tr-stats"><span><b>'+t.total+' / '+t.total+'</b> 完成'+(t.distinct?'天数':'次数')+'</span><span><b>'+(t.distinct?events.length+' 条':new Set(events.map(v=>v.date)).size+' 天')+'</b> '+(t.distinct?'行动记录':'实际行动')+'</span>'+
   (t.swim?'<span><b>'+format(Math.max(...events.map(v=>v.meters)))+' 米</b> 最长连续泳程</span>':'')+'</div>'+tracks(0,t.total,t.total);
  return '<article class="card tr-report" data-sport="'+k+'"><div class="tr-cover"><div class="tr-cap">'+kind(k,x.title)+'<time>'+e(r.date)+' · '+warn+'</time></div><h3>'+e(t.name)+'</h3>'+summary+'</div>'+
    '<div class="tr-body">'+(stale?'':'<div class="tr-results">'+result.map(([label,v])=>'<span>'+label+'<b class="'+(v==='达成'||v==='有提升'?'good':v==='未达成'?'low':'')+'">'+e(v)+'</b></span>').join('')+'</div>'+
     '<div class="tr-companion"><i></i><span>'+e(resultText(r))+'</span></div>')+
    '<details'+(!i&&!embedded?' open':'')+'><summary>复盘与依据'+(stale?'':' · '+events.length+' 条行动')+'</summary>'+
    '<p>验收标准　'+e(t.criteria)+'</p><p>复盘记录　'+e(r.note)+'</p>'+(r.comparison?'<p>前后对照　'+e(r.comparison)+'</p>':'')+
    (r.next?'<p>下一步　'+e(r.next)+'</p>':'')+(r.check?'<p>下次复查　'+e(r.check)+'</p>':'')+(!stale?'<ul>'+rows+'</ul>':'')+'</details><div class="row">'+action+(stale?'':'<button class="actionlink" type="button" data-tr-export="'+i+'">导出战报 ↓</button>')+'</div></div></article>'
 }
 function captureNav(){
  const el=page.querySelector('.tr-archive');
  if(!el)return null;
  return {tab:el.dataset.tab,id:el.dataset.task,opened:[...el.querySelectorAll('details')].map(d=>d.open)}
 }
 function restoreNav(v){
  if(!v)return false;
  reports(v.tab,false,S.tasks.some(t=>t.id===v.id)?v.id:'');
  page.querySelectorAll('.tr-archive details').forEach((d,i)=>{if(v.opened[i]!==undefined)d.open=v.opened[i]});
  return true
 }
 function reports(tab='stages',embedded=false,id=''){
  const list=stages().filter(x=>!id||x.t.id===id),records=bests(S);
  const cards=records.map(x=>'<div class="card tr-best" data-sport="'+x.sport+'"><div class="tr-cap">'+kind(x.sport,x.name)+'<time>'+e(x.date)+'</time></div>'+values(x)+'<small>'+(x.type==='test'?e(x.protocol)+' · ':'')+(x.priorDate?'前纪录　'+x.priorDate:'首次记录')+'</small></div>').join('');
  const empty='<section class="card tr-empty"><h3>还没有阶段战报</h3><p>完成任务要求后，确认交付达标。这里会保留每一轮的成果和复盘记录。</p>'+btn('查看任务列表 ›','任务')+'</section>';
  page.innerHTML='<div class="stack tr-archive">'+(embedded?'':'<div class="tabs">'+[['stages','阶段战报'],['records','个人纪录']].map(([k,v])=>'<button class="'+(k===tab?'active':'')+'" data-tr-tab="'+k+'">'+v+'</button>').join('')+'</div>')+
    (tab==='records'?'<p class="muted">同一项目采用相同测法才能比较，计时项目以更短为优。仅作训练的成绩也能刷新个人纪录，不直接计入战力。</p>'+(cards?'<div class="tr-grid">'+cards+'</div>':'<div class="card tr-empty"><p>记录成绩后，这里会显示个人最好成绩。</p>'+btn('查看测评清单 ›','清单')+'</div>'):
     '<div class="row"><h4>'+(id?'本任务':'全部')+'战报 · '+list.length+'</h4>'+(id?'<button class="actionlink" data-tr-all>查看全部战报</button>':embedded?'<button class="actionlink" data-tr-records>个人纪录 ›</button>':'')+'</div>'+(list.map((v,i)=>report(v,i,embedded)).join('')||empty))+'</div>';
  const view=page.querySelector('.tr-archive');
  view.dataset.tab=tab;view.dataset.task=id;
  view.onclick=ev=>{
   const b=ev.target.closest('button');if(!b)return;
   const d=b.dataset;
   if(d.trTab)reports(d.trTab,false,id);
   if(d.trAll!=null)reports();
   if(d.trRecords!=null){openPanel('战报');reports('records')}
   if(d.trTask)Quest.focus(d.trTask);
   if(d.trExport!=null){
    const x=list[+d.trExport];if(!x||x.stale)return;
    const {t,r,events}=x;
    const lines=['自在极意 · 阶段战报',t.name,x.title+'　验收 '+r.date,'标准　'+t.criteria,'任务 '+r.task+'　目标 '+r.goal+'　收益 '+r.benefit+'　成长 '+(r.reference&&Flow.referenceChanged(S,r)?'需复核':r.growth||'待核实'),r.note,r.comparison,r.next&&'下一步　'+r.next,r.check&&'复查日　'+r.check,'',...events.map(v=>v.date+'　'+(t.swim?v.meters+' 米　':'')+v.text)];
    downloadFile('阶段战报-'+r.date+'.txt',lines.filter(Boolean).join('\n'))
   }
  };
  $('.sheet').scrollTop=0
 }
 function compare(previous,s){
  if(!previous||previous.id!==s.id||s.rev!==previous.rev+1||s.events.at(-1)?.prev!==previous.events.at(-1)?.id)return null;
  const oldTests=new Set(previous.attrs.map(x=>x.id));
  if(s.attrs.some(x=>!oldTests.has(x.id))){
   const old=bests(previous),latest=metrics(previous);
   const data=metrics(s).filter(v=>v.type==='test'&&!oldTests.has(v.source.slice(5))).map(v=>{
    v.prior=old.find(p=>p.key===v.key)?.value;v.late=latest.some(p=>p.key===v.key&&p.date>v.date);return v
   });
   const v=data.find(x=>!x.late&&better(x))||data[0];
   if(v)return {kind:'test',sport:v.sport,metric:v,pb:!v.late&&better(v),say:reaction(v),label:v.name}
  }
  for(const t of s.tasks){
   const before=previous.tasks.find(z=>z.id===t.id);if(!before||t.legacy)continue;
   if(t.reviews.length>before.reviews.length){
    const r=t.reviews.at(-1);
    if(r.task==='达成'&&!r.stale&&ops.progress(t,r.key).complete)return {kind:'report',tid:t.id,sport:sport(t),say:resultText(r),label:t.name,again:ops.progress(before,r.key).complete}
   }
   const v=t.events.length>before.events.length&&t.events.at(-1);
   if(!v||before.events.some(x=>x.id===v.id))continue;
   const key=ops.period(t,v.date),a=ops.progress(before,key),b=ops.progress(t,key),credited=b.n>a.n,hit=a.done<t.total&&b.done===t.total;
   const x={kind:'action',tid:t.id,sport:sport(t),label:t.name,from:a.done,to:b.done,total:t.total,credited,hit};
   if(ops.swimRecord(t,v)){
    const old=bests(previous).find(p=>p.key==='swim');
    if(old&&v.meters>old.value&&v.date>=old.date){x.metric={value:v.meters,prior:old.value,unit:'米'};x.pb=true}
   }
   x.say=!ops.eligible(t,v)?(v.continuous&&v.meters<ops.swimLimit(t)?'这次连续游了 '+format(v.meters)+' 米，距目标还差 '+format(ops.swimLimit(t)-v.meters)+' 米。训练已记录。':'本次只留作记录，进度没有增加。'):!credited?'这一天已经计过了，保留这次记录。':hit?'进度已满。对照原来的标准，就可以验收这一轮了。':a.done===t.total?'又多一条行动，已满足验收次数。':'这次算上了，还差 '+(t.total-b.done)+(t.distinct?' 天':' 次')+'。';
   return x
  }
  return null
 }
 function banner(x){
  const title=x.kind==='report'?(x.again?'战报已更新':'阶段战报已生成'):x.pb?'个人纪录突破':x.hit?(x.sport==='general'?'进度达标':'训练达标'):x.kind==='test'?'成绩已记录':x.credited?'行动已计入':'已留档';
  const note=x.kind==='action'?'进度 '+x.to+' / '+x.total:x.kind==='test'?x.label:'交付已确认';
  return '<section class="tr-flash'+(x.pb||x.hit||x.kind==='report'?' tr-win':'')+'" data-sport="'+x.sport+'" role="status">'+
   '<div class="tr-cap">'+kind(x.sport,title)+'<time>'+e(note)+'</time></div>'+
   (x.pb?values(x.metric):'')+(x.kind==='action'?tracks(x.from,x.to,x.total):'')+
   '<div class="tr-companion"><i></i><span><b>'+e(spiritName())+'</b>　'+e(x.say)+'</span>'+(x.kind==='report'?'<button class="act" data-tr-report="'+e(x.tid)+'">看战报 ›</button>':'')+'</div></section>'
 }
 function saved(previous,s){
  const x=compare(previous,s);newest=x?{...x,id:s.id,rev:s.rev}:null;if(!x)return;
  queueMicrotask(()=>{
   if(s!==S||!newest)return;
   const html=banner(x);
   if(overlay.open&&!overlay.classList.contains('evolving')){
    const slot=page.querySelector('[data-training-result]');
    if(slot){slot.hidden=false;slot.innerHTML=html}
    else if(lastPanel==='属性')page.querySelector('.as-root>.row')?.insertAdjacentHTML('afterend',html);
    else if(lastPanel==='小辰怡'){
     const list=page.querySelector('#talklist'),row=list?.querySelector('.l-replies');
     if(row){row.insertAdjacentHTML('beforebegin',html);list.scrollTop=list.scrollHeight}
    }
   }else if(on&&!quiet&&(x.pb||x.hit||x.kind==='report')){
    const tag=document.createElement('div');tag.className='tr-pop';tag.innerHTML=html;document.body.append(tag);
    setTimeout(()=>tag.remove(),5200)
   }
  })
 }
 document.addEventListener('click',ev=>{
  const b=ev.target.closest?.('[data-tr-report]');if(!b||!on||!S)return;
  openPanel('战报');if(b.dataset.trReport)reports('stages',false,b.dataset.trReport);
  b.closest('.tr-pop')?.remove()
 });
 const reset=()=>{newest=null;document.querySelectorAll('.tr-pop').forEach(x=>x.remove())};
 const last=s=>newest?.id===s.id&&newest.rev===s.rev?newest:null;
 return {captureNav,restoreNav,sport,entry,reports,compare,stages,bests,last,saved,reset}
})();
