// Combat power is derived on read. Old receipts stay intact and remain visible in the journal.
window.Power=(()=>{
 const hud=$('#powerHUD');
 const meter=n=>'<span class="bp-track"><i style="width:'+Math.max(0,Math.min(100,n))+'%"></i></span>';
 const bolt='<svg aria-hidden="true" width="21" height="24" viewBox="0 0 21 24"><path fill="#ff912b" d="M10 1h10l-6 8h6L4 24l3-11H1Z"/><path fill="#ffe566" d="M10 1h8L9 11h7L5 21l4-10H3Z"/></svg>';
 const show=n=>Number.isFinite(n)?String(Standing29.round(n)):'—';
 const fixed=n=>Number.isFinite(n)?n.toFixed(2):'—';
 const display=p=>p.live||p.best;
 const powerName=p=>p.live?'战力':'战力试算';
 const line=p=>Forms.title(p.index)+'，'+powerName(p)+' '+fixed(p.value)+'，本版巅峰 '+fixed(p.peak)+'。';
 const unit=n=>Number(n.toFixed(4)).toString();
 const report=()=>{
  const p=Rank.power(),v=display(p);
  return line(p)+'\n属性与技能合算 '+show(v.rawAbility)+' 点，折为个人能力 '+show(v.ability)+' 点。再与财富 '+show(p.wealth.value)+' 点合算。\n'+(p.index<2?'前三境只看当前战力。':p.proof?'已核实绩「'+p.proof.title+'」，第 '+(p.proofIndex+1)+' 层。':'暂无确认的现实成就。')+p.hint
 };
 const receipts=(s,current=true)=>s.events.filter(e=>e.stats?.model===8||(!current&&[2,3,4,5,6,7].includes(e.stats?.model)));
 const direction=n=>n>0?'+'+show(n):n<0?show(n):'持平';
 const gapLabel=g=>g.power<.01?'差不足 0.01':'还差 '+fixed(g.power);
 const progress=p=>p.gap&&!p.gap.powerMet?Math.min(99,p.percent):p.percent;
 const call=(s,p)=>!s.tier?'旧档试算':p.ready?'核对突破':p.maxed?'最高境界':p.gap.powerMet?'待核实绩':gapLabel(p.gap);
 function home(s){
  const p=Rank.power(s),prev=receipts(s).at(-2)?.stats.power??receipts(s).at(-1)?.stats?.openingPower,diff=Number.isFinite(prev)&&p.live?Standing29.round(p.value-prev):0;
  hud.dataset.points=p.value??'';hud.setAttribute('aria-label',line(p)+p.hint+'查看战力明细');hud.title=line(p)+p.hint;
  hud.innerHTML='<span class="bp-head">'+bolt+'<span>'+powerName(p)+'</span><b>'+fixed(p.value)+'</b>'+(diff?'<em class="'+(diff<0?'bp-down':'')+'">'+direction(diff)+'</em>':'')+
   '<small>'+call(s,p)+'</small></span>'+meter(progress(p));
  window.WorldHud?.identity(s,p)
 }
 function chip(s){
  const p=Rank.power(s);
  return '<button class="bp-chip" data-panel="战力">'+bolt+'<b>'+powerName(p)+' '+fixed(p.value)+'</b>'+meter(progress(p))+'<span>查看明细　›</span></button>'
 }
 const pathNames={S:'技能',E:'实绩',A:'属性',W:'净资产'};
 const gates=p=>p.gap?'<div class="bp-routes bp-doors"><div class="'+(p.gap.powerMet?'bp-met':'')+'"><b>'+(p.gap.powerMet?'✓ ':'')+'战力条件</b><p>'+fixed(p.value)+' / '+p.gap.target+(p.gap.powerMet?'　已达标':'　'+gapLabel(p.gap))+'</p>'+meter(progress(p))+'</div>'+
 (!p.gap.needsProof?'<div class="bp-met"><b>自动认定</b><p>战力达标即可晋升</p><small>四境起核对实绩</small></div></div>':'<div class="'+(p.gap.proofMet?'bp-met':'')+'"><b>'+(p.gap.proofMet?'✓ ':'')+'实绩条件</b><p>'+esc(p.gap.proofMet?p.proof.title:Rank.levels[p.index+1].label)+'　'+(p.gap.proofMet?'已达标':'待核验')+'</p><small>'+(p.proof?'已有第 '+(p.proofIndex+1)+' 层':'尚无有效实绩')+'　/　要求第 '+(p.index+2)+' 层</small></div></div>'):'';
 function player(p){
  const desc=p.maxed?'已达最高境界':p.ready?'可突破 · '+Forms.title(p.best.index):'下一境 · '+Forms.title(p.index+1);
  return '<button type="button" data-panel="战力" class="bp-player"><span><strong>'+esc(desc)+'</strong><small>巅峰战力 '+fixed(p.peak)+'　›</small></span>'+
   (p.gap?'<span><small>'+(p.gap.powerMet?'✓ ':'')+'战力 '+fixed(p.value)+' / '+p.gap.target+'</small><small>'+(!p.gap.needsProof?'达标自动晋升':(p.gap.proofMet?'✓ 已核':'待核')+' · '+Rank.levels[p.index+1].label)+'</small></span>'+meter(progress(p)):'')+'</button>'
 }
 function pathView(p,j){
  const t=p.nextPaths[j];if(!t)return '';
  const action=t.challenge?'去挑战':{S:'查看考核',E:'核对实绩',A:'查看测法',W:'核对快照'}[t.lane];
  const status=t.lane==='E'?(p.gap.powerMet?'战力已达标，核验实绩即可申请突破。':'只核对成果，战力仍需独立达标。'):
    '预计 '+fixed(t.projected)+' 战力（+'+fixed(t.projected-p.value)+'）'+(!t.meetsPower?' · 还需提升其他能力':!p.gap.needsProof?' · 自动晋升':!p.gap.proofMet?' · 仍需相应实绩':' · 两项可达标');
  const other=t.otherSkill;
  const alternative=other?'<div class="bp-duo"><div><strong>也可以选　'+esc(other.title)+'</strong><p>预计 '+fixed(other.projected)+' 战力'+(p.gap.proofMet?'':' · 仍需相应实绩')+'</p><p>'+esc(other.detail)+'</p></div><button type="button" class="actionlink" data-route-open="'+j+'" data-pair="other">'+(other.challenge?'去挑战':'查看考核')+' ›</button></div>':'';
  const alt=t.alternative;
  const paired=alt?'<div class="bp-duo"><div><strong>组合路线　'+fixed(alt.projected)+' 战力</strong><p>'+esc(alt.name)+' '+alt.rank+' 阶 ＋ 一项尚未计分的属性 '+alt.mark+' 分'+(p.gap.proofMet?'':'，仍需相应实绩')+'</p></div><div class="actions"><button type="button" class="actionlink" data-route-open="'+j+'" data-pair="skill">查看'+alt.rank+'阶考核 ›</button><button type="button" class="actionlink" data-route-open="'+j+'" data-pair="attr">选属性 ›</button></div></div>':'';
  return '<div class="bp-try"><div><strong>'+esc(t.title)+'</strong><p>'+status+'</p></div>'+
   '<button type="button" class="act" data-route-open="'+j+'">'+action+' ›</button></div>'+
   (alt?'<details><summary>单项路线的考核条件</summary><p>'+esc(t.detail)+'</p></details>':'<p class="muted">'+esc(t.detail)+'</p>')+alternative+paired
 }
 function next(p){
  if(!S.tier||p.maxed)return '<section class="card rk-call"><div><h4>'+(!S.tier?'旧档试算':'最高境界')+'</h4><p>'+esc(p.hint)+'</p></div>'+btn('十境图鉴','境界')+'</section>';
  if(p.ready)return '<section class="card stack bp-goal"><div class="row"><h4>可突破　'+Forms.title(p.best.index)+'</h4><button class="act chosen" data-bp-approve>核对突破</button></div><p>✓ 综合战力 '+fixed(p.value)+' / '+Standing29.threshold(p.best.index)+'　　✓ '+esc(p.proof.title)+' · 第 '+(p.proofIndex+1)+' 层</p></section>';
  const routes=p.nextPaths;
  const tabs=routes.length>1?'<div class="bp-options" role="group" aria-label="切换核验项目">'+routes.map((t,j)=>'<button type="button" data-route="'+j+'" aria-pressed="'+(!j)+'">'+(t.challenge?'阶内挑战':pathNames[t.lane])+'</button>').join('')+'</div>':'';
  const trial='<div class="bp-paths">'+tabs+'<div class="bp-preview" aria-live="polite">'+pathView(p,0)+'</div></div>';
  return '<section class="card stack bp-goal"><div class="row"><h4>下一境　'+Forms.title(p.index+1)+'</h4>'+btn('十境图鉴','境界')+'</div>'+gates(p)+trial+'</section>'
 }
 function mountPaths(p){
  const tabs=Array.from(page.querySelectorAll('[data-route]')),preview=page.querySelector('.bp-preview');
  for(const b of tabs)b.onclick=()=>{
   tabs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   preview.innerHTML=pathView(p,+b.dataset.route)
  };
  if(preview)preview.onclick=ev=>{
   const b=ev.target.closest('[data-route-open]');if(!b)return;
   const path=p.nextPaths[+b.dataset.routeOpen],t=b.dataset.pair==='other'?path.otherSkill:path;
   if(b.dataset.pair==='attr'){openPanel('属性');return}
   if(b.dataset.pair==='skill'&&t.alternative){
    openPanel('技能');Assess.skillDetail(t.alternative.id,t.alternative.rank-1);return
   }
   if(t.lane==='S'){
    if(t.challenge)return Assess.openChallenge(t.id);
    openPanel('技能');
    if(t.id)Assess.skillDetail(t.id,t.level);
   }
   if(t.lane==='E'){openPanel('境界');Rank.edit({index:t.level})}
   if(t.lane==='A'){openPanel('属性');if(t.id)Assess.detail(t.id)}
   if(t.lane==='W')openPanel('资源')
  }
 }
 function panel(){
  const p=Rank.power(),v=display(p),i=v.index;
  const top='<section class="bp-banner" style="'+Forms.style(i)+'"><div><small>'+(!S.tier?'旧档 · 只读试算':Forms.title(i))+'</small><div>'+bolt+' '+powerName(p)+' <strong>'+fixed(v.value)+'</strong></div></div>'+(ki?Forms.art(i):'')+
   '<div class="bp-full"><div class="bp-status"><span>本版巅峰 <b>'+fixed(p.peak)+'</b></span><span>'+(S.tier?(i<3?'自动认定':'已确认'):'试算')+' <b>第 '+(i+1)+' 境</b></span><span>晋升 <b>'+p.route+'</b></span></div></div></section>';
  const stats='<section class="card bp-split"><div class="bp-formula"><h4>战力构成</h4><div>个人能力 <b>'+show(v.ability)+'</b>　财富 <b>'+show(p.wealth.value)+'</b>　综合 <strong>'+fixed(v.value)+'</strong></div></div>'+
    '<div class="bp-columns">'+p.rows.map(([name,val,max],j)=>{
     const k=Standing29.kinds[j],items=p.found.filter(x=>x.lane===k);
     const target=['属性','技能','资源'][j],notes=items.map(x=>x.title.replace(' · 经历折算','')).join('、');
     return '<button type="button" class="bp-row" data-panel="'+target+'"><span><b>'+name+' ›</b><em>'+(v.units?show(v.totals[k]*100/v.units)+'%':'—')+'</em></span>'+meter(v.units?100*v.totals[k]/v.units:0)+'<small>'+esc(k==='W'&&p.wealth.gapYuan>0&&p.wealth.gapYuan<=100?'距下一档还差 '+p.wealth.gapYuan+' 元':notes||['10 分起点不加分','从技能考核开始',p.wealth.note][j])+'</small></button>'
    }).join('')+'</div><p class="bp-cap">属性与技能合算 '+show(v.rawAbility)+' 点'+(v.rawAbility>300?'，超过 300 的部分取 40%，折为 '+show(v.ability)+' 点':'，未超过 300，全额计入')+'。再与财富合算。上图按折算后的等价值占比展示，三项分数不能直接相加。</p></section>';
  const evidence='<section class="card stack bp-ledger"><h4>计分依据　·　'+p.found.length+'</h4>'+
   p.found.map((x,i)=>'<details data-evidence="'+esc(x.key)+'"><summary>'+esc(x.title)+'　<span>'+show(Standing29.display(x.points))+' 原始点　权重 '+unit(100*x.weight)+'%　等价值 '+unit(x.part)+'</span></summary><p>'+esc(x.date||'')+'　'+esc(x.text)+'</p><p>单项独立折算 '+show(Standing29.display(x.lane==='W'?x.points:Standing29.personal(x.points)))+' 战力。暂不计这一组并重排其他项目，约少 '+fixed(x.gain)+' 战力。</p>'+
    '<button type="button" class="actionlink" data-bp-source="'+i+'">'+({属性:'查看属性记录',技能:'查看技能记录',财富:'查看资产快照'}[x.kind])+' ›</button></details>').join('')+
   (p.excluded.length?'<details><summary>未重复计入　·　'+p.excluded.length+'</summary>'+p.excluded.map(x=>'<p>'+esc(x.title)+'　'+esc(x.reason)+'</p>').join('')+'</details>':'')+
   (p.waiting.length?'<p class="warning">待复核　'+esc(p.waiting.join('、'))+'</p>':'')+
   '<details><summary>计算公式与去重规则</summary><p>每项换成等价值 U = 2 的（原始点 ÷ 100）次方 − 1。同类项目按全额、一半、四分之一依次减半。同一领域只取最高档，如自由泳与蛙泳合并为游泳。属性和技能各排一次，同一份成绩可分别达标。</p><p>个人原始点 = 100 × log₂（1 ＋ 属性与技能加权 U 之和）。仅对超过 300 的部分乘 40%，再转回 U。两类按原比例分摊。财富单独换算。</p><p>综合战力 = 100 × log₂（1 ＋ 个人能力 U ＋ 财富 U）。本次两项 U 合计 '+unit(v.units)+'。按未舍入数值核对门槛，试算只改变所选项目。</p></details>'+
   '<div class="actions">'+Reference.link('境界','战力计分规则','power')+btn('成长轨迹','成长')+btn('核对代表作','境界')+'</div></section>';
  const pending=Assess.pendingReviews?.(S).length;
  const review=pending?'<section class="card rk-call"><div><h4>旧成绩待复核 · '+pending+' 条</h4><p>请确认是否连续完成。核对前保留原始记录，暂不计入战力。</p></div><button class="act" data-bp-review>核对成绩 ›</button></section>':'';
  page.innerHTML='<div class="stack bp-page rk-root">'+top+review+next(p)+stats+evidence+'</div>';
  if(pending)page.querySelector('[data-bp-review]').onclick=()=>{openPanel('属性');Assess.logs()};
  mountPaths(p);
  const approve=page.querySelector('[data-bp-approve]');
  if(approve)approve.onclick=()=>{openPanel('境界');Rank.approve()};
  for(const button of page.querySelectorAll('[data-bp-source]'))button.onclick=()=>{
    const item=p.found[+button.dataset.bpSource],id=item.key.slice(item.key.indexOf(':')+1);
    if(item.kind==='实绩'){openPanel('境界');Rank.edit({id})}
    if(item.kind==='属性'){openPanel('属性');Assess.detail(id)}
    if(item.kind==='技能'){openPanel('技能');Assess.skillDetail(id,button.dataset.bpLevel==null?undefined:+button.dataset.bpLevel)}
    if(item.kind==='财富')openPanel('资源')
  }
 }
 function trend(k='power'){
  const all=receipts(S,k==='power'||k==='skill'||/^a\d/.test(k)),cols={power:'战力',skill:'技能分',awards:'成就分',tasks:'任务完成',reserve:'储备月数',...Object.fromEntries(Assess.summary(S).attrs.map((a,i)=>['a'+i,a.name]))};
  if(k==='power'&&Number.isFinite(all[0]?.stats.openingPower)&&all[0].stats.openingPower!==all[0].stats.power){
   const t=all[0];all.unshift({rev:t.rev-1,saved:t.saved,label:'按本版规则核算的原档起点',stats:{power:t.stats.openingPower}})
  }
  const attr=/^a\d$/.test(k)?Assess.summary(S).attrs[+k.slice(1)]:null;
  const target=attr?'<button class="act" data-chart-attribute="'+attr.code+'">查看'+attr.name+'记录 ›</button>':
    ({power:btn('战力明细','战力'),skill:btn('技能面板','技能'),awards:btn('成就图鉴','成就'),tasks:btn('查看任务','任务'),reserve:btn('查看资源','资源')})[k];
  const get=e=>/^a\d/.test(k)?e.stats.attr[+k[1]]:e.stats[k];
  const rows=all.filter(e=>Number.isFinite(get(e))),curr=all.length?get(all.at(-1)):null,peak=rows.length?Math.max(...rows.map(get)):null;
  const lo=rows.length?Math.min(...rows.map(get)):0,span=Math.max(1,peak-lo);
  const xy=all.map((e,j)=>Number.isFinite(get(e))?[15+j*570/Math.max(1,all.length-1),122-(get(e)-lo)/span*100]:null);
  const path=xy.map((a,j)=>a?(xy[j-1]?'L':'M')+a.join(','):'').join(' ');
  const graph=rows.length===1?'<div class="bp-first"><span aria-hidden="true">◆</span><div><b>'+esc(rows[0].saved||rows[0].date)+'　·　'+esc(cols[k])+'起点 '+get(rows[0])+'</b><p>下一次记录后，就可以比较变化了。</p></div></div>':rows.length?'<svg viewBox="0 0 600 145" role="img" aria-label="按保存顺序的变化趋势">'+[22,72,122].map(y=>'<path d="M15 '+y+'h570" stroke="currentColor" opacity=".2" stroke-dasharray="6 5"/>').join('')+'<path d="'+path+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="3"/>'+xy.map((a,j)=>a?'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="4" fill="currentColor"><title>'+esc(all[j].label)+' · '+get(all[j])+'</title></circle>':'').join('')+'</svg>':'<p>本版尚未新增记录，首次保存后显示趋势。</p>';
  const old=S.events.filter(e=>e.stats?.model>=2&&e.stats.model<8&&Number.isFinite(e.stats.power)).at(-1)?.stats||S.tier?.previous;
  page.innerHTML='<div class="stack rk-root"><div class="row bp-controls"><h4>历次记录</h4><label>查看指标<select id="rk-chart">'+Object.entries(cols).map(([id,t])=>'<option value="'+id+'" '+(id===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div>'+
   '<section class="card rk-chart"><h3>'+cols[k]+'　'+(curr==null&&k==='power'&&Rank.power().best?fixed(Rank.power().best.value)+' · 当前':curr==null&&/^a\d/.test(k)&&S.baseline?(Baseline.attrs(S)[+k.slice(1)].score==null?'待复测':Baseline.attrs(S)[+k.slice(1)].score+' · 当前'):show(curr))+'</h3><p>'+(k==='power'||k==='skill'||attr?'本版最高':'历史最高')+'　'+show(k==='power'?Rank.power().peak:peak)+'　　 有效记录　'+rows.length+'</p>'+graph+'<small>'+(rows.length>1?'按保存顺序排列，缺测留空。':'')+'战力、技能和属性只比较模型 08 的记录。'+(old?'升级前战力 '+show(old.power)+' 单列。':'')+'</small></section>'+
   '<div class="actions">'+target+btn('修行足迹','日志')+'</div><section class="card"><h4>变化来源</h4>'+
   (all.map((e,j)=>{const x=get(e),prev=j?get(all[j-1]):null;if(j&&x===prev&&(k!=='power'||e.stats.coreKey===all[j-1].stats.coreKey))return '';
   return '<div class="rk-proof"><div><small>r'+e.rev+'　·　'+esc(e.saved||e.date)+'</small><b>'+esc(Forms.log(e.label))+'</b>'+(k==='power'&&e.stats.basis?'<p>'+esc(e.stats.basis)+'</p>':'')+'</div><strong>'+show(x)+(Number.isFinite(x)&&Number.isFinite(prev)?'　'+direction(Standing29.round(x-prev)):'')+'</strong></div>'}).reverse().join('')||'<p>旧版记录保留在修行录。首次保存后显示新版趋势。</p>')+'</section></div>';
  if(attr)page.querySelector('[data-chart-attribute]').onclick=()=>{openPanel('属性');Assess.detail(attr.code)};
  $('#rk-chart').onchange=e=>trend(e.target.value)
 }
 return {line,report,panel,home,chip,trend,player};
})();

// Store view state only. Always redraw with the latest ledger on return.
window.ProgressNav=(()=>{
 const find=q=>page.querySelector(q);
 function capture(k){
  if(!['成就','称号','境界','战力','标准','成长'].includes(k))return null;
  const info={opened:[...page.querySelectorAll('details[open]')].map(d=>d.dataset.evidence||d.querySelector('summary')?.textContent)};
  if(k==='战力')return {...info,route:find('[data-route][aria-pressed=true]')?.dataset.route};
  if(k==='成长')return {...info,trend:find('#rk-chart')?.value};
  if(k==='标准')return {...info,ref:find('.ref-tabs .active')?.dataset.table,key:find('#refSub')?.value,sex:find('#refSex')?.value,age:find('#refAge')?.value};
  if(k==='境界')return {...info,index:find('.form-pick.is-focus')?.dataset.key};
  if(k==='称号')return {...info,tab:find('.hn-tabs .active')?.dataset.key};
  const list=find('#hn-search');
  if(list)return {...info,list:[find('.hn-tabs .active')?.dataset.key,list.value,find('#ax23-quality')?.value,document.querySelector('.sheet').scrollTop]};
  if(page.firstElementChild?.awardDetail)return {...info,...page.firstElementChild.awardDetail};
  return null
 }
 function restore(k,info){
  if(k==='战力'&&info.route!=null)find('[data-route="'+info.route+'"]')?.click();
  if(k==='成长'&&info.trend)Power.trend(info.trend);
  if(k==='标准'&&info.ref){
   Reference.show(info.ref,info.key);
   if(info.sex&&find('#refSex')){
    find('#refSex').value=info.sex;find('#refAge').value=info.age;
    find('#refAge').dispatchEvent(new Event('change'))
   }
  }
  if(k==='境界'&&info.index!=null)Rank.preview(+info.index);
  if(k==='称号'&&info.tab)Honor.titles(info.tab);
  if(k==='成就'){
   if(info.card)Honor.detail(info.card,info.list?()=>Honor.achievements(...info.list):undefined,info.list);
   else if(info.list)Honor.achievements(...info.list)
  }
  for(const d of page.querySelectorAll('details'))d.open=info.opened.includes(d.dataset.evidence||d.querySelector('summary')?.textContent);
  return true
 }
 return {capture,restore}
})();
