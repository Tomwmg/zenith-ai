// 自在极意 · 八维属性与技能。原始记录为唯一依据，所有综合值临时计算。
(()=>{
'use strict';
const stats=['未入级','常人','出众','拔萃','超群','卓绝','非凡','超凡','绝顶','巅峰','极境'];
const ranks=['未评定','学徒','入门','熟练','精通','专家','大师','巅峰'];
const prices=[0,0,1,3,7,18,47,123],skillIds=['swim','drive','climb'];
const scope=['肌肉力量与爆发力','速度、平衡与协调','心肺与肌肉耐力','主动活动范围','逻辑、计算与空间处理','短期保持、加工与回忆','观察、注意与信息辨别','感知刺激后的反应速度'];
const trialList=[
['STR','日常负荷记录','kg',null,'在安全舒适范围内，仅记录已完成的同一种日常搬运动作及物品已知重量。写明物品、姿势与移动距离。只记录负荷下限。'],
['AGI','坐姿交叉点地','组',[3,5,7,9,11,13,15,17,19,21],'坐稳，左右脚各在自侧标记点一次，再依次轻点对侧标记，四次为一组。30 秒内只计顺序正确的完整组，单测协调。'],
['END','椅上起坐','次',[5,8,11,14,17,20,23,26,29,32],'仅限身体状态适宜和座椅牢固时，30 秒内平稳坐下再站直为一次，计完整次数。仅测下肢持续动作。'],
['FLX','卡片测距','cm',null,'按背后双手互扣的原姿势，以已知宽度的卡片作长度参照，左右交换后测两次取平均，间距为负，重叠为正。注明参照物与误差。'],
['INT','速算小试','题',[3,5,7,9,11,14,17,20,23,26],'限时 30 秒，随机两位数加减，只用心算，计答对题数。'],
['MEM','拾忆短码','位',[3,4,5,6,7,8,9,10,11,12],'看一串随机的 16 位数字 10 秒，遮挡后默写，计从开头起连续正确的位数。'],
['PER','车次核对','组',[8,12,16,20,24,28,32,36,40,44],'30 秒内判断两串六位数是否一致。答对加 1，答错扣 1，未答不计，总分最低为 0。'],
['REA','左右辨向','ms',[610,555,510,475,445,420,390,360,330,300],'看到随机箭头后，点左或右。抢按和错按无效。5 次有效反应取中位数。']
];
const trials=trialList.map(([attribute,name,unit,thresholds,protocol])=>({attribute,id:attribute+'-T1',version:'T1',trial:true,name,unit,thresholds,protocol,zero:attribute==='REA'?1200:0,better:attribute==='REA'?'lower':'higher'}));
const builtIn=['INT-02','INT-03','INT-04','PER-03','MEM-03','MEM-04','REA-02','INT-01','MEM-01','MEM-02','PER-01','PER-02','PER-04','REA-01','REA-03','REA-04','INT-T1','MEM-T1','PER-T1','REA-T1'];
const e=x=>esc(String(x??'')),node=()=>document.querySelector('#content .as-root'),by=q=>node()?.querySelector(q);
const btn=(t,k,on=false)=>'<button type="button" class="act'+(on?' chosen':'')+'" data-as="'+e(k)+'">'+e(t)+'</button>';
const note=t=>'<p class="muted">'+e(t)+'</p>';
const pill=t=>'<span class="pill">'+e(t)+'</span>';
const on=(key,fn)=>{const b=by('[data-as="'+key+'"]'); if(b)b.onclick=fn};
const page=html=>{document.querySelector('#content').innerHTML='<section class="as-root stack">'+html+'</section>';document.querySelector('.sheet').scrollTop=0};
// Restore the selected standard and the list that led to it, rendering fresh stored data.
function captureView(){
 const root=node(),render=root?.deskView;
 if(!render)return null;
 const find=by('#ax23-find')?.value,expanded=[...root.querySelectorAll('details')].map(d=>d.open),y=document.querySelector('.sheet').scrollTop;
 return ()=>{
  render();
  node()?.querySelectorAll('details').forEach((d,i)=>{if(i<expanded.length)d.open=expanded[i]});
  const field=by('#ax23-find');
  if(find&&field){field.value=find;field.oninput()}
  document.querySelector('.sheet').scrollTop=y
 }
}
function remember(render,local=false){
 node().deskView=render;
 if(local)by('[data-as="back"]')?.setAttribute('data-desk-back','');
 node().querySelectorAll('button:not([type="submit"])').forEach(b=>{
  if(!b.closest('form'))b.setAttribute('data-leave-form','')
 })
}
const top=(title,desc,nav='返回')=>'<div class="row"><div><h3>'+e(title)+'</h3>'+note(desc)+'</div>'+btn('‹ '+nav,'back')+'</div>';
const all=()=>LIB.attrs.items.concat(trials);
const itemBy=id=>all().find(t=>t.id===id);
const attrName=code=>Object.hasOwn(LIB.attrs.attributes,code)?LIB.attrs.attributes[code]:'';
const levels=n=>n==null?'未测':n<10?'未入级':'Lv.'+lvl(n)+' '+stats[lvl(n)];
const lvl=n=>n==null?0:Math.min(10,Math.floor(n/10));
const scoreFmt=n=>{const x=Attr29.shown(n);return x==null?'未测':Number.isInteger(x)?x.toFixed(1):String(x)};
const med=nums=>{const a=nums.slice().sort((x,y)=>x-y),n=a.length;return (a[n>>1]+a[(n-1)>>1])/2};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;--i){let j=rnd(i+1);[a[j],a[i]]=[a[i],a[j]]}return a};
const formal=r=>['正式','等价'].includes(r.type);
// Bound the stimulus set, not the last score threshold (delayed recall reaches 100 at 140).
const caps={'INT-03':30,'INT-04':30,'FLX-02':180,'FLX-03':180,'MEM-01':150,'MEM-03':150,'MEM-04':150,'MEM-T1':16};
const countUnit=t=>['题','位','次','个','组'].includes(t.unit);
const signed=t=>['FLX-01','FLX-04','FLX-T1'].includes(t.id);
// Wide input guardrails in each project's own unit. These are typo checks, not
// grading thresholds. Receipt verification may still read the original numbers.
const guardrails={
 'STR-01':[0,5000],'STR-02':[0,1500],'STR-03':[0,500],'STR-04':[0,250],
 'STR-05':[0,650],'STR-06':[0,700],'STR-07':[0,700],'STR-08':[0,180],'STR-09':[0,30],
 'AGI-01':[8,86400],'AGI-02':[5,86400],'AGI-03':[0,600],'AGI-04':[0,86400],
 'AGI-05':[4,86400],'AGI-06':[10,86400],'AGI-07':[3,86400],'AGI-08':[0,300],
 'END-01':[100,86400],'END-02':[600,86400],'END-03':[0,86400],'END-04':[0,86400],'END-05':[0,5000],
 'FLX-01':[-100,65],'FLX-04':[-150,65],
 'REA-01':[80,60000],'REA-02':[60,60000],'REA-03':[100,60000],'REA-04':[2,3600]
};
const missLimit=2;
// A pair of time periods attached to one result is ambiguous even without
// "总共". Keep distinct, fully specified test clauses independent.
function multiplePeriods(text){
 const raw=text.normalize('NFKC').replace(/\s+/g,'');
 const clauses=raw.split(/早上|上午|中午|下午|晚上|白天|傍晚|早晨|夜里|清晨|[今昨][早晚]/).slice(1);
 return /早晚|早中晚|上下午/.test(raw)||clauses.length>1&&clauses.some(part=>!/[0-9零一二两三四五六七八九十百千万半]/.test(part))
}
function plausibility(t,x,source=''){
 const id=typeof t==='string'?t:t?.id,bounds=guardrails[id];
 const cognitive=Attr29.cognitiveIssue(t,x);if(cognitive)return cognitive;
 if(bounds&&(x<bounds[0]||x>bounds[1]))return '数值超出本项目的录入范围，请核对成绩和单位。';
 if(!source)return '';
 const proof=String(source).normalize('NFKC').replace(/\s+/g,'');
 if(/^REA-0[123]$/.test(id)&&/(?:同一设备反应|听觉测试|本机测评)/.test(proof)){
  const missed=proof.match(/(?:无效|抢按|错按)(\d+)次/);
  if(missed&&+missed[1]>missLimit)return '本轮无效操作超过 '+missLimit+' 次，仅作练习，请重新测试。'
 }
 if(Attr29.continuousItem(id)&&multiplePeriods(proof))return '有多个训练时段，请按一次连续完成的成绩单独登记。';
 if(Attr29.continuousItem(id)&&
   /累计|累积|总共|总计|总量|一共|合计|共计|共(?:做|完成|坚持|撑|拉|有|了|\d|[一二两三四五六七八九十百千])|分(?:了|成)?(?:段|组|开|多次|[\d一二两三四五六七八九十几]+次)|多次|[\d一二两三四五六七八九十几多]组|\d[×xX*+]\d|中途休息|间歇/.test(proof)){
  const explicit=proof.match(/(?:最长连续|一口气|连续|单次|单组最多|最长一组)(?:完成|做|拉|撑|了|达到|为|是|:|(?:标准)?俯卧撑|伏地挺身|引体向上|平板支撑|靠墙静蹲){0,5}(\d+(?:\.\d+)?)(个|次|下|秒)?/);
  if(!explicit||+explicit[1]!==x||(['END-03','END-04'].includes(id)?explicit[2]!=='秒':explicit[2]==='秒'))
   return '累计训练量不能作为单次考核。请单独说明一次连续完成的成绩。'
 }
 return ''
}
function issue(t,x,curve=false,verifyStored=false){
 if(!t||!Number.isFinite(x)||Math.abs(x)>1e7)return '请核对成绩数值。';
 if(t.unit==='百分位'&&(x<0||x>100))return '请输入 0 至 100 的百分位。';
 if(caps[t.id]!=null&&x>caps[t.id])return '本项目最多 '+caps[t.id]+' '+t.unit+'，请核对原始成绩。';
 if(!curve&&countUnit(t)&&!Number.isInteger(x))return '请填写完整的计数，不可使用小数。';
 if(t.better==='lower'&&x<=0)return '请填写大于零的用时。';
 if(x<0&&!signed(t))return '此项成绩不能为负数。';
 return curve||verifyStored?'':plausibility(t,x)
}
const valid=(t,x)=>!issue(t,x);
// Retain the original curve solely for legacy record validation and isolated trial cards.
function score(t,n){
 // The interpolation curve is continuous. Actual counts must still be integers.
 if(!t?.thresholds||issue(t,n,true))return null;
 const sign=t.better==='lower'?-1:1,x=n*sign,a=[t.zero,...t.thresholds].map(z=>z*sign);
 if(x<=a[0])return 0;
 for(let j=1;j<11;j++)if(x<a[j])return 10*(j-1)+10*(x-a[j-1])/(a[j]-a[j-1]);
 return 100
}
const sourceChecks=s=>window.Flow?.checkSources?.(s)||(()=>false);
function history(s=S,changed=sourceChecks(s)){
 const now=today(),records=(s.attrs||[]).filter(r=>r&&formal(r)&&!Attr29.heldOral(r)&&!itemBy(r.itemId)?.trial&&valid(itemBy(r.itemId),r.value)&&!plausibility(r.itemId,r.value,r.source)&&typeof r.date==='string'&&r.date<=now&&!changed(r));
 const bases=new Set(records.filter(r=>r.itemId==='MEM-03'&&r.words?.length===150).map(r=>r.id));
 return records.filter(r=>!r.baseId||bases.has(r.baseId)).map(r=>({...r,...Attr29.project(itemBy(r.itemId),r)})).sort((a,b)=>a.date.localeCompare(b.date))
}
const skillBook03=[
 ["游泳", "在有救生保障的规范环境下，基础体验按原泳程。进入竞技分支时按泳姿、性别、池长、出发和计时规则分别对照。生活技能仍保留技术与安全要求。", [
  ["教练指导下，在浅水区完成漂浮后重新站稳 3 次。", "在指导下完成基础换气、连续前进 10 米，并通过场馆的安全入门。"],
  ["不限泳姿，独立连续游 200 米。", "不限泳姿，100 米用时不超过 3 分钟。"],
  ["连续游 800 米，用时不超过 20 分钟。", "100 米用时不超过 2 分钟。", "两种不同泳姿各连续游 100 米。", "游泳理论与安全题答对至少 16/20。", "在至少两个不同场次分别验证上述泳程与技术要求。"],
  ["生活技能路线需连续游 1,500 米 ≤ 30 分钟、100 米 ≤ 85 秒并掌握多种泳姿，或按竞技专项公开高难线达标。", "生活技能路线须再经两次异场稳定复验和盲评技术对照。竞技路线须有同项目正式对照。"],
  ["以男子长池百自为例，两个独立赛次均 ≤ 51.50 秒并核实赛场与技术，或两次高水平区域公开组前三。其他泳姿或组别须另有公开的同级对照。"],
  ["全国最高组前三或同级独立对照。48.34 秒只是国际级运动健将成绩线。"],
  ["世界最高组前三或同级世界前沿。男子长池百自 2024 年度第八人 47.53 秒作等效线。"]
 ]],
 ["驾驶", "沿用客运、日常驾驶与专业竞赛各自的适用范围。公开道路不进行竞速或人为制造险情。场地和模拟情境由合格机构安排。", [
  ["交通规则与安全基础题答对至少 16/20。", "在教练指导或模拟器中，起步、转向、平稳停车各完成 3 次。"],
  ["持与所驾车辆相符的有效驾驶证。", "至少分 3 天，独立完成 2 条不同日常路线，共计至少 5 趟。", "倒车入库、侧方停车各测 5 次，每项成功至少 4 次。"],
  ["在两种车况或路线条件下完成 3 条陌生路线，全程无需接管。", "独立判断 3 个模拟险情，逐例说清风险、预防和处置，教练评定 3/3 通过。"],
  ["两套未提前练过的封闭场地综合任务，关键安全项全过。", "20 项操作至少 19 项通过，达到同组事先公布的高难线，由教练核验。"],
  ["两类专业运输或操控难题，各有一份独立机构记录与同级基准，或两次高水平区域赛前三。"],
  ["全国同类最高级别竞赛前三，如全国公交驾驶竞赛。不能据此认定其他驾驶类别。"],
  ["相同竞赛专业的世界最高组前三，或有两份独立国际前沿对照。日常里程本身不兑换。"]
 ]],
 ["攀岩", "抱石与绳攀分开核验。不同岩馆的线路标级仅用于选题，跨馆与同场比较优先。速度攀岩用独立赛制，不以速度成绩推定抱石级别。", [
  ["完成 1 次场馆安全入门课。", "在指导下完成 2 次攀爬与安全下撤练习。"],
  ["通过对应项目的场馆安全检查。", "至少分 2 天，完攀 3 条不同的抱石 V0 或顶绳 5a 线路。"],
  ["完攀 5 条不同的抱石 V3 或顶绳 6a 线路，覆盖至少 2 种壁型。", "预选 3 条陌生的抱石 V2 或顶绳 5c 线路，首次尝试成功至少 2 条。"],
  ["完攀 5 条不同的抱石 V6 或先锋 7a 线路，覆盖至少 2 个场馆、3 种壁型。", "预选 3 条陌生的抱石 V4 或先锋 6b+ 线路，首次尝试成功至少 2 条。", "由同场公开组或独立定线员核对难度。"],
  ["两次高水平区域公开赛前三，或两组独立定线、同级选手对照的专业难题均通过。"],
  ["全国同项目最高组前三，或有同级公开对照。单馆 V 级不能直换全国档。"],
  ["世界最高组前三或同等证据。公认的人类前沿突破须另核同项目实绩。"]
 ]],
 ["后端开发", "用完整的需求、可复现测试和实际验收来判断。技术栈名称、工作年限、代码行数不单独计分。", [
  ["在指导下复现一个接口，测试可以运行。"],
  ["独立交付一个可使用的完整功能，核心验收项全通过，有使用或上线记录。"],
  ["至少两次独立交付，两个不同场景均有验收记录。", "其中至少一次独立定位并修复非常规问题，有回归检查。"],
  ["同一负载下比较两套候选设计，正确性和服务目标全过。", "主指标达到事前约定的困难改善线，第二个环境通过复验。"],
  ["解决同行认可的系统难题，至少两种独立环境复现，有外部技术评审及前后数据。"],
  ["有可查的全国领先同类基准，两个独立机构核验本人方案。企业规模不代替个人贡献。"],
  ["国际同类公开基准达到前沿，至少两个独立来源复核，个人贡献可追溯。"]
 ]],
 ["AI Agent", "不同测试集必须记录模型、工具权限、成本与延迟预算。训练题、演示录像、论文署名均不能单独给出高阶。", [
  ["在指导下跑通一个包含工具调用的流程，能解释失败原因。"],
  ["独立完成一个真实工作流，覆盖正常输入、工具失败和交付验收。"],
  ["独立完成两类真实任务，覆盖至少 3 类异常。", "有冻结测试集、失败样本和修复复测。"],
  ["同一留出集比较两套方案。成功率达到事前改善目标，费用、延迟、权限约束全部通过，另一个批次复现。"],
  ["在两个独立场景解决公认难题，有外部复验、数据泄漏检查和本人设计边界。"],
  ["两个独立团队验证全国前沿的真实效果，口径一致且有可追溯贡献。"],
  ["两项独立国际前沿对照，跨集或跨环境复核。仅有研究论文可走成果路线，不能直接授予应用技能。"]
 ]],
 ["制造与维修", "对照完整交付、故障排除、约束条件和复现。一个人修过很多次同种故障只能加强稳定性。", [
  ["跟随师傅复现一个标准工序并完成检查。"],
  ["独立完成一件合格工件或一次可验证的维修。"],
  ["两个不同场景，至少一次自主解决非常规故障或工艺偏差。"],
  ["材料、设备或交期至少两项实质约束，完成原方案难以交付的任务，有验收和对照。"],
  ["获同行核验的工艺难题，在两类独立产品或场景复现，成本、质量或可靠性结果可追溯。"],
  ["同类全国最高组前三或全国标杆工艺，有跨单位独立核验。"],
  ["世界最高组前三或国际前沿工艺，有两份独立跨机构对照。"]
 ]]
];
// 03 projects a new rubric without rewriting the saved rubric, credentials or their IDs.
const minSkill03=[
 '在指导下可重复完成基础操作。',
 '独立完成边界完整的实际任务，满足验收和安全要求。',
 '在变化的条件下稳定完成，含异常处置或等效的专项技术与稳定性验证。',
 '在多重约束下达到预先约定的高难线，有可比对照与他人复核。',
 '难度经同行确认，有两次独立复现与外部核验，或同级竞技表现。',
 '全国最高公开组前三或全国标杆，有同级对照与本人贡献证明。',
 '世界最高水平公开组前三，或两份独立国际前沿对照，本人贡献可核实。'
];
const skillRules03=['前置阶位及本阶全部条件均须通过。每个领域只计最高有效阶位。同一成绩可分别核对属性和技能。','必要的安全和专业资质须全满足。五阶及以上须有可核实的公开成绩、机构或专业记录。全国与国际比赛须核实组别和竞争范围。'];
const canonicalSkill=name=>{
 const key=String(name||'').normalize('NFKC').replace(/[\s·_\-]/g,'').toLowerCase();
 return /^(?:aiagent|智能体|ai智能体)(?:应用|开发|应用开发)?$/.test(key)?'AI Agent'
  :/^(?:后端|服务端)(?:开发|工程|研发|编程|软件开发)?$/.test(key)?'后端开发'
  :/^(?:游泳|自由泳|蛙泳|仰泳|蝶泳|爬泳|仰式|游泳(?:自由泳|蛙泳|仰泳|蝶泳)|(?:短距离|长距离|竞技|公开水域|开放水域)游泳)(?:专项|技术)?$/.test(key)?'游泳'
  :/^(?:驾驶|开车|汽车驾驶|小汽车驾驶)$/.test(key)?'驾驶'
  :/^(?:攀岩|抱石|绳攀|先锋攀|速度攀岩)$/.test(key)?'攀岩'
  :/^(?:制造与维修|制造维修|机械制造与维修)$/.test(key)?'制造与维修':String(name||'').trim()
};
const skillSpec=name=>skillBook03.find(x=>x[0]===canonicalSkill(name));
// Group aliases on read. Keep skillSpec unchanged for old rubrics: replacing
// their criteria would invalidate already verified, individually stored proofs.
const familyNames=[
 ['短跑',/^(?:田径|男子|女子|男|女|田径男子|田径女子)?(?:(?:短跑)?(?:60|100|200|400|六十|一百|百|二百|两百|四百)(?:米|m)(?:短跑|跑|冲刺)?|短跑|百米短跑|百米冲刺|(?:田径)?(?:短跑)?(?:4[×x*](?:100|200|400)(?:米|m)?)?接力(?:跑|赛|交接|交接棒)?|sprinting|sprint)(?:专项|技术|训练)?$/],
 ['快递揽投',/^(?:快递|快件|包裹|邮政快递|邮政|邮件|快递员)(?:收派|收发|揽投|揽派|揽收|收件|派送|派件|投递|投送|配送|送件|分拣揽投|寄递|业务|收寄)(?:业务|操作|服务|技能|员)?$|^(?:快递|快递员|派件|揽投|快递分拣|送快递|收发快递|快递末端配送)$/],
 ['前端开发',/^(?:(?:web|网页|网站|移动端|h5|react|vue|angular|svelte|javascript|typescript|js|ts|html5?)\d*)?(?:前端|frontend)(?:网页|页面|组件|界面|交互|应用|框架|工程化|性能|react|vue|angular|h5|web)?(?:开发|编程|工程|工程师|研发|制作|实现|优化|维护|开发与维护|development|developer|engineering)?$|^(?:vue|react|angular|svelte)\d*(?:\.js)?(?:组件|页面|界面|应用)?开发$|^(?:网页|web页面|html页面|h5页面)(?:制作|实现|开发|布局)$/],
 ['软件开发',/^(?:软件开发|软件工程师|程序开发|程序设计|计算机程序设计|软件编程|全栈开发|全栈工程师|全栈编程|softwaredevelopment|fullstackdevelopment)$/],
 ['后端开发',/^(?:后端|服务端|服务器端|backend|serverside)(?:服务|软件|应用|系统)?(?:开发|工程|研发|编程|工程师|development|engineering|programming|developer)?$/],
 ['AI Agent',/^(?:(?:ai|大模型|llm)?(?:智能体|agent))(?:应用|开发|研发|工程|应用开发|应用研发|development|engineering)$/],
 ['游泳',/^(?:短距离|长距离|短池|长池|竞技|公开水域|开放水域)?(?:游泳)?(?:\d+(?:米|m))?(?:游泳|自由泳|自由式|蛙泳|仰泳|蝶泳|爬泳|混合泳|swimming|breaststroke|backstroke|frontcrawl)(?:游泳|专项|技术|泳姿)?(?:\d+(?:米|m))?$/],
 ['驾驶',/^(?:c[12]|日常|道路|城市|手动挡|自动挡)?(?:驾驶|开车|(?:小型|小|家用|私家)?(?:轿车|汽车|车|客车)驾驶|机动车驾驶|开(?:小车|汽车|轿车)|cardriving|driving)(?:技术|技能|c[12])?$/],
 ['攀岩',/^(?:室内|户外|运动|竞技|自然岩壁)?(?:(?:先锋|难度|速度)?攀岩|抱石|攀石|绳攀|先锋攀|顶绳|领攀|rockclimbing|bouldering)(?:攀岩|攀登|专项|技术)?$/]
];
function skillFamily(name){
 const key=String(name||'').normalize('NFKC').toLowerCase().replace(/[\s·_\-()【】]/g,'');
 // A stack qualifies a backend skill. A language by itself is not that skill.
 const backend=key.replace(/^(?:java|golang|go|python|node\.?js|php|rust|kotlin|c\+\+|c#|web)|(?:java|golang|go|python|node\.?js|php|rust|kotlin|c\+\+|c#)$/g,'');
 return skillSpec(name)?.[0]||familyNames.find(([family,re])=>re.test(family==='后端开发'?backend:key))?.[0]||''
}
// Preserve explicit same-group choices as well as aliases. A pre-existing
// player-selected group can contain two different recognized families.
const knownGroups=new Set([...skillBook03,...familyNames].map(([name])=>name));
const skillGroup=name=>skillFamily(name)||String(name||'').trim();
function independentSkill(name,ceiling=7){
 const key=String(name||'').normalize('NFKC').toLowerCase().replace(/[\s·_\-()【】]/g,'');
 return !!key&&ceiling!==2&&!/(?:快捷键|组合键|快捷按键|热键|单个按键|单个软件命令|单个按钮|单一指令|单一动作|单个动作)(?:操作|使用|训练|练习|熟练度|应用)?$|(?:ctrl|control|shift|cmd|command|alt|option|⌘|⌥|⌃)[+＋](?:\w+[+＋])?\w+$|^(?:excel|word|wps|ppt|powerpoint)?(?:快捷键|组合键|热键)(?:复制|粘贴|剪切|查找|撤回|撤销|保存|全选|切换|删除|ctrl|cmd|command|alt|shift)/.test(key)
}
function groupedSkills(rows){
 const links=new Map(),root=name=>{while(links.has(name))name=links.get(name);return name};
 const names=rows.map(sk=>skillGroup(sk.name));
 rows.forEach((sk,i)=>{
  if(!independentSkill(sk.name,sk.ceiling)||!sk.group||sk.group===sk.name)return;
  const a=root(names[i]),b=root(skillGroup(sk.group));
  if(a===b)return;
  if(knownGroups.has(a)&&!knownGroups.has(b))links.set(b,a);
  else links.set(a,b)
 });
 return rows.map((sk,i)=>{
  const standalone=independentSkill(sk.name,sk.ceiling),group=root(names[i]);
  const groupReason=!standalone?'单个操作作为练习留存，不单独计入战力和收藏分。':
   group!==sk.name?'与「'+group+'」同属一组，按最高有效成绩计分。':'';
  return {...sk,standalone,group,groupReason}
 })
}
function rawLibrary(s){
 const original=LIB.skills.map((t,i)=>({...t,id:skillIds[i],group:t.name,version:'0.2'}));
 return original.concat((s.customSkills||[]).filter(k=>k&&typeof k.name==='string'&&typeof k.id==='string'&&Array.isArray(k.levels)&&k.levels.length===7&&k.levels.every(l=>Array.isArray(l?.items)&&l.items.length&&l.items.every(v=>typeof v==='string'))))
}
const ceilingFor=(name,selected=7)=>Math.min(selected,independentSkill(name)?7:2);
function library(s=S){
 return groupedSkills(rawLibrary(s)).map(k=>{
  const ceiling=ceilingFor(k.name,k.ceiling);
  if(k.rubric===3)return {...k,ceiling};
  const spec=skillSpec(k.name),built=skillIds.includes(k.id);
  // Keep compatible low-level checks. Legacy custom high-level career or teaching
  // requirements remain readable in the historical rubric only.
  const levels=k.levels.map((v,i)=>({name:ranks[i+1],points:prices[i+1],items:spec?.[2][i]||(i<2?v.items:[minSkill03[i]])}));
  return {...k,ceiling,levels,scope:spec?.[1]||k.scope,version:'0.3',rules:[...(built?k.rules.slice(0,3):[]),...skillRules03]}
 })
}
const skData=(s,id)=>(s.skills||[]).find(v=>v?.id===id)||{id,proof:{},review:false};
const cid=(sk,i,j)=>sk.id+'.'+(i+1)+'.'+(j+1);
// Only the scoring note changed. Keep the old seven-stage climbing result valid.
const oldClimbNote='世界最高组前三或同等证据。正式世界纪录在成果路线按 620 结算一次。';
const validSkillPiece=(sk,i,j,p)=>!!(p?.pass&&!p.legacyOnly&&p.source&&p.date&&p.date<=today()&&
 (p.item===sk.levels[i].items[j]||(!p.item&&p.version===sk.version)||
 i===6&&j===0&&p.item===oldClimbNote&&sk.levels[i].items[j]===skillSpec('攀岩')[2][6][0]));
function report(s,sk,changed=sourceChecks(s)){
 const data=skData(s,sk.id), pr=data.proof||{},ids=[];
 const earned=sk.levels.map((l,i)=>l.items.map((_,j)=>validSkillPiece(sk,i,j,pr[cid(sk,i,j)])));
 // The original supervised swim entry plus both independent distance checks
 // establishes the current basic breathing check. A lone guided 10 m does not.
 const first=pr['swim.1.2'];
 if(sk.id==='swim'&&first?.pass&&first.version==='0.2'&&first.item===LIB.skills[0].levels[0].items[1]&&
    earned[1].every((ok,j)=>ok&&!changed(pr[cid(sk,1,j)])))earned[0][1]=true;
 const flags=earned.map((row,i)=>row.map((ok,j)=>ok&&!changed(pr[cid(sk,i,j)])));
 let rank=0;
 while(rank<sk.ceiling&&earned[rank].every(Boolean)){
  earned[rank].forEach((_,j)=>ids.push(pr[cid(sk,rank,j)].id));rank++
 }
 let standardRank=0;
 while(standardRank<rank&&flags[standardRank].every(Boolean))standardRank++;
 const linkReview=standardRank<rank;
 const review=!!data.review||standardRank<rank;
 const next=standardRank<sk.ceiling?flags[standardRank]:[];
 return {id:sk.id,name:sk.name,ceiling:sk.ceiling,group:sk.group,standalone:sk.standalone,groupReason:sk.groupReason,
  rank,standardRank,points:sk.standalone?prices[rank]:0,review,linkReview,currentRank:data.review||!sk.standalone?0:standardRank,ids:[...new Set(ids)],done:next.filter(Boolean).length,total:next.length,flags}
}
// A project, job or employer can produce several independently accepted results.
// Match the delivery at the current level, never an introductory prerequisite.
const outcomeKey=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'');
const deliveryKeys=p=>[p.id&&'proof:'+p.id,p.sourceId&&'source:'+p.sourceId,
 stepTag(p.eventTag)&&'event:'+stepTag(p.eventTag)].filter(Boolean);
const deliveryText=p=>p.date+'|'+outcomeKey(p.source);
function skillReports(s,all,changed=sourceChecks(s)){
 const rows=all.map(sk=>report(s,sk,changed));
 const byId=new Map(all.map(sk=>[sk.id,sk])),seen=new Map(),texts=new Map(),merged=new Map();
 // Avoid transitive merges through a weaker alias whose proof is not scoring.
 const leaders=new Set(),links=challengeSources(s);
 const current=rows.filter(r=>r.currentRank).map(row=>{
  const data=skData(s,row.id),sk=byId.get(row.id);
  const plan=row.currentRank<sk.ceiling&&stepPlan(data,row.currentRank,sk.version);
  return {row,count:creditedSteps(data,plan,links).length}
 }).sort((a,b)=>b.row.currentRank-a.row.currentRank||b.count-a.count||a.row.id.localeCompare(b.row.id));
 for(const {row} of current){
  if(leaders.has(row.group))continue;
  leaders.add(row.group);
  const sk=byId.get(row.id),data=skData(s,row.id),i=row.currentRank-1;
  const proofs=sk.levels[i].items.map((_,j)=>data.proof[cid(sk,i,j)]);
  // Preserve historical results with only matching boilerplate. An explicit
  // shared ID across the whole delivery is required for automatic grouping.
  const results=[...new Set(proofs.filter(p=>p.outcome&&!missingSkillProof(p.outcome)&&outcomeKey(p.source)!==outcomeKey(p.outcome))
    .map(p=>outcomeKey(p.outcome)).filter(x=>x.length>=6))].sort();
  if(!results.length)for(const p of proofs){
   const prior=texts.get(deliveryText(p));
   if(prior&&prior.group!==row.group){
    row.groupReview='与「'+prior.name+'」同日使用了相同的证明文字。请核对两项是否分别验收。'
   }else texts.set(deliveryText(p),row)
  }
  const keys=deliveryKeys(proofs[0]).filter(k=>proofs.every(p=>deliveryKeys(p).includes(k)))
   .map(k=>JSON.stringify([k,results]));
  const prior=keys.map(k=>seen.get(k)).find(Boolean);
  if(prior&&prior.group!==row.group){
   merged.set(row.group,merged.get(prior.group)||prior.group);
   row.groupReview='与「'+prior.name+'」使用同一交付凭证，暂按同组取最高。确有不同成果时，请在本阶留证中补充可独立验收的结果。'
  }
  for(const k of keys)if(!seen.has(k))seen.set(k,row)
 }
 for(const row of rows)if(merged.has(row.group)){
  row.group=merged.get(row.group);
  row.groupReason='同一份交付暂并入「'+row.group+'」。'
 }
 return rows
}
function priorSkill(s,row){
 if(row.standalone===false)return null;
 const old=s.baseline?.version===1&&s.baseline.skills?.[row.id];
 if(!old||old.manual03||row.review||row.currentRank>=2)return null;
 // A manual, failed or stale assessment supersedes the inherited working estimate.
 const changed=sourceChecks(s);
 const pieces=Object.entries(skData(s,row.id).proof||{});
 if(pieces.some(([k,p])=>[1,2].includes(+k.split('.').at(-2))&&(!p.pass||changed(p))))return null;
 return old.rank>=3?old:window.Rank?.priorDelivery?.(s,row)||null
}
const stepPlan=(data,from,version)=>data.steps03?.find(v=>v.from===from&&v.version===version&&!v.retired);
const cleanCriterion=t=>String(t).normalize('NFKC').replace(/[\s。,.，！!]+/g,'').toLowerCase();
// Only screen new submissions. Keep the historical text available for review.
const missingSkillProof=t=>{
 const v=cleanCriterion(t);
 return !/[\p{L}\p{N}]/u.test(v)||/^(?:无|暂无|没有|不详|同上|待定|待补充?|待核实|未完成|未通过|未达标|不合格|没通过|没达标|部分满足|已完成|通过|达标|确认|已核|是|否|示例|测试|test|demo|todo|null|none|(?:尚无|暂无|没有|未提供|缺少|未经|未通过)(?:独立|外部|第三方|同行|公开|有效|正式)*(?:证据|证明|依据|记录|核实|核验|验收|评审|复核))$/.test(v)
};
const stepTag=x=>String(x||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
// Reject explicit non-results on submission only. The latest actual verdict can
// supersede an earlier failure, but a conditional or request is never a result.
function notChallengeResult(value){
 const t=String(value||'').normalize('NFKC').replace(/\s+/g,'');
 if(/[?？]|如果|假如|假设|倘若|^要是|能否|是否|(?:明天|下次|打算|准备|计划|建议|希望|预计|想要|请(?:你|先|再|去|帮我)?|麻烦你?)(?:再|去|先|连续|独立|尝试|按要求)*(?:游|做|跑|练|提交|完成|参加|复核|考核|通过|达标|验证|核验|挑战|训练)|(?:待|尚待)(?:复核|核验|验收|完成)/.test(t))return true;
 let failed=false;
 for(const [word] of t.matchAll(/(?:未(?:能)?|没(?:有)?|不)(?:完成|通过|合格|达标|成功|符合|达成|达到|过关|过(?:$|[，,。!]))|失败|不及格|(?:复核|验收|核验|挑战|考核|测试|重测|补测|今天|本次|这次|现已|终于|已经|最终)(?:已|确认|结果为|顺利)?(?:通过|合格|达标|成功|完成|过关)/g))
  failed=/^(?:未|没|不|失败)/.test(word);
 return failed
}
function sameStepReceipt(a,b){
 const left=stepTag(a.eventTag),right=stepTag(b.eventTag);
 if(a.id&&a.id===b.id||a.sourceId&&a.sourceId===b.sourceId||left&&left===right)return true;
 if(cleanCriterion(a.source)!==cleanCriterion(b.source))return false;
 // A repeated template is permissible for separately identified, different days.
 return !(a.date&&b.date&&a.date!==b.date&&/[\p{L}\p{N}]/u.test(left)&&/[\p{L}\p{N}]/u.test(right))
}
// Read old plans without rewriting them. A repeated result breaks the sequence.
function challengeSources(s){
 const changed=sourceChecks(s);
 let rows;
 const source=id=>(rows??=new Map((window.Flow?.sources?.(s)||[]).map(r=>[r.id,r]))).get(id);
 const ids=r=>r.sourceId?[r.sourceId,...(source(r.sourceId)?.related||[])]:[];
 const related=(p,q)=>!!(p.sourceId&&q.sourceId&&ids(p).some(k=>ids(q).includes(k)));
 return {
  related,stale:q=>!!q.sourceId&&(!q.sourceVersion||changed(q)||source(q.sourceId)?.date!==q.date),
  overlaps:(p,q)=>sameStepReceipt(p,q)||related(p,q)
 }
}
function sameDelivery(a,b,links){
 return !!(links.related(a,b)||
  deliveryKeys(a).some(k=>deliveryKeys(b).includes(k))||
  a.date===b.date&&outcomeKey(a.source)===outcomeKey(b.source))
}
// Only compare signed-off results of other skills. An attribute and a skill
// can intentionally use the same result, as can several criteria of one level.
function sharedResult(s,sk,items,challenge=false){
 const links=challengeSources(s),stale=sourceChecks(s);
 for(const other of library(s)){
  if(other.id===sk.id||!other.standalone)continue;
  const data=skData(s,other.id);
  if(data.review)continue;
  const checks=(data.steps03||[]).filter(p=>!p.retired).flatMap(p=>p.checks);
  const proofs=Object.values(data.proof||{}).filter(p=>p.pass&&!p.legacyOnly&&!stale(p));
  for(const item of items){
   if(checks.some(q=>!links.stale(q)&&sameDelivery(item,q,links)))return {name:other.name,challenge:true};
   if(!challenge&&sk.group===other.group)continue;
   for(const p of proofs)if(sameDelivery(item,p,links)){
    const key=outcomeKey(item.outcome);
    if(key.length>=6&&!missingSkillProof(item.outcome)&&
       ![p.source,p.outcome,item.source].some(x=>key===outcomeKey(x)))continue;
    return {name:other.name,challenge:false}
   }
  }
 }
 return null
}
function creditedSteps(data,plan,links){
 const checks=plan?.checks||[];
 if(!checks.length)return [];
 const used=Object.values(data.proof||{}).filter(x=>x.pass&&!x.legacyOnly);
 for(const [i,q] of checks.entries()){
  if(links.stale(q)||used.some(t=>links.overlaps(t,q)))return checks.slice(0,i);
  used.push(q)
 }
 return checks
}
// The standalone exercise viewer can also load before the combat engine.
const standaloneSkill=[0,0,80,160,250,350,450,550];
function skillRaw(rank,step=0,breakthrough=false){
 if(!Number.isInteger(rank)||rank<1||rank>7)return 0;
 if(window.Standing29?.skill)return Standing29.skill(rank,step,breakthrough);
 if(rank===7)return breakthrough?620:standaloneSkill[7];
 if(!Number.isInteger(step)||step<1||step>3)return standaloneSkill[rank];
 return standaloneSkill[rank]+(standaloneSkill[rank+1]-standaloneSkill[rank])*step/4
}
const skillSolo=x=>window.Standing29?.personal?Standing29.personal(x):Math.min(300,x)+.4*Math.max(0,x-300);
const skillIncrease=(rank,n)=>skillRaw(rank,n)-skillRaw(rank);
const skillSteps=rank=>[1,2,3].map(n=>skillIncrease(rank,n));
// Only use this in views. Computing the candidate list must not re-enter Rank.
function skillReading(s,item){
 const world=item?.rank===7?Math.max(0,...(window.Rank?.evidence?.(s)||[])
  .filter(x=>x.index===6&&x.worldSkill===item.id).map(x=>x.world||0)):0;
 const raw=world===20?skillRaw(7,0,true):item?.value||0;
 return {raw,solo:skillSolo(raw),world}
}
// The assistant and the browser share exactly the same challenge checks.
// A plan belongs to one verified level of one version of the rubric.
function challengeState(s,row,sk){
 const {id,version}=sk,from=row.currentRank,data=skData(s,id);
 const plan=stepPlan(data,from,version),planned=!!plan;
 const links=challengeSources(s),count=creditedSteps(data,plan,links).length,blocked=count<(plan?.checks.length||0);
 const stale=blocked&&links.stale(plan.checks[count]);
 const inherited=!!priorSkill(s,row);
 const prerequisites=inherited?sk.levels.slice(0,2).flatMap((level,i)=>level.items.filter((_,j)=>!row.flags[i][j])):[];
 const reason=sk.standalone===false?sk.groupReason:inherited?'当前按经历折算二阶，先按一、二阶标准核对既有交付。':
  !from?'请先通过正式技能考核。':from>=sk.ceiling?'已达到此项最高阶。':
  stale?'原始成绩已更正或撤回，请核对来源或撤回本组再登记。':
  blocked?'挑战凭证重复，请核对证明或撤回本组再登记。':count===3?'三档已通过，请核对下一阶。':'';
 const allowed=!reason;
 return {id,from,version,allowed,reason,inherited,prerequisites,planned,count,blocked,stale,next:planned&&allowed?count+1:null,
  tests:planned?[...plan.tests]:[],reviewer:plan?.reviewer||'',minimum:plan?.checks.at(-1)?.date||plan?.date||today(),
  steps:from>0&&from<sk.ceiling&&sk.standalone!==false?skillSteps(from):[]}
}
function challengeStatus(s,id){
 const sk=library(s).find(x=>x.id===id);
 if(!sk)throw Error('未找到该技能，请核对技能编号。');
 return challengeState(s,report(s,sk),sk)
}
function challengeInfo(s,row,sk){
 const v=challengeState(s,row,sk);
 return v.allowed?{count:v.count,tests:v.planned?v.tests:null}:null
}
function challengeChange(s,id,op){
 const sk=library(s).find(x=>x.id===id);
 if(!sk)throw Error('未找到该技能，请核对技能编号。');
 const v=challengeState(s,report(s,sk),sk),{from,version}=v;
 const data=skData(s,id),plan=stepPlan(data,from,version);
 const field=(x,max)=>typeof x==='string'&&x.trim().length<=max?x.trim():'';
 const now=today(),action=op?.action;
 if(action==='retire'){
  if(!plan)throw Error('没有可撤回的当前挑战。');
  return {label:'撤回阶内挑战 · '+sk.name,evidence:'本人确认撤回',date:now,
   apply:d=>{stepPlan(skData(d,id),from,version).retired=true}}
 }
 if(!v.allowed)throw Error(v.reason);
 if(action==='plan'){
  if(plan)throw Error('本阶已有挑战标准。需要更换时请先撤回原计划。');
  const tests=Array.isArray(op.tests)?op.tests.map(t=>field(t,300)):[],reviewer=field(op.reviewer,200);
  if(tests.length!==3||new Set(tests.map(cleanCriterion)).size!==3||
     tests.some(t=>cleanCriterion(t).length<4||missingSkillProof(t))||!reviewer||missingSkillProof(reviewer))
   throw Error('请填写三条不同的具体标准以及复核方式。');
  return {label:'预设阶内挑战 · '+sk.name,evidence:reviewer,date:now,apply:d=>{
   const row=skData(d,id);row.steps03??=[];
   row.steps03.push({from,version,date:now,tests:[...tests],reviewer,checks:[]})
  }}
 }
 if(action!=='check')throw Error('请选择预设、核验或撤回阶内挑战。');
 if(!plan)throw Error('请先登记三档挑战标准。');
 if(op.step!==v.next)throw Error('请按顺序核验第 '+v.next+' 档。');
 const source=field(op.source,800),date=op.date,eventTag=field(op.eventTag,80);
 if(!validDay(date)||date<v.minimum||date>now||cleanCriterion(source).length<4||missingSkillProof(source))
  throw Error('请补充有效日期和具体复核依据。');
 if(notChallengeResult(source))throw Error('请提供实际通过挑战的复核结果，不能使用未通过的记录、假设或指令。');
 if(op.eventTag!=null&&(typeof op.eventTag!=='string'||op.eventTag.trim()&&!/[\p{L}\p{N}]/u.test(eventTag)))
  throw Error('事件编号需包含文字或数字，且不超过 80 字。');
 const entry={source,date,...(eventTag?{eventTag}:{})};
 if(op.sourceId!=null){
  if(typeof op.sourceId!=='string'||!op.sourceId.trim())throw Error('请核对原始记录编号。');
  const row=window.Flow?.source?.(s,op.sourceId);
  if(!row||row.stale||row.date!==date)throw Error('原始记录不可用或日期不符，请核对后再登记。');
  if(notChallengeResult(row.actionText||row.text))throw Error('原始记录未能确认挑战通过，请核对实际结果。');
  entry.sourceId=row.id;entry.sourceVersion=row.version
 }
 const links=challengeSources(s);
 if(creditedSteps(data,{checks:[...plan.checks,entry]},links).length!==v.next||
    data.steps03.some(p=>p!==plan&&!p.retired&&p.checks.some(q=>sameDelivery(entry,q,links))))
  throw Error('同一成绩不能再次作为独立挑战。不同日期用同一评语时，两次记录都要填各自的事件编号。');
 const other=sharedResult(s,sk,[entry],true);
 if(other)throw Error('这份记录已用于「'+other.name+'」，请用独立的挑战成绩。');
 return {label:sk.name+' · 阶内挑战第 '+v.next+' 档',evidence:source,date,
  apply:d=>{stepPlan(skData(d,id),from,version).checks.push({id:uid(),...entry})}}
}
function skillCandidates(s=S,rows=summary(s).skills){
 const all=library(s),result=[],links=challengeSources(s);
 for(const row of rows){
  if(row.standalone===false||row.review&&!row.currentRank)continue;
  const old=priorSkill(s,row),rank=old?2:row.currentRank;
  if(!rank)continue;
  const sk=all.find(x=>x.id===row.id),data=skData(s,row.id);
  const plan=old||rank>=sk.ceiling?null:stepPlan(data,rank,sk.version);
  const checks=creditedSteps(data,plan,links),progress=checks.length;
  if(rank<2&&!progress)continue;
  const used=old?(old.note||old.proofId?[{source:old.note||'',proofId:old.proofId,date:old.date}]:[]):sk.levels.slice(0,rank).flatMap((l,i)=>l.items.map((_,j)=>data.proof[cid(sk,i,j)]));
  const note=(row.linkReview?'高阶来源有变动，保留仍有完整证明的 '+rank+' 阶。':old?(old.proofId?'依据已有独立交付经历暂计二阶。':'沿用旧版实践经历，按二阶入门参考。')+'正式核验情况见技能考核。':'已按标准逐组核验。')+
   (progress?'已通过 '+progress+' 档预设挑战，阶内共增加 '+skillIncrease(rank,progress)+' 原始点。':'')+
   (progress<plan?.checks.length?'第 '+(progress+1)+' 档'+(links.stale(plan.checks[progress])?'来源待核':'依据重复')+'，该档及后续挑战暂不计分。':'');
  result.push({id:row.id,name:row.name,group:row.group||row.name,rank,progress,value:skillRaw(rank,progress),estimated:!!old,used:[...used,...checks],note})
 }
 return result
}
function topPoints(rows){
 const seen=new Set();
 return rows.slice().sort((a,b)=>b.points-a.points).reduce((sum,k)=>{if(seen.size<3&&!seen.has(k.group)){seen.add(k.group);return sum+k.points}return sum},0)
}
function summary(s=S){
 const changed=sourceChecks(s),records=history(s,changed),skills=skillReports(s,library(s),changed);
 const attrs=Object.entries(LIB.attrs.attributes).map(([code,name])=>Attr29.summarize(code,name,records));
 return {attrs,skills,points:topPoints(skills),currentPoints:topPoints(skills.map(k=>({...k,points:prices[k.currentRank]})))}
}
function rawEntry(t,value,date,source,type,id=uid(),method='',meta={}){
 const r={id,itemId:t.id,name:t.name,code:t.attribute,unit:t.unit,value,score:null,date,type,source,version:t.trial?t.version:method==='special'?Attr29.specialVersion:Attr29.isNew(method)?Attr29.gameVersion:Attr29.version};
 if(!t.trial)r.calibration=Attr29.calibration;
 if(method){
  r.method=method;
  if(!Attr29.isNew(method)||method==='special'&&Attr29.info(t).kind==='专项')r.name=Attr29.names[t.id]||t.name
 }
 if(Attr29.lift(t)&&meta?.bodyWeight!=null)r.bodyWeight=meta.bodyWeight;
 if(meta?.eventTag)r.eventTag=meta.eventTag;
 if(method==='special')r.special=meta?.special;
 if(t.trial)r.score=type==='无效'||type==='下限'?null:score(t,value);
 else r.score=Attr29.project(t,r,Attr29.heldOral(r)).score;
 return r
}
function importRecord(d,itemId,value,date,source,method='',meta={}){
 const t=itemBy(itemId);
 if(!t||t.trial||!valid(t,value)||!validDay(date)||date>today()||typeof source!=='string'||!source.trim()||plausibility(t,value,source)||d.attrs.some(r=>r.itemId===itemId&&r.date===date&&r.value===value&&formal(r)))return false;
 if(!method&&Attr29.race(t)&&!Attr29.main(t))method='game';
 const r=rawEntry(t,value,date,source,'正式',uid(),method,meta);
 if(Attr29.check(t,r))return false;
 d.attrs.push(r);return true
}
function importLegacySkill(d,name,rank,date,source,review=false){
 // A migrated grade alone cannot vouch for the newly introduced technical checks.
 return importSkill(d,name,rank,date,source,review,true)
}
function importSkill(d,name,rank,date,source,review=false,legacy=false){
 const sk=library(d).find(x=>x.name===name||x.id===name);
 if(!sk||!Number.isInteger(rank)||rank<1||rank>sk.ceiling||!validDay(date)||date>today()||typeof source!=='string'||!source.trim())return false;
 const data=skData(d,sk.id);if(!d.skills.includes(data))d.skills.push(data);
 data.proof??={};data.review=review;
 for(let i=0;i<rank;i++)sk.levels[i].items.forEach((item,j)=>{
  const k=cid(sk,i,j),p=data.proof[k];
  if(!p||(!legacy&&p.legacyOnly))data.proof[k]={id:uid(),source,date,version:sk.version,pass:true,item,...(legacy?{legacyOnly:true}:{})}
 });
 return true
}
const gaps=(t,n)=>{const p=score(t,n),k=lvl(p);return k===10?'试评上限':'距试评 Lv.'+(k+1)+' 差 '+Number(Math.abs(t.thresholds[k]-n).toFixed(4))+' '+t.unit};
const ruleFor=t=>Attr29.info(t);
const primary=t=>!t.trial&&Attr29.main(t);
const primaryItems=code=>LIB.attrs.items.filter(t=>t.attribute===code&&primary(t));
const mainScale=(t,weight=60)=>Attr29.options(t).length?Attr29.info(t,weight).scale:Attr29.game(t,weight)||Attr29.info(t,weight).scale;
const benchmarkWeight=()=>{
 const latest=history().filter(r=>r.bodyWeight>=50&&r.bodyWeight<=100).at(-1)?.bodyWeight;
 const declared=Number((S.profile?.basic||'').match(/(?:体重\s*)?(\d{2,3}(?:\.\d+)?)\s*(?:公斤|千克|kg)/i)?.[1]);
 return latest??(declared>=50&&declared<=100?declared:null)
};
function gridLevels(t,bw){
 const spec=ruleFor(t);
 if(!spec){
  const x=t.thresholds?t:itemBy('FLX-04');if(!x||t.id==='STR-T1')return '';
  return '<details class="as-scale"><summary>试评 · '+e(x.unit)+(x.better==='lower'?' ↓':' ↑')+'</summary><div>'+x.thresholds.map((v,i)=>'<span>Lv.'+(i+1)+'<b>'+v+'</b></span>').join('')+'</div>'+note('仅用于本张练习卡，不计入属性或战力。')+'</details>'
 }
 const {kind,note:why,scale}=spec;
 const chart=(label,points,open=false)=>'<details class="as-scale as-threshold41" '+(open?'open':'')+'><summary>'+e(label)+' · '+e(t.unit)+(t.better==='lower'?' ↓':' ↑')+'</summary><div>'+points.map(([p,v])=>'<span>'+e(p)+' 分<b>'+e(v)+'</b></span>').join('')+'</div></details>';
 const base=primary(t),sport=Attr29.event(t);
 const useWeight=bw>=50&&bw<=100?bw:60;
 const weighted=Attr29.lift(t)?' · '+useWeight+' kg 体重'+(useWeight===bw?'':'示例'):'';
 const ordinary=sport?Attr29.eventScale(t):base?mainScale(t,useWeight):scale;
 const context=base&&Attr29.options(t).length?Attr29.names[t.id]:'主测';
 const alt=!sport&&(!base||Attr29.options(t).length)&&Attr29.game(t);
 return (ordinary?.length?chart((sport?'成绩对照':base?context:kind)+weighted,ordinary,base||sport):'')+
  (alt?chart(t.id==='REA-03'?'网页按键考核':'拓展考核',alt,!ordinary?.length):'')+
  (!sport&&Attr29.supportsSpecial(t)?chart('专项最低成绩 · 另核凭据',Attr29.specialScale(t)):'' )+
  (Attr29.specialOnly(t)?note(why+' 仅按 75、90、100 分三档核验。个人训练保留成绩，不改变属性。'):sport?note((Attr29.race(t)?why+' 日常计时最高 35 分。':'')+'40–70 分须有正式成绩，75 分起另核公开组名次，100 分另核纪录文件。'):!ordinary.length&&!alt?note(why):'')
}
const eligibleTest=t=>!t.trial&&(primary(t)||!!Attr29.game(t)||!['训练','替代'].includes(ruleFor(t).kind));
const awaiting=a=>a.score==null&&(a.needsRetest||a.hasPairHistory||a.belowFloor);
const stageText=a=>awaiting(a)?'待复测':levels(a.score);
function progress(a){
 if(a.belowFloor)return '最近一次考核低于起评线，原始成绩已保留。';
 if(a.needsRetest)return '原测评依据需要复核，请核对历史记录。';
 if(!a.ids?.length)return '选一个代表项目，登记一次有效成绩即可定分。';
 return '按同一项目最近一次有效成绩评定。同方向取最高，不同方向最多补足 2 分，最高补至 30 分。'
}
function scoreEvidence(a,hist){
 const rows=hist.filter(v=>a.ids?.includes(v.id)&&Number.isFinite(v.score));
 if(!rows.length)return '';
 const gain=a.bonus??0;
 return '<div class="as-guide30"><b>本次计分</b><span>'+rows.map(v=>e(v.name)+' '+e(Attr29.shown(v.score))+' 分').join('　')+(gain>0?'　综合 +'+gain:'')+'</span></div>'
}
function trendLine(t,hist){
 const current=hist.findLast(r=>Attr29.effective(r.itemId)===t.id);
 if(!current)return '';
 const rows=hist.filter(r=>Attr29.effective(r.itemId)===t.id&&r.protocolKey===current.protocolKey);
 const raw=rows.map(r=>r.value),last=current.value,lower=t.better==='lower';
 const top=lower?Math.min(...raw):Math.max(...raw),low=Math.min(...raw),hi=Math.max(...raw);
 const d=(last-(raw.at(-2)??last))*(lower?-1:1);
 const format=n=>String(Number(n.toFixed(3)));
 const recent=raw.slice(-8),points=recent.map((v,i)=>{
  const ratio=low===hi ? .5 : (lower?hi-v:v-low)/(hi-low);
  return [3+i*94/Math.max(1,recent.length-1),21-18*ratio]
 });
 const chart=recent.length<2?'':'<svg viewBox="0 0 100 24" width="84" height="23" aria-hidden="true"><polyline points="'+points.map(x=>x.join(',')).join(' ')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2" fill="currentColor"/>').join('')+'</svg>';
 return '<span class="as-trend30">'+chart+'<span>同测法最佳 '+e(format(top))+' '+e(t.unit)+(raw.length>1?' · '+(d===0?'与上次持平':(d>0?'进步 ':'回落 ')+format(Math.abs(d))+' '+e(t.unit)):' · 首次记录')+'</span></span>'
}
function label(t,r){
 if(t.trial)return r.type;
 const v=Attr29.project(t,r);
 return v.status+(v.score==null?'':' · '+scoreFmt(v.score)+' 分')
}
const displayAttrs=()=>window.Baseline?.attrs(S)||summary().attrs;
function pendingReviews(s=S,code=''){
 return (s.attrs||[]).filter(r=>Attr29.oralState(r)==='pending'&&(!code||Attr29.effective(r.itemId).startsWith(code+'-'))&&
  valid(itemBy(r.itemId),r.value)&&!plausibility(r.itemId,r.value,r.source))
}
function reviewNotice(code='',open=true){
 const rows=pendingReviews(S,code);
 if(!rows.length)return '';
 const items=[...new Set(rows.map(r=>r.name||itemBy(r.itemId).name))].join('、');
 return '<section class="card stack"><b>旧口述待复核 · '+rows.length+' 条</b>'+
   note(items+'。旧版没有留下原话，无法区分单次成绩和累计训练量。这些记录暂不计分，其余成绩照常计算。')+
   (open?btn('复核单次成绩','reviewTests',true):'')+'</section>'
}
// A review is an annotation, not a retest. Preserve receipt, source and date.
function reviewTest(id,decision){
 const r=S.attrs.find(x=>x.id===id),status=Attr29.oralState(r);
 if(!status||!['training','continuous'].includes(decision)||status===decision)return false;
 if(decision==='continuous'&&(!valid(itemBy(r.itemId),r.value)||plausibility(r.itemId,r.value,r.source)||sourceChecks(S)(r)))return false;
 const title=decision==='continuous'?'确认单次连续':'转为训练';
 return commit('复核旧口述 · '+title,d=>{
  d.attrs.find(x=>x.id===id).oralReview={decision,date:today(),measured:r.date,value:r.value}
 },r.date+' · '+r.name+' '+r.value+' '+r.unit+' · '+title)
}
function attributes(){
 const a=displayAttrs(),active=window.Baseline?.enabled(S),ct=a.reduce((z,t)=>z+t.testsCount,0);
 const rows=a.map((v,i)=>'<button class="as-cell" data-as="'+v.code+'" style="--tone:'+(i<4?'#67e1ff':'#ffcb6c')+'"><span class="as-cod">'+v.code+'</span><strong>'+v.name+'</strong>'+
  '<small class="ax23-scope">'+e(scope[i])+'</small><span class="as-data">'+(v.score==null?'—':Attr29.shown(v.score))+'</span><span class="as-micro">'+stageText(v)+'</span>'+
  '<span class="as-bar"><i style="width:'+(v.score||0)+'%"></i></span><span class="as-num">'+(active?'›':v.testsCount+' 项')+'</span></button>').join('');
 const caption=active?'满分 100 分 · 每 10 分提升一级':'已记录 '+ct+' 个项目 · '+a.filter(v=>v.ids?.length).length+' 维已有实测';
 page('<div class="row"><div><h3>八维属性</h3>'+note(caption)+'</div>'+'<button type="button" class="actionlink" data-panel="清单">测评清单 ›</button>'+'</div>'+reviewNotice()+'<div class="as-grid">'+rows+'</div>'+(window.Reference?.link('属性','项目标尺与现实参照')||'')+
  note('一项主测即可定分。属性与技能分别计算战力，重复登记同一项目不会叠加。')+
  '<div class="actions">'+btn('按条件选题','suggest',true)+btn('全部测评记录','hist')+'</div>');
 remember(attributes);
 on('reviewTests',()=>logs('',captureView()));
 a.forEach(v=>on(v.code,()=>detail(v.code,captureView())));on('suggest',()=>suggestForm('PER','',captureView()));on('hist',()=>logs('',captureView()))
}
function detail(code,returnTo=null){
 if(!attrName(code))return attributes();
 const r=displayAttrs().find(x=>x.code===code),hist=history();
 page(top(r.name+' · '+code,scope[Object.keys(LIB.attrs.attributes).indexOf(code)],returnTo?'八维考核':'全部属性')+
 (window.Reference?.link('属性','查看'+r.name+'测法与现实参照',code)||'')+'<div class="card row"><strong class="as-point">'+(r.score==null?stageText(r):scoreFmt(r.score)+' 分')+'</strong><span>'+(r.score==null?'整维':levels(r.score))+'</span></div>'+
 reviewNotice(code)+note(progress(r))+scoreEvidence(r,hist)+
 (r.specials?.length?'<div class="as-spec30"><b>独立专项　'+e(r.specials[0].name)+' · '+r.specials[0].score+' 分</b>'+note('专项和整维在本属性内只取一项计入战力，技能另计。')+'</div>':'')+
 (r.estimated?Baseline.editor('attrs',r):'')+itemList(code,hist)+
 '<div class="actions">'+btn('按条件选题','suggest',true)+btn('历史与更正','history')+'</div>'+note('折线展示相同测法的最近八次表现。历史最佳单独保留。'));
 remember(()=>detail(code,returnTo),!!returnTo);
 on('reviewTests',()=>logs(code,captureView()));
 if(r.estimated)Baseline.bind('attrs',r,()=>detail(code,returnTo));
 on('back',returnTo||attributes);on('suggest',()=>suggestForm(code,'',captureView()));on('history',()=>logs(code,captureView()));
 LIB.attrs.items.forEach(t=>on('rec'+t.id,()=>blankEntry(t)))
}
function itemList(code,hist){
 const items=LIB.attrs.items.filter(t=>t.attribute===code&&t.id!=='STR-01');
 const list=tests=>'<div class="as-list">'+tests.map(t=>{
  const v=hist.findLast(x=>Attr29.effective(x.itemId)===t.id),spec=ruleFor(t);
  const title=primary(t)?Attr29.direction(t):(Attr29.game(t)?'拓展考核':spec.kind);
  const description=e(title)+(Attr29.supportsSpecial(t)?' · 可核专项':'')+(v?'　'+e(v.date)+' · '+e(v.value)+' '+e(t.unit)+' · '+e(label(t,v)):'');
  const main=primary(t)&&Attr29.options(t).length?Attr29.names[t.id]:t.name;
  return '<button data-as="rec'+t.id+'" class="as-item"><span><b>'+e(main||t.name)+'</b><small>'+description+'</small>'+trendLine(t,hist)+'</span><span class="as-tag">'+(builtIn.includes(t.id)?'在线测':'录入成绩')+'　›</span></button>'
 }).join('')+'</div>';
 const main=items.filter(primary),sport=items.filter(t=>ruleFor(t).kind==='专项'),extra=items.filter(t=>!primary(t)&&ruleFor(t).kind!=='专项');
 return (main.length?'<h4>主测项目</h4>'+list(main):'')+(sport.length?'<h4>竞技专项</h4>'+list(sport):'')+(extra.length?'<h4>拓展与训练</h4>'+list(extra):'')
}
function logs(code,returnTo=null){
 const rows=(S.attrs||[]).filter(r=>itemBy(r?.itemId)&&(!code||Attr29.effective(r.itemId).startsWith(code+'-'))).slice().reverse().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const pending=new Set(pendingReviews(S,code).map(r=>r.id));
 if(pending.size)rows.sort((a,b)=>Number(pending.has(b.id))-Number(pending.has(a.id)));
 const changed=sourceChecks(S);
 page(top((code?attrName(code):'全部')+' · 测评记录',(pending.size?'待复核置顶 · ':'按发生日倒序 · ')+rows.length+' 条')+reviewNotice(code,false)+(rows.length?rows.map((r,i)=>{
 const t=itemBy(r.itemId),error=issue(t,r.value)||plausibility(t,r.value,r.source),orphan=r.baseId&&!history().some(x=>x.id===r.baseId&&x.words?.length),stale=changed(r)&&r.type!=='无效';
 const state=error?'待核对 · 未计分':stale?'来源待复核':orphan?'词表待复核':label(t,r);
 const method=Attr29.choices(t).find(([k])=>k===r.method)?.[1];
 const oral=Attr29.oralState(r);
 const review=oral&&!error&&!stale?note(oral==='pending'?'这次成绩是一次连续完成的吗？若分次完成，请转为训练。':r.oralReview.date+(oral==='continuous'?' · 已确认单次连续':' · 仅保留训练量，不计入连续纪录或战力。'))+
  '<div class="actions">'+(oral!=='continuous'?btn('确认单次连续','continuous'+i,true):'')+(oral!=='training'?btn('转为训练','training'+i):'')+'</div>':'';
 return '<article class="card"><div class="row"><h4>'+e(r.name||t.name)+'</h4>'+pill(state)+'</div><p>'+e(r.date)+'　'+(r.type==='下限'?'已完成 ':'')+e(r.value)+' '+e(t.unit)+(r.bodyWeight?' · 体重 '+e(r.bodyWeight)+' kg':'')+'</p>'+(error?note(error):'')+note(t.id+' · v'+r.version+(method?' · '+method:'')+'　'+r.source)+(r.special?note(r.special.event+' · '+r.special.issuer+(Attr29.specialOnly(t)?(r.special.division==='national'?' · 全国公开组':' · 世界公开组')+(t.id==='AGI-11'?' · 50 米长池':' · 风速 '+r.special.wind+' 米/秒')+' · 自动计时':'')+' · 对照线 '+r.special.benchmark+' '+t.unit+(r.special.place?' · 第 '+r.special.place+' 名':'')+(r.special.record?' · '+r.special.record:'')):r.eventTag?note('场次 '+r.eventTag):'')+(Attr29.oldTier(r.method)||!t.trial&&r.calibration!==Attr29.calibration&&r.score!==Attr29.project(t,r).score?note('原回执 '+(Attr29.shown(r.score)??'—')+' 分。当前按新版成绩线和凭据重新核算。'):'')+review+(r.reason?note('更正原因 · '+r.reason):'')+'<div class="actions">'+btn('更正','edit'+i)+btn('复测','again'+i)+'</div></article>'
 }).join(''):note('尚无测评记录，选一个合适的项目开始吧。')));
 remember(()=>logs(code,returnTo),true);
 on('back',returnTo||(()=>code?detail(code):attributes()));
 rows.forEach((r,i)=>{
  for(const decision of ['continuous','training'])on(decision+i,()=>{
   if(!reviewTest(r.id,decision))return notice('记录已改变，请重新核对。');
   logs(code,returnTo);notice(decision==='continuous'?'已按原测试日期重新计算。':'已保留为训练量，不计入连续成绩。')
  });
  on('edit'+i,()=>entry(itemBy(r.itemId),r.value,r.date,r.source,r,false,null,r.sourceId,captureView()));
  on('again'+i,()=>entry(itemBy(r.itemId),'',today(),'',null,false,null,undefined,captureView(),r.method==='special'?'':r.method||''))
 })
}
function comparableFields44(t,s){
 if(!Attr29.specialOnly(t))return '';
 return '<div class="as-conditions44 stack"><label>赛事组别<select name="division"><option value="">请选择正式决赛组别</option>'+
 [['national','全国最高公开组'],['world','世界最高公开组']].map(([k,title])=>'<option value="'+k+'" '+(s.division===k?'selected':'')+'>'+title+'</option>').join('')+
 '</select></label>'+
 (t.id==='AGI-11'?'<label>实际池长<select name="poolLength"><option value="">请选择池长</option><option value="50" '+(s.poolLength===50?'selected':'')+'>50 米长池</option><option value="25">25 米短池（仅训练）</option></select></label>':
 '<label>实测风速（米/秒）<input type="number" step="any" min="-20" max="2" name="wind" placeholder="顺风为正，逆风为负" value="'+e(s.wind??'')+'"></label>')+
 '<label><input type="checkbox" name="senior" '+(s.senior?'checked':'')+'>确认是'+e(t.name)+'最高公开组个人决赛，无年龄或职业组限制</label>'+
 '<label><input type="checkbox" name="electronic" '+(s.electronic?'checked':'')+'>成绩单采用'+(t.id==='AGI-11'?'自动计时，且为完整个人泳程':'室外全自动电计，风速符合规定')+'</label></div>'
}
function specialFields(t,old){
 const special=old?.special||{};
 const line=(name,title,placeholder='',n=80)=>'<label>'+title+'<input name="'+name+'" maxlength="'+n+'" placeholder="'+e(placeholder)+'" value="'+e(special[name]||'')+'"></label>';
 return '<label class="as-event30">场次编号（选填）<input name="eventTag" maxlength="80" placeholder="同一场比赛或测评，沿用同一编号" value="'+e(old?.eventTag||'')+'"></label>'+
 (Attr29.supportsSpecial(t)?'<section class="card stack as-special30" hidden><h4>专项核验 · 仅计该项</h4>'+
 note('按同一竞技项目核对成绩线与名次，计入对应属性。')+comparableFields44(t,special)+
 '<div class="grid2"><label>对照档位<select name="level">'+[[75,'全国最高公开组前三'],[90,'世界最高公开组前三'],[100,'核准世界纪录']].map(([x,k])=>'<option value="'+x+'" '+(special.level===x?'selected':'')+'>'+x+' 分 · '+k+'</option>').join('')+'</select></label>'+
 '<label>同条件对照线（'+e(t.unit)+'）<input type="number" name="benchmark" step="any" placeholder="填机构或赛事正式门槛" value="'+e(special.benchmark||'')+'"></label></div>'+
 '<div class="grid2">'+line('event','场次编号','正式成绩单编号或公开赛次')+line('issuer','主办或核验机构','填写机构全称',120)+'</div>'+
 '<label class="as-place30">公开组名次<input type="number" name="place" min="1" max="3" step="1" value="'+e(special.place||'')+'"></label>'+
 '<div class="as-record30">'+line('record','纪录核准文件','公示文件或独立公告编号',160)+'</div>'+
 '<label><input type="checkbox" name="confirmed" '+(special.confirmed?'checked':'')+'>已核对本人、日期、规程、对照线、组别和成绩依据</label></section>':'')
}
function blankEntry(t,returnTo=captureView()){
 entry(t,'',today(),'',null,false,null,undefined,returnTo)
}
function entry(t,value='',date=today(),source='',old=null,auto=false,extra=null,sourceId=old?.sourceId,returnTo=null,initialMethod=''){
 if(!t)return attributes();
 if(t.id==='STR-01'&&!old){t=itemBy('END-05');initialMethod=''}
 const origin=sourceId&&window.Flow?.source(S,sourceId),needsCheck=sourceChecks(S)(old);
 const modes=t.trial?[t.id==='STR-T1'?'下限':t.id==='FLX-T1'?'估分':'试评','无效']:['正式','等价','估分','下限','无效'];
 const spec=ruleFor(t),methods=t.trial?[]:Attr29.choices(t,auto).filter(([key])=>key!=='game'||!primary(t)||Attr29.options(t).length||old?.method==='game'||initialMethod==='game').map(([key,title])=>
  [key,key==='training'?'训练 · 只留成绩':!key&&primary(t)&&!Attr29.options(t).length?(Attr29.race(t)?'日常计时':'主测')+' · 最高 '+mainScale(t).at(-1)[0]+' 分':title]);
 const lift=Attr29.lift(t),bw=lift?(old?.bodyWeight??(source&&window.Results?.parse(source)?.rows?.find(v=>v.item.id===t.id&&v.date===date)?.bodyWeight)??null):null;
 const picked=old?old.method:initialMethod;
 const preferred=Attr29.oldTier(picked)?'standard':old?(old.method||''):initialMethod||(Attr29.race(t)&&!primary(t)?'game':!auto&&(primary(t)||spec?.kind==='专项')&&Attr29.options(t).length?'standard':'');
 const describe={正式:spec?.kind==='训练'?'保留原始成绩，用于同一测法的个人比较。':methods.length?'请按实际测法选择。原测法只能用于同类训练比较。':'使用项目规程独立完成的实测值。',等价:'只限同一难度与条件下可直接换算的成绩。填入换算后的标准单位，写明原值、方法及依据。',估分:'保留估分和本次测法，正式成绩不变。',试评:'本版试行值，尚未校准。只与同一测法比较。',下限:'只记已完成的表现，不据此推算完整成绩。',无效:'记录无效原因，排除这条成绩。'};
 const prefilled=old?.type||modes[0];
 const canRun=!old&&!auto&&builtIn.includes(t.id);
 const cost=timeFor(t);
 const baseline=primary(t);
 page(top(t.name,attrName(t.attribute)+(baseline?' · '+Attr29.direction(t):cost?' · 约 '+cost+' 分钟':''),returnTo?'返回':old?'记录':attrName(t.attribute))+
 '<div class="card stack"><div class="as-grid41">'+gridLevels(t,bw)+'</div>'+(baseline?note(t.protocol):'<details><summary>项目说明</summary>'+note(t.protocol)+'</details>')+(canRun?btn('开始在线测评','run',true):'')+'</div>'+
 '<form class="as-form stack"><div class="grid2"><label>'+(auto?'测得结果':'原始成绩')+'（'+t.unit+'）<input name="value" required type="number" inputmode="decimal" step="any" value="'+e(value)+'" placeholder="按项目单位填写"></label><label>测评日期<input type="date" required name="date" value="'+e(date||today())+'" max="'+today()+'"></label></div>'+
 (lift?'<label>本次测试体重（kg）<input required type="number" name="bodyWeight" min="50" max="100" inputmode="decimal" step="any" placeholder="50–100 kg" value="'+e(bw??'')+'"></label>':'')+
 (methods.length?'<label>实际测法<select name="measure">'+methods.map(([id,text])=>'<option value="'+id+'" '+(preferred===id?'selected':'')+'>'+e(text)+'</option>').join('')+'</select></label>':'')+
 (!t.trial&&!auto?specialFields(t,old):'')+
 '<div class="as-preview" role="status"></div><label>成绩口径<select name="mode">'+modes.map(m=>'<option value="'+m+'" '+(m===prefilled?'selected':'')+'>'+(m==='正式'?'本人实测':m)+'</option>').join('')+'</select></label><div class="muted as-hint"></div>'+
 (needsCheck?note(origin&&!origin.stale?'请对照更正后的来源核实成绩。'+origin.text:'来源不可用，请先核实原始记录或标为无效。'):'')+
 '<label>测法与证据摘要<textarea name="source" rows="2" placeholder="如本人实测、原始记录或可比依据" maxlength="1600">'+e(source)+'</textarea></label>'+
 (old?'<label>更正原因<input name="why" required maxlength="250" placeholder="例如核对原始成绩后修正"></label>':'')+
 '<div class="actions"><button type="submit" class="act chosen">'+(old?'确认更正':'确认记录')+'</button>'+(old?'':btn('历史记录','logs'))+'</div></form>');
 const form=by('form'),f=form.elements,prev=by('.as-preview');
 if(lift){
  let weightDay=date;
  f.date.addEventListener('input',()=>{
   if(f.date.value===weightDay)return;
   weightDay=f.date.value;f.bodyWeight.value='';
   f.bodyWeight.placeholder='日期已变，请填当次体重'
  })
 }
 if(t.unit==='百分位')f.value.max=100;
 if(caps[t.id]!=null)f.value.max=caps[t.id];
 if(!signed(t))f.value.min=0;
 if(countUnit(t)){f.value.step=1;f.value.inputMode='numeric'}
 const state=()=>{
  const type=f.mode.value,n=f.value.valueAsNumber,raw=f.source.value.trim(),method=f.measure?.value||'';
  const meta=lift?{bodyWeight:f.bodyWeight.valueAsNumber}:{};
  if(method==='special'){
   const level=+f.level.value;
   meta.special={level,event:f.event.value.trim(),issuer:f.issuer.value.trim(),benchmark:f.benchmark.valueAsNumber,
    ...(Attr29.specialOnly(t)?{discipline:t.id,division:f.division.value,senior:f.senior.checked,electronic:f.electronic.checked,
     ...(t.id==='AGI-11'?{poolLength:Number(f.poolLength.value),stroke:'freestyle'}:{wind:f.wind.valueAsNumber})}:{}),
    ...(level>=75?{place:f.place.valueAsNumber}:{}),...(level===100?{record:f.record.value.trim()}:{}),confirmed:f.confirmed.checked}
  }else if(f.eventTag)meta.eventTag=f.eventTag.value.trim();
  const r=rawEntry(t,n,f.date.value,raw||(type==='正式'||type==='试评'?'本人按项目流程实测':''),type,old?.id,method,meta);
  // Editing a legacy receipt cannot certify a retest under a newer protocol.
  if(method==='game'&&old?.method===method&&old.version!==Attr29.gameVersion){
   delete r.calibration;r.version=old.version;r.score=Attr29.project(t,r,true).score
  }
  if(sourceId){r.sourceId=sourceId;r.sourceVersion=origin?.version||''}
  return r
 };
 const simulate=(s,r)=>{if(old)s.attrs=s.attrs.map(v=>v.id===old.id?r:v);else s.attrs.push(r)};
 function preview(){
  const r=state(),special=r.method==='special',external=!!r.method&&Attr29.event(t)&&!Attr29.isNew(r.method);
  if(f.eventTag){
   by('.as-event30').hidden=special;
   if(f.level){
    by('.as-special30').hidden=!special;
    by('.as-place30').hidden=+f.level.value<75;
    by('.as-record30').hidden=+f.level.value<100;
    for(const k of ['level','event','issuer','benchmark','place','record','confirmed','division','senior','electronic','wind','poolLength']){
     if(!f[k])continue;
     const needed=special&&(k==='place'?+f.level.value>=75:k==='record'?+f.level.value===100:true);
     f[k].disabled=!needed;f[k].required=needed
    }
   }
  }
  if(lift){
   const bw=f.bodyWeight.valueAsNumber;
   by('.as-grid41').innerHTML=gridLevels(t,bw)
  }
  by('.as-hint').textContent=special?'对照线须'+(t.better==='lower'?'不高于 ':'不低于 ')+Attr29.specialFloor(t,+f.level.value)+' '+t.unit+'，还需相应档位的独立依据。':r.method==='game'?Attr29.gameNote(t):external?'填写公开赛事、日期及可核实的成绩依据。':r.type==='正式'&&baseline?(r.method==='training'?'训练只看趋势。':!r.method&&Attr29.options(t).length?'原测法仅作训练，正式考核请选择标准测法。':'按本次成绩核算，技能另计。'):describe[r.type];
  f.source.required=external||special||!['正式','试评'].includes(r.type);
  const voidOld=!!old&&r.type==='无效';
  const error=issue(t,r.value,false,voidOld),proofError=(!voidOld&&plausibility(t,r.value,r.source))||Attr29.check(t,r);
  f.value.setCustomValidity(f.value.value?error:'');f.source.setCustomValidity(proofError);
  if(error||proofError){prev.textContent=f.value.value?error||proofError:'填入原始成绩后预览'+(caps[t.id]!=null?' · 上限 '+caps[t.id]+' '+t.unit:'');return}
  if(t.trial){
   const n=r.type==='估分'&&t.id==='FLX-T1'?score(itemBy('FLX-04'),r.value):r.score;
   prev.textContent=n==null?'本次只留记录，不计分。':'试评 '+scoreFmt(n)+' 分 · '+gaps(t.id==='FLX-T1'?itemBy('FLX-04'):t,r.value);
   return
  }
  let text=label(t,r);
  if(Attr29.project(t,r).eligible){
   const tmp={...S,attrs:[...S.attrs]};simulate(tmp,r);
   const a=summary(tmp).attrs.find(v=>v.code===Attr29.effective(t.id).split('-')[0]);
   text+='　'+(a.score==null?progress(a):a.name+' '+scoreFmt(a.score)+' 分');
   if((baseline||Attr29.race(t))&&!special&&(Attr29.race(t)||r.method==='standard'||!Attr29.options(t).length)){
    const scale=Attr29.race(t)?(external?spec.scale.filter(([n])=>n<=70):Attr29.game(t)):mainScale(t,r.bodyWeight);
    const next=scale.find(([,line])=>t.better==='lower'?line<r.value:line>r.value);
    if(next)text+='　到项目 '+next[0]+' 分还差 '+Number(Math.abs(next[1]-r.value).toFixed(3))+' '+t.unit
   }
  }else text+=old?'　以更正后的记录重新核算。':'　不影响整维分数。';
  prev.textContent=text
 }
 if(Attr29.specialOnly(t)&&f.level){
  const update=()=>{f.benchmark.value=Attr29.specialFloor(t,Number(f.level.value))};
  if(!old?.special)update();
  f.level.addEventListener('input',update)
 }
 form.addEventListener('input',preview);preview();
 if(auto){f.value.readOnly=true;f.date.readOnly=true}
 form.onsubmit=ev=>{
  ev.preventDefault();const r=state(),voidOld=!!old&&r.type==='无效';
  const rejection=issue(t,r.value,false,voidOld)||(!voidOld&&plausibility(t,r.value,r.source));
  if(rejection)return notice(rejection);
  if(!validDay(r.date)||r.date>today()||!r.source||Attr29.check(t,r))return notice('请核对成绩、日期及证据');
  if(sourceId){
   if((!origin||origin.stale)&&r.type!=='无效')return notice('来源已失效，请先核实原始记录。');
   r.sourceId=sourceId;r.sourceVersion=origin?.version||''
  }
  if(extra&&formal(r)&&r.date===date)Object.assign(r,extra);
  if(old&&formal(r)&&r.date===old.date){
   if(old.words){r.words=old.words;r.startedAt=old.startedAt}
   if(old.baseId)r.baseId=old.baseId
  }
  if(t.id==='FLX-T1'&&r.type==='估分')r.score=score(itemBy('FLX-04'),r.value);
  const same=S.attrs.filter(x=>x.id!==r.id&&x.itemId===r.itemId&&x.date===r.date&&(x.type===r.type||formal(x)&&formal(r)));
  if(same.some(x=>x.value===r.value&&x.source===r.source))return notice('同日相同成绩与依据已记录。若确属独立复测，请在摘要补充轮次。');
  if(same.length&&!confirm('同日已有这个项目的成绩。确认是另一轮独立测试？若是原记录填错，请到历史记录更正。'))return;
  if(old){
   if(!needsCheck&&old.type===r.type&&old.method===r.method&&old.value===r.value&&old.source===r.source&&old.date===r.date&&old.eventTag===r.eventTag&&old.bodyWeight===r.bodyWeight&&JSON.stringify(old.special)===JSON.stringify(r.special))return notice('成绩与原记录相同。');
   r.reason=f.why.value.trim();if(!r.reason)return notice('请填写更正原因');
   if(!confirm('将按原日期重新计算 '+attrName(t.attribute)+'。原值 '+old.value+' '+t.unit+' → '+r.value+' '+t.unit+'（'+r.type+'）。相关称号、成就和境界如曾误授，须一并复核。确认更正？'))return
  }
  const targetCode=Attr29.effective(t.id).split('-')[0];
  const before=summary().attrs.find(a=>a.code===targetCode),powerBefore=window.Rank?.power?.(S).value;
  if(commit((old?'更正':'测评')+' · '+r.name+' '+r.value+t.unit+' · '+label(t,r),d=>simulate(d,r),r.source+(r.reason?' · '+r.reason:''),r.date)){
   const after=summary().attrs.find(a=>a.code===targetCode);
   const changed=before.score!==after.score,powerAfter=window.Rank?.power?.(S).value;
   const impact=Number.isFinite(powerAfter)&&Number.isFinite(powerBefore)?note(powerAfter===powerBefore?'综合战力未变 · '+powerAfter.toFixed(2):'综合战力　'+powerBefore.toFixed(2)+' → '+powerAfter.toFixed(2)):'';
   const status=changed?after.name+'正式分　'+scoreFmt(before.score)+' → '+(awaiting(after)?'待复测':scoreFmt(after.score)):progress(after);
   page(top('测评回执',r.name+' · '+label(t,r),'返回')+'<div class="card stack"><strong class="as-point">'+e(r.value)+' '+e(t.unit)+'</strong>'+note(t.trial?'本次试评仅作练习参考。':status)+(t.trial||!formal(r)?'':note(r.method==='special'?'已核对专项成绩。同维只取一项，技能另计。':Attr29.project(t,r).eligible?'按实测日期更新，同方向只取最高。':'保留原始记录，不折算整维战力。'))+impact+'</div><div class="actions">'+btn('查看'+after.name,'go',true)+btn('历史与更正','logs')+'</div>');
   remember(returnTo||attributes,!!returnTo);on('back',returnTo||attributes);on('go',()=>detail(targetCode));on('logs',()=>logs(targetCode))
  }
 };
 remember(returnTo||(()=>detail(t.attribute)),!!returnTo);
 on('back',returnTo||(()=>old?logs(t.attribute):detail(t.attribute)));on('logs',()=>logs(t.attribute,returnTo));on('run',()=>run(t,returnTo,f.measure?.value||''))
}
// Estimated minutes including setup. An unlisted item cannot silently become a 1 min test.
const sessionMinutes={
 STR:[4,5,5,6,25,25,25,8,20],AGI:[7,6,3,4,7,8,10,3],
 END:[12,40,8,8,5],FLX:[5,5,5,5],
 INT:[2,7,17,12,3,3],MEM:[4,5,10,6,3,3,3],PER:[5,9,15,6,3,3],REA:[2,2,2,6,3]
};
function timeFor(t){
 if(t.trial)return ['STR','AGI','END','FLX'].includes(t.attribute)?2:1;
 return sessionMinutes[t.attribute]?.[Number(t.id.split('-')[1])-1]
}
function durationInText(text){
 const chinese='零一二三四五六七八九';
 const digits=s=>s.replace(/[零一二两三四五六七八九十]+/g,n=>{
  const [a,b]=n.replace(/两/g,'二').split('十');
  return String(b===undefined?chinese.indexOf(a):(a?chinese.indexOf(a):1)*10+(b?chinese.indexOf(b):0))
 });
 const found=String(text).normalize('NFKC').replace(/半小时/g,'30分钟').match(/(\d+(?:\.\d+)?|[零一二两三四五六七八九十]+)\s*(小时|分钟|分(?!数|值|制|以上|以下)|秒|min\b)/i);
 return found?Number(digits(found[1]))*(found[2]==='秒'?1/60:found[2]==='小时'?60:1):null
}
function recommend(c,text,budget,records=[]){
 const w=text.normalize('NFKC').replace(/\s/g,'');
 const limit=Math.min(budget,durationInText(w)??Infinity);
 const physical=['STR','AGI','END','FLX'].includes(c);
 const transit=/地铁|通勤途中|高铁|公交(?!卡)|在车上|飞机|乘车/.test(w);
 const restricted=/空间小|空间有限|狭小|工位|办公室|酒店|家里|在家|室内/.test(w);
 const seated=/坐着|坐姿|只能坐|不能站|不能起身|不方便站/.test(w);
 const hands=/单手|一只手|点不准|小格/.test(w);
 const noKit=/没(?:有|带)?(?:任何|运动|健身)?器[材械]|无(?:任何)?器[材械]|徒手|只有手机|不(?:用|能用)器[材械]/.test(w);
 // A named item can be a restriction. Split on punctuation to avoid e.g. “没有杠铃，有单杠”.
 const denied=key=>new RegExp('(?:没|无|缺|不|不能|不要|无法|不想|不方便|未|禁止|避开|除去|别)[^,。;、但有可]{0,5}(?:'+key+')|(?:'+key+')(?:也|都)?(?:没|不行|不能用|不可用|不方便|用不了|不足)').test(w.replace(/没有/g,'无'));
 const has=key=>new RegExp(key).test(w)&&!denied(key);
 const kit=key=>!noKit&&has(key);
 const run=denied('跑|跑道|操场')||restricted&&!has('跑道|田径场');
 const jump=denied('跳|跳跃')||/不能出声|不能有噪音|不扰民/.test(w);
 const noFloor=/不能趴|不能躺|不方便趴|不能下地|地面不便|不能跪/.test(w)||denied('俯卧|平板');
 const noSquat=denied('蹲|起坐|起身');
 const moving=/开车中|在开车|正在开车|正在驾驶|骑车中|骑行中|过马路|边开车/.test(w);
 if(moving||physical&&(/疼痛|受伤|不适|生病|不能动|不能运动|不宜运动|不便运动|不能活动/.test(w)||transit)){
  return {list:[],message:'当前不宜开始此项测评。条件合适后再试，也可以从八维页补录已有成绩。'}
 }
 const seen=new Set(records.map(r=>r.itemId));
 const available=x=>{
  const id=x.id;
  if(x.attribute!==c||!(timeFor(x)<=limit)||id==='MEM-04'||id==='STR-01'||denied(x.name))return false;
  if(x.trial&&/只(?:做|要|想|推荐)?(?:正式|计分)|不要试评/.test(w))return false;
  if(!physical){
   if(!builtIn.includes(id))return has('报告|百分位|常模')&&!denied('报告');
   if(/没网且没设备|不能看屏幕|不能用手机|只能纸笔/.test(w))return false;
   if(id==='REA-02'&&(/手机|平板|不能出声|安静|无声|静音|听不到|禁音/.test(w)||denied('键盘|声音|听觉')))return false;
   if(hands&&/^(PER-0|REA-0[34])/.test(id))return false;
   return true
  }
  if(hands||/只有手机/.test(w))return false;
  if(seated&&!/^(AGI-T1|FLX-0[14]|FLX-T1|STR-04)$/.test(id))return false;
  if(Attr29.lift(x)){
   const limited=/仅有|只有|只有一/.test(w)&&/(单杠|哑铃|弹力带|握力计|瑜伽垫)/.test(w)&&!has('杠铃');
   return !limited&&!noKit&&!denied('杠铃|力量举')&&(has('健身房')||has('杠铃|力量举'))&&!denied(x.name)
  }
  switch(id){
   case 'STR-02':return kit('单杠|引体架');
   case 'STR-03':return !jump&&!restricted&&kit('卷尺|测距|跳远场');
   case 'STR-04':return kit('握力计|握力器测量');
   case 'STR-08':return !jump&&kit('纵跳|跳高|测高');
   case 'STR-09':return kit('铅球')&&!restricted;
   case 'STR-T1':return !noKit&&!denied('搬运|负重|重物')&&has('搬运|已知重量|重物|负荷记录');
   case 'AGI-01':case 'AGI-02':case 'AGI-05':case 'AGI-06':case 'END-01':case 'END-02':return !run;
   case 'AGI-07':return !run&&kit('绕杆|标志杆');
   case 'AGI-03':case 'AGI-08':return !jump&&kit('跳绳');
   case 'AGI-04':return !denied('闭眼|单脚|站立');
   case 'AGI-T1':return !denied('坐|椅|点地|动脚');
   case 'END-03':case 'END-05':return !noFloor;
   case 'END-04':return !noSquat&&!denied('墙');
   case 'END-T1':return !noSquat&&!denied('椅|坐下');
   case 'FLX-01':case 'FLX-04':return kit('尺|测距');
   case 'FLX-02':case 'FLX-03':return kit('测角|量角')&&!denied('横叉|竖叉|劈叉');
   case 'FLX-T1':return has('卡片|银行卡|公交卡')&&!denied('双手|背后');
   default:return false
  }
 };
 const list=LIB.attrs.items.concat(trials).filter(available)
  .sort((a,b)=>Number(!!a.trial)-Number(!!b.trial)||Number(seen.has(a.id))-Number(seen.has(b.id))||
   Number(builtIn.includes(b.id))-Number(builtIn.includes(a.id))||Number(primary(b))-Number(primary(a))||timeFor(a)-timeFor(b));
 const message=limit<1?'当前时间不足 1 分钟。':c==='STR'?'请补充可用器械和时间。杠铃项目含准备预留约 25 分钟。':c==='FLX'?'请注明可用的尺、测角工具或已知宽度的卡片。':'可延长时间或调整场地后再试。';
 return {list,message:'没有符合当前条件的项目。'+message+'也可以稍后补录已有成绩。'}
}
function suggestForm(code,conditions='',returnTo=null,limits={}){
 const chosen=attrName(code)?code:'PER';
 const budget=Math.ceil(durationInText(conditions)??(/单手|通勤|地铁|很短|很快/.test(conditions)?1:5));
 page(top('因地制宜','结合地点、时间与操作限制，推荐可行的测评或训练项目。',returnTo?'返回':'八维考核')+
 '<form class="as-form stack"><div class="grid2"><label>目标属性<select name="target">'+Object.entries(LIB.attrs.attributes).map(([c,n])=>'<option value="'+c+'" '+(c===chosen?'selected':'')+'>'+n+' · '+c+'</option>').join('')+'</select></label><label>可用时间（分钟）<input type="number" required min="1" max="240" name="budget" value="'+Math.min(240,Math.max(1,budget))+'"></label></div><label>当前条件<textarea name="where" rows="2" maxlength="500" placeholder="如在地铁上，只有手机，单手操作">'+e(conditions)+'</textarea></label><button type="submit" class="act chosen">生成考核卡</button></form><div class="as-suggestions stack"></div>');
 const form=by('form'),f=form.elements,out=by('.as-suggestions');
 if(limits.budget)f.budget.value=f.budget.defaultValue=limits.budget;
 function choose(position=0){
  const c=f.target.value;
  const {list,message}=recommend(c,f.where.value,f.budget.valueAsNumber,history());
  let i=position<list.length?position:0;
  function card(){
   if(!list.length){out.innerHTML=note(message);return}
   const x=list[i],isOnline=builtIn.includes(x.id);
   out.innerHTML='<div class="card stack"><div class="row"><h4>'+e(x.name)+'</h4>'+pill(!x.trial?(Attr29.game(x)?'可考核':ruleFor(x).kind):c==='STR'?'下限':c==='FLX'?'估分':'试评')+'</div>'+note(attrName(c)+' · 含准备约 '+timeFor(x)+' 分钟 · '+(isOnline?'在线测评':'自行测量'))+'<p>'+e(x.protocol)+'</p>'+gridLevels(x)+note((eligibleTest(x)?'按项目规程核对。':'不改变正式属性。')+'只在条件符合时操作，记录有效成绩（'+x.unit+'）、日期与测法。')+'<div class="actions">'+btn(isOnline?'准备开测':'记录表现','choose',true)+(list.length>1?btn('换一项','other'):'')+'</div></div>';
   on('choose',()=>{
    const selected=f.target.value,budget=f.budget.value,where=f.where.value,idx=i;
    blankEntry(x,()=>suggestForm(selected,where,returnTo,{budget,position:idx}))
   });on('other',()=>{i=(i+1)%list.length;card()})
  }
  card()
 }
 remember(()=>suggestForm(code,conditions,returnTo),!!returnTo);
 form.onsubmit=ev=>{ev.preventDefault();choose()};form.oninput=ev=>{
  out.innerHTML='';
  if(ev.target===f.where){
   const n=durationInText(f.where.value);
   if(n!=null&&!f.budget.dataset.edited)f.budget.value=Math.min(240,Math.max(1,Math.ceil(n)))
  }else if(ev.target===f.budget)f.budget.dataset.edited='1'
 };on('back',returnTo||attributes);choose(limits.position)
}
// 页面离开或切后台均中止当前测验，使用本机高精度时钟计时。
function run(t,returnTo=null,initialMethod=''){
 page(top(t.name,t.protocol,'中止')+'<div class="as-arena stack" tabindex="-1"></div>');
 const arena=by('.as-arena'),now=()=>performance.now(),draw=s=>{arena.innerHTML=s},screen=title=>'<div class="as-focus">'+title+'</div>';
 let stopped=false,cleanup=()=>{};
 const live=()=>!stopped&&arena.isConnected&&arena.closest('dialog')?.open!==false;
 function stop(){
  stopped=true;document.removeEventListener('visibilitychange',lost);document.removeEventListener('keydown',key);cleanup();
  obs.disconnect();dialog?.removeEventListener('close',stop)
 }
 let keyHandler=null;
 const key=ev=>{if(live()&&keyHandler&&!ev.repeat&&!ev.metaKey&&!ev.ctrlKey)keyHandler(ev)};
 const lost=()=>{if(document.hidden&&live()){stop();entry(t);notice('离开页面，本轮未计分。')}};
 const obs=new MutationObserver(()=>{if(!live())stop()});obs.observe(document.querySelector('#content'),{childList:true});
 const dialog=arena.closest('dialog');dialog?.addEventListener('close',stop);
 document.addEventListener('visibilitychange',lost);document.addEventListener('keydown',key);
 const later=(fn,ms)=>setTimeout(()=>{if(live())fn()},ms);
 remember(returnTo||(()=>detail(t.attribute)),true);
 on('back',()=>{stop();blankEntry(t,returnTo)});
 function finish(n,proof,extra=null){
  if(!live())return;stop();entry(t,Number(n.toFixed(3)),today(),'本机测评 · '+proof,null,true,extra,undefined,returnTo,initialMethod==='game'?'game':'')
 }
 const start=(caption,fn)=>{draw('<div class="card stack"><p>'+e(caption)+'</p>'+btn('我准备好了','ready',true)+'</div>');on('ready',fn)};
 const digits=n=>Array.from({length:n},()=>rnd(10)).join('');
 function countdown(ms,update,end){
  const until=now()+ms;
  function tick(){const remaining=Math.max(0,until-now());if(!remaining){end();return}update(Math.ceil(remaining/1000));later(tick,100)}
  tick();return ()=>now()<until
 }
  if(t.id==='INT-02'){
  function solved(a){
   if(a.length===1)return Math.abs(a[0]-24)<1e-7;
   for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
    const x=a[i],y=a[j],rest=a.filter((_,k)=>k!==i&&k!==j);
    for(const z of [x+y,x*y,x-y,y-x,x/y,y/x])if(Number.isFinite(z)&&solved([...rest,z]))return true
   }
   return false
  }
  start('依次点一个数、一个运算符、另一个数，将结果合并到牌面上。四张牌全用完且结果为 24 才算对。5 分钟内不限题数。',()=>{
   let cards=[],initial=[],expressions=[],first=-1,op='',answer='',right=0,wrong=0;
   draw('<div class="row"><b class="as-clock"></b><span class="as-tries"></span></div><div class="as-expr"></div><div class="as-numbers"></div><div class="as-operators"></div><div class="actions">'+btn('重算本题','reset')+btn('跳过本题','skip')+'</div>');
   const inTime=countdown(300000,s=>by('.as-clock').textContent='还剩 '+s+' 秒',()=>finish(right,'24 点 5 分钟，完成 '+right+' 题，跳过 '+wrong+' 题'));
   const ops=['+','−','×','÷'];
   function paint(){
    by('.as-tries').textContent='完成 '+right+' 题';
    by('.as-expr').textContent=answer||'选四张牌中的任意两张计算';
    by('.as-numbers').innerHTML=cards.map((x,i)=>btn(Number(x.toFixed(4)),'card'+i,i===first)).join('');
    by('.as-operators').innerHTML=ops.map((v,i)=>btn(v,'op'+i,v===op)).join('');
    cards.forEach((x,i)=>on('card'+i,()=>{
     if(!inTime())return;
     if(first<0||!op||i===first){first=i;op='';paint();return}
     const y=cards[first],z=[y+x,y-x,y*x,y/x][ops.indexOf(op)];
     if(!Number.isFinite(z)){notice('除数不能为零');return}
     const keep=(_,k)=>k!==i&&k!==first;
     answer='('+expressions[first]+op+expressions[i]+')';
     expressions=expressions.filter(keep).concat(answer);
     cards=cards.filter(keep).concat(z);first=-1;op='';
     if(cards.length===1){
      if(Math.abs(z-24)<1e-7){right++;next();return}
      answer+=' ≠ 24　可重算或跳过'
     }
     paint()
    }));
    ops.forEach((v,i)=>on('op'+i,()=>{if(first<0)return notice('请先选择数字');op=v;paint()}))
   }
   function reset(){cards=initial.slice();expressions=cards.map(String);first=-1;op='';answer='';paint()}
   function next(){do{initial=Array.from({length:4},()=>1+rnd(10))}while(!solved(initial));reset()}
   on('reset',reset);on('skip',()=>{wrong++;next()});next()
  });return
 }
 if(t.id==='INT-03'||t.id==='INT-04'){
  const matrix=t.id==='INT-03',seconds=matrix?900:600;
  const ink=['#e7c37f','#8ce1c3','#c1b4ff'];
  function tile(x){
   const k=x%4,ring=['<circle r="13"/>','<rect x="-12" y="-12" width="24" height="24"/>','<path d="M0 -16L15 11H-15Z"/>','<path d="M0 -16L16 0L0 16L-16 0Z"/>'][k];
   return '<svg viewBox="-21 -21 42 42" aria-hidden="true" stroke="'+ink[Math.floor(x/4)]+'" stroke-width="2.4" fill="none">'+ring+'<circle r="2" fill="currentColor" stroke="none"/></svg>'
  }
  const parity=arr=>[arr[0]>arr[1],arr[0]>arr[2],arr[1]>arr[2]].filter(Boolean).length%2?-1:1;
  function basis(sign){
   const axes=shuffle([0,1,2]),a=rnd(2)?1:-1,b=rnd(2)?1:-1;
   return axes.map((v,i)=>[v,[a,b,a*b*sign*parity(axes)][i]])
  }
  function shape(points,angle){
   // Orthographic projection with fixed camera; segment depth determines occlusion.
   const paths=points.map(([axis,sign],i)=>{
    const p=[0,0,0];p[axis]=sign;
    const x=p[0]*Math.cos(angle)-p[1]*Math.sin(angle),y=p[0]*Math.sin(angle)+p[1]*Math.cos(angle),a=x*57,b=(y*.56-p[2]*.83)*57;
    return {z:y*.83+p[2]*.56,path:'<path d="M0 0L'+a+' '+b+'" stroke="#082428" stroke-width="13"/><path d="M0 0L'+a+' '+b+'" stroke="'+ink[i]+'" stroke-width="9"/><circle cx="'+a+'" cy="'+b+'" r="9.5" fill="'+ink[i]+'"/><circle cx="'+(a-3)+'" cy="'+(b-3)+'" r="3.6" fill="#fff" opacity=".75"/>'}
   });
   paths.push({z:0,path:'<circle r="11" fill="#d7e2d7"/><circle cx="-4" cy="-4" r="4" fill="#fff"/>'});
   return '<svg viewBox="-72 -72 144 144" aria-hidden="true" stroke-linecap="round">'+paths.sort((a,b)=>a.z-b.z).map(x=>x.path).join('')+'</svg>'
  }
  start(matrix?'看 3×3 图阵，找出颜色和形状的变化规律，为问号选一个答案。共 30 题，系统考核 14 题起计。':'比较两件立体三脚架。三只脚彼此垂直，颜色固定。只允许在空间中转动，判断它们能否重合。镜像算不同。共 30 题，系统考核 21 题起计。',()=>{
   let right=0,i=0,expected;
   const split=13+rnd(5),keys=matrix?[]:shuffle(Array.from({length:30},(_,i)=>Number(i<split)));
   draw('<div class="row"><b class="as-clock"></b><span class="as-tries"></span></div><div class="as-problem"></div>');
   const inTime=countdown(seconds*1000,s=>by('.as-clock').textContent='还剩 '+Math.floor(s/60)+' 分 '+(s%60)+' 秒',stopRound);
   function stopRound(){finish(right,t.name+'，已答 '+i+' / 30 题，正确 '+right+' 题')}
   function reply(j){if(!inTime())return;if(j===expected)right++;i++;if(i===30)stopRound();else next()}
   function next(){
    by('.as-tries').textContent='第 '+(i+1)+' / 30 题';
    if(matrix){
     const x=rnd(4),y=rnd(3),a=1+rnd(3),b=1+rnd(3),c=1+rnd(2),d=1+rnd(2);
     const tiles=Array.from({length:9},(_,k)=>{const u=Math.floor(k/3),v=k%3;return (x+a*u+b*v)%4+4*((y+c*u+d*v)%3)});
     const answer=tiles.pop(),alts=shuffle(Array.from({length:12},(_,k)=>k).filter(v=>v!==answer)).slice(0,3);alts.push(answer);shuffle(alts);expected=alts.indexOf(answer);
     by('.as-problem').innerHTML='<div class="as-matrix">'+tiles.map(tile).join('')+'<b>?</b></div><div class="as-choices">'+alts.map((v,j)=>'<button data-as="select'+j+'" aria-label="选项 '+(j+1)+'">'+tile(v)+'</button>').join('')+'</div>';
     alts.forEach((_,j)=>on('select'+j,()=>reply(j)))
    }else{
     const k=rnd(2)?1:-1,one=basis(k);expected=keys[i];let two;
     do{two=basis(expected?-k:k)}while(two.toString()===one.toString());
     const angle=.49+rnd(52)/100;
     by('.as-problem').innerHTML='<div class="as-shapes">'+shape(one,angle)+shape(two,angle)+'</div><div class="actions">'+btn('能重合','match')+btn('不能重合','mirror')+'</div>';
     on('match',()=>reply(0));on('mirror',()=>reply(1))
    }
   }
   next()
  });return
 }
 if(t.id==='MEM-03'||t.id==='MEM-04'){
  const delayed=t.id==='MEM-04',stamp=Date.now(),tested=history(),recent=tested.filter(r=>r.itemId==='MEM-03'&&r.words?.length===150&&r.startedAt).sort((a,b)=>b.startedAt-a.startedAt);
  const last=recent.find(r=>stamp-r.startedAt>=86400000&&stamp-r.startedAt<172800000&&!tested.some(x=>x.baseId===r.id));
  if(delayed&&!last){draw('<p>暂无可用的前一日词表。请先完成「5 分钟记随机词语」在线测评并正式记录。满 24 小时后至 48 小时内可测一次，其间请勿复习。</p>'+btn('查看前置项目','words'));on('words',()=>{stop();entry(itemBy('MEM-03'))});return}
  const bank=[...new Set(('月亮 星辰 天空 山谷 湖泊 海浪 沙滩 岛屿 平原 森林 峡谷 云朵 彩虹 夕阳 河岸 瀑布 松树 榕树 柳树 银杏 竹林 麦田 牧场 草帽 雨伞 衣架 毛巾 围巾 手套 帽子 鞋带 口袋 手表 钥匙 书包 鼠标 键盘 手机 耳机 相机 电池 电视 电脑 台灯 电扇 烤箱 水壶 冰箱 窗帘 枕头 沙发 地毯 椅子 床单 书桌 门铃 楼梯 木门 玻璃 镜子 花瓶 鱼缸 杯子 碟子 碗筷 勺子 茶叶 豆浆 牛奶 面包 汽水 饼干 奶酪 蛋糕 西瓜 葡萄 苹果 梨子 橘子 桃子 芒果 草莓 香蕉 樱桃 柠檬 红枣 土豆 茄子 黄瓜 白菜 萝卜 辣椒 玉米 花生 燕麦 米饭 面条 汤圆 饺子 糖果 车站 巴士 火车 轮船 飞机 摩托 风筝 气球 足球 网球 排球 棋盘 拼图 玩具 积木 画笔 颜料 钢笔 橡皮 直尺 剪刀 胶带 纸张 书本 杂志 地图 档案 信封 邮票 照片 日历 奖章 舞台 吉他 钢琴 小鼓 笛子 喇叭 明信片 照相馆 广场 医院 车库 酒店 学校 商场 公园 博物馆 灯塔 港口 桥梁 寺庙 屋顶 花园 矿石 贝壳 珊瑚 寒风 雪花 火焰 闪电 阳光 清晨 傍晚 节日 假期 蝴蝶 蜜蜂 蜗牛 青蛙 小狗 白猫 松鼠 兔子 猴子 骆驼 白马 母鸡 山羊 鹦鹉 金鱼 海豚 鲸鱼 老虎 熊猫 狮子 猎豹 斑马 大象 企鹅 玫瑰 百合 兰花 荷花 牡丹 柳叶 石头 泥土 种子 树根 珍珠 钻石 项链 戒指 勋章 书签 文件 讲义 讲台 海报 笔筒 直尺 圆规 量角器 尺子 水彩 颜料 画笔 画框 讲师 试卷 粉笔 黑板 讲桌 红旗 笔记 本子 贴纸 便签 胶水 印章 信封 字典 图册 跑道 球场 球网 篮筐 跳绳 单杠 哨子 口琴 吉他 竖琴 提琴 唢呐 锣鼓 二胡 竹笛 手鼓 鼓槌 歌手 伴奏 曲谱 乐队 音箱 麦克风 音符 唱片 磁带 唱机 观众 舞台 灯光 台阶 散文 诗歌 小说 报纸 油画 邮票 邮包 日历 杂志 墨水 砚台 毛笔 宣纸 书法 对联 展厅 奖杯 奖状 胶片 渔船 码头 船舱 帆船 潜艇 轮渡 白帆 甲板 锚链 船桨 救生圈 浮标 海鸥 海湾 港口 泡沫 海星 珍珠 海带 紫菜 海藻 螃蟹 乌贼 海豹 水母 鲨鱼 海马 海狮 河马 金枪鱼 鲤鱼 鲫鱼 鲈鱼 金丝猴 袋鼠 浣熊 白兔 灰狼 河狸 土拨鼠 水牛 老鹰 螳螂 甲虫 蛐蛐 蝉鸣 蜻蜓 小鹿 狐狸 蚊子 蚂蚁 蜘蛛 麻雀 雨燕 布谷鸟 海棠 梧桐 望月 毛虫 飞蛾 牦牛 黄牛 斑鸠 白鹭 孔雀 野鸭 蚯蚓 水獭 小鸟 乌鸦 刺猬 驼鹿 野猪 壁虎 蜥蜴 牧羊犬 云雀 狒狒 鹈鹕 大米 面条 菠菜 韭菜 白菜 洋葱 菜花 西葫芦 洋芋 山药 百香果 橄榄 木瓜 火龙果 蓝莓 柿子 菠萝 石榴 柚子 龙眼 荔枝 桂圆 杨梅 杏仁 腰果 花生 瓜子 豆腐 馒头 花卷 牛排 烤鸭 寿司 包子 米粉 红薯 豆角 蒜苗 豆芽 油条 比萨 糕点 果酱 蜂蜜 酸奶 酱油 醋瓶 沙拉 火腿 汤圆 水饺 巧克力 盐巴 芝麻 红糖 甜瓜 奶油 胡椒 生姜 茴香 辣椒 藕片 金针菇 萝卜 莴笋 海鲜 玉米 蘑菇 薯片 冰棍 面粉 发糕 咖啡 果汁 烤肉 葫芦 奶糖 辣酱 衬衣 长裤 裤脚 衣领 拉链 纽扣 棉衣 裙子 皮鞋 凉鞋 棉袜 运动鞋 西装 蝴蝶结 夹克 头巾 外套 口罩 手环 背带 领带 风衣 大衣 手帕 雨靴 袖口 围裙 耳环 镯子 假发 胸针 皮带 衣柜 凳子 坐垫 墙壁 窗户 窗台 地板 天花板 阁楼 门牌 门锁 被子 雨衣 毯子 毛线 竹篮 扫帚 棉被 洗衣机 托盘 橱柜 茶几 床垫 桶盖 抹布 拖把 浴缸 肥皂 牙膏 梳子 牙刷 口杯 淋浴 阳台 花盆 水龙头 电灯 水管 台布 吸管 针线 玻璃杯 汤锅 餐桌 饭碗 刀叉 餐盘 筷子 隧道 立交桥 桥梁 机场 车站 自行车 公交车 摩托车 路标 路灯 广场 地铁 火车 车票 车厢 轨道 列车 机翼 滑翔机 飞艇 机票 公园 街道 胡同 古城 墙角 餐厅 大厦 高塔 教堂 牌坊 宫殿 围墙 长城 雕像 石碑 园丁 铁门 栅栏 长椅 秋千 滑梯 木屋 雕塑 屋檐 地下室 车库 信号 轮胎 方向盘 安全带 仪表盘 货车 导航 骑手 宾馆 医院 商场 街角 市场 城堡 木桥 小路 田野 铁路 水井 堤岸 院子 村庄 烟囱 树荫 竹筏 山泉 公路 隧洞 平台 飞机 电梯 站台 铃铛 红灯 冰川 雪山 沙丘 沙漠 草地 草原 落日 朝霞 青山 流星 暴雨 山顶 洪水 雷声 霜冻 寒冰 冷风 乌云 冰雹 泥巴 日出 炊烟 池塘 稻田 风筝 太阳 地球 星球 火山 石子 大海 小溪 月牙 白云 星河 风车 帐篷 河流 渔网 岩洞 石壁 空气 泥泞 牧草 落叶 露珠 树皮 果实 金属 岩石 珊瑚礁 山洞 山路 铭牌 深谷 草坪 枫叶 竹笋 槐树 水珠 花瓣 绿叶 菊花 花蕾 花粉 树苗 白杨 莲蓬 桂花 藤蔓 茉莉 植物 花坛 水稻 向日葵 沙土 夕照 花苗 盆栽 绿洲').split(' '))];
  // Never repeat the previous three saved sets. The stored draw also binds
  // a delayed recall test to the actual words learned.
  const blocked=new Set(recent.slice(0,3).flatMap(r=>r.words));
  const words=delayed?last.words:shuffle(bank.filter(x=>!blocked.has(x))).slice(0,150);
  function recall(){
   draw('<form class="stack"><p>顺序不限，用空格、换行或逗号分开，同一词只计一次，每个错误词扣 1 个，最低 0 个。</p><textarea required rows="5" aria-label="回忆词语" maxlength="1500" autocomplete="off"></textarea><label><input type="checkbox" required>独立默写，期间没有复习</label><button type="submit" class="act chosen">完成回忆</button></form>');
   by('.as-arena form').onsubmit=ev=>{
    ev.preventDefault();const text=by('.as-arena textarea').value,answers=new Set(text.split(/[\s、，,;；。]+/).filter(Boolean)),hit=words.filter(x=>answers.has(x)).length;
    const miss=answers.size-hit,n=Math.max(0,hit-miss);
    finish(n,t.name+'，答对 '+hit+' 个，错词 '+miss+' 个，净答对 '+n+' 个。',delayed?{baseId:last.id}:{words,startedAt:Date.now()})
   }
  }
  start(delayed?'沿用上一轮同一份词表。确认期间未复习，默写你记得的词。':'记忆 150 个随机词语 5 分钟，避开最近三份已保存的词表。随后遮挡默写，每个错误词扣 1 个。确认成绩后会保留本轮词表，用于 24 小时回忆。',()=>{
   if(delayed){recall();return}
   draw('<b class="as-clock"></b><div class="as-strings as-words">'+words.map(x=>'<span>'+e(x)+'</span>').join('')+'</div>');
   countdown(300000,s=>by('.as-clock').textContent='还剩 '+s+' 秒',recall)
  });return
 }
 if(t.id==='PER-03'){
  const results=[];
  function round(){
   const n=36,icons=['♣','★','◆','●','♠','▲','✚','■'],cells=Array.from({length:n},()=>rnd(icons.length)),changes=shuffle(cells.map((_,i)=>i)).slice(0,10);
   const other=cells.map((x,i)=>changes.includes(i)?(x+1+rnd(icons.length-1))%icons.length:x);
   let count=0,miss=0;
   draw('<div class="row"><b>第 '+(results.length+1)+' / 3 轮</b><span class="as-state"></span></div><div class="as-pair">'+[cells,other].map(a=>'<div>'+a.map((x,i)=>'<button type="button" data-spot="'+i+'">'+icons[x]+'</button>').join('')+'</div>').join('')+'</div>');
   const update=()=>by('.as-state').textContent='找到 '+count+' / 10 · 误点 '+miss;
   update();const begin=now();
   by('.as-pair').onclick=ev=>{
    const b=ev.target.closest('[data-spot]');if(!b)return;
    const idx=+b.dataset.spot;
    if(changes.includes(idx)&&!b.classList.contains('as-mark')){
     node().querySelectorAll('[data-spot="'+idx+'"]').forEach(k=>k.classList.add('as-mark'));count++
    }else if(++miss>3){
     draw('<div class="card stack"><b>本轮误点已达 4 次</b>'+note('这次只算练习，不保存计时成绩。请先比较两张图，再点出 10 个不同的位置。')+btn('重新开始三轮','retry',true)+btn('返回项目','backTest')+'</div>');
     on('retry',()=>{results.length=0;round()});
     on('backTest',()=>{stop();entry(t,'',today(),'',null,false,null,undefined,returnTo,initialMethod)});
     return
    }
    update();if(count<10)return;
    results.push((now()-begin)/1000+miss*2);
    if(results.length===3)return finish(med(results),'符号找不同，含罚时 '+results.map(v=>v.toFixed(2)).join(' / ')+' 秒');
    start('本轮含罚时 '+results.at(-1).toFixed(2)+' 秒，准备好再继续。',round)
   }
  }
  start('两张符号图共有 10 处不同。任选一侧点出差异位置，误点或重复点每次罚 2 秒，每轮最多 3 次。第 4 次误点将结束本次测评，不记成绩。',round);return
 }
 // Count all attempted responses, including wrong directions and premature taps.
 // Stop before opening the grading form so a failed trial cannot be certified.
 function stopReaction(){
  stop();
  draw('<div class="card stack"><b>本轮无效操作超过 '+missLimit+' 次</b>'+note('本轮仅作练习，没有登记成绩。准备好后再试一次。')+btn('重新测试','retry',true)+btn('返回项目','backTest')+'</div>');
  on('retry',()=>run(t,returnTo,initialMethod));
  on('backTest',()=>entry(t,'',today(),'',null,false,null,undefined,returnTo,initialMethod))
 }
 const reactionNote='抢按、错按或反应过早共允许 '+missLimit+' 次，超过后仅作练习。';
 if(t.id==='REA-02'){
  start('本轮需要听觉提示音。开始后将播放短促的测评音。确认设备声音适宜，每次听到声音后立即按空格。'+reactionNote,async()=>{
   let ac;
   try{const Engine=window.AudioContext||window.webkitAudioContext;ac=new Engine();cleanup=()=>ac.close().catch(()=>{});await ac.resume()}catch{stop();entry(t);notice('当前设备无法启动音频，可补录已有成绩。');return}
   if(!live())return;
   let token=0,tick=null,miss=0;const results=[];
   draw('<div class="as-react-state"></div><div class="as-signal">听音后按空格</div>'+note('抢按无效。若听不到声音或没有实体键盘，点右上「中止」。'));
   function wait(){
    const serial=++token;tick=null;by('.as-react-state').textContent='已测 '+results.length+' / 10　抢按 '+miss+' 次';
    later(()=>{if(serial!==token||ac.state!=='running')return;
     const osc=ac.createOscillator(),vol=ac.createGain(),at=ac.currentTime;osc.frequency.value=675;vol.gain.setValueAtTime(.045,at);vol.gain.exponentialRampToValueAtTime(.0001,at+.14);osc.connect(vol);vol.connect(ac.destination);osc.start(at);osc.stop(at+.17);tick=now()
    },800+rnd(2000))
   }
   keyHandler=ev=>{
    if(ev.key!==' ')return;ev.preventDefault();
    const ms=now()-tick;
    if(tick===null||ms<guardrails[t.id][0]){if(++miss>missLimit)return stopReaction()}
    else results.push(ms);
    if(results.length===10)return finish(med(results),'听觉测试 '+results.map(x=>x.toFixed(2)).join(' / ')+' ms，抢按 '+miss+' 次。含设备延迟。');
    wait()
   };wait()
  });return
 }
 if(['INT-01','INT-T1','PER-T1'].includes(t.id)){
  const train=t.id==='PER-T1',seconds=t.trial?30:60;
  start(train?'连续比较两组车次号。可用左右方向键。':'只用心算，输入结果再按回车或点「下一题」。不会的题可跳过。',()=>{
   let correct=0,miss=0,expected,active=true;
   draw('<div class="row"><b class="as-clock"></b><span class="as-tries">已答 0</span></div>'+screen('')+(train?'<div class="grid2 as-binary">'+btn('← 相同','same')+btn('不同 →','diff')+'</div>':'<form class="stack as-solve"><input aria-label="心算答案" type="text" inputmode="numeric" pattern="[0-9]+" maxlength="4" required autocomplete="off"><div class="actions"><button type="submit" class="act chosen">下一题</button>'+btn('跳过','skip')+'</div></form>'));
   const box=by('.as-focus'),field=by('.as-solve input');
   function ask(){
    if(train){const a=digits(6),idx=rnd(6);expected=rnd(2)===0;const b=expected?a:a.slice(0,idx)+((+a[idx]+1+rnd(9))%10)+a.slice(idx+1);box.innerHTML=a+'<br>'+b}
    else {let a=rnd(90)+10,b=rnd(90)+10,plus=rnd(2);if(!plus&&a<b)[a,b]=[b,a];expected=plus?a+b:a-b;box.textContent=a+(plus?' + ':' − ')+b;field.value='';field.focus()}
   }
   function reply(x){if(!active||!inTime())return;if(x===expected)correct++;else miss++;by('.as-tries').textContent='已答 '+(correct+miss);ask()}
   const inTime=countdown(seconds*1000,s=>by('.as-clock').textContent='还剩 '+s+' 秒',()=>{active=false;finish(train?Math.max(0,correct-miss):correct,seconds+' 秒，答对 '+correct+'，错答或跳过 '+miss)});
   if(train){on('same',()=>reply(true));on('diff',()=>reply(false));keyHandler=ev=>{if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();reply(ev.key==='ArrowLeft')}}}
   else {by('.as-solve').onsubmit=ev=>{ev.preventDefault();reply(+field.value)};on('skip',()=>reply(null))}ask()
  });return
 }
 if(['MEM-01','MEM-02','MEM-T1'].includes(t.id)){
  const inverse=t.id==='MEM-02',short=t.trial,max=short?16:150,seconds=short?10:60;
  let best=0,length=1;
  function show(){
   const nums=digits(inverse?length:max);
   function test(){
    draw('<form class="stack"><p>'+(inverse?'倒序输入刚才看到的数字。':'按原顺序默写，可以留空。')+'</p><input aria-label="回忆数字" type="text" inputmode="numeric" autocomplete="off" pattern="[0-9]*" maxlength="'+nums.length+'"><button type="submit" class="act chosen">提交</button></form>');
    const field=by('.as-arena input');field.focus();
    by('.as-arena form').onsubmit=ev=>{
     ev.preventDefault();const text=field.value;
     if(!inverse){while(best<nums.length&&text[best]===nums[best])best++;return finish(best,seconds+' 秒记数字，从首位连续写对 '+best+' 位')}
     if(text===nums.split('').reverse().join('')){
      best=length;if(length<20){length++;return start('答对了！接下来逐位播放 '+length+' 位数字。',show)}
     }
     finish(best,'每秒一位，正确倒背最长 '+best+' 位')
    }
   }
   if(inverse){
    let i=0;draw(screen(nums[i]));const next=()=>{i++;if(i>=length)return test();by('.as-focus').textContent=nums[i];later(next,1000)};later(next,1000)
   }else{
    draw('<b class="as-clock"></b><div class="as-strings">'+nums.match(/.{1,5}/g).map(v=>'<span>'+v+'</span>').join('')+'</div>');
    countdown(seconds*1000,s=>by('.as-clock').textContent='观察 '+s+' 秒后遮挡',test)
   }
  }
  start(inverse?'从一位起逐轮增加，首次错误后结束。每秒显示一位，结束后倒序写出。':'只用记忆，不记笔记。关闭或离开窗口会中止本轮。',show);return
 }
 if(['PER-01','PER-02','PER-04'].includes(t.id)){
  const find=t.id==='PER-04',width=find?10:t.id==='PER-01'?5:7,n=width*width,targetCount=find?10:n,results=[],misses=[];
  function round(){
   let vals=shuffle(Array.from({length:n},(_,i)=>i+1)),goal=rnd(10),next=1,miss=0;
   if(find)vals=vals.map(x=>x<=10?goal:(goal+1+rnd(9))%10);
   draw('<div class="row"><b>第 '+(results.length+1)+' / 3 轮</b><span class="as-prompt"></span></div><div class="as-squares" style="--cols:'+width+'">'+vals.map(v=>'<button type="button" class="as-slot">'+v+'</button>').join('')+'</div><div class="muted as-bad">误点 0 次</div>');
   const tip=()=>{by('.as-prompt').textContent=find?'找出 '+goal+'　'+(next-1)+' / 10':'请点 '+next};
   tip();const begin=now();
   by('.as-squares').onclick=ev=>{
    const b=ev.target.closest('.as-slot');if(!b)return;
    if(+b.textContent!==(find?goal:next)||b.classList.contains('as-got')){miss++;by('.as-bad').textContent='误点 '+miss+' 次 · 罚时 '+(miss*2)+' 秒';return}
    b.classList.add('as-got');next++;
    if(next<=targetCount){tip();return}
    results.push((now()-begin)/1000+2*miss);misses.push(miss);
    if(results.length===3)return finish(med(results),'含罚时 '+results.map(x=>x.toFixed(3)).join(' / ')+' 秒，误点 '+misses.join(' / ')+' 次')
    start('本轮含罚时 '+results.at(-1).toFixed(2)+' 秒。下一轮将重新随机排列。',round)
   }
  }
  start(find?'每轮找出指定数字的全部 10 个格子。误点每次加 2 秒。':'依次点击 1 至 '+n+'。每轮重新随机，误点每次加 2 秒。',round);return
 }
 if(t.id==='REA-04'){
  const results=[];
  function round(){
   draw('<div class="row"><b>第 '+(results.length+1)+' / 10 轮</b><span class="as-prompt">0 / 30</span></div><div class="as-field"><button type="button" aria-label="目标" class="as-dot"></button></div>');
   const dot=by('.as-dot');let n=0;
   function place(){dot.style.left='calc('+(rnd(91)+5)+'% - 16px)';dot.style.top='calc('+(rnd(91)+5)+'% - 16px)'}
   place();const begin=now();
   dot.onclick=ev=>{if(!ev.detail)return;if(++n<30){place();by('.as-prompt').textContent=n+' / 30';return}
    results.push((now()-begin)/1000);if(results.length===10)return finish(med(results),'每轮 30 个目标，用时 '+results.map(v=>v.toFixed(3)).join(' / ')+' 秒');start('上一轮用时 '+results.at(-1).toFixed(2)+' 秒。继续测下一轮。',round)}
  }
  start('在同一设备依次点中 30 个圆形目标，只计总耗时。需完成 10 轮。',round);return
 }
 if(t.attribute==='REA'){
  const count=t.trial?5:10,keys=t.trial?['ArrowLeft','ArrowRight']:t.id==='REA-01'?[' ']:['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'];
  const symbols={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',' ':'点击'};
  start((keys.length===1?'等面板亮起后点按，或按空格。':'看到箭头后点对应方向，或按方向键。')+reactionNote,()=>{
   let tick=0,target=null,trial=0,miss=0,results=[];
   draw('<div class="as-react-state"></div><div class="as-signal" role="status"></div><div class="as-buttons">'+keys.map((k,i)=>btn(symbols[k],'trigger'+i)).join('')+'</div>');
   const signal=by('.as-signal');
   function wait(message='等待信号'){
    const serial=++trial;target=null;signal.classList.remove('as-lit');signal.textContent=message;
    by('.as-react-state').textContent='已测 '+results.length+' / '+count+'　无效 '+miss+' 次';
    later(()=>{if(serial!==trial)return;target=keys[rnd(keys.length)];signal.textContent=keys.length===1?'现在点':symbols[target];signal.classList.add('as-lit');tick=now()},900+rnd(2000))
   }
   function react(key){
    if(!live())return;
    const ms=now()-tick;
    if(!target||key!==target||ms<(guardrails[t.id]?.[0]??100)){
     if(++miss>missLimit)return stopReaction();
     return wait(!target||key===target?'抢按 · 重来':'错按 · 重来')
    }
    results.push(ms);if(results.length===count)return finish(med(results),'同一设备反应 '+results.map(x=>x.toFixed(2)).join(' / ')+' ms，无效 '+miss+' 次');
    wait('等待信号')
   }
   keys.forEach((k,i)=>{by('[data-as="trigger'+i+'"]').onpointerdown=ev=>{ev.preventDefault();react(k)}});
   if(keys.length===1)signal.onpointerdown=ev=>{ev.preventDefault();react(' ')};
   keyHandler=ev=>{if(keys.includes(ev.key)){ev.preventDefault();react(ev.key)}};wait()
  })
 }
}
// 综合技能。在同一能力组中仅取最高分，当前复核状态与历史纪录分开。
const rankName=k=>k?k+' 阶 · '+ranks[k]:ranks[0];
const rankSpan=cap=>cap<7?'最高 '+cap+' 阶':'七阶考核';
const rankBar=(rank,cap=7)=>'<span class="as-rank" aria-hidden="true">'+Array.from({length:cap},(_,j)=>'<i class="'+(j<rank?'as-filled':'')+'"></i>').join('')+'</span>';
const glyphs={
 swim:'<path d="M5 19c6 3 8 1 12-1 5-2 6 3 11 2s6-3 10-1M4 26c6 4 9 1 13 0s8 2 12 1l9-2M6 33q4 2 10 0t11 0q4 2 9 0M11 15l5-6 9 7-3-9-7-2"/><circle cx="30.5" cy="11" r="4"/>',
 drive:'<circle cx="21" cy="21" r="17"/><circle cx="21" cy="21" r="13"/><path d="M8 21l10 3 2 10m14-13-10 3-2 10M8 19q13-4 26 0"/><circle cx="21" cy="21" r="2"/>',
 climb:'<path d="M2 34L19 6l9 15 4-7 9 20H2zm9-14 6-2 4 3 4-5M20 34l8-13M19 6V1l6 1-6 2"/>',
 other:'<path d="M21 2l7 11 12 8-12 8-7 11-7-11L2 21l12-8Z M21 9l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/>'
};
const practiceGlyph=name=>[
 [/后端|开发|编程/,'M4 7H38V34H4ZM4 14H38M9 10h1m4 0h1M15 20l-5 4 5 4M27 20l5 4-5 4M23 18l-4 12'],
 [/AI|智能/,'M9 9H33V33H9ZM14 3v6m7-6v6m7-6v6M14 33v6m7-6v6m7-6v6M3 14h6m-6 7h6m-6 7h6M33 14h6m-6 7h6m-6 7h6M21 13q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8Z'],
 [/交付|项目/,'M15 8H7V37H35V8H27M15 5h12v7H15ZM14 24l5 5 10-11'],
 [/专利|写作/,'M8 34l2-9L30 5l7 7-20 20ZM25 10l7 7M10 25l7 7M6 37H36'],
 [/交易|闲鱼/,'M7 14H35L38 36H4ZM14 19V11a7 7 0 0114 0v8M16 22l5 5 5-5M21 27v6m-5-4h10'],
 [/羽毛球/,'M7 11L30 6l6 23-15 5-9-8ZM12 26l9 8a6 6 0 01-9-8ZM18 29l3-21m-2 23 14-14'],
 [/篮球/,'M21 4a17 17 0 100 34 17 17 0 000-34ZM9 9l24 24M9 33L33 9M4 21q17 0 17 17M21 4q0 17 17 17'],
 [/健身|力量/,'M4 15h5v12H4ZM9 10h6v22H9ZM15 19h12v4H15ZM27 10h6v22h-6ZM33 15h5v12h-5Z']
].find(([re])=>re.test(name))?.[1];
const glyph=(id,name)=>'<svg aria-hidden="true" class="as-glyph" viewBox="0 0 42 42" stroke="currentColor" fill="none" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+(skillIds.includes(id)?glyphs[id]:practiceGlyph(name)?'<path d="'+practiceGlyph(name)+'"/>':glyphs.other)+'</svg>';
function skills(){
 const {skills:raw,points,currentPoints}=summary(),active=window.Baseline?.enabled(S);
 const rows=active?Baseline.skills(S,raw):raw.map(v=>({...v,displayRank:v.linkReview?v.currentRank:v.rank}));
 const picked=[],rest=[];
 const started=new Set(S.skills.filter(sk=>Object.keys(sk.proof||{}).length).map(sk=>sk.id));
 rows.forEach((v,i)=>(active&&!v.displayRank&&skillIds.includes(v.id)&&!started.has(v.id)?rest:picked).push(i));
 if(active)picked.sort((i,j)=>rows[j].displayRank-rows[i].displayRank||Number(skillIds.includes(rows[i].id))-Number(skillIds.includes(rows[j].id)));
 const render=indices=>'<div class="as-skill-list'+(active?' bl-skills':'')+'">'+indices.map(i=>{
  const v=rows[i],info=!v.standalone?'仅练习':v.groupReview?'核对成果':v.displayRank?'收藏 '+(v.displayPoints??prices[v.displayRank]):active?'考核':'待评';
  const sub=active?(v.inherited?'经历折算':v.review?'待复核':v.standardRank===v.ceiling?'全部达标':v.done?(v.standardRank+1)+' 阶 '+v.done+'/'+v.total:started.has(v.id)?'继续核对':v.displayRank?'查看进度':'查看标准'):v.total?(v.standardRank<v.rank?'复核中 ':'下一阶 ')+v.done+' / '+v.total:'全部达标';
  return '<button data-as="sk'+i+'" class="card as-skill">'+glyph(v.id,v.name)+'<span><strong>'+e(v.name)+'</strong>'+
   '<span class="as-tag">'+(active&&!v.displayRank?rankSpan(v.ceiling):rankName(v.displayRank))+(!active&&v.review?' · 待复核':'')+'</span>'+rankBar(v.displayRank,v.ceiling)+'</span><span class="as-end"><b>'+info+'</b><small>'+sub+'　›</small></span></button>'
 }).join('')+'</div>';
 const total=active?Baseline.points(S,rows):points;
 const caption='同组只取最高项。收藏分取前三组，战力按有效阶位和挑战另算。单个操作仅作练习。';
 page('<div class="row bl-skill-head"><div><h3>我的技能 · '+total+' 收藏分</h3>'+note(caption)+'</div><div class="actions">'+btn('＋ 新技能','new',true)+'</div></div>'+
 (window.Reference?.skillsNote()||'')+
 (picked.length?render(picked):'')+(rest.length?'<details class="bl-rest"'+(!picked.length?' open':'')+'><summary>其他技能与考核 · '+rest.length+' 门</summary>'+render(rest)+'</details>':'')+
 note('选一门查看七阶标准，可补录过往成绩。每组条件及前置阶位均达标后自动晋级。'));
 if(active){
  const tools=by('.ref-tools');
  if(tools)tools.insertAdjacentHTML('afterbegin','<button class="actionlink" type="button" data-panel="清单" data-skill-list>技能核对清单 ›</button>');
  const jump=by('[data-skill-list]');
  if(jump)jump.onclick=ev=>{
   ev.stopPropagation();openPanel('清单');
   const block=document.querySelector('[data-db-skills]');
   if(block){block.open=true;block.scrollIntoView({block:'center'})}
  }
 }
 remember(skills);
 window.Reference?.bindSkills();
 if(rows.length>7){
  const tools=by('.ref-tools')||by('.bl-skill-head');
  tools.insertAdjacentHTML('beforeend','<input id="ax23-find" type="search" aria-label="搜索技能" placeholder="搜索 '+rows.length+' 门技能" maxlength="80">');
  tools.insertAdjacentHTML('afterend','<p class="muted" role="status" id="ax23-none" hidden>没有找到匹配的技能。</p>');
  const cards=Array.from(node().querySelectorAll('.as-skill')),other=by('.bl-rest'),field=by('#ax23-find');
  const heading=other?.querySelector('summary');
  let open=other?.open;
  field.oninput=()=>{
   const q=field.value.trim().toLowerCase();
   cards.forEach(c=>c.hidden=!c.querySelector('strong').textContent.toLowerCase().includes(q));
   by('#ax23-none').hidden=cards.some(c=>!c.hidden);
   if(other){
    const count=other.querySelectorAll('.as-skill:not([hidden])').length;
    other.hidden=!count;heading.textContent='其他技能与考核 · '+count+' 门';
    other.open=q?!other.hidden:open
   }
  };
  if(other)other.ontoggle=()=>{if(!field.value)open=other.open};
 }
 rows.forEach((v,i)=>on('sk'+i,()=>skillDetail(v.id,undefined,'',captureView())));
 on('new',()=>newForm('','',[],null,captureView()))
}
function skillOverview03(sk,r,data){
 if(!sk.standalone)return '<div class="card as-family"><h4>练习记录</h4>'+note(sk.groupReason+' 可在所属的完整技能中核对实际交付。')+'</div>';
 const item=skillCandidates(S,[r])[0],{raw,solo,world}=skillReading(S,item);
 const hint=item?.note||(r.review?'复核期间暂不参与战力。':r.estimated&&r.displayRank>1?'手动设置的阶位仅用于展示。':'独立通过二阶考核可得 '+skillRaw(2)+' 原始点。');
 const prev=rawLibrary(S).find(x=>x.id===sk.id);
 const history=r.groupReview?['<p class="as-family">'+e(r.groupReview)+'</p>']:[];
 if(sk.ceiling<7)history.push(note('该范围最高按 '+sk.ceiling+' 阶核验。更高层次请在所属完整技能中用独立成果证明。'));
 const power=window.Rank?.power?.(S),row=power?.found.find(t=>t.key==='skill:'+sk.id);
 if(world)history.push(note(world===20?'同项目已核实人类前沿突破，七阶按突破档计。':'世界冠军实绩已记录，按七阶计分。'));
 if(row&&Number.isFinite(row.gain)){
  history.push(note('暂不计这一技能组并重排其他项目，综合战力约减少 '+row.gain.toFixed(2)+'。'))
 }else if(power&&raw>0)history.push(note('同组已有更高或同分的有效项，本项不重复计入。'));
 if(r.priorRank>1)history.push(note('原档参考 '+r.priorRank+' 阶。'+(r.inherited?'按独立完成基础实务暂计二阶。':'原参考值不代表有独立考核。')));
 if(prev&&prev.rubric!==3&&!skillIds.includes(sk.id)){
  history.push('<details><summary>原版考核条件</summary>'+prev.levels.map((l,i)=>note((i+1)+' 阶 · '+l.items.join(' '))).join('')+'</details>')
 }
 const original=[...new Set(Object.values(data.proof||{}).filter(v=>v.legacyOnly||v.version!==sk.version).map(v=>v.date+' · '+v.source))];
 if(original.length)history.push('<details><summary>过往依据 · '+original.length+' 条</summary>'+original.map(note).join('')+'</details>');
 return '<div class="card"><div class="row"><h4>原始点 '+raw+' · 单独折算 '+solo+'</h4>'+pill('同组取最高')+'</div>'+note(hint+' 归入「'+r.group+'」组。综合战力会合算其他能力和资产。')+history.join('')+'</div>'
}
function stepsPanel03(sk,r,data){
 const plan=stepPlan(data,r.currentRank,sk.version);
 const old=(data.steps03||[]).filter(v=>v!==plan);
 const archive=old.length?'<details><summary>历史挑战 · '+old.length+' 组</summary>'+old.map(v=>note(v.from+' → '+(v.from+1)+' 阶 · '+(v.retired?'已撤回':'不再单独计分')+' · '+v.checks.length+'/3 档')+v.checks.map((q,i)=>note(v.tests[i]+' · '+q.date+' · '+q.source)).join('')).join('')+'</details>':'';
 if(r.currentRank<1||r.currentRank>=sk.ceiling||r.inherited||sk.standalone===false)return archive;
 const {count:n,blocked,steps,reason}=challengeState(S,r,sk);
 const body=plan?note(plan.date+' 登记 · '+plan.reviewer)+(blocked?'<p class="warning">第 '+(n+1)+' 档及后续暂不计分。'+e(reason)+'</p>':'')+plan.tests.map((t,i)=>'<div class="as-proof"><div><span class="as-id">'+(i<n?'已通过':plan.checks[i]?'暂不计分':'第 '+(i+1)+' 档')+' · 累计 +'+steps[i]+'</span><p>'+e(t)+'</p>'+(plan.checks[i]?note(plan.checks[i].date+' · '+plan.checks[i].source+(plan.checks[i].sourceId?' · 已关联原始记录':'')):'')+'</div></div>').join(''):'';
 return '<details class="card" data-steps03><summary>阶内挑战 · '+r.currentRank+' → '+(r.currentRank+1)+' 阶'+(plan?'　+'+skillIncrease(r.currentRank,n):'　可选')+'</summary>'+
 note('预设三档难度和复核方式，分别用独立成绩依次核验。三档累计增加 '+steps.join('、')+' 原始点，只取最高档。升阶后按新阶位计分。普通练习或重复打卡不计分。')+body+
 '<div class="actions">'+(!plan?btn('预设三档标准','defineSteps'):blocked?'':n<3?btn('核验第 '+(n+1)+' 档','checkStep',true):btn('查看升阶考核','promoteStep',true))+(plan?btn('撤回本组挑战','retireSteps'):'')+'</div></details>'+archive
}
function bindSteps03(sk,r,data,back){
 const from=r.currentRank,plan=stepPlan(data,from,sk.version);
 const done=msg=>{
  skillDetail(sk.id,from,msg,back);
  const box=by('[data-steps03]');if(box){box.open=true;box.scrollIntoView({block:'center'})}
 };
 const save=(op,msg)=>{
  let change;
  try{change=challengeChange(S,sk.id,op)}catch(err){return notice(err.message)}
  if(commit(change.label,change.apply,change.evidence,change.date))done(msg)
 };
 on('promoteStep',()=>skillDetail(sk.id,from,'',back));
 on('retireSteps',()=>{
  if(!confirm('撤回本组标准与阶内加分，保留挑战历史和正式阶位。确认撤回？'))return;
  save({action:'retire'},'已撤回本组挑战。')
 });
 const open=(seed={})=>{
  const restore=captureView(),n=plan?.checks.length||0;
  const minimum=plan?.checks.at(-1)?.date||plan?.date;
  page(top(sk.name+' · '+(plan?'第 '+(n+1)+' 档核验':'预设阶内挑战'),from+' 阶 → '+(from+1)+' 阶 · 独立复核')+
   '<div class="card"><h4>完整升阶条件</h4>'+sk.levels[from].items.map(note).join('')+'</div><form class="as-form stack">'+
   (plan?'<div class="card"><h4>第 '+(n+1)+' 档 · 累计 +'+skillIncrease(from,n+1)+' 原始点</h4><p>'+e(plan.tests[n])+'</p>'+note('复核方式 · '+plan.reviewer)+'</div>'+
    (seed.sourceId?note('已关联原始记录。更正或撤回时会同步重算。'):'')+
    '<label>达成日期<input type="date" required name="date" min="'+minimum+'" max="'+today()+'" value="'+e(seed.date||today())+'" '+(seed.sourceId?'readonly':'')+'></label>'+
    '<label>实际表现与核验依据<textarea required name="source" rows="3" maxlength="800" placeholder="写明实测结果、场景和复核结论">'+e(seed.source||'')+'</textarea></label>'+
    '<label>同一事件编号（选填）<input name="eventTag" maxlength="80" placeholder="沿用本次测评、比赛或验收的编号"></label>'+
    '<label><input type="checkbox" required>已通过事前约定的核验，证明独立，不复用过往成绩</label>':
    note('只有可明确区分难度的挑战才适合登记。写清每档任务、量化门槛及独立复核方式，条件须逐档接近完整升阶线。登记后不可改写。')+
    skillSteps(from).map((v,i)=>'<label>第 '+(i+1)+' 档 · 累计 +'+v+' 原始点<textarea required name="test'+i+'" rows="2" maxlength="300"></textarea></label>').join('')+
    '<label>复核者及对照标准<input required name="reviewer" maxlength="200"></label><label><input type="checkbox" required>已在挑战开始前核对难度递进，三档各有可核验的独立标准</label>')+
   '<button type="submit" class="act chosen">'+(plan?'确认通过':'登记挑战标准')+'</button></form>');
  remember(restore,true);on('back',restore);
  by('form').onsubmit=ev=>{
   ev.preventDefault();const f=ev.currentTarget.elements;
   if(plan){
    save({action:'check',step:n+1,source:f.source.value,date:f.date.value,eventTag:f.eventTag.value,sourceId:seed.sourceId},
     '已通过第 '+(n+1)+' 档，阶内累计增加 '+skillIncrease(from,n+1)+' 原始点。')
   }else{
    save({action:'plan',tests:[0,1,2].map(i=>f['test'+i].value),reviewer:f.reviewer.value},
     '三档标准已登记，通过后再计分。')
   }
  }
 };
 on('defineSteps',()=>open());on('checkStep',()=>open());
 return open
}
function openChallenge(id,seed){
 const sk=library(S).find(x=>x.id===id);
 if(!sk)return notice('请先核对技能编号。');
 const state=challengeStatus(S,id);
 openPanel('技能');
 const enter=skillDetail(id,state.from);
 const box=by('[data-steps03]');
 if(box){box.open=true;box.scrollIntoView({block:'center'})}
 if(!state.allowed)return notice(state.reason);
 if(!seed)return;
 if(!state.planned)return notice('请先预设三档标准，已发生的训练不会自动计为挑战。');
 const row=seed.sourceId&&window.Flow?.source?.(S,seed.sourceId),date=seed.date||row?.date||today();
 if(seed.sourceId&&(!row||row.stale||date!==row.date))return notice('原始记录不可用或日期不符，请先核对。');
 if(!validDay(date)||date<state.minimum||date>today())return notice('达成日期须在预设标准及前一档成绩之后或同日。');
 enter({date,source:seed.source||row?.text||'',sourceId:seed.sourceId})
}
function skillDetail(id,idx,receipt='',backToList=null){
 const sk=library().find(x=>x.id===id);if(!sk)return skills();
 const raw=skillReports(S,library()).find(v=>v.id===id),r=window.Baseline?.skills(S,[raw])[0]||raw,data=skData(S,id);
 const active=window.Baseline?.enabled(S);
 const firstGap=Math.min(sk.ceiling-1,r.standardRank);
 const index=Math.min(sk.ceiling-1,Number.isInteger(idx)?idx:r.groupReview&&r.currentRank?r.currentRank-1:r.inherited?r.displayRank:active&&r.estimated&&!r.done&&!r.review?r.displayRank-1:firstGap);
 const l=sk.levels[index],flags=r.flags[index],already=flags.filter(Boolean).length;
 const needsPrior=index>r.standardRank;
 const priorCount=r.flags.slice(0,index).flat().filter(x=>!x).length;
 const next=needsPrior?'<div class="row as-gap">'+note('还需核验 '+priorCount+' 组前置条件，本阶还有 '+(l.items.length-already)+' 组。可用同一份历史成果逐项核对，或前往第 '+(firstGap+1)+' 阶。')+btn('去第 '+(firstGap+1)+' 阶','missing')+'</div>':note('逐组核验，「或」任选一项，「且」全部满足。');
 const rules=(Array.isArray(sk.rules)?sk.rules:[]).map(x=>String(x).replace('大师及以上','五阶及以上').replace('专家场地','四阶场地').replace('学徒练习','一阶练习'));
 const buttons=sk.levels.slice(0,sk.ceiling).map((lev,i)=>'<button data-as="lv'+i+'" type="button" class="'+(i===index?'active':'')+'" aria-pressed="'+(i===index)+'"><b>'+(i+1)+'阶</b><small>'+(active?ranks[i+1]:(r.flags[i].every(Boolean)?'已齐':r.flags[i].filter(Boolean).length+'/'+lev.items.length))+'</small></button>').join('');
 const evidence=l.items.map((text,j)=>{
  const key=cid(sk,index,j),p=data.proof?.[key],has=flags[j];
  const state=has?'已核':p?.legacyOnly||p?.item&&p.item!==text?'旧标准待核':p?.pass&&sourceChecks(S)(p)?'来源待复核':p?.source?'待补':'';
  return '<div class="as-proof"><div><span class="as-id">'+(active?'第 '+(j+1)+' 项'+(state?' · '+state:''):e(key)+' · '+(state||'待核'))+'</span><p>'+e(text)+'</p>'+(p?.source?note(p.date+' · '+p.source):'')+(p?.outcome?note('独立结果 · '+p.outcome):'')+'</div>'+btn(p?'核对':'留证','proof'+j)+'</div>'
 }).join('');
 page(top(sk.name,!sk.standalone?'单项练习':active?(r.displayRank?rankName(r.displayRank)+' · '+r.displayPoints+' 收藏分':rankSpan(sk.ceiling)):rankName(r.currentRank)+(r.currentRank?' · '+prices[r.currentRank]+' 收藏分':'')+(r.review?' · 当前待复核':''),backToList?'技能列表':'全部技能')+
 (window.Reference?.link('技能','七阶能力与现实案例',id)||'')+(receipt?'<p class="as-preview">'+e(receipt)+'</p>':'')+
 skillOverview03(sk,r,data)+(window.Baseline?.editor('skills',r)||'')+
 '<div class="card as-info">'+(r.review?note(r.linkReview?'原 '+r.rank+' 阶证明有变动，'+(r.currentRank?'仍按 '+r.currentRank+' 阶计分。':'请先核对下方标记的证明。'):'待复核 · '+data.reason):'')+'<p>'+e(sk.scope)+'</p><div class="row">'+rankBar(r.displayRank??r.rank,sk.ceiling)+'<span class="as-tag">'+(active?(r.displayRank?'当前 '+r.displayRank+' 阶':'查看标准'):r.total?(r.standardRank<r.rank?'待复核 ':'下一阶 ')+r.done+'/'+r.total+' 组':'全部达标')+'</span></div><details><summary>考核条件与安全要求 · v'+e(sk.version)+'</summary>'+rules.map(x=>'<p>'+e(x)+'</p>').join('')+'</details></div><div class="tabs as-steps">'+buttons+'</div><div class="row"><h4>'+ranks[index+1]+(sk.standalone?' · '+prices[index+1]+' 收藏分':' · 练习')+'</h4>'+pill('已核 '+already+' / '+l.items.length+' 组')+'</div>'+(sk.standalone?note('本阶标准 · 原始点 '+skillRaw(index+1)+' · 单独折算 '+skillSolo(skillRaw(index+1))):'')+next+
 '<div class="as-list">'+evidence+'</div>'+(needsPrior?btn('用历史成果核对前置与本阶','priorReview',true):'')+'<div class="actions">'+btn('整阶留证','many',true)+btn('起草考核任务 ›','task')+(r.rank?btn(r.review?'核实当前能力':'标记待复核','review'):'')+'</div>'+'<div class="actions">'+(sk.standalone?btn('生成配套成就 ›','matching'):'')+(skillIds.includes(id)?'':btn('修订考核标准','revise'))+'</div>'+note('同组成绩可以跨日留存。五阶及以上须有独立记录。所有证据由本人核对，系统只汇总已核组。')+stepsPanel03(sk,r,data));
 remember(()=>skillDetail(id,index,'',backToList),!!backToList);
 const enterChallenge=bindSteps03(sk,r,data,backToList);
 window.Baseline?.bind('skills',r,()=>skillDetail(id,undefined,'',backToList));
 on('back',backToList||skills);
 on('priorReview',()=>prove(sk,index,null,{cross:true},backToList,captureView()));
 on('missing',()=>{skillDetail(id,firstGap,'',backToList);by('.as-steps').scrollIntoView({block:'center'})});
 sk.levels.forEach((lev,i)=>on('lv'+i,()=>{
  const y=document.querySelector('.sheet').scrollTop;
  skillDetail(id,i,'',backToList);document.querySelector('.sheet').scrollTop=y
 }));
 l.items.forEach((_,j)=>on('proof'+j,()=>prove(sk,index,j,{},backToList,captureView())));on('many',()=>prove(sk,index,null,{},backToList,captureView()));
 on('review',()=>review(sk,index,backToList,captureView()));
 on('matching',()=>{openPanel('成就');Honor.generator(sk.name)});
 on('revise',()=>newForm(sk.name,sk.scope,sk.levels.map(v=>v.items.join('\n')),sk,captureView()));
 on('task',()=>Quest.create({name:(sk.name+' · '+(index+1)+' 阶考核').slice(0,60),type:'支线',difficulty:index>2?'A':'B',goal:'核验'+sk.name+'达到'+rankName(index+1),benefit:'确认'+sk.name+'的独立应用能力与短板',criteria:('核对前置阶位。'+l.items.join(' ')).slice(0,500),action:('查找符合条件的既有证明，缺项再安排测评。'+(l.items.find((_,j)=>!flags[j])||'')).slice(0,500)}))
 return enterChallenge
}
function review(sk,idx,backToList,returnTo){
 const data=skData(S,sk.id),result=report(S,sk),target=!result.review;
 if(result.linkReview)return notice('请先核对考核组中标记为「来源待复核」的证明。');
 if(!target&&result.standardRank<result.rank)return notice('请先补齐新标准中尚未核实的条件。');
 if(target&&!report(S,sk).rank)return notice('尚未评定，可先在各条件组中留证。');
 page(top(sk.name,target?'历史最高保留，该项暂不作为当前能力。':'确认现有能力仍有依据。')+
 '<form class="as-form stack"><label>'+(target?'待复核内容':'核对结果与依据')+'<textarea required maxlength="500" name="reason" rows="3"></textarea></label><button class="act chosen" type="submit">'+(target?'标记待复核':'确认恢复')+'</button></form>');
 remember(returnTo,true);
 on('back',returnTo);
 by('form').onsubmit=ev=>{
  ev.preventDefault();const reason=ev.currentTarget.elements.reason.value.trim();if(!reason)return notice('请写下依据');
  if(commit(sk.name+(target?' · 当前待复核':' · 已复核'),d=>{const a=skData(d,sk.id);a.review=target;a.reason=reason;a.reviewed=today()},reason))skillDetail(sk.id,idx,'',backToList)
 }
}
function prove(sk,index,j,seed={},backToList=null,returnTo=null){
 const many=j==null,existing=skData(S,sk.id),l=sk.levels[index],keys=l.items.map((_,n)=>cid(sk,index,n)),old=many?null:existing.proof?.[keys[j]];
 const stale=sourceChecks(S),origin=old?.sourceId&&window.Flow?.source(S,old.sourceId);
 const missing=sk.levels.slice(0,index).flatMap((lev,i)=>lev.items.map((item,idx)=>({item,key:cid(sk,i,idx),level:i+1,j:idx}))).filter(x=>!validSkillPiece(sk,x.level-1,x.j,existing.proof?.[x.key])||stale(existing.proof?.[x.key]));
 page(top(sk.name+' · '+(index+1)+' 阶',many?'勾选由同一份记录确实证明的各组。':'留证只需摘要，不必上传原件。')+
 '<form class="as-form stack">'+(many?'<div class="card stack">'+l.items.map((x,i)=>'<label><input type="checkbox" name="sel" value="'+i+'">'+e(x)+(stale(existing.proof?.[keys[i]])?' · 来源待复核':validSkillPiece(sk,index,i,existing.proof?.[keys[i]])?' · 已核':existing.proof?.[keys[i]]?.pass?' · 旧标准待核':'')+'</label>').join('')+'</div>':'<div class="card"><p>'+e(l.items[j])+'</p></div>')+
 (missing.length?'<details class="card" '+(seed.cross?'open':'')+'><summary>这份记录也能证明前置条件？ · '+missing.length+' 组</summary>'+note('若真实项目已覆盖基本操作，可一并核对。只选材料明确证明的条件，无需重演练习。未通过或失效的旧条目将按新依据重新核实。')+missing.map((v,i)=>'<label><input type="checkbox" name="prior" value="'+i+'">'+v.level+' 阶 · '+e(v.item)+'</label>').join('')+'</details>':'')+
 (stale(old)?note(origin&&!origin.stale?'请核对更正后的原始记录。'+origin.text:'原始记录不可用，请先恢复来源，或换一份依据。'):'')+
 '<label>核验结果<select name="pass"><option value="yes">本组全部满足</option><option value="no" '+(old&&!old.pass?'selected':'')+'>仅部分满足 · 待补</option></select></label><label>达成日期<input type="date" name="date" required max="'+today()+'" value="'+e(seed.date||old?.date||today())+'"></label><label>实绩与依据<textarea name="source" maxlength="1200" rows="3" required placeholder="'+(index>=4?'注明公开成绩、采用方或专业机构核对记录':'实际成绩、次数、条件及核验方式')+'">'+e(seed.text||old?.source||'')+'</textarea></label>'+
 '<label>同一事件编号（选填）<input name="eventTag" maxlength="80" placeholder="与同场测评或实绩填相同编号" value="'+e(old?.eventTag||'')+'"></label>'+
 (sk.standalone?'<details class="as-family" '+(old?.outcome?'open':'')+'><summary>同一项目还有其他技能成果？</summary>'+
 note('同一交付只计一次。若同份材料还证明另一项技能，请分别写明本人交付的成果和验收结果。')+
 '<label>本项独立结果<textarea name="outcome" rows="2" maxlength="500" placeholder="例如，独立编制岗前教材，学员通过上岗考核">'+e(old?.outcome||'')+'</textarea></label></details>':'')+
 (index>=4?'<label><input type="checkbox" name="external" required>已有可核实的正式记录或机构证明</label>':'')+
 (sk.id==='climb'&&(index>=1&&index<=3||missing.some(v=>v.level>=2&&v.level<=4))?'<label>本次核验的二至四阶路径<select name="route">'+['抱石','绳攀'].map(x=>'<option '+((old?.route||keys.map(k=>existing.proof?.[k]?.route).find(Boolean))===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>':'')+
 note('通用参照 · '+minSkill03[index]+' 本项按上列具体条件核对。')+'<label><input type="checkbox" required>已核对本阶标准、本人贡献和证明，不把一次拆成多次</label><button type="submit" class="act chosen">确认留证</button></form>');
 remember(returnTo||(()=>skillDetail(sk.id,index)),!!returnTo);
 on('back',returnTo||(()=>skillDetail(sk.id,index)));
 const controls=by('form').elements;
 if(controls?.external){
  const sync=()=>{
   controls.external.required=controls.pass.value==='yes';
   controls.external.disabled=!controls.external.required
  };
  controls.pass.onchange=sync;sync()
 }
 by('form').onsubmit=ev=>{
  ev.preventDefault();const form=ev.currentTarget,f=form.elements,selected=many?[...form.querySelectorAll('[name=sel]:checked')].map(x=>+x.value):[j],source=f.source.value.trim(),date=f.date.value,pass=f.pass.value==='yes',path=f.route?.value||'',route=index>=1&&index<=3?path:'';
  const eventTag=f.eventTag.value.trim();
  if(eventTag&&!/[\p{L}\p{N}]/u.test(eventTag))return notice('事件编号需包含文字或数字。');
  if(!source||!date||date>today())return notice('请核对日期与依据');
  if(pass&&(missingSkillProof(source)||index>=4&&cleanCriterion(source).length<4))return notice('请写明实际成绩或核验依据。仅部分满足时，可选择待补。');
  if(pass&&index>=4&&!f.external?.checked)return notice('五阶及以上需核对正式成绩或外部记录。');
  if(pass&&route&&keys.some((k,i)=>!selected.includes(i)&&existing.proof?.[k]?.pass&&existing.proof[k].route&&existing.proof[k].route!==route))return notice('同一阶的难度与首试须选同一路径。');
  const priors=pass?[...form.querySelectorAll('[name=prior]:checked')].map(x=>missing[+x.value]):[];
  if(!selected.length&&!priors.length)return notice('请勾选本次材料能够证明的条件。');
  if(path&&priors.some(v=>v.level>=2&&v.level<=4&&sk.levels[v.level-1].items.some((_,i)=>{
   const key=cid(sk,v.level-1,i),x=existing.proof?.[key];
   return !priors.some(p=>p.key===key)&&x?.route&&x.route!==path&&validSkillPiece(sk,v.level-1,i,x)&&!stale(x)
  })))return notice('同一阶需保持相同的攀岩路径。');
  const from=i=>seed.sourceId||existing.proof?.[keys[i]]?.sourceId||'';
  const outcome=f.outcome?.value.trim()||'';
  if(pass&&outcome&&(outcome.length>500||outcomeKey(outcome).length<6||missingSkillProof(outcome)||outcomeKey(outcome)===outcomeKey(source)))
   return notice('请单独说明交付结果与验收依据，至少 6 字。');
  const changed=selected.filter(i=>{const p=existing.proof?.[keys[i]];return !p||p.legacyOnly||p.item!==l.items[i]||stale(p)||from(i)!==(p.sourceId||'')||p.source!==source||(p.eventTag||'')!==eventTag||p.date!==date||p.pass!==pass||(p.route||'')!==route||(p.outcome||'')!==outcome});
  if(!changed.length&&!priors.length)return notice('相同证明已留存，不重复计入。');
  const refs=new Map();
  for(const i of [...new Set([...changed,...(priors.length?[selected[0]]:[])])]){
   const id=from(i);
   if(!id||refs.has(id))continue;
   const ref=window.Flow?.source(S,id);
   if(pass&&(!ref||ref.stale))return notice('原始记录不可用，请先核实或从一条新成果进入。');
   refs.set(id,ref)
  }
  const receiptData={id:uid(),version:sk.version,date,source,eventTag,...(outcome?{outcome}:{})};
  if(pass&&sk.standalone){
   const ids=new Set(changed.map(from));if(priors.length)ids.add(seed.sourceId||'');
   const entries=[...ids].map(sourceId=>({...receiptData,sourceId})),links=challengeSources(S);
   if(existing.steps03?.some(p=>!p.retired&&p.checks.some(q=>entries.some(item=>links.overlaps(q,item)))))
    return notice('这份依据已用于阶内挑战。不同日期用同一评语时，两次记录都要填各自的事件编号。');
   const issue=sharedResult(S,sk,entries);
   if(issue?.challenge)return notice('这份成绩已用于「'+issue.name+'」的阶内挑战，请另行留证。');
   if(issue){
    const panel=f.outcome?.closest?.('details');if(panel){panel.open=true;f.outcome.focus()}
    return notice('该凭证已用于「'+issue.name+'」。同一交付只计一次，若有不同结果，请写明本项独立交付和验收依据。')
   }
  }
  function write(d){
   const data=skData(d,sk.id);if(!d.skills.includes(data))d.skills.push(data);data.proof??={};
   const src=seed.sourceId||'';
   priors.forEach(v=>{data.proof[v.key]={...receiptData,item:v.item,pass:true,route:v.level>=2&&v.level<=4?path:'',sourceId:src,sourceVersion:refs.get(src)?.version||''}});
   changed.forEach(i=>{data.proof[keys[i]]={...receiptData,item:l.items[i],pass,route,sourceId:from(i),sourceVersion:refs.get(from(i))?.version||''}})
  }
  const tmp={...S,skills:JSON.parse(JSON.stringify(S.skills))};write(tmp);
  const before=report(S,sk),after=report(tmp,sk),correction=changed.some(i=>existing.proof?.[keys[i]]?.pass)||priors.some(x=>existing.proof?.[x.key]);
  const active=window.Baseline?.enabled(S),prev=active?Baseline.skills(S,[before])[0]:before,next=active?Baseline.skills(tmp,[after])[0]:after;
  const receipt=active&&prev.displayRank===next.displayRank&&next.displayRank
   ?'已更新第 '+(index+1)+' 阶考核记录，当前仍为 '+rankName(next.displayRank)+'。'
   :rankName(prev.displayRank??prev.rank)+' → '+rankName(next.displayRank??next.rank)+'，技能分 '+(prev.displayPoints??prev.points)+' → '+(next.displayPoints??next.points)+'。'+(after.review?'当前仍需复核。':'');
  if(correction&&!confirm('正在更正已有依据。'+receipt+'仅在原事实有误时取消已通过的条件。若只是当前状态变化，请改用待复核。相关荣誉需复核。确认替换？'))return;
  if(commit((correction?'更正':'留证')+' · '+sk.name+' '+(index+1)+' 阶 '+(changed.length+priors.length)+' 组 · '+(pass?'已核':'待补'),write,source,date))skillDetail(sk.id,index,receipt,backToList)
 }
}
const profiles=[
 [/摄影|拍照|照片/,['手机或相机拍摄静态照片','一张主体清晰的自然光照片','人像、静物、建筑三类照片','对焦准确、主体曝光可辨、构图符合委托、文件尺寸符合要求、色彩自然','逆光与限时交付']],
 [/演讲|口才|表达|主持/,['面向真实听众的口头表达与答疑','一分钟主题介绍','说明、说服、即兴答疑三类发言','主题明确、结构完整、例证有效、用时合约、听众能复述要点','陌生题材和临场追问']],
 [/写作|文案|小说|文章/,['独立撰写、修订并交付书面作品','三百字完整短文','叙事、说明、评论三类成稿','主题明确、事实核对、逻辑连贯、用语准确、格式符合要求','临时换受众与新增材料']],
 [/程序|编程|前端|Python|数据分析|开发|代码/i,['根据真实需求编写、测试并交付可运行的程序','一个输入与输出可检查的小工具','输入处理、结果展示、批量处理三项功能','需求完整、输出准确、异常可控、运行可复现、数据可追溯','陌生数据格式和性能限制']],
 [/英语|法语|日语|外语|口语|德语|中文|西班牙语/,['真实情境中的口头理解与表达','一分钟自我介绍','出行、购物、工作三类对话','说清对象、地点、时间、目的、约束条件','陌生口音和临时变更']],
 [/绘画|插画|水彩|素描|设计/,['遵循委托要求创作视觉作品','一份主题草图','人物、物件、环境三类创作','比例、构图、色调、主题、输出规格符合要求','陌生风格与限时修改']],
 [/烹饪|厨艺|做饭|烘焙/,['制作可独立验收的家庭餐食','一份基础餐品','主食、配菜、甜点三类餐品','食材合适、分量、质地、风味、交付时间符合要求','临时替换食材与多份同时出餐']],
 [/钢琴|吉他|乐器|小提琴|唱歌|声乐/,['独立完成一段完整表演','一段三十秒练习','三种节奏或风格的完整表演','节拍准确、音高稳定、结构完整、力度恰当、无非预期间断','陌生谱面与现场配合']],
 [/球|跑步|运动|瑜伽|跳舞/,['在合规场地按教练要求独立展示','一组基础动作','三个不同应用场景的技术展示','动作完整、节奏、准确性、稳定性、场地规范均达标','场地条件变化和节奏调整']]
];
function draft(name){
 const spec=skillSpec(skillFamily(name));
 if(spec)return {scope:spec[1],levels:spec[2].map(items=>items.join('\n'))};
 const p=profiles.find(([re])=>re.test(name))?.[1]||['日常独立完成'+name+'相关任务','一项'+name+'基础操作','三种不同约束下的'+name+'实际任务','完整、准确、可复现、符合约定时限、使用者验收','陌生要求和条件突变'];
 const [scope,base,types,quality,challenge]=p;
 return {scope,levels:[
  '按示范完成「'+base+'」，连续成功 2 次，保留过程记录。\n复述 3 个关键步骤和 1 个常见错误，指导者逐项确认。',
  '使用常规工具，无指导独立完成「'+base+'」用于 1 个真实需求，提交完整成果。\n事先明确五项标准（'+quality+'），至少满足 4 项，且委托人验收通过。必要资格与安全要求须全部满足。',
  '在「'+types+'」中选择两种独立情境，五项验收均通过。\n至少一次自行定位并解决非常规问题，保存修正和复验记录。',
  '在「'+challenge+'」下同时满足至少两项实质约束，事前约定可比基准及高难目标。\n与原方案同条件对比，所有约束均达标且关键指标达到高难目标，经他人独立复核。',
  '由独立同行确认'+name+'难题和本人贡献。\n在两个独立场景中复现，提交前后数据与外部核验记录，或两次高水平区域公开组前三。',
  '达到'+name+'全国最高公开组前三或全国同类标杆，提交可比范围、本人贡献及独立核验。',
  '达到'+name+'世界最高公开组前三，或有两份独立的国际前沿对照，核实本人成绩和贡献。'
 ]}
}
function newForm(name='',scope='',levels=[],prior=null,returnTo=null){
 const editing=!!prior,nm=String(name).trim().slice(0,24),gen=nm?draft(nm):null,versions=Array.isArray(levels)&&levels.length===7?levels:gen?.levels;
 const family=skillFamily(nm),allSkills=library(),groups=new Set(allSkills.filter(x=>x.standalone&&x.id!==prior?.id).map(x=>x.group));
 const assigned=prior?.group||(family&&allSkills.find(x=>skillFamily(x.name)===family)?.group)||family;
 if(prior&&prior.group!==nm)groups.add(prior.group);
 const choices=family?'<option value="'+e(assigned)+'">'+e(assigned)+' · 自动归组</option>':
  '<option value="">独立技能</option>'+[...groups].map(x=>'<option '+(assigned===x?'selected':'')+' value="'+e(x)+'">与'+e(x)+'同源</option>').join('');
 page(top(editing?'修订 · '+nm:'开设新技能','输入名称生成七阶草案，确认后才纳入技能库。',editing?'返回':returnTo?'技能列表':'全部技能')+
 '<form class="as-form stack"><label>技能名称<input required maxlength="24" name="skillName" placeholder="例如摄影、公众演讲" value="'+e(nm)+'" '+(editing?'readonly':'')+'></label>'+
 (gen?'<label>评估范围<textarea required name="scope" maxlength="400">'+e(scope||gen.scope)+'</textarea></label><label>独立能力组<select name="group" '+(family?'disabled':'')+'>'+choices+'</select></label>'+note(independentSkill(nm)?'同一能力组只取最高项。同一项目分别计分时，须能说明各自的交付结果和验收方式。':'单个操作仅作练习。要核验实际能力，可选能独立验收的完整技能。')+
 '<label>可证明的最高范围<select name="ceiling">'+[[7,'完整领域 · 七阶'],[3,'固定流程或独立子项 · 至三阶'],[2,'单个操作或快捷键 · 仅练习']].filter(([c])=>c<=ceilingFor(nm)).map(([c,label])=>'<option value="'+c+'" '+(c===ceilingFor(nm,prior?.ceiling)?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+note('完成一个动作不等于掌握整个领域。更高难度应在完整领域中核验。')+
 versions.map((v,i)=>'<details '+(i<2?'open':'')+'><summary>'+(i+1)+' 阶 · '+ranks[i+1]+'　'+(independentSkill(nm,prior?.ceiling)?prices[i+1]+' 收藏分':'练习')+'</summary><label>必考条件<textarea name="lv'+i+'" rows="4" maxlength="2400">'+e(Array.isArray(v)?v.join('\n'):v)+'</textarea></label>'+note('本阶底线 · '+minSkill03[i])+'</details>').join('')+
 '<label><input type="checkbox" required name="agree">已核对所选阶位、证据要求与独立性，确认纳入</label>':'')+
 '<button type="submit" class="act chosen">'+(gen?editing?'保存新版本':'确认技能标准':'生成七阶草案')+'</button></form>');
 remember(returnTo||skills,!!returnTo);
 on('back',returnTo||(()=>editing?skillDetail(prior.id):skills()));
 const f=by('form').elements;
 if(gen){
  const syncCap=()=>{for(let i=0;i<7;i++)f['lv'+i].closest('details').hidden=i>=+f.ceiling.value};
  f.ceiling.onchange=syncCap;syncCap()
 }
 if(gen&&!prior&&window.Spirit?.ready()){
  const box=document.createElement('div');box.className='card';
  box.innerHTML='<div class="row"><span class="muted">想让考核更贴合实际用途？</span><button class="act" type="button">请精灵出题</button></div><div class="as-custom"></div>';
  const dest=by('form details');dest.before(box);
  const generate=box.querySelector('button'),result=box.querySelector('.as-custom');
  generate.onclick=async()=>{
    const scope=f.scope.value.trim();
    if(!scope)return notice('先说明打算怎样使用这项技能');
    generate.disabled=true;generate.textContent='正在本机出题…';result.replaceChildren();
    try{
     const list=await window.Spirit.skillIdeas(nm,scope);
     if(!box.isConnected)return;
     result.innerHTML='<p class="muted">精灵给出的候选练习仅供参考。核对难度、条件和证据后，再决定是否纳入。原有要求会保留。</p>';
     for(const [id,text] of list){
        const row=document.createElement('div');row.className='stack as-proposal';
        const x=document.createElement('p');x.textContent=id+' 阶 · '+text;
        const pick=document.createElement('button');pick.type='button';pick.className='act';pick.textContent='加入第 '+id+' 阶草稿';
        pick.onclick=()=>{const field=f['lv'+(id-1)];if(!field.value.includes(text))field.value+='\n'+text;field.closest('details').open=true;pick.disabled=true;pick.textContent='已加入草稿，可直接修改'};
        row.append(x,pick);result.append(row)
     }
     if(!list.length)result.textContent='没有得到足够明确的量化建议。请直接修订下面的七阶草案。'
    }catch{notice('暂时未能出题，内置七阶草案仍可使用')}finally{generate.disabled=false;generate.textContent='重新出题'}
  }
 }
 by('form').onsubmit=ev=>{
  ev.preventDefault();const title=f.skillName.value.trim();if(!title)return notice('请输入技能名称');
  if(library().some(x=>x.id!==prior?.id&&x.name.toLowerCase()===title.toLowerCase()))return notice('同名技能已在库中。');
  if(!gen||title!==nm){
   const changed=gen&&[f.scope,...Array.from({length:7},(_,i)=>f['lv'+i])].some(v=>v.value!==v.defaultValue);
   if(changed&&!confirm('名称已改变，重新生成将替换你编辑的范围和七阶条件。继续生成？'))return;
   return newForm(title,'',[],null,returnTo)
  }
  const lines=Array.from({length:7},(_,i)=>[...new Set(f['lv'+i].value.split('\n').map(x=>x.trim()).filter(Boolean))]);
  if(!f.scope.value.trim()||lines.some(x=>!x.length))return notice('范围和七阶的条件均不可为空。');
  const sk={ceiling:ceilingFor(title,+f.ceiling.value),id:prior?.id||('skill'+uid()),rubric:3,name:title,group:f.group.value||title,scope:f.scope.value.trim(),version:'3.'+((prior?.archive?.length||0)+(editing?2:1)),levels:lines.map((items,i)=>({name:ranks[i+1],points:prices[i+1],items})),rules:skillRules03.slice()};
  if(editing){
   if(prior.ceiling===sk.ceiling&&prior.scope===sk.scope&&prior.group===sk.group&&JSON.stringify(prior.levels)===JSON.stringify(sk.levels))return notice('标准没有变化。');
   if(!confirm('将保留旧版标准及证据。相同条件沿用原记录，变更的条件需重新核对，历史最高保留。确认启用？'))return
  }
  if(commit((editing?'修订':'新增')+'技能 · '+title,d=>{
   if(editing){
    const data=skData(d,sk.id),before=report(d,prior);sk.archive=[...(prior.archive||[]),{...rawLibrary(d).find(v=>v.id===sk.id),archive:undefined,proof:data.proof,date:today(),rank:before.rank}];
    const proof={};
    sk.levels.forEach((l,i)=>l.items.forEach((text,j)=>{const old=prior.levels[i].items.indexOf(text),v=data.proof?.[cid(sk,i,old)];if(old>=0&&v&&v.item===text)proof[cid(sk,i,j)]=v}));
    data.proof=proof;
    if(before.rank>0){data.best=Math.max(before.rank,data.best||0);data.review=true;data.reason='新版本考核标准已生效，需复核适用性。'}
    d.customSkills=d.customSkills.map(v=>v.id===sk.id?sk:v)
   }else d.customSkills.push(sk)
  },'本人已核对七阶试行标准 v'+sk.version))skillDetail(sk.id)
 }
}
function validate(s,archive=false){
 try{
  const day=x=>typeof x==='string'&&x<=today()&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const text=x=>typeof x==='string'&&!!x.trim();
  const list=library(s);
  if(list.length!==3+s.customSkills.length||new Set(list.map(x=>x.id)).size!==list.length||new Set(list.map(x=>x.name)).size!==list.length)return false;
  if(s.customSkills.some(x=>x.ceiling!=null&&![2,3,7].includes(x.ceiling)||!text(x.id)||!text(x.name)||!text(x.group)||!text(x.scope)||!text(x.version)||!Array.isArray(x.rules)||!x.rules.every(text)||x.levels.some(v=>!v.items.every(text))))return false;
  if(new Set(s.attrs.map(x=>x.id)).size!==s.attrs.length||new Set(s.skills.map(x=>x.id)).size!==s.skills.length)return false;
  for(const r of s.attrs){
   const t=itemBy(r.itemId);
   if(r.oralReview!=null&&(!['continuous','training'].includes(Attr29.oralState(r))||!day(r.oralReview.date)||r.oralReview.date<r.date))return false;
   if(r.words&&(!Array.isArray(r.words)||t?.id!=='MEM-03'||r.words.length!==150||!r.words.every(text)||!Number.isFinite(r.startedAt)))return false;
   if(r.baseId&&(!text(r.baseId)||r.itemId!=='MEM-04'))return false;
   if(!t||!text(r.id)||!text(r.source)||r.code!==t.attribute||r.unit!==t.unit||(r.version!==t.version&&(t.trial||!Attr29.validVersion(r.version)))||Attr29.check(t,r,true)||!day(r.date))return false;
   if(!(t.trial?[t.id==='STR-T1'?'下限':t.id==='FLX-T1'?'估分':'试评','无效']:['正式','等价','估分','下限','无效']).includes(r.type))return false;
   // Prior archives could store over-cap memory scores. Allow only their exact old
   // representation to open for correction; history() excludes them unconditionally.
   const legacy=archive&&s.events?.length&&r.version==='0.1'&&['MEM-01','MEM-03','MEM-04'].includes(t.id)&&Number.isInteger(r.value)&&r.value>caps[t.id]&&r.value<=1e7;
   if(issue(t,r.value,false,true)&&!legacy)return false;
   const n=['无效','下限'].includes(r.type)?null:legacy?100:Attr29.validVersion(r.version)?Attr29.project(t,r,true).score:score(t.id==='FLX-T1'?itemBy('FLX-04'):t,r.value);
   if(n===null?r.score!==null:!Number.isFinite(r.score)||Math.abs(r.score-n)>1e-8)return false;
  }
  for(const x of s.skills){
   const sk=list.find(k=>k.id===x.id);
   if(!sk||typeof x.review!=='boolean'||!x.proof||Array.isArray(x.proof)||typeof x.proof!=='object')return false;
   if(x.best!=null&&(!Number.isInteger(x.best)||x.best<0||x.best>7||skillIds.includes(x.id)||!sk.archive?.some(v=>v.rank===x.best)))return false;
   const allKeys=[sk,rawLibrary(s).find(t=>t.id===sk.id)].flatMap(v=>v.levels.flatMap((l,i)=>l.items.map((item,j)=>cid(v,i,j))));
   if(x.steps03!==undefined){
    if(!Array.isArray(x.steps03))return false;
    const plans=new Set();
    for(const u of x.steps03){
     if(!Number.isInteger(u?.from)||u.from<1||u.from>6||!day(u.date)||!text(u.version)||!text(u.reviewer)||u.reviewer.length>200||!Array.isArray(u.tests)||!Array.isArray(u.checks))return false;
     if(u.tests.length!==3||new Set(u.tests.map(cleanCriterion)).size!==3||u.tests.some(t=>!text(t)||t.length>300||cleanCriterion(t).length<4)||u.checks.length>3)return false;
     const key=u.version+'-'+u.from;
     if(!u.retired){if(plans.has(key))return false;plans.add(key)}
     if(u.checks.some((q,i)=>q?.eventTag!=null&&(!text(q.eventTag)||q.eventTag.length>80)||!text(q?.id)||!day(q.date)||q.date<(u.checks[i-1]?.date||u.date)||!text(q.source)||q.source.length>800||cleanCriterion(q.source).length<4))return false;
     if(u.checks.some(q=>q.sourceId!=null&&!text(q.sourceId)||q.sourceVersion!=null&&!text(q.sourceVersion)))return false;
     // Preserve readable historical plans with reused tags; creditedSteps limits credit.
     if(new Set(u.checks.map(q=>q.id)).size!==u.checks.length||
       u.checks.some((q,i)=>u.checks.slice(0,i).some(p=>cleanCriterion(p.source)===cleanCriterion(q.source)&&sameStepReceipt(p,q))))return false
    }
   }
   for(const [k,p]of Object.entries(x.proof))if(p.outcome!=null&&(!text(p.outcome)||p.outcome.length>500)||p.eventTag!=null&&(typeof p.eventTag!=='string'||p.eventTag.length>80)||!allKeys.includes(k)||!day(p.date)||!text(p.id)||!text(p.source)||!text(p.version)||typeof p.pass!=='boolean')return false
  }
  return true
 }catch{return false}
}
window.Assess={recommend,timeFor,challengeInfo,plausibility,mainScale,benchmarkWeight,scale:()=>({stats:[...stats],ranks:[...ranks],prices:[...prices],scope:[...scope]}),library,validate,summary,history,attributes,skills,importRecord,importSkill,importLegacySkill,skillCandidates,priorSkill,skillBook03,skillSpec,skillRules03,
 correct:id=>{const old=S.attrs.find(r=>r.id===id);if(!old||old.type==='无效')return notice('原始记录已失效。');openPanel('属性');entry(itemBy(old.itemId),old.value,old.date,old.source,old,false,null,old.sourceId)},
 record:(id,value,date,source,sourceId)=>{openPanel('属性');entry(itemBy(id),value,date,source,null,false,null,sourceId)},
 linkProof:(id,seed={})=>{openPanel('技能');const sk=library().find(k=>k.id===id);if(sk)prove(sk,Math.min(report(S,sk).standardRank,sk.ceiling-1),null,seed)},
 suggest:(code='PER',conditions='')=>{openPanel('属性');suggestForm(code,conditions)},
 newSkill:(name,scope='',levels=[])=>{openPanel('技能');newForm(name,scope,levels)},
 score:(id,n,method='',source='',bodyWeight)=>{
  const t=itemBy(id);
  if(!t||!valid(t,n)||Attr29.oldTier(method))return null;
  if(!method&&Attr29.race(t)&&!Attr29.main(t))method='game';
  return t.trial?score(t,n):Attr29.project(t,{type:'正式',value:n,version:Attr29.isNew(method)?Attr29.gameVersion:Attr29.version,method,source,bodyWeight}).score
 },issue:(id,n)=>issue(itemBy(id),n),
 detail,skillDetail,skillRaw,skillSolo,skillSteps,skillReading,skillGroup,independentSkill,minSkill03:Object.freeze([...minSkill03]),
 challengeStatus,challengeChange,openChallenge,captureView,multiplePeriods,pendingReviews,reviewTest,logs
};
})();
