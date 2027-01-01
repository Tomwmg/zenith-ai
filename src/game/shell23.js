// Presentation only. Change views through the game's existing routes.
window.PanelDesk=(()=>{
 const sheet=$('#overlay .sheet'),head=sheet.querySelector('header'),route=$('#panelRoute');
 const opts={人物:['gi','user'],资源:['case','coin'],任务:['orb','paper'],技能:['charge','sword'],成就:['cup','laurel'],小辰怡:['','talk'],日志:['book','paper'],标准:['peak','star']};
 const names={战报:'阶段战报',日志:'修行录',标准:'评定标准',化身:'个性化',境界:'境界突破',战力:'战力明细',属性:'八维考核',成长:'成长轨迹',日记:'写日记',复盘:'近七日',画像:'她眼中的我',称号:'称号收藏',联动:'成果联动',档案:'我的存档',指南:'操作指南',里程碑:'资源里程碑',清单:'测评清单',绘卷:'修行绘卷'};
 for(const b of route.children){
   const k=b.dataset.jump,[a,i]=opts[k];
   b.innerHTML='<span class="desk-symbol">'+(a?'':'<span class="desk-pet"></span>')+icon(i)+'</span><span>'+(names[k]||k)+'</span>';
   b.title=names[k]||k;
   if(k==='标准'){b.lastElementChild.innerHTML='<span class="wide-label">评定</span>标准';b.setAttribute('aria-label',b.title)}
 }
 $('#panelTitle').tabIndex=-1;
 const searchIcon='<svg class="desk-glass" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.5 15.5 21 21"/></svg>';
 const quick=document.createElement('button');quick.id='desk-open';quick.type='button';quick.title='快速前往（⌘ / Ctrl + K）';quick.setAttribute('aria-label','快速前往');quick.setAttribute('aria-haspopup','dialog');
 quick.innerHTML=searchIcon+'<span>快速前往</span>';head.insertBefore(quick,$('.close'));
 const groups=[['常用',['任务','日记','小辰怡','复盘','日志','清单']],['个人',['人物','资源','技能','成就','属性','化身','画像','称号','里程碑']],['成长',['境界','战力','成长','联动','标准','战报']],['系统',['设置','指南','档案','绘卷']]];
 const aliases={战报:'训练 报告 纪录 结算 回看',清单:'测试 待测 项目',属性:'力量 柔韧 耐力 记忆 敏捷 感知 反应 智力 分数',资源:'资金 收入 支出 财务 金钱 时间 资产 物品',日记:'记今天 睡眠 头痛 精力 自主时间 健康 记录',画像:'精灵 观察 长期记忆 认知 八维认知 认知八维 雷达 人生自主度 生活自主 自主度 自由',任务:'目标 愿景 主线 行动 验收',化身:'换形象 头像 角色 名字 精灵 伙伴 个性化 主题',档案:'导出 导入 备份 恢复 存档',小辰怡:'精灵 对话 AI Codex',联动:'代表作',境界:'十境 变身 形态',设置:'主题 声音 音效 动效 全屏',里程碑:'储备保障 第二收入 独立谋生 工时',成长:'历史 趋势',日志:'足迹 历史记录',复盘:'七日复盘 七天 七日摘要 近七日复盘 近七天'};
 const jump=document.createElement('section');jump.id='desk-jump';jump.hidden=true;
 jump.innerHTML='<div class="desk-find" role="dialog" aria-label="快速前往"><div class="desk-field">'+searchIcon+'<input type="search" placeholder="搜索任务、考核、技能或功能" autocomplete="off" aria-label="搜索任务、考核、技能或功能" maxlength="40"><button type="button" class="desk-x" aria-label="关闭快速前往">关闭</button></div><div class="desk-links"></div></div>';
 overlay.append(jump);
 const field=jump.querySelector('input'),items=jump.querySelector('.desk-links');
 let matches=[],lookup=[];

 let dirty=null,stack=[],returning=null,fromHome=false;
 // A shortcut has one owner. Opening a subsection renders it immediately, without a second history entry.
 const shortcuts={
   年鉴:['日志',()=>journal('year'),'年度 年度回顾'],
   个人纪录:['战报',()=>Training.reports('records'),'个人记录 最好成绩 最佳纪录'],
   记录成果:['联动',()=>Flow.create(),'新建成果 新成果 登记成果'],
   长期记忆:['画像',()=>Portrait.show('memory'),'管理记忆 我的记忆'],
   周期复盘:['画像',()=>Portrait.show('review'),'周复盘 周总结'],
   月复盘:['画像',()=>Portrait.show('month'),'月度复盘'],
   年复盘:['画像',()=>Portrait.show('year'),'年度复盘'],
   我的资料:['人物',()=>player('details'),'个人资料 档案资料'],
   物品:['资源',()=>resources('items'),'背包'],
   临时变化:['资源',()=>resources('tempo'),'临时安排'],
   更新快照:['资源',()=>resources('edit'),'收支快照 资源快照'],
   十境山水:['绘卷',()=>art(5),'境界预览'],
   现实参照:['标准',()=>Reference.show('现实参照'),'现实对照']
 };
 function visit(k,direct=false){
  const target=shortcuts[k];
  openPanel(target?.[0]||k,direct);
  target?.[1]()
 }
 const all=groups.flatMap(([,keys])=>keys).concat(Object.keys(shortcuts));
 const title=k=>k==='小辰怡'?spiritName():names[k]||k;
 function paint(){
  const q=field.value.trim().toLowerCase();
  const rank=k=>{
   const label=title(k).toLowerCase(),terms=[k,aliases[k],shortcuts[k]?.[2]].join(' ').toLowerCase();
   return label===q?0:label.startsWith(q)?1:k===q?2:label.includes(q)?3:terms.split(' ').includes(q)?4:terms.includes(q)?5:9
  };
  const pagesFound=q?all.filter(k=>rank(k)<9).sort((a,b)=>rank(a)-rank(b)):[];
  matches=q?Daily28.search(lookup,q):[];
  const result=q?[[matches.length?'相关功能':'搜索结果',pagesFound]]:groups;
  items.innerHTML=result.map(([heading,keys])=>{
   const hits=keys.filter(k=>S&&on||['档案','设置','指南','绘卷'].includes(k));
   return hits.length?'<section><h3>'+heading+'</h3><div>'+hits.map(k=>'<button type="button" data-dest="'+k+'"'+(lastPanel===k&&!fromHome?' aria-current="page"':'')+'>'+esc(title(k))+'</button>').join('')+'</div></section>':''
  }).join('');
  const records=matches.length?'<section class="desk-specific"><h3>直接前往</h3><div>'+matches.map(({type,label,info},i)=>'<button type="button" data-hit="'+i+'"><small>'+esc(type)+'</small><span>'+esc(label)+'</span><em>'+esc(info||'')+' ›</em></button>').join('')+'</div></section>':'';
  const preferPage=pagesFound.length&&rank(pagesFound[0])<=2;
  items.insertAdjacentHTML(preferPage?'beforeend':'afterbegin',records);
  if(!items.children.length)items.innerHTML='<p role="status">没有找到，试试任务名、技能名或考核项目。</p>';
  if(q)items.querySelector('button')?.classList.add('desk-first');
  items.closest('.desk-find').scrollTop=0
 }
 function toggle(v,returnFocus=true){
  if(v===!jump.hidden)return;
  jump.hidden=!v;quick.setAttribute('aria-expanded',String(v));sheet.inert=v;route.inert=v;top.inert=v;
  if(v){field.value='';lookup=on&&S?Daily28.index(S):[];paint();field.focus({preventScroll:true});return}
  matches=[];lookup=[];items.replaceChildren();field.value='';
  if(fromHome){
    fromHome=false;
    if(returnFocus&&overlay.open)overlay.close()
   }else if(returnFocus)quick.focus({preventScroll:true})
 }
 function pending(){
  return !!page.querySelector('#look-save:enabled')||dirty?.isConnected&&page.contains(dirty)&&Array.from(dirty.elements||[]).some(v=>v.matches('input,select,textarea')&&!v.disabled&&!['hidden','submit','button'].includes(v.type)&&
    (v.type==='checkbox'||v.type==='radio'? v.checked!==v.defaultChecked : v.tagName==='SELECT'?v.selectedIndex!==Math.max(0,[...v.options].findIndex(o=>o.defaultSelected)):v.value!==v.defaultValue))
 }
 function allow(){return !pending()||confirm('当前表单还有未保存的输入。确定放弃并离开吗？')}
 const section=k=>({任务:window.Quest,战报:window.Training,联动:window.Flow})[k];
 let forwarding=false;
 function localBack(){return page.querySelector('[data-desk-back]:not([hidden]):not(:disabled)')}
 function back(){
  const b=localBack();
  if(b){forwarding=true;try{b.click()}finally{forwarding=false}return}
  if(pages.length)openPanel(pages.pop(),true);else if(overlay.open)overlay.close()
 }
 function backHint(){
  const b=localBack(),previous=stack.at(-1)?.view,headBack=$('#panelBack');
  headBack.hidden=!b&&!pages.length;
  headBack.title=b?(b.getAttribute('data-desk-back')||'返回上一层'):previous?'返回'+title(previous):'返回';
  headBack.setAttribute('aria-label',headBack.title)
 }
 function scrolling(){
  return {view:lastPanel,y:sheet.scrollTop,details:[...page.querySelectorAll('details')].map(x=>x.open),
    day:page.querySelector('[data-db-date][aria-expanded=true]')?.dataset.dbDate,
    chat:$('#talklist')?.scrollTop,
    nav:section(lastPanel)?.captureNav?.(),progress:window.ProgressNav?.capture(lastPanel),
    restore:page.restoreDesk,assessment:['技能','属性'].includes(lastPanel)&&window.Assess?.captureView?.(),
    task:page.querySelector('[data-task-detail]')?.dataset.taskDetail,journal:page.querySelector('[data-journal]')?.dataset.journal,search:$('#searchNote')?.value,year:$('#yr')?.value,opened:[...page.querySelectorAll('.chronicle details[open]')].map(d=>d.closest('[data-rev]')?.dataset.rev),tab:page.querySelector(':scope > .tabs button.active')?.textContent,ref:page.querySelector('.ref-tabs .active')?.dataset.table,key:$('#refSub')?.value,trend:$('#rk-chart')?.value,who:S?.id,stamp:branchStamp}
 }
 function before(k,back){
  toggle(false,false);
  if(!overlay.open)stack=[];
  returning=back?stack.pop():null;
  if(overlay.open&&!back&&k!==lastPanel){stack.push(scrolling());if(stack.length>8)stack.shift()}
  dirty=null
 }
 function after(k,back){
  if(!overlay.open)return;
  window.alignPanels?.();quick.hidden=!on||!S||k==='建档';
  backHint();
  const prior=returning;returning=null;
  if(!back||!prior||prior.view!==k||prior.who!==S?.id)return;
  // Reopen only the chosen day, reading its details from the current save.
  if(prior.day&&(k==='复盘'||k==='日志'&&prior.journal==='week')){
   if(k==='日志')journal('week');
   const day=[...page.querySelectorAll('[data-db-date]')].find(b=>b.dataset.dbDate===prior.day);
   if(day&&day.getAttribute('aria-expanded')!=='true')day.click();
   sheet.scrollTop=prior.y;
   return
  }
  if(k==='日志'&&prior.journal){
   journal(prior.journal,prior.year);
   if(prior.search&&$('#searchNote')){const field=$('#searchNote');field.value=prior.search;field.dispatchEvent(new Event('input'))}
   for(const d of page.querySelectorAll('.chronicle details'))if(prior.opened.includes(d.closest('[data-rev]')?.dataset.rev))d.open=true;
   sheet.scrollTop=prior.y;return
  }
  if(prior.nav&&section(k)?.restoreNav?.(prior.nav)){sheet.scrollTop=prior.y;return}
  if(prior.progress&&window.ProgressNav?.restore(k,prior.progress)){sheet.scrollTop=prior.y;return}
  if(prior.assessment){prior.assessment();sheet.scrollTop=prior.y;return}
  if(prior.restore)prior.restore();
  if(['小辰怡','档案','指南','清单'].includes(k)){
   if(prior.stamp===branchStamp)page.querySelectorAll('details').forEach((d,i)=>{if(i<prior.details.length)d.open=prior.details[i]});
   if(prior.chat!=null&&$('#talklist')&&prior.stamp===branchStamp)$('#talklist').scrollTop=prior.chat;
   sheet.scrollTop=prior.y;return
  }
  if(prior.restore){sheet.scrollTop=prior.y;return}
  if(k==='任务'&&prior.task&&S.tasks.some(t=>t.id===prior.task)){
   Quest.render(prior.task);sheet.scrollTop=prior.y;return
  }
  if(prior.stamp!==branchStamp)return;
  if(prior.ref&&k==='标准')Reference.show(prior.ref,prior.key);
  if(prior.trend&&k==='成长')Power.trend(prior.trend);
  if(prior.tab&&['人物','资源','日志'].includes(k)){
   const b=[...page.querySelectorAll(':scope > .tabs button')].find(x=>x.textContent===prior.tab);
   if(b&&!b.classList.contains('active'))b.click()
  }
  sheet.scrollTop=prior.y
 }
 quick.onclick=()=>toggle(true);
 document.addEventListener('keydown',e=>{
   if(overlay.open||!on||!S||quiet||e.repeat||e.isComposing||!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='k')return;
   e.preventDefault();openPanel('任务');fromHome=true;toggle(true)
 });
 field.oninput=paint;
 jump.addEventListener('click',e=>{
  const b=e.target.closest('[data-dest],[data-hit]');
  if(b){if(allow()){
   const direct=fromHome,hit=matches[b.dataset.hit];
   toggle(false,false);
   if(hit){openPanel(hit.area,direct);hit.go()}
   else visit(b.dataset.dest,direct)
  }}else if(e.target===jump||e.target.closest('.desk-x'))toggle(false)
 });
 overlay.addEventListener('keydown',e=>{
  if(e.isComposing||overlay.classList.contains('evolving'))return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!quick.hidden){e.preventDefault();toggle(jump.hidden);return}
  if(!jump.hidden){
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();toggle(false)}
   if(e.key==='Enter'&&e.target===field){e.preventDefault();e.stopPropagation();items.querySelector('button')?.click()}
   if(['ArrowUp','ArrowDown'].includes(e.key)){
    const a=[field,...items.querySelectorAll('button')],i=a.indexOf(e.target);
    e.preventDefault();a[(i+a.length+(e.key==='ArrowDown'?1:-1))%a.length].focus()
   }
   return
  }
  if(e.key==='Escape'&&pending()){
    e.preventDefault();e.stopPropagation();if(allow())overlay.close()
  }
 },true);
 overlay.addEventListener('cancel',e=>{
   if(overlay.classList.contains('evolving'))return;
   if(!jump.hidden){e.preventDefault();toggle(false)}
   else if(!allow())e.preventDefault()
 });
 overlay.addEventListener('close',()=>{if(!overlay.open){toggle(false,false);dirty=null;stack=[]}});
 const mark=e=>{if(e.target.form&&e.target.form.id!=='askLan')dirty=e.target.form};
 page.addEventListener('input',mark,true);
 page.addEventListener('change',mark,true);
 window.addEventListener('beforeunload',e=>{if(pending()){e.preventDefault();e.returnValue=true}});
 // In-page navigation replaces the editor without calling openPanel.
 const exits=['[data-ref]','[data-desk-back]','#panelRoute button','#panelBack','header .close','.tabs button','.pc-tabs button','button[data-panel]','[data-leave-form]','.q-back',
  ...['list','detail','editPath','assign','lan','flow','new','ach'].map(k=>'[data-q="'+k+'"]'),
  ...['back','logs','hist','person','run'].map(k=>'[data-as="'+k+'"]'),
  ...['mode','prev','next','tasks','history','edit','remove','observe','duplicate'].map(k=>'[data-pt="'+k+'"]'),
  '#loadIntake','#intakeRestore','#intakeForget','[data-rk="back"]','[data-flow="back"]','[data-h="back"]','[data-pt="back"]','[data-pt="cancel"]','[data-tr-report]'].join(',');

 overlay.addEventListener('click',e=>{
  const active=e.target.closest('.pc-tabs button[aria-pressed=true],button[data-pt=mode][aria-pressed=true]');
  if(active&&pending()&&!localBack()){e.preventDefault();e.stopImmediatePropagation();return}
  if(forwarding||!jump.hidden||overlay.classList.contains('evolving')||!pending())return;
  const box=overlay.getBoundingClientRect();
  const outside=e.target===overlay&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom);
  if((outside||e.target.closest(exits))&&!allow()){
    e.preventDefault();e.stopImmediatePropagation()
  }
 },true);
 const tabs=()=>{
  for(const b of page.querySelectorAll('button.act[data-panel]')){
   b.classList.toggle('desk-out',!b.classList.contains('chosen')&&!/[›→‹]/.test(b.textContent))
  }
  for(const el of page.querySelectorAll('.tabs,.pc-tabs,.artMenu')){
   if(!el.hasAttribute('role'))el.setAttribute('role','group');
   const active=el.querySelector('button.active,button[aria-selected=true],button[aria-current=page],button[aria-pressed=true]');
   if(el.classList.contains('tabs'))for(const b of el.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===active));
   if(active&&el.clientWidth&&el.scrollWidth>el.clientWidth){
    const bounds=el.getBoundingClientRect(),b=active.getBoundingClientRect();
    if(b.left<bounds.left||b.right>bounds.right)el.scrollLeft+=b.left-bounds.left-(bounds.width-b.width)/2
   }
  }};
 let queued=false;
 new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;backHint();tabs()})}}).observe(page,{childList:true,subtree:true});
 const top=document.createElement('button');
 top.id='desk-top';top.title='回到顶部';top.setAttribute('aria-label',top.title);top.innerHTML=icon('next');top.hidden=true;sheet.after(top);
 top.onclick=()=>sheet.scrollTo({top:0,behavior:move?'smooth':'instant'});
 const update=()=>{top.hidden=!overlay.open||sheet.scrollTop<Math.max(430,sheet.clientHeight*.86)||sheet.scrollTop+sheet.clientHeight>sheet.scrollHeight-65||!!page.querySelector('form:not(#askLan)')};
 sheet.addEventListener('scroll',update,{passive:true});overlay.addEventListener('close',update);
 function settings(focus){
  const links=on?[['化身','个性化','user'],['指南','操作指南','paper']]:[['绘卷','修行绘卷','gallery'],['指南','操作指南','paper']];
  page.innerHTML='<div class="desk-settings stack"><section class="card desk-pref"><h4>画面与声音</h4>'+
    (ki?'':'<button class="setting" data-setting="earth"><span>场景风格</span><strong>'+(earth?'人间山水':'云上仙境')+'　⇄</strong></button>')+
    settingRow('motion','场景动效与视差',move)+settingRow('sound','交互音效',sound)+
    (displays()?'<button class="setting" data-setting="full">'+(document.fullscreenElement?'退出全屏':'全屏欣赏')+'<strong>'+icon('expand')+'</strong></button>':'')+'</section>'+
    '<section class="desk-options">'+links.map(([to,t,sym])=>'<button class="act" data-panel="'+to+'">'+icon(sym)+t+'</button>').join('')+'</section>'+
    '<section class="card desk-save"><div class="row"><div><h4>存档管理</h4><p class="muted">'+(S&&on?(S.example?'示例档案':'个人档案')+' · '+esc(S.name)+' · r'+S.rev:'本机保存与恢复')+'</p></div>'+btn('我的存档','档案')+'</div></section>'+
    '<div class="desk-exit actions"><button class="act" data-setting="hide">隐去界面</button>'+(on?'<button class="act" data-setting="leave">返回启动页</button>':'')+'</div><p class="note">自在极意　·　4.4.0</p></div>';
  if(focus)page.querySelector('[data-setting="'+focus+'"]')?.focus({preventScroll:true})
 }
 function guide(){
  guidebook();
  const original=Array.from(page.querySelectorAll(':scope>h4')).map(x=>[x.textContent,x.nextElementSibling?.textContent||'']);
  const link=on&&S&&window.SaveLink?.status()?.state==='ready';
  original.splice(1,0,['日常记录',link?'在 Codex 或 Claude Code 里打开此项目，和系统精灵讨论长期目标与今天可用的时间。网页里的系统精灵是离线规则助手，共用本机档案，对话各自保留。':'网页里的系统精灵是离线规则助手，可以登记测评和成绩。想让 AI 陪你规划主线，请用 Codex 或 Claude Code 打开项目文件夹。双击版的浏览器存档与 AI 项目档案独立。']);
  original.push(['修行录','足迹按登记顺序排列，近七日按日期汇总。阶段战报可以查验收结果，年鉴按发生年份归档。']);
  original.push(['快速前往','进入主界面后，按 ⌘ K 或 Ctrl K，或在面板标题栏点放大镜，搜索「测评」「日记」「战力」等。按 Esc 关闭当前面板。']);
  const dest={'查看进度':'成长','关联成果':'联动','修行录':'日志','查看战力':'战力','看懂我的水平':'标准','愿景与目标':'任务','和精灵说话':'小辰怡','场景风格':'设置','我的形象':'化身','实力与形态':'境界','成长与观察':'成长','资源里程碑':'里程碑','日常记录':'日记','保存与恢复':'档案','场景与快捷键':'绘卷'};
  page.innerHTML='<div class="desk-guide"><div class="heroBand"><div><h3>从今天开始</h3><p>选一个目标，记下行动，再回来看看结果。</p></div></div>'+original.map(([t,x],i)=>'<details'+(i===(on?1:0)?' open':'')+'><summary>'+esc(t)+'</summary><p>'+esc(x)+'</p>'+(dest[t]&&(on||['设置','档案','绘卷'].includes(dest[t]))?btn(esc(title(dest[t])),dest[t]):'')+'</details>').join('')+'</div>'
 }
 return {before,after,settings,guide,back}
})();
