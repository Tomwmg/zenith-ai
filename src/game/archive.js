const profileFields=[
 ['basic','基本情况','生活阶段、职业、责任或希望我知道的背景'],
 ['vision','眼下的方向','最近想解决什么，想获得怎样的改变？'],
 ['limits','想保留的事','你的原则和时间边界'],
 ['skills','技能与经验','能独立做什么，最近一次表现如何？'],
 ['body','身体与认知','已有成绩、测试条件与日期'],
 ['past','重要经历','贡献、困难、结果，以及做过的取舍'],
 ['material','其他材料','可以直接粘贴自述或原来的初始化资料']
];
const field=(k,t,v='',ph='',len=3000,area=false)=>'<label>'+esc(t)+(area?'<textarea name="'+k+'" maxlength="'+len+'" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>':'<input type="text" name="'+k+'" value="'+esc(v)+'" maxlength="'+len+'" placeholder="'+esc(ph)+'">')+'</label>';
const readForm=f=>Object.fromEntries([...new FormData(f).entries()].map(([k,v])=>[k,typeof v==='string'?v.trim():v]));
function guessProfile(source){
 const x={},line=keys=>source.match(new RegExp('(?:^|[\\n，,。；; ])(?:'+keys+')[：:为是 ]*([^，,。；;\\n]{1,160})'))?.[1]?.trim()||'';
 x.name=line('我叫|称呼|叫我|姓名|昵称').slice(0,18);
 x.vision=line('当前方向|眼下的生活与方向|方向|目标|我希望|我想|希望|想要');
 x.limits=line('底线|限制|必须保留');x.week=line('可用时段|典型一周|可用时间|空闲时间');
 x.skills=line('已有技能|技能与经验');x.basic=line('基本情况|个人背景');
 x.body=line('身心表现|身体与认知');x.past=line('重要经历');
 return x
}
function moneyExtract(text,issues=[]){
 // Parse only labelled facts. Never turn a mentioned net worth into gross assets.
 const raw=text.normalize('NFKC').replace(/(\d),(?=\d{3}(?:,\d{3})*(?!\d))/g,'$1');
 const fields=[
  ['assets','总资产|资产总额|资产总计|资产合计|资产总值|名下总资产'],
  ['debt','总负债|负债总额|负债总计|负债合计|总债务|债务总额|负债'],
  ['reserve','可用储备|可动用储备|应急储备|储备金'],['expense','每月必要开支|月均必要开支|月必要开支|每月必要支出'],
  ['hours','每周自主时间|每周可支配时间|每周可用时间'],['cash','可用现金|现金余额|现金'],['income','月收入'],
  ['side','本月非工资净收入|非工资净收入'],['workHours','每周谋生工时|每周谋生时间|本月平均每周谋生工时'],
  ['held','代存金额|代存定期'],['earmarked','已预留资金'],['savingPlan','每月计划存入']
 ];
 const values=new Map(),out={},units=new Set(),rows=[],unclear=new Set();
 function unresolved(k){
  if(unclear.has(k))return;
  unclear.add(k);
  issues.push(k==='debt'?'请核对所有借款，直接写明总负债和单位。':k==='assets'?'请直接写明总资产和单位，避免重复统计明细。':'请核对金额、单位及时间，分别填写最终数值。')
 }
 const add=(k,v)=>{if(!values.has(k))values.set(k,new Set());values.get(k).add(v)};
 const prefix='(?:^|[、,。;!\\s])(?:小辰怡)?(?:请帮我|帮我|请)?(?:记一下|更新一下|记下|更新|记录|登记|补充|核对|把|将)?(?:我(?:的)?|本人(?:的)?)?(?:目前|截至今天|现在|当前|本月)?(?:个人(?:的)?)?';
 // Keep field units local. A separate “单位：万元” header/footer applies to
 // bare figures only. Parenthesized comments must not strip an adjacent scale.
 let input=raw
  .replace(/(\d)[ \t]*\([ \t]*(?:人民币)?([亿万千]元?|元)[ \t]*\)/g,'$1$2')
  .replace(/\([ \t]*(?:单位[ \t]*[:为是=]?[ \t]*)?(?:人民币)?([亿万千]元?|元)[ \t]*\)(?=[ \t:为是=约]*(?:\d|零))/g,'($1)')
  .replace(/(?:金额)?单位[ \t]*[:为是=]?[ \t]*(?:人民币[ \t]*)?([亿万千]元?|元)(?=[)、,。;!\s]|$)/g,(_,u)=>{units.add(u[0]);return ' '})
  .replace(/\(([^()\n]*)\)/g,(full,note)=>{
    if(/^[亿万千]元?$|^元$/.test(note))return full;
    if(/单位|美元|港币|欧元|日元|美金/.test(note)){units.add('?');return '？'}
    return ' '
  })
  // Notes leave whitespace. Treat line endings just like the end of the text.
  .replace(/[ \t]+/g,' ').replace(/ (?=[\r\n]|$)/g,'');
 const ambiguous=units.size>1||units.has('?')||/单位\s*[:为是=]/.test(input);
 const shared=units.size===1?[...units][0]:'';
 const amount='(?:人民币|¥)?[ \\t]*(?<sign>-?)(?<integer>\\d+|零)(?:\\.(?<frac>\\d+))?[ \\t]*';
 const currency='(?<suffix>[亿万千](?:[ \\t]*(?:元|块钱|块|人民币))?|元|块钱|块|人民币)?';
 const boundary='(?=[+、。;!\\r\\n]|,(?!\\d)|$|[ \\t]+(?![\\s\\d.亿万千元美港币欧日块？~至到-]))';
 const unitOf=term=>term.suffix?.[0]?.replace(/[^亿万千]/,'元');
 // Only add terms explicitly joined by "+". Don't infer totals from a list of loans.
 const loan='(?:房贷|车贷|消费贷|助学贷款|信用卡(?:欠款)?|借款|贷款)';
 // A complete, explicitly added list may start with a loan name rather than a total label.
 // Keep the first label out of the arithmetic. Unmarked lists remain ambiguous.
 const sumStart=new RegExp('('+prefix+')(?:负债[ :为是]*)?'+loan+'[ :]*(?=(?:人民币|¥)?[ ]*\\d[\\d. ]*(?:亿|万|千)?(?:元|块)?[ ]*\\+)','g');
 input=input.replace(sumStart,(m,prefix,i)=>input.slice(0,i).trimEnd().endsWith('+')?m:prefix+'负债');
 const plus=new RegExp('^\\+[ \\t]*(?:(?<loan>'+loan+')[ \\t:]*)?'+amount+currency+boundary);
 function hundredths(term,unit){
  const scale=({亿:8,万:4,千:3})[unit]||0,frac=term.frac||'';
  if(/[1-9]/.test(frac.slice(scale+2)))return NaN;
  const n=Number((term.integer==='零'?'0':term.integer)+frac.slice(0,scale+2).padEnd(scale+2,'0'));
  return term.sign?-n:n
 }
 for(const [k,label] of fields){
  const hours=['hours','workHours'].includes(k);
  const pattern=prefix+'(?:'+label+')[：: \\t]*'+(hours?'':'(?:\\((?<local>[亿万千]元?|元)\\)[ \\t:]*)?')+
   '(?:约为|为|是|改成|改为|更新为|有|约|=)?[ \\t]*'+amount+(hours?'(?:小时|h)?':currency)+boundary;
  for(const m of input.matchAll(new RegExp(pattern,'gi'))){
   const local=m.groups.local?.[0],suffix=unitOf(m.groups);
   if(m.groups.sign&&k!=='side'||local&&suffix&&local!==suffix){unresolved(k);continue}
   const terms=[m.groups];
   let rest=input.slice(m.index+m[0].length).trimStart();
   while(rest.startsWith('+')){
    const next=!hours&&rest.match(plus);
    if(!next||next.groups.sign||k!=='debt'&&next.groups.loan){unresolved(k);break}
    terms.push(next.groups);
    rest=rest.slice(next[0].length).trimStart()
   }
   if(/^(?:加上|另加|外加|减去|[×*\/÷=~至到-])/.test(rest)){unresolved(k);continue}
   if((k==='debt'||k==='assets')&&/^(?:和|及|以及|还有|另有|另|、|,|;|并加)\s*(?:人民币|¥)?\s*\d/.test(rest)){unresolved(k);continue}
   rows.push({k,hours,terms,local,unit:local||suffix})
  }
 }
 const scaled=rows.some(r=>['assets','debt'].includes(r.k)&&r.unit&&r.unit!=='元');
 for(const {k,hours,terms,local,unit} of rows){
   // Do not borrow a neighbouring field's suffix ("总资产100，负债20万").
   const bare=!hours&&!unit&&/[1-9]/.test(terms[0].integer+(terms[0].frac||''));
   if(bare&&(ambiguous||!shared&&scaled&&['assets','debt'].includes(k))){unresolved(k);continue}
   let cents=0;
   for(const term of terms){
    const scale=hours?'元':unitOf(term)||local||(!ambiguous&&shared);
    if(terms.length>1&&!scale){unresolved(k);break}
    const part=hundredths(term,scale);
    if(!Number.isSafeInteger(part)||!Number.isSafeInteger(cents+part)){unresolved(k);break}
    cents+=part
   }
   if(!hours||cents<=16800)add(k,cents/100)
 }
 if(new RegExp(prefix+'(?:无负债|没有负债|暂无负债|无债务|总负债是零)(?=[、,。;!\\s]|$)').test(input))add('debt',0);
 const separateLoan=new RegExp('(?:^|[,、;。\\n]|(?<![+\\s])[ \\t]+)(?:另有|还有|另加|另外)?[ \\t]*'+loan+'[ \\t:为是约]*(?:\\d|零)');
 if(/负债[ :为是]*(?:房贷|车贷|消费贷|贷款)/.test(input))unresolved('debt');
 if(separateLoan.test(input)&&!/(?:总负债|负债总额|负债合计|负债总计|总债务|债务总额|其中|包含)/.test(input))unresolved('debt');
 for(const [k,label] of fields.slice(0,2)){
  if(!values.has(k)&&new RegExp(prefix+'(?:'+label+')[ \\t:为是约]*(?:人民币|¥)?[ \\t]*(?:\\d|[零一二两三四五六七八九十百千万])').test(input))unresolved(k)
 }
 // Ambiguous duplicate figures must be resolved in the editable draft.
 for(const [k,candidates] of values){
  if(candidates.size>1)unresolved(k);
  if(!unclear.has(k))out[k]=[...candidates][0]
 }
 return out
}
const resourceNames={cash:'可用现金',income:'月收入',assets:'总资产',debt:'总负债',reserve:'可动用储备',expense:'月均必要开支',hours:'每周自主时间',side:'本月非工资净收入',workHours:'本月平均每周谋生工时',held:'代存定期',savingPlan:'每月计划存入',earmarked:'已预留资金'};
let intakeData={};
function intake(seed=null,more=false,reviewed=false){
 if(window.zizaiLocal&&personal){openPanel('档案');notice('本项目已有共享档案。请继续修炼或使用另一份项目目录。');return}
 const x={...seed},canResume=!seed&&Object.values(intakeData).some(Boolean);
 page.innerHTML='<div class="heroBand"><span class="petFace"></span><div><h3>我是你的系统精灵小辰怡</h3><p>宿主，你想成为什么样的人？<br><button type="button" class="act chosen" id="firstTry">体验觉醒</button></p></div></div>'+
 '<p>'+(window.zizaiLocal?'这里是离线规则助手，和打开此项目的 AI 共用本机档案，对话各自保留。':'想让 AI 陪你修炼？用 Codex 或 Claude Code 打开项目文件夹，告诉它「小辰怡，读完项目，唤醒我的人生修炼系统」。')+'</p>'+
 '<p class="muted">'+(window.zizaiLocal?'':'网页里是离线规则助手。进度只存当前浏览器，与 AI 项目档案独立。')+'填个昵称就能开始。</p>'+
 (canResume?'<div class="actions"><button class="act" id="intakeRestore">继续本次未提交草稿</button><button class="act" id="intakeForget">丢弃草稿</button></div>':'')+
 '<form id="intake" class="stack">'+field('name','怎么称呼你',x.name,'名字或昵称',20)+field('vision','你的第一个愿望',x.vision,'选填 · 我想成为……',380)+
 '<details '+(more?'open':'')+'><summary>更多资料 · 可以以后再补</summary><div class="stack">'+field('material','自由粘贴',x.material,'自述、经历、旧资料单等。只保留你愿意留下的内容。',18000,true)+field('week','典型一周的可用时间',x.week,'能稳定留给自己的时段',1000)+
 profileFields.filter(([k])=>!['vision','material'].includes(k)).map(([k,t,ph])=>field(k,t,x[k],ph,3000,true)).join('')+'<button class="act" type="button" id="loadIntake">导入旧资料单</button></div></details>'+
 (reviewed?'<label><input id="extractAgain" type="checkbox">重新从材料补全空白项</label>':'')+
 '<p class="muted">'+(window.zizaiLocal?'进度保存在本机项目的 .local 文件夹。':'')+'建档不会自动接取任务，也不会将未测项记成零分。</p><button class="act chosen" id="intakeSubmit">让小辰怡整理</button><span id="prepareState" class="muted" role="status" hidden></span></form><div class="actions">'+btn('载入存档','档案')+'</div>';
 $('#firstTry').onclick=tryAwakening;
 if(canResume){
  $('#intakeRestore').onclick=()=>intake(intakeData,true);
  $('#intakeForget').onclick=()=>{intakeData={};intake()};
 }
 $('#intake').oninput=e=>{if($('#intakeRestore'))$('#intakeRestore').parentElement.remove();intakeData=readForm(e.currentTarget)};
 $('#loadIntake').onclick=importFile;
 $('#intake').onsubmit=async ev=>{
  ev.preventDefault();
  const form=ev.currentTarget;
  if(form.dataset.busy)return;
  const v=readForm(form),auto=!reviewed||$('#extractAgain')?.checked;
  if(auto&&v.material){
   form.dataset.busy='1';form.setAttribute('aria-busy','true');
   const controls=[...form.elements],status=$('#prepareState');
   controls.forEach(c=>c.disabled=true);
   status.hidden=false;status.textContent='小辰怡正在整理原文，稍后请核对候选内容…';
   let ai={};
   try{ai=await Spirit.extract(v.material)||{}}catch{}
   if(!form.isConnected||!overlay.open||lastPanel!=='建档')return;
   controls.forEach(c=>c.disabled=false);status.hidden=true;delete form.dataset.busy;form.removeAttribute('aria-busy');
   for(const [k,rule] of Object.entries(guessProfile(v.material))){
    if(v[k])continue;
    const phrase=typeof ai[k]==='string'?ai[k].trim():'';
    v[k]=phrase&&phrase.length<=(k==='name'?20:200)&&v.material.includes(phrase)?phrase:rule;
   }
  }
  if(!v.name){notice('先留下一个称呼吧');$('#intake input').focus();return}
  intakeData=v;intakeReview(v)
 }
}
function intakeReview(v){
 const issues=[],extracted=moneyExtract([v.material,v.week].filter(Boolean).join('\n'),issues);
 const warning=Flow.balanceCheck(extracted)||issues[0];
 const display=Object.entries(extracted).map(([k,n])=>resourceNames[k]+' '+formatNum(n)+(['hours','workHours'].includes(k)?' 小时':' 元')).join(' · ');
 page.innerHTML='<h3>'+esc(v.name)+' 的起点</h3><p class="muted">请核对这份草稿。八项属性的初始参考值均为 10 分。以后告诉小辰怡具体项目和成绩，即可逐项更新。</p><dl class="data">'+[
 ['人物',Forms.title(0)+' · 历史待核 · 称号未佩戴'],['眼下方向',v.vision||'以后再定'],['时间与资源',[v.week,display].filter(Boolean).join(' · ')||'暂未填写'],['任务','尚未接取'],['技能',v.skills||'基础技能从一阶起步'],['身体与认知',v.body||'八项从常人 10 分起步'],['成就与经历',v.past||'历史待核'],['保留的事',v.limits||'待补充'],['背景',v.basic||'待补充']
 ].map(([k,t])=>'<div><dt>'+k+'</dt><dd>'+esc(t)+'</dd></div>').join('')+'</dl>'+
 (v.material?'<details><summary>查看保留的原始材料</summary><p class="verbatim">'+esc(v.material)+'</p></details>':'')+
 (warning?'<p class="muted" role="alert">'+esc(warning)+' 可返回修改，或先只保留原始材料。</p>':'')+
 (display?'<label><input id="useValues" type="checkbox">确认上面的金额与时间数字可作当前快照</label>':'')+
 '<div class="actions"><button class="act" id="editIntake">返回修改</button><button class="act chosen" id="confirmIntake">确认建档</button></div>';
 $('.sheet').scrollTop=0;$('#editIntake').onclick=()=>intake(v,true,true);
 $('#confirmIntake').onclick=()=>{
  if($('#useValues')?.checked&&warning)return notice(warning);
  const d=blank(v.name);
  d.baseline={version:1,attrs:{},skills:Object.fromEntries(Assess.library(d).map(k=>[k.id,{rank:1,note:'默认起点，不表示拥有资格证。'}]))};
  for(const [k] of profileFields)d.profile[k]=v[k]||'';
  d.resources.week=v.week||'';
  if($('#useValues')?.checked)Object.assign(d.resources,extracted);
  if(v.week||$('#useValues')?.checked){d.resources.asof=today();d.resourceHistory.push(copy(d.resources))}
  if(storeNew(d)){intakeData={};showWorld(true);notice('建档完成 · 点击小辰怡，聊聊你的第一步')}
 }
}
function exportBook(s=S){downloadFile('自在极意-'+s.id+'-r'+s.rev+'.json',JSON.stringify(s));notice('已生成完整存档，请在下载目录确认')}
function legacyToNew(v){
 const r=legacyEngine.assemble(v);
 if(v.类型==='空白')throw Error('空白模板没有个人记录，请新建个人档');
 const get=k=>r.data.get(k),name=get('人物').get('称呼')?.v||'旧档旅人';
 const d=blank(String(name).slice(0,20),v.类型==='示例');
 d.origin=v.档案号;d.legacy=v;d.profile.basic=[...get('人物')].filter(([k])=>k!=='称呼').map(([k,x])=>k+' · '+x.v).join('\n');
 d.resources.note=[...get('资源')].map(([k,x])=>k+' · '+x.v).join('\n');
 for(const [key,{v:value,r:row}] of get('记忆'))d.memories.push({id:uid(),date:row.发生,text:key+' · '+value});
 for(const [key,{v:value}] of get('临时'))d.temporary.push({id:uid(),text:key+' · '+value.说明,until:value.复查==='下次确认'?today():value.复查,date:today()});
 for(const [key,{v:value,r:row}] of get('任务'))Quest.importTask(d,key,value,row.发生);
 for(const [key,{v:value,r:row}] of get('技能'))if(value.阶&&validDay(row.发生))Assess.importLegacySkill(d,key,value.阶,row.发生,value.说明,value.状态!=='已核');
 for(const [key,{v:value,r:row}] of get('成就'))if(validDay(row.发生)&&row.发生<=today())Honor.importAward(d,key,value,row.发生,row.依据);
 d.profile.past='旧档 '+d.origin+' 共 '+v.记录.length+' 条。过往境界、非标准技能及未结构化记录请在修行录中核对。';
 return d
}
function importFile(){
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';
 file.onchange=()=>{if(file.files[0])loadBook(file.files[0])};
 file.click()
}
async function loadBook(f,source){
  try{
   if(f.size>12*1024*1024)throw Error('文件超过 12 MiB，请选择系统导出的单人档案。');
   const v=JSON.parse((await f.text()).replace(/^\uFEFF/,''));safeTree(v);
   if(v.format==='life-intake-v1'&&v.values?.length===7&&v.values.every(x=>typeof x==='string')){
    intakeData={...Object.fromEntries(['basic','vision','week','skills','body','past','material'].map((k,i)=>[k,v.values[i]])),name:guessProfile(v.values[0]).name};
    openPanel('建档');intake(intakeData,true);return
   }
   if(v.example===true||v.cur?.example===true||v.类型==='示例')return notice('该文件是旧版体验档。请选择个人存档，现有记录未改动。');
   if(lastPanel!=='档案')openPanel('档案');
   if(v.格式==='人生存档/1'){
    const d=legacyToNew(v),prior=readList().find(x=>x.origin===d.origin);
    if(prior&&JSON.stringify(prior.legacy)===JSON.stringify(v)){notice('该旧档已迁移，直接打开即可');return}
    if(confirm('发现 '+v.类型+'旧档「'+d.name+'」共 '+v.记录.length+' 条。会保留原文，迁移可核对的技能、任务摘要、记忆和成就，其他资料留待核实。'+(prior?'检测到同号版本，将分开保存。':'')+'确认导入？')&&storeNew(d,'旧版档案迁入','保留原始记录 '+d.origin))showWorld(true);
    return
   }
   checked(v);
   const recorded=v.events.at(-1).stats,currentSnapshot=snapshot(v);
   // A 2.x receipt describes 2.x measurements. Validate the chain and unchanged
   // counters, but never compare an old derived rank with a different scoring model.
   const sameModel=recorded.model===8;
   const fields=sameModel?['skill','awards','realm','power','step','stepPhase','model','coreKey','basis','tasks','reserve']:recorded.model>=2?['awards','tasks']:['awards'];
   if(v.tier&&![2,3,4,5,6,7,8].includes(recorded.model)||fields.some(k=>recorded[k]!==currentSnapshot[k])||sameModel&&JSON.stringify(recorded.attr)!==JSON.stringify(currentSnapshot.attr))throw Error('末次事件与当前能力或荣誉不一致，请核对原始存档');
   let prev=null,broken=false;
   try{prev=read(v.id)}catch{broken=true}
   if(prev&&JSON.stringify(prev.cur)===JSON.stringify(v)){pickSlot(v.id);notice('已打开相同版本 · 无重复记账');return}
   const chain=prev?prev.cur.events.findIndex((e,i)=>JSON.stringify(v.events[i])!==JSON.stringify(e)):-1;
   const newer=prev&&chain===-1&&v.rev>prev.cur.rev;
   if(source&&(!newer||prev.stamp!==source.stamp||source.cur.id!==v.id||v.rev!==source.cur.rev+1))return notice('当前进度已变化，未载入升级档');
   if(window.zizaiLocal&&personal&&!newer)return notice('共享模式仅支持一份个人档案。可用空白项目或离线版导入该副本。');
   const label=broken?'同号本机档无法读取。保留该档，将本次备份另存为独立副本。':prev?(newer?'历史前缀一致。确认后将用此文件覆盖本机「'+prev.cur.name+'」r'+prev.cur.rev+' 全部面板与资料。原版保留到下次写入前，可在存档中回退。':'与现有 r'+prev.cur.rev+' 不一致。保留原档，另存为独立副本。'):'将添加独立存档。';
   if(!confirm('个人档「'+v.name+'」 r'+v.rev+' · '+Forms.log(v.events.at(-1).label)+'\n'+label+'\n确认载入？'))return;
   if(newer){
    if(read(v.id)?.stamp!==prev.stamp)return notice('本机存档有变动，请重新核对后再导入');
    const entry={stamp:uid(),cur:v,undo:prev.cur};
    if(db.set(SLOT+v.id,JSON.stringify(entry))){setCurrent(entry);showWorld(true)}
   }else{
    if(prev||broken){v.forkOf=v.id;v.id=(v.example?'DEMO-':'JS-')+uid();v.name=v.name.slice(0,17)+'·副本'}
    if(storeNew(v))showWorld(true)
   }
  }catch(e){notice('无法载入 · '+(e instanceof SyntaxError?'需要完整的 JSON 文件':e.message))}
}
async function localUpdate(id,packet){
 const source=read(id);
 if(!source||source.cur.example||source.cur.rev!==packet.from)return notice('未匹配到同版本存档，原进度不变');
 let data;
 try{
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const canonical=(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v;
  const base='local-update-v1\n'+JSON.stringify(source.cur,canonical);
  const raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(base));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  data=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(packet.iv)},key,decode(packet.blob))
 }catch{return notice('升级包与本机进度不一致，未改动存档')}
 return loadBook(new Blob([data]),source)
}
function archive(){
 const stamps=new Map(),all=readList(stamps),personalSlot=x=>!x.example&&!x.id.startsWith('DEMO-');
 const list=all.filter(personalSlot),current=list.find(x=>x.id===S?.id);
 const retired=all.filter(x=>!personalSlot(x));
 const changed=!!current&&stamps.get(current.id)!==branchStamp;
 const linkBox=window.LinkUI?.html()||'';
 let backup=null,backupIssue=false;
 if(current&&!current.error&&!changed)try{
  const prior=read(current.id)?.undo;
  if(prior){
   if(prior.id!==current.id||prior.example!==current.example)throw Error('备份编号不一致');
   backup=checked(prior)
  }
 }catch{backupIssue=true}
 page.innerHTML='<section class="book-intro"><div class="row"><h3>本机档案　'+list.length+'</h3>'+(linkBox?'':'<span class="pill">'+(window.zizaiLocal?'本机共享档':'浏览器独立档')+'</span>')+'</div>'+linkBox+'<p class="muted">换设备、换浏览器或清理网站数据前，先导出完整档。备份包含明文资料，请妥善保管。</p></section>'+
 '<div class="actions">'+(window.zizaiLocal&&list.length?'':btn('新建个人档','建档'))+'<button class="act" id="importFile">导入存档</button>'+'</div><hr class="sep"><div id="books" class="stack">'+
 list.map((x,i)=>'<section class="card '+(x===current?'marked':'')+'"><div class="row"><h4><span class="book-name">档案</span> '+esc(x.name)+'</h4><span class="pill">'+(x===current?'当前 · ':'')+(x.error?'待核对':'个人')+'</span></div><div class="book-meta"><span>'+(x.error?'':'r'+x.rev+'　·　'+esc(x.events.at(-1).saved))+'</span><details><summary>存档编号</summary><code>'+esc(x.id)+'</code></details></div><p>'+esc(x.error?'保留原文件，建议导出检查。':Forms.log(x.events.at(-1).label))+'</p><div class="actions">'+(x.error?'':'<button class="act chosen" data-open="'+i+'">'+(x===current&&changed?'载入新进度':x===current&&on?'返回场景':'打开档案')+'</button>')+'<button class="act" data-export="'+i+'">导出完整档</button>'+(x===current&&backup?'<button class="act" id="revert">回退至 r'+backup.rev+'</button>':'')+'</div><details class="desk-risk"><summary>移除存档</summary><button class="act danger" data-remove="'+i+'">'+'删除此档'+'</button></details></section>').join('')+'</div>'+
 (backupIssue?'<p class="warning">上一版备份未通过核对，已停用回退。请先导出当前版本。</p>':'')+
 (list.length?'':'<p class="empty">还没有个人存档。可以新建档案，或从备份恢复。</p>')+(S&&db.get(KEY+'origin.'+S.id)?'<div class="card stack"><h4>升级前的原档</h4><p>保留原版记录和六境。可下载后通过导入另存副本。移除长期隐私记录时这份快照也会清除。</p><button class="act" id="originalBook">导出升级前的原档</button></div>':'');
 if(linkBox)window.LinkUI.refresh();
 if(retired.length)archivedData(retired,stamps);
 if($('#originalBook'))$('#originalBook').onclick=()=>downloadFile('自在极意-升级前-'+S.id+'.json',db.get(KEY+'origin.'+S.id));

 $('#importFile').onclick=importFile;
 const extra=document.getElementById('archive-update');
 if(extra){
  const packet=JSON.parse(extra.textContent);
  for(const [i,b] of list.entries()){
   if(b.error||b.example||b.rev!==packet.from)continue;
   const upgrade=document.createElement('button');
   upgrade.className='act chosen';upgrade.textContent='升级本机存档至 r'+(b.rev+1);
   upgrade.onclick=()=>localUpdate(b.id,packet);
   $('#books [data-open="'+i+'"]').before(upgrade)
  }
 }
 $('#books').onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;const t=b.dataset;
  if(t.open!=null){if(list[t.open]===current&&on&&!changed){overlay.close();return}pickSlot(list[t.open].id)}
  if(t.export!=null){
   const x=list[t.export],raw=db.get(SLOT+x.id);
   if(raw===null)return notice('该档已不存在，请刷新存档列表');
   if(x.error&&raw===stamps.get(x.id))return downloadFile('自在极意-待核对.json',raw);
   try{exportBook(read(x.id).cur)}catch{notice('当前档已变动，请重新进入存档列表')}
  }
  if(t.remove!=null){
   const x=list[t.remove];if(!confirm('删除「'+x.name+'」在此浏览器中的记录和回退副本？'+(window.SaveLink?.linked(x.id)?'同时删除 AI 命令共用的本机档。':'')+'此操作不可撤销。下载过的文件不受影响。'))return;
   if(!x.example&&prompt('为防误删，请输入档案名称「'+x.name+'」')!==x.name)return;
   const raw=db.get(SLOT+x.id);
   let unchanged=false;
   try{unchanged=raw!==null&&(x.error?raw:JSON.parse(raw).stamp)===stamps.get(x.id)}catch{}
   if(!unchanged)return notice('该档已在其他页面变动，请重新核对后再删除');
   if(!db.del(SLOT+x.id))return notice('无法清除本机存档');
   db.del(KEY+'origin.'+x.id);
   if(db.get(KEY+'personal')===x.id)db.del(KEY+'personal');
   if(personal===x.id)personal='';
   if(x.id===S?.id){setCurrent(null);showWorld(false);openPanel('档案')}else{archive();updateDoor()}
   notice('本机此档已清除')
  }
  if(b.id==='revert'&&backup&&confirm('回到 r'+backup.rev+' 吗？当前版本将保留在回退位置，可再次切换。')){
   let a;try{a=read(S.id)}catch{return notice('当前档未通过核对，请重新进入')}
   if(a?.stamp!==branchStamp||a.stamp!==stamps.get(S.id)||backup.id!==S.id||backup.example!==S.example)return notice('存档版本或编号不一致，请重新进入');
   const f={stamp:uid(),cur:checked(backup),undo:a.cur};
   if(db.set(SLOT+S.id,JSON.stringify(f))){setCurrent(f);archive();notice('已返回 r'+S.rev)}
  }
 }
}

// Version 2.6 and earlier could leave separate practice slots. Never merge them
// into a personal slot, materialize their names on first paint, or delete on boot.
function archivedData(items,stamps){
 const drawer=document.createElement('details');
 drawer.className='retired-books';
 drawer.innerHTML='<summary>历史数据管理</summary>';
 page.append(drawer);
 drawer.ontoggle=()=>{
  if(!drawer.open||drawer.querySelector('section'))return;
  drawer.insertAdjacentHTML('beforeend','<section class="stack"><p class="muted">旧版体验记录不计入个人进度。导出的文件仅供留存，不能作为个人存档载入。</p>'+
   items.map((x,i)=>'<div class="row"><span>'+esc(x.name)+(x.error?'':' · r'+x.rev)+'</span><div class="actions"><button class="act" data-retired-export="'+i+'">导出</button><button class="act danger" data-retired-remove="'+i+'">移除</button></div></div>').join('')+'</section>');
 };
 drawer.onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const x=items[b.dataset.retiredExport??b.dataset.retiredRemove];
  if(!x||!x.id.startsWith('DEMO-')||x.id===S?.id||window.SaveLink?.linked(x.id))return;
  const remove=b.dataset.retiredRemove!=null;
  if(remove&&!confirm('确定移除旧版体验档「'+x.name+'」和回退副本？移除后无法恢复，个人档不受影响。'))return;
  const raw=db.get(SLOT+x.id);
  let same=false;
  try{same=raw!==null&&(x.error?raw:JSON.parse(raw).stamp)===stamps.get(x.id)}catch{}
  if(!same)return notice('记录已变化，请重新打开存档管理');
  if(!remove)return downloadFile('自在极意-历史记录-'+(Number(b.dataset.retiredExport)+1)+'.json',raw);
  if(!db.del(SLOT+x.id))return notice('移除失败，原数据已保留');
  db.del(KEY+'origin.'+x.id);archive();notice('已移除旧版体验记录')
 }
}


// The preview only swaps DOM nodes. Keep the original form, draft and handlers intact.
function tryAwakening(){
 if($('#intake').dataset.busy)return;
 const form=[...page.childNodes],title=$('#panelTitle'),previous=title.textContent;
 // Match the fictional scores in the CLI demo. Never run these actions against the active character.
 const titleLine='叮！这次，主角是你。';
 const cards=window.demoCards();
 const card=(profile,scene)=>'<p class="trialReward">'+profile.name+' · '+scene+'</p>'+
  '<div class="trialStat">角色战力 <strong>'+profile.power.toFixed(2)+'</strong></div>';
 const tracks={
  '跑步':[
  [titleLine,
   '<p>第一境 · 平平无奇普通人</p>'+
   '<div class="trialStat">战力 <strong>98.42</strong><span>离突破还差 1.58</span></div>'+
   '<progress value="98.42" max="100" aria-label="距第二境的战力进度"></progress>'+
   '<p class="muted">已测 · 一分钟记住 20 位数字，舒尔特方格 24 秒</p>',
   '宿主，你想成为什么样的人？','我要成为世界上跑得最快的人！'],
  ['收到宿主愿望',
   '<p>新手任务 · 跑出第一公里</p>'+
   '<div class="trialStat">计时跑 <strong>1000</strong> 米</div>'+
   '<p>找块安全的场地，按舒服的节奏跑完全程，回来告诉我用时。</p>'+
   '<p class="trialReward">奖励 · 解锁耐力实测，按成绩结算战力。</p>',
   '以博尔特的百米 <span>9 秒 58</span> 为目标！先测耐力，再测百米。宿主，接吗？','接！'],
  ['叮！主线已接取',
   '<p>冲过终点，你按下了秒表。</p>'+
   '<div class="trialStat"><strong>04:32</strong><span>1000 米 · 全程用时</span></div>'+
   '<progress value="1000" max="1000" aria-label="已跑完全程"></progress>',
   '宿主，第一公里跑了多久？','跑完了，4 分 32 秒！'],
  ['叮！恭喜宿主突破',
   '<p>「跑出第一公里」完成 · <span>耐力 10 → 22</span></p>'+
   '<div class="trialStat">战力 98.42 → <strong>103.81</strong><span>+5.39</span></div>'+
   '<p class="trialReward">第二境 · 初入江湖小菜鸟</p>',
   '下一关，测一次百米。看看你和 <span>9 秒 58</span> 还差多少！']
  ],
  '做产品':[
   [titleLine,
    card(cards.pitch,'新品发布会')+'<p>「我们升级了夜景算法。」第一排的爸妈面面相觑。</p>',
    '宿主，你想让谁听懂这场发布会？','我想让爸妈也听懂！'],
   ['收到宿主愿望',
    '<p>新手任务 · 一句话发布会</p><p>不用技术词。只说一句话，讲清谁在什么场景能得到什么好处。</p>',
    '奖励是一次试讲反馈。宿主，接吗？','接！'],
   ['叮！主线已接取',
    '<p>想象一下，今天是妈妈的生日。蛋糕端上来了，屋里的灯熄了。</p>',
    '你举起这台新手机，会怎么跟妈妈说？','妈，吹蜡烛的时候不用开灯，我也能拍清你笑的样子。'],
   ['叮！试讲过关',
    '<p class="trialReward">「一句话发布会」交稿 1/1</p><p>从「夜景算法」到「妈妈吹蜡烛时的笑脸」，这回听众能想象出画面了。</p>',
    '下一关，把这句话讲给一个人听。放下讲稿，听听他能复述出什么。']
  ],
  '写歌':[
   [titleLine,
    card(cards.song,'深夜录音棚')+'<p>同一句副歌，连着唱还是中间停一拍？</p>',
    '宿主，你希望听众离开录音棚时还记得什么？','我想写一首听一遍就会哼的歌！'],
   ['收到宿主愿望',
    '<p>新手任务 · 十秒副歌</p><p>录两版十秒原创副歌，第二版中间停一拍。找位朋友各听一遍，别告诉他区别。</p>',
    '奖励是一次盲听反馈。宿主，接吗？','接！'],
   ['叮！主线已接取',
    '<p>两版都听完了。关掉录音，请朋友把还记得的那一句哼出来。</p>',
    '他哼回来的是哪一版？','第二版！正是我停了一拍的地方。'],
   ['叮！盲听完成',
    '<p class="trialReward">「十秒副歌」首次盲听 1/1</p><p>这位朋友记住了第二版。先保留两份录音，下一次交换播放顺序。</p>',
    '下一关，换位听众再试一次。看看他会不会也在同一个地方停下来。']
  ]
 };
 let current='跑步';
 function show(step){
  const steps=tracks[current];
  const [heading,body,line,next]=steps[step];
  title.textContent='体验觉醒';
  page.innerHTML='<section class="stack" id="awakening">'+
   '<div class="heroBand"><span class="petFace"></span><div><h3>'+heading+'</h3><p>虚构演示 · '+(step+1)+'/'+steps.length+' · 不写入档案</p></div></div>'+
   (step===0||!next?'<div class="trialTopics" role="group" aria-label="选择体验主线">'+Object.keys(tracks).map(k=>
    '<button class="act" data-trial="'+k+'" aria-pressed="'+(k===current)+'">'+k+'</button>').join('')+'</div>':'')+
   '<section class="card" role="status">'+body+'</section>'+
   '<p class="trialLine"><b>小辰怡</b>　'+line+'</p>'+
   (next?'<button class="act chosen" id="trialNext">'+next+'</button>':
    '<p>轮到你了。用 Codex 或 Claude Code 打开项目，告诉它「小辰怡，唤醒我的人生修炼系统。我想……」</p>')+
   '<button class="act'+(next?'':' chosen')+'" id="trialExit">'+(next?'跳过演示，去建档':'建立我的档案')+'</button>'+
   '<p class="muted">'+(window.zizaiLocal?'在此建档后，网页离线规则助手与本项目的 AI 共用本机档案。':'这里是离线规则助手。浏览器档案与 AI 项目档案独立。')+'</p></section>';
  $$('#awakening [data-trial]').forEach(b=>b.onclick=()=>{current=b.dataset.trial;show(0)});
  if(next)$('#trialNext').onclick=()=>show(step+1);
  $('#trialExit').onclick=()=>{
   title.textContent=previous;
   page.replaceChildren(...form);
   $('.sheet').scrollTop=0;
   $('#intake input').focus({preventScroll:true})
  };
  $('.sheet').scrollTop=0;
  title.focus({preventScroll:true})
 }
 show(0)
}
