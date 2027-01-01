/* Reality ladder v2. Persist evidence, confirmed gates and cosmetic unlocks separately.
   A read must never write to the archive or turn an unknown into a failure. */
window.Rank=(()=>{
'use strict';
const levels=[
 ["凡人", "个人挑战", "普通参照或尚无更高层级的独立证据。默认值不产生额外战力。", "按说明修复一个问题、完成一件合格产品或一次基础挑战。", "只有报名、计划或称呼。", "交一件独立完成、可验证的日常成果。"],
 ["自立", "独立完成", "独立完成一次完整的真实任务，满足事前约定的验收条件。", "独立开发并上线普通需求、独立授课或完成一笔真实委托。", "只参与局部，主要判断和关键步骤由他人完成。", "在第二种条件下独立完成，给出至少一次非常规问题的处理和验证。"],
 ["骨干", "稳定应变", "在两个不同场景稳定完成，其中至少一次独立解决非常规情况。", "在两个部署环境独立交付，其中一次自行定位异常、修复并通过回归测试。", "有负责人头衔，但缺少个人决策、处理例外或验收依据。", "自己界定一个复杂问题，用前后可比的结果说明改善。"],
 ["精英", "解决复杂问题", "处理多重约束下的复杂问题。对照可比方案或公开基准，达到事前定义的突出线，结果经独立核验。", "在相同负载下对比两套方案，达到事先约定的困难改善线，并经独立复验。", "只完成了上线，实际问题有无改善还不清楚。", "找出一个同行长期受阻的问题，用新案例验证解决办法。"],
 ["专家", "破解公认难题", "解决同行公认的难题，有外部评审和两个独立场景的复现。竞技可用两次高水平区域公开组前三或同等专业对照。", "找到同行长期未能定位的超时原因，在两套独立系统中分别验证了解决办法。", "只凭工龄、资格或一次普通成功。", "对照全国同领域最高水平的公开组或独立标杆，核实本人位置。"],
 ["领军", "全国顶尖", "在同领域达到全国顶尖。有全国最高公开组正式比赛前三或全国标杆的独立对照。跨领域成果可按整体表现认定。", "全国最高公开组前三，或两份具有全国代表性的独立评审认定为本领域标杆。", "公司规模、团队管理人数、局部比赛名次。", "对照世界最高水平的公开成绩或独立同行标杆。"],
 ["大师", "世界顶尖", "达到世界前沿。有世界最高水平公开组前三、冻结的年度世界前八等效表现或两份独立国际前沿对照，能核实本人贡献。无需授课或传承。", "世界冠军可以证明世界顶尖。仅在同一技能已核到七阶且有公认前沿突破时，单项原始点由 550 调至 620。", "仅凭身价、局部冠军或未经独立核验的纪录，不能当作世界级实绩。", "证明原创方法被后来者继承并继续创造新成果。"],
 ["宗师", "开创新体系", "原创体系被至少两个独立群体继承，两组均在其上做出了新成果。仅仅采用不算。", "创立可传承的训练体系、技术路线或学派，后继者依此做出新成果。", "一次破纪录能证明前沿突破，不能独自证明开宗立派。", "核实影响是否超越原领域，在社会运行中持续可见。"],
 ["经世", "改变时代", "改变至少两个领域的常规实践，持续至少五年，有两类独立材料可查。", "新技术或制度跨越行业，长期改变大量人的工作、生产或生活方式。", "短期流量、机构规模、荣誉或预测中的未来影响。", "核对影响能否跨越世代，成为后续发展的基础。"],
 ["超凡", "跨代奠基", "成果成为跨代创新的基础，至少两代、三十年，有跨地区或跨文化的传承证据。", "跨代沿用的基础理论、文明思想与通用方法。", "只有当代声望，尚无长期的历史验证。", "保留独立史料与传承证据，继续核对实际影响。"],
].map(([name,label,test,example,fail,goal],index)=>({name,label,test,example,fail,goal,index}));
const phases=['首次核实','再次验证','长期验证'], phaseHelp=['已有一份独立可核的代表成果','再次验证，或有独立使用与持续效果','稳定达到本级，已有更高难度的表现或长期传承'];
const values=['待核实','个人成就','社会贡献','领域贡献','人类突破','文明贡献'];
const valueHelp=['按实际效果归档，可稍后补充。','完成个人挑战、改善自身处境。','他人或组织获得可说明的实际改善。','行业方法、标准或专业实践已有改变。','公认的人类能力、知识或技术边界首次被突破。','成果成为后世跨代或跨文化发展的基础。'];
const roles=['独立完成','主导结果','关键协作','一般参与','分工待核'];
const paths=['技术与科研','职业交付','创业与经营','运动竞技','艺术与创作','教育与传承','组织与公共管理','医疗服务','家庭与公益','综合实践'];
const milestonesData=[
 ['reserve12','一年无忧',1,'一次快照确认可动用储备覆盖至少 12 个月必要支出。','储备保障'],
 ['reserve24','进退自如',2,'一次快照确认可动用储备覆盖至少 24 个月必要支出。','储备保障'],
 ['second','第二收入',1,'连续 3 个月非工资净收入为正。','独立收入'],
 ['solo','独立谋生',2,'连续 12 个月非工资净收入覆盖当月必要开支。','独立收入'],
 ['time','时间自主',3,'连续 12 个月平均每周谋生不超过 20 小时，且收入覆盖必要支出。','时间自主']
];
const cards=()=>milestonesData.map(([milestone,name,tier,standard,series],i)=>({id:'life-'+milestone,milestone,name,tier,standard,series,n:i+33,group:5,fields:[],source:'资源里程碑',why:'由已确认的资源快照核算，领取前需核对本人真实情况。',proof:'查资源中的历史快照。缺失月份不作推断，代存与预留不自动计入储备。'}));
const metric=(s,key)=>window.Flow?.milestones?.(s)?.[key]||{latest:0,best:0,current:false,achieved:false};
function linkMilestone(s,c,at){
 const x=metric(s,c.milestone),first=(x.first||'').slice(0,10),day=first.length===7?first+'-01':first;
 const ready=!!(x.achieved&&day&&(!at||at>=day));
 return {msg:(ready?'曾达标 · '+day:'待核实')+'　'+(x.current?'最近快照达标':'当前未证实'),ready,refs:{milestone:c.milestone,first:day},values:[],fixed:[]}
}
const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'');
const integer=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
const legacyForm=i=>Forms.legacy?.(i)??[0,1,3,5,7,9][i];
function initialize(d,old=d){
 if(!d.tier)d.tier={version:2,approved:-1,form:legacyForm(old.realm),previous:{realm:old.realm,power:Honor.legacyPower(old).value,rev:old.rev}};
 d.proofs??=[];
}
// A 2.9 receipt may describe historical impact in free text only. Keep it readable,
// but a new or rechecked high claim must carry its two independent examples.
const legacyHigh=p=>p?.index>=7&&!Object.hasOwn(p,'audit');
const sourceTypes=['行业统计','同行研究','独立评审','应用档案','公共记录','调查报告'];
const crossings=['地区','文化'];
const auditFields={
 7:{first:'第一组名称',result1:'第一组沿用原创体系取得的新成果',second:'第二组名称',result2:'第二组沿用原创体系取得的新成果'},
 8:{start:'影响开始日期',first:'第一个领域',second:'第二个领域',type1:'第一类材料',result1:'第一份独立材料的出处与内容',type2:'第二类材料',result2:'第二份独立材料的出处与内容'},
 9:{start:'传承起始日期',first:'第一代传承者或群体',result1:'第一代在原成果上的创新',second:'第二代传承者或群体',result2:'第二代继承前人成果后的创新',axis:'传承跨越',place1:'起始地区或文化',place2:'传入地区或文化'}
};
const auditHints={
 7:'列出两个独立群体各自的新成果。只有采用、转载或重复使用的记录还不够。',
 8:'两领域的持续改变需满 5 周年。填写能分别核查的两类材料，注明发布者和出处。',
 9:'从传承起始日期至达成日期需满 30 周年。列出两代人的不同贡献，以及跨地区或文化的传承。'
};
const yearsBetween=(from,to)=>+to.slice(0,4)-Number(from.slice(0,4))-Number(to.slice(5)<from.slice(5));
function auditIssue(p){
 if(!p||p.index<7)return p&&Object.hasOwn(p,'audit')?'当前层级不使用传承核验。':'';
 const a=p.audit,fields=auditFields[p.index];
 if(!fields||!isObj(a)||a.version!==1)return '请补充该档的传承或影响记录。';
 const opposed=/(?:尚无|没有|缺少|缺乏|未有|未见|暂无|无法|尚未|未能|待补|不具备|不涉及|无任何)(?:独立|实际|相关|后续|可核实|新的?|任何)?(?:传承|采用|影响|创新|新成果|成果|依据|改变|证明|证据|跨代|跨区|跨文化|继承|材料|验证|核验|应用|独立|公开)|^(?:无|未)(?:传承|影响|创新|证据|依据|新成果|后继者|继承)|(?:仅|只)(?:限|在|有|是|做|用了|持续|使用|完成|做了|为)*(?:本日|今日|今天|当日|当天|一天|1天|试用|试点|转载|重复采用|采用|复现|一个群体|一个领域|一代|一地)/;
 const weak=x=>/^(?:不确定|暂不清楚|尚未确认|待核实|待补充?|待定|不详|未知|暂无|没有|不适用|没填|测试|示例|样例|无|没有资料|资料不足|还不清楚|未知资料|暂无信息|未提供|占位|略|同上|test|demo|none|null|na|todo|abc|xyz|\d+|(.)\1+)$/.test(x)||/^(?:测试|示例|样例|占位|待填|待核对|待补|待核实|暂无|随便填|同上)(?:内容|文本|材料|数据|资料|信息|记录|说明|结果|成果)?[一二三四五六七八九十0-9a-z]*$/.test(x);
 if([p.reach,p.legacy,p.peer,p.validation,p.check,p.own,p.text].some(x=>opposed.test(norm(x))||weak(norm(x))))return '现有描述中有未获验证或仅短期试用的表述，请按实际成果核对层级。';
 if(p.index>=8){
  const min=p.index===8?5:30;
  if(!validDay(a.start)||!validDay(p.date)||a.start>p.date||a.start.startsWith('0000-')||yearsBetween(a.start,p.date)<min)return '从起始日至达成日需满 '+min+' 周年，请核对日期。'
 }
 if(p.index===8&&(!sourceTypes.includes(a.type1)||!sourceTypes.includes(a.type2)||a.type1===a.type2))return '请核对来自两种不同类别的独立材料。';
 if(p.index===9&&!crossings.includes(a.axis))return '请选择跨地区或跨文化传承。';
 for(const [k,label] of Object.entries(fields)){
  if(['type1','type2','start','axis'].includes(k))continue;
  const text=norm(a[k]),result=k.startsWith('result');
  if(typeof a[k]!=='string'||a[k].length>(result?480:80)||text.length<(result?4:2)||weak(text)||opposed.test(text))return '请填写可核实的「'+label+'」。';
 }
 const pairs=['first','second','result1','result2',...(p.index===9?['place1','place2']:[])];
 if(new Set(pairs.map(k=>norm(a[k]))).size!==pairs.length)return '两组信息或成果重复，请分别列明各自对应的依据。';
 return ''
}
function valid(s){
 if(!s.tier)return !s.proofs?.length;
 const t=s.tier;
 if(!Array.isArray(s.proofs))return false;
 const existing=s.proofs.filter(p=>p&&!p.void),unique=arr=>new Set(arr).size===arr.length;
 if(!unique(existing.map(p=>norm(p.text)))||!unique(existing.filter(p=>p.sourceId).map(p=>p.sourceId)))return false;
 if(t.previous&&(!integer(t.previous.realm,5)||!integer(t.previous.power,Number.MAX_SAFE_INTEGER)||!integer(t.previous.rev,s.rev)))return false;
 return t.version===2&&integer(t.approved,9,-1)&&integer(t.form,9)&&t.form>=t.approved&&Array.isArray(s.proofs)&&new Set(s.proofs.map(p=>p.id)).size===s.proofs.length&&s.proofs.every(p=>
   p&&[p.id,p.title,p.text,p.check,p.field].every(x=>typeof x==='string'&&norm(x)&&x.length<=2400)&&validDay(p.date)&&p.date<=today()&&integer(p.index,9)&&integer(p.phase,2)&&integer(p.impact,5)&&roles.includes(p.role)&&(!p.sourceId||typeof p.sourceId==='string')&&!defect(p));
}
// 保存格式与当前核验分开，旧回执可照常读取。勾选确认不能覆盖明确的否定或占位说明。
function evidenceIssue(p,newClaim=false){
 if(p.model!==3||p.index<3&&!newClaim)return '';
 const missing=/^(?:(?:暂时?|尚|目前|还)?(?:无|没有|缺少|缺乏|未|未有|未见|未能|并无|无法|待|没有任何)(?:经|经过|通过|提供|获得|进行|完成|做过|任何)?(?:独立|外部|第三方|同行|公开|实际|有效|相关|可靠|正式|可核实|可查|可追溯|的)*(?:依据|来源|证据|证明|材料|记录|核实|核验|复验|复现|验证|验收|评审|对照|比较|采用|达标|达成|交付|成果|贡献|影响|评定|补充|确认)+(?:结果|资料|材料|记录|来源|说明|依据|信息)?|待定|不清楚|不适用|尚不明确|未知|同上|仅本人自评|仅自评|自己打分|暂无信息|随便填|(?:测试|示例|样例|占位|待补|待填|待核实)(?:内容|数据|说明|文本|材料|结果|资料|信息|记录)?[0-9a-z一二三四五六七八九十]*|todo|none|null|demo\d+|test\d+)$/;
 const denied=/(?:尚无|没有|暂未|尚未|暂无|未能|缺乏|缺少|未通过|未经)(?:任何|正式|有效|可核实的?|外部|独立|第三方|同行|公开|的)*(?:验收|评审|核验|验证|复验|复现|证明|证据|实绩|可查依据)$/;
 const fields=[p.text,p.own,p.check,p.validation,p.compare,...(p.index>=4?[p.peer]:[]),...(p.index>=5?[p.reach]:[])];
 return fields.some(x=>missing.test(norm(x))||denied.test(norm(x)))?'请补齐实际成果、对照和独立核验依据，不能用待核或未通过的说明定境。':''
}
function defect(p){
 if(p.worldSkill!=null&&(typeof p.worldSkill!=='string'||p.index!==6||!p.world))return '请核对世界级成绩对应的技能。';
 if(p.eventTag!=null&&(typeof p.eventTag!=='string'||p.eventTag.length>80||p.eventTag&&!norm(p.eventTag)))return '请核对事件编号。';
 if(p.eventTest!=null&&(typeof p.eventTest!=='string'||p.eventTest.length>200||p.eventTest&&(typeof p.eventTestVersion!=='string'||!p.eventTestVersion)))return '请重新选择同场测评。';
 if(!legacyHigh(p)){
  const issue=auditIssue(p);if(issue)return issue
 }
 if(p.model!=null&&p.model!==3)return '成果标准版本不支持。';
 if(p.model===3){
  if(p.series!=null&&(typeof p.series!=='string'||p.series.length>60||p.series&&!norm(p.series)))return '请检查成果系列。';
  if(![0,10,20].includes(p.world)||(p.world&&p.index!==6))return '请核对世界级对照。';
  if(p.index>=2&&(typeof p.validation!=='string'||p.validation.length>1600||!norm(p.validation)||norm(p.validation).length<4||[p.text,p.check,p.own].some(v=>norm(v)===norm(p.validation))))return '请单独说明该档的验证依据。';
  if(p.index>=3&&p.external!==true)return '请先核对外部验证。';
 }

 const facts=[p.text,p.own,p.check,...(p.model===3&&p.index>=2?[p.validation]:[]),...(p.index>=3?[p.compare]:[]),...(p.index>=4?[p.peer]:[]),...(p.index>=5?[p.reach]:[]),...(p.index>=7?[p.legacy]:[]),...(p.phase?[p.repeat]:[]),...(p.phase===2?[p.edge]:[]),...(!p.usedForRank&&p.impact>1?[p.effect]:[]),...(!p.usedForRank&&p.impact>=3?[p.witness]:[])];
 if(facts.some(x=>typeof x!=='string'||x.length>2400||norm(x).length<3||/^(待定|待补充|待核实|不确定|不知道|测试|暂无|无|demo|test|abc|123|(.)\2+)$/i.test(norm(x))))return '请分别写清各项真实依据，暂时不能核实的项目可先保留在成果联动。';
 if(new Set(facts.map(norm)).size<facts.length)return '多项依据完全相同，请分别说明个人行动、结果和核验方式。';
 if(p.index>=4&&p.external!==true)return '请核对独立评审或实际采用记录。';
 if(p.index>=6&&p.frontier!==true)return '请核对个人前沿水平的外部比较依据。';
 if(![p.title,p.text,p.field,p.check,p.own].every(norm))return '请写清代表作、领域、成果、本人工作和核验依据。';
 if(!validDay(p.date)||p.date>today())return '请核对实际发生日期。';
 if(p.index>=1&&p.role==='一般参与')return '团队位置不直接授予个人。请选本人独立承担的部分或先保留为经历。';
 if(p.role==='分工待核')return '分工不明确时，请先在成果联动保留经历。';
 if(p.index>=3&&!norm(p.compare))return '请补充关键对照或替代方案和实际效果。';
 if(p.index>=4&&!norm(p.peer))return '这一档需要独立核验，写清采用方、评审或公开记录。';
 if(p.index>=5&&!norm(p.reach))return '请补充采用范围、对照对象及持续影响。';
 if(p.index>=7&&!norm(p.legacy))return '请补充后续成果、独立传承或历史依据。';
 if(p.phase&&!norm(p.repeat))return '中期和圆满需要复现或持续验证的依据。';
 if(p.phase===2&&!norm(p.edge))return '请补充超出原来难度的表现。';
 if(!p.usedForRank&&p.impact>1&&!norm(p.effect))return '请写明受益者、实际改变及其独立依据。';
 if(!p.usedForRank&&p.impact>1&&[p.text,p.own,p.check,p.compare,p.peer,p.reach,p.legacy].some(x=>norm(x)===norm(p.effect)))return '定境用过的同一事实不再奖励，请补充新的影响依据，或只保留价值层次。';
 if(!p.usedForRank&&p.impact>=3&&!norm(p.witness))return '领域及以上贡献需要独立来源。';
 return ''
}
// A read-only preflight. A narrative can point to a basic level to compare
// against. It cannot supply a missing role, test result or high-impact record.
function contribution(text,o){
 const own=norm(o.own),claim=norm(text),facts=claim+'。'+own;
 const generic=/^(?:我|本人)?(?:是|担任|作为|负责|参与|参加|协助|属于|系)?(?:了|项目|该项目|团队|本项目|公司|团队的|项目的)*(?:实习生|成员|组员|队员|负责人|参与者|协作者|项目经理|主力|核心成员|领导|经理|工程师|团队|主管|项目|独立完成|关键协作|主导结果|工作|分工待核)$/;
 const plan=/(?:打算|计划|将要|将由|希望|假如|假设|如果|目标是|准备|预计|争取)(?:我|本人|自己|在|去|能|可|将|于|明年|明天|独自|独立|完成|交付|拿到|通过|获得)/;
 const negative=/(?:^|本人|我|仍|但|却|目前|最终|客户|项目|任务|交付物)(?:还没|尚未|没能|没有|没|未能|未)(?:独立)?(?:完成|交付|通过|验收|达标)|(?:验收|评审|确认|复核)(?:未通过|没有通过|失败|没过|不通过|未完成)|未(?:能|曾)?通过(?:客户|主管|第三方)?(?:验收|复核)/;
 const team=/(?:我们|团队|团体|公司|小组|项目组|全队|集体|所在单位|实验室)/.test(claim);
 const customRole=roles.includes(o.role)?o.role:null;
 const decision=/(?:判断|决策|决断|方案|设计|关键环节|关键步骤|核心工作|主要工作|主体工作)(?:全部|均|全|是|都)?由(?:老师|师傅|导师|前辈|上级|同事|主管|团队|别人|他人|他|其他人)(?:负责|决定|制定|完成|处理|把关|作出|做出)/;
 const limited=/(?:^|我|本人|实习期间|实际|个人)(?:仅仅|仅|只是|只|主要)(?:是|做了|做|负责|在|负责了)?(?:参与|旁听|旁观|观看|观摩|协助|辅助|帮忙|打下手|跟随|打杂|复核|配合|整理材料|录入|实习|替补)|(?:并非|不能|没能|没有|未|非)(?:由)?(?:我|本人)?(?:独立|单独|负责|主导|承担|上场|出场)|(?:分工|贡献|职责)(?:不明|不详|未知|不清|待核)/;
 const parts=(text+'。'+(o.own||'')).normalize('NFKC').replace(/\s/gu,'').split(/[，。；,;！？!?]/);
 const self=parts.some(x=>/^(?:在.{1,12}(?:期间|时)|实习期间|作为实习生|后来|并|由|我|本人|自己|也|曾|已|负责|亲自|一个人){0,3}(?:独自|独立|自主)(?:负责|地)?(?:设计|开发|交付|完成|解决|做完|编写|制作|撰写|搭建|实施|上线|处理|修复|承接|承担|策划|实现).{2}/.test(x));
 const support=/(?:在.{1,6}指导下|协助|辅助|配合|帮忙|按.{1,5}(?:步骤|指令)|逐项指导)/.test(facts);
 const assisted=parts.some(x=>limited.test(x))||decision.test(facts)||!self&&(support&&!own||/^(?:由|我|本人)?(?:负责)?(?:帮助|协助|辅助|配合|跟随|旁观|实习|打下手|复核他人)/.test(own));
 const pending=parts.some(x=>plan.test(x)||negative.test(x))||negative.test(norm(o.check));
 const teamMissing=team&&!own&&!self||generic.test(own);
 const limitedRole=customRole==='一般参与'||customRole==='分工待核';
 const restricted=assisted||teamMissing||limitedRole;
 const conflict=pending?'当前有计划或未交付、未验收的表述。请核实已完成的结果。':
  assisted||generic.test(own)?'请核对本人独立承担的部分、关键判断及其结果。协助、复核或头衔本身不能证明独立交付。':'';
 const role=customRole||(assisted?'一般参与':self&&!pending?'独立完成':'分工待核');
 const accepted=/(?:验收|测试|复核|审查|审核|评审|检查|复验|验证)(?:已)?(?:通过|合格|达标)|通过(?:了)?(?:客户|用户|甲方|主管|同事|第三方|老师|导师)?(?:验收|复核|审查|评审|测试)|(?:客户|用户|甲方)(?:已|正式|当场)?(?:接受|确认|签收|付款|验收|认可)|收到(?:了)?(?:报酬|款项|尾款)|已付清/.test(claim+norm(o.check));
 const practice=/(?:录入|登记|整理|操作|完成|编写|制作|搭建|处理|撰写|实现|交付|开发|修复|设计|做完)/.test(facts);
 const basic=!pending&&practice&&!teamMissing&&(support||assisted||self||limitedRole)&&!/仅旁观|只是旁观|只旁观|没有操作|未参与/.test(facts);
 const repeated=/(?:反复|多次|重复|日常|每天|每周|两次|三次|[2-9]次)/.test(facts);
 const done=!pending&&!restricted&&self&&accepted;
 const basis=pending?'尚无明确的已验收结果。':teamMissing?'团队结果或职务已有说明，个人贡献还不清楚。':
  done?'有独立完成具体任务和验收的表述。':basic?(assisted||support?'有协作或指导下操作的线索。':'有本人操作的线索。'):'尚未看到本人完成的具体任务。';
 return {role,basis,conflict,done,guided:basic&&(support||assisted||repeated)}
}
// Examples help identify comparable evidence. They never produce points or a level.
const fieldExamples=[
 ['组织与公共管理',/行政|组织管理|公共管理|治理|政务|管理岗|公共服务|市政|街道办/,'写明本人决定、可调资源和执行范围。用同口径的办理时长、覆盖率或差错率比较实施前后，再核对持续时间和第三方记录。编制人数或职衔不能证明效果。'],
 ['技术与科研',/科研|工程|后端|算法|开发|研究|技术|系统架构/,'区分本人设计、团队交付和实际采用。给出同等条件下的基线、结果与独立复验，例如同负载下的故障率和验收记录。'],
 ['创业与经营',/商业|经营|创业|销售|企业|营收/,'核对本人决策、交付给谁、价值持续多久，可用复购、可比成本或外部采用记录。个人财富单列，不能代替经营结果。'],
 ['教育与传承',/教育|教学|授课|培训|带教|辅导/,'比较同一批学员学前、学后和后续独立完成的结果，注明抽查方式。课时和学员数只说明规模。'],
 ['医疗服务',/医疗|医院|临床|诊疗|护理/,'仅用去标识的同类服务汇总数据，说明本人职责、可比人群和机构质控复核。工作量单列。'],
 ['运动竞技',/运动|竞技|游泳|跑步|短跑|比赛|决赛|锦标赛/,'分清项目、组别、个人场次和正式赛果。接力成绩不能直接当个人决赛成绩，青年组和业余组不直接换算为最高公开组。']
];
function reviewEvidence(text,options={},state=null){
 const o=isObj(options)?options:{},story=typeof text==='string'?text.trim():'';
 const c=contribution(story,o),st=integer(o.skill,7,1)?o.skill:null;
 const target=integer(o.achievement,10,1)?o.achievement:!Object.hasOwn(o,'achievement')&&integer(o.index,9)?o.index+1:null;
 const result=(level,target,status,basis,gap)=>({level,target,status,basis,gap});
 const field=typeof o.field==='string'?o.field.trim():'';
 const skillName=field&&Assess.skillGroup?.(field);
 const sk=state&&(o.skillId||field)?Assess.library(state).find(k=>o.skillId?k.id===o.skillId:k.name===field||skillName&&k.name===skillName):null;
 const row=sk&&Assess.summary(state).skills.find(k=>k.id===sk.id);
 const level=c.done?2:c.guided?1:null;
 const request=st?'核对 '+st+' 阶需满足 '+Assess.minSkill03[st-1]:'';
 let skill=result(level,st,level?'参考':'待核实',c.basis,request||
  (!level?'请说明本人操作的步骤和结果。':level===1?'请核对能否重复完成，以及哪件完整任务由你独立完成、谁验收。':'下一步核对 '+Assess.minSkill03[2]));
 if(sk?.standalone===false||!sk&&field&&Assess.independentSkill?.(field)===false)
  skill=result(null,st,'归入主技能','单项操作不独立定阶。',sk?.groupReason||'请核对它所属领域的完整任务。');
 else if(row){
  const n=row.currentRank,goal=st||Math.min(sk.ceiling,n+1);
  const next=sk.levels[n]?.items.find((_,j)=>!row.flags[n][j]);
  const gap=goal>sk.ceiling?'超出该技能当前核验范围。':goal<=n?'':row.review?'请先复核已有技能证明。':next||'请核对前置阶位。';
  skill=result(n||null,st,n?'已核验':'待核实',sk.name+'按已有考核单独判断。'+c.basis,gap)
 }
 // Review the requested achievement alone. A higher or lower receipt cannot
 // stand in for its specific time, scope, authorship and transmission tests.
 const conflict=target>=2?c.conflict||evidenceIssue({...o,model:3,text:story,index:target-1},true):'';
 let achievement=result(c.done?2:null,target,c.done?'参考':'待核实',c.basis,
  c.done?'请核对事前约定、验收记录和个人责任。':'请写清你负责哪一部分、作了什么判断、凭什么确认结果。');
 if(target){
  const i=target-1,r=levels[i],p={phase:0,impact:0,world:0,...o,model:3,text:story,index:i};
  const wrongAudit=i>=7&&isObj(p.audit)&&Object.keys(p.audit).some(key=>key!=='version'&&!Object.hasOwn(auditFields[i],key));
  const issue=conflict||(p.void||p.rankReview?'这份依据已撤回或需要重新核对。':'')||
   (!roles.includes(p.role)||p.role==='分工待核'||i>0&&p.role==='一般参与'?'请明确本人承担的具体工作与结果，团队成绩不能直接归给个人。':'')||
   (!story||!norm(p.own)||!norm(p.check)?'请分别写清实际成果、本人工作和验收依据。':'')||
   (wrongAudit?'请单独核对这一层的传承材料。':auditIssue(p))||defect(p);
  const basis=issue?c.basis:'已提供本人工作、结果和对应层级的核对材料。';
  achievement={...result(issue?null:target,target,issue?'待核实':'可送审',basis,issue?(issue+' '+(auditHints[i]||r.test)):''),issue}
 }
 const line=(name,unit,x)=>name+(x.level?' '+x.level+unit:'')+'（'+x.status+'）'+x.basis+x.gap;
 const example=fieldExamples.find(x=>x[1].test(field))||fieldExamples.find(x=>x[1].test(story));
 const guide=example?.[2]||'';
 return {skill,achievement,role:c.role,conflict,guide,message:line('技能',' 阶',skill)+'\n'+line('实绩',' 层',achievement)+(guide?'\n'+guide:'')}
}
const eventCode=x=>String(x||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/gu,' ');
function source(s,id){
 if(!id)return null;
 if(id.startsWith('award:')){
  const a=Honor.eligible(s).events.find(x=>'award:'+x.id===id);
  if(a)return {id,name:a.name,text:a.evidence,date:a.date,stale:a.review,version:a.date+'|'+a.evidence,root:a.sourceId,award:a}
  return null
 }
 if(id.startsWith('attr:')){
  const r=Assess.history(s).find(x=>'attr:'+x.id===id);
  if(r)return {id,name:r.name,text:r.source,date:r.date,version:[r.date,r.value,r.source,r.type,...(r.bodyWeight!=null?[r.bodyWeight]:[]),...(r.method?[r.method]:[]),...(r.eventTag?[r.eventTag]:[]),...(r.special?[JSON.stringify(r.special)]:[])].join('|'),root:r.sourceId}
  return null
 }
 return window.Flow?.source?.(s,id)
}
// 复盘可以补写收益，但已撤回交付的整组复盘不能继续证明成果。
// 单项行动的身份不随复盘变化，仍可单独核对该行动的实际产出。
function deliveredOn(s,r){
 if(!r.id.startsWith('review:'))return r.date;
 const task=s.tasks.find(t=>t.id===r.taskId);
 if(!task)return '';
 let since='';
 for(const review of task.reviews){
  if(Flow.reviewId(task,review)!==r.id)continue;
  if(review.stale||review.task!=='达成'||!review.ids.length)since='';
  else since||=review.date
 }
 return since
}
function stale(s,p){
 if(p.eventTest){
  const r=source(s,'attr:'+p.eventTest);
  if(!r||r.stale||p.eventTestVersion!==r.version||p.date&&r.date>p.date)return true
 }
 if(!p.sourceId)return false;
 if(!/^(award|attr|action|fact|review|note):/.test(p.sourceId))return true;
 const r=source(s,p.sourceId);
 if(!r||r.stale||p.sourceVersion!=null&&!Flow.sameVersion(p.sourceId,p.sourceVersion,r.version??''))return true;
 if(r.award&&(r.award.reviewVersion||0)!==(p.awardRevision||0))return true;
 const date=deliveredOn(s,r);
 return !date||!!(p.date&&validDay(date)&&date>p.date)
}
// A historical delivery can establish entry-level practice in a matching
// archived skill. No generic free-text badge becomes a fourth score bucket.
function priorDelivery(s,row){
 const base=s.baseline?.skills?.[row.id];
 if(!base||base.manual03||row.standalone===false||row.currentRank>=2||row.review)return null;
 const name=norm(row.name),solution=/专利|技术方案/.test(name);
 const matches=(s.proofs||[]).slice().sort((a,b)=>Number(norm(b.field)===name)-Number(norm(a.field)===name));
 let verified;
 for(const v of matches){
  if(v.void||v.index<1||v.role!=='独立完成'||v.eventTest||v.skillOptOut)continue;
  if(v.model===3&&!v.migratedPractice)continue;
  if(v.sourceId?.startsWith('award:')&&!v.sourceVersion)continue;
  const words=norm([v.title,v.field,v.text,v.own,v.check].join(' '));
  if(!/交付|验收|有偿|委托|收到报酬|收款|已付款/.test(words)||/未完成|未通过|未交付|未验收/.test(words))continue;
  if(/专利/.test(name)&&!/专利/.test(words))continue;
  if(!(solution&&/专利|技术方案|技术委托/.test(words)&&/设计|撰写|提交|方案/.test(words))&&!(name.length>=4&&norm(v.field)===name))continue;
  // Reuse the evidence check, not power() or skillCandidates(): inherited
  // estimates cannot be used to establish their own supporting evidence.
  verified??=new Set(collect(s).records.map(p=>p.id));
  if(!verified.has(v.id))continue;
  return {rank:2,proofId:v.id,date:v.date,note:'既有独立交付 · '+v.title}
 }
 return null
}
// 经成就转入的原始事实，和直接从成果库选择的同一条记录，只认一份代表作。
function proofKeys(s,p){
 const origin=p.sourceId?.startsWith('award:')?s.awards.find(x=>'award:'+x.id===p.sourceId)?.sourceId:null;
 return [origin||p.sourceId,p.eventTest&&'attr:'+p.eventTest].filter(Boolean)
}
function collect(s){
 const candidates=[],records=[],waiting=[],excluded=[],seen=new Set();
 for(const p of s.proofs||[]){
  if(p.void||defect(p))continue;
  // The representative-work form rebuilds a checked record without this hold.
  if(p.rankReview){waiting.push(p.title+' · 境界更正后待复核，请在「我的代表作」中核对');continue}
  if(legacyHigh(p)){waiting.push(p.title+' · 待补传承与时间依据');continue}
  const issue=evidenceIssue(p);
  if(issue){waiting.push(p.title+' · '+issue);continue}
  if(stale(s,p)){waiting.push(p.title+' · 来源或达成日期待复核');continue}
  const r=source(s,p.sourceId);
  if(p.sourceId?.startsWith('attr:')||r?.award?.collectionOnly){
   excluded.push({proofId:p.id,title:p.title,reason:'测评、技能或里程碑本身不授予境界，请核对独立实绩'});continue
  }
  const legacy=p.model!==3&&p.index>1;
  if(legacy)waiting.push(p.title+' · 旧标准待核，仅支持一次独立交付');
  candidates.push({...p,kind:'实绩',legacy,index:legacy?1:p.index})
 }
 // 旧档可能从不同入口重复登记。先排除失效记录，再按实际可用层次择优，不依赖导入顺序。
 candidates.sort((a,b)=>b.index-a.index||(b.world||0)-(a.world||0)||b.date.localeCompare(a.date)||(a.id===b.id?0:a.id<b.id?-1:1));
 for(const p of candidates){
  const keys=proofKeys(s,p);
  if(keys.some(k=>seen.has(k))){waiting.push(p.title+' · 原始依据已用于其他代表作，请合并或更正');continue}
  keys.forEach(k=>seen.add(k));
  records.push(p)
 }
 return {records,waiting,excluded}
}
const evidence=s=>collect(s||S).records;
const {round,display,gate,wealth}=Standing29;
const show=x=>x.toFixed(2);
function options(s,a=Assess.summary(s),l=Honor.eligible(s)){
 const candidates=[],waiting=[];
 const changed=Flow.checkSources(s),byId=new Map(s.attrs.map(t=>[t.id,t]));
 const add=x=>candidates.push(x);
 for(const t of s.attrs)if(changed(t))waiting.push((t.name||'测评')+' · 关联成绩待复核');
 for(const x of a.attrs){
  const pairs=x.pairsForRank||(!x.count?[]:[{score:x.score,ids:x.ids}]);
  const measures=[...pairs.map((y,i)=>({...y,alternative:i>0})),...(x.specials||[]).map(y=>({...y,special:true}))];
  for(const m of measures){
   const used=m.ids.map(id=>byId.get(id));
   if(m.score==null||used.length<1||used.some(t=>!t||changed(t)))continue;
   const points=Standing29.attribute(m.score);
   const title=(m.special?x.name+'专项 · '+m.name:x.name)+' · '+Attr29.shown(m.score)+' 分';
   add({title,date:used.map(t=>t.date).sort().at(-1),kind:'属性',field:x.name,key:'attr:'+x.code,
    lane:'A',points,series:x.code,alternative:m.alternative,special:m.special,ids:m.ids,
    text:m.special?'专项成绩按对应高度参与本维比较。':used.map(r=>r.name+' '+r.value+' '+r.unit+(r.bodyWeight?'（体重 '+r.bodyWeight+' kg）':'')).join('、')+'。同方向择优，不同方向最多补足 2 分，补足上限 30 分。'})

  }
 }
 const activeSkills=a.skills.filter(k=>k.standalone!==false),skillRows=Assess.skillCandidates(s,activeSkills);
 for(const k of activeSkills)if(k.linkReview)waiting.push(k.name+' · 高阶关联证明待复核'+(k.currentRank?'，保留 '+k.currentRank+' 阶':''));
 for(const k of skillRows){
  const used=k.used||[],field=k.group||k.name;
  add({title:k.name+' · '+k.rank+' 阶'+(k.estimated?' · 经历折算':''),date:used.map(t=>t.date).sort().at(-1),kind:'技能',field,
   key:'skill:'+k.id,lane:'S',points:k.value,series:norm(field),estimated:k.estimated,rank:k.rank,alternative:k.alternative,proofId:used.find(x=>x.proofId)?.proofId,
   text:k.note||'按该技能最高核验阶位和已通过的阶内挑战计分。'})
 }
 const w=wealth(s);
 add({title:'个人净资产'+(w.partial?' · 已知下限':''),date:s.resources.asof,kind:'财富',field:'财富',key:'wealth:net',lane:'W',
  points:w.points,series:'net',text:w.note});
 const {records,waiting:review,excluded}=collect(s);
 waiting.push(...review);
 for(const c of candidates.slice()){
  if(c.lane!=='S'||c.rank!==7)continue;
  for(const best of records){
   if(best.index!==6||best.world!==20||best.worldSkill!==c.key.slice(6))continue;
   c.points=Standing29.skill(7,0,true);c.text+=' 同一项目已核实人类前沿突破，七阶按 620 原始点计一次。';break

  }
 }

 candidates.sort((a,b)=>Number(!!a.estimated)-Number(!!b.estimated)||b.points-a.points);
 const z=Standing29.evaluate(candidates);
 return {found:z.rows,excluded:z.excluded.concat(excluded),waiting,z,wealth:w,records}
}
const empty={key:'',title:'普通参照',kind:'起点',text:'从正式测评、独立技能或本人资产开始。'};
const short=x=>x>0&&round(x)===0?'不足 0.01':String(round(x));
function result(z,index){
 const target=Standing29.threshold(index+1);
 const score=index===9?100:Math.min(100,display(z.power*100/target));
 return {index,primary:z.primary||empty,value:display(z.power),score,core:display(z.major),rawAbility:display(z.rawAbility),ability:display(z.ability),rawTotals:z.rawTotals,units:z.sum,totals:z.totals,
  leads:Object.fromEntries(Object.entries(z.leads).map(([k,v])=>[k,display(v)]))}
}
function forecastPaths(s,z,w,index,skillSummary,g){
 if(!g)return [];
 const level=index+1,target=g.target,options=[];
 if(!g.proofMet)options.push({lane:'E',title:'实绩 · '+levels[level].label,detail:levels[level].test,level,projected:null,eligible:g.powerMet});
 if(g.powerMet)return options;
 const calc=(lane,pts,base)=>{
  const entries=z.rows.filter(x=>x!==base);
  entries.push({lane,points:pts,series:base?.series??'#projected'});
  return Standing29.project(entries)
 };
 function projectPath(lane,pts,base,t){
  const value=calc(lane,pts,base);
  return {lane,level,...t,projected:display(value),meetsPower:value>=target,eligible:value>=target&&g.proofMet}
 }
 function propose(lane,pts,base,t){
  const path=projectPath(lane,pts,base,t);
  if(t.challenge)options.unshift(path);else options.push(path)
  return path
 }
 // Compare real skills using the same group and diminishing weights as live scoring.
 // Cost here is the number of unverified groups or sequential checks, not hours.
 const library=Assess.library(s),routes=[],mixed=[];
 for(const row of skillSummary){
  const sk=library.find(k=>k.id===row.id);
  if(!sk||sk.standalone===false||row.standalone===false||row.review&&!row.currentRank)continue;
  const base=z.rows.find(t=>t.lane==='S'&&t.series===norm(row.group||row.name));
  const current=base?.points||0;
  if(!base&&!row.currentRank&&!row.flags.some(f=>f.some(Boolean)))continue;
  const from=row.currentRank;
  const step=Assess.challengeInfo(s,row,sk);
  if(step)for(let to=step.count+1;to<=3;to++){
   const pts=Standing29.skill(from,to);
   if(pts<=current||calc('S',pts,base)<target)continue;
   const count=to-step.count;
   const detail=step.tests?'下一档 · '+step.tests[step.count]+'。':'先预设三档标准和复核方式。';
   routes.push({base,pts,cost:count,planned:!!step.tests,met:true,info:{id:sk.id,level:from,challenge:true,step:to,remaining:count,
    title:sk.name+' · 阶内挑战第 '+to+' 档',detail:detail+'还需核验 '+count+' 档，各用独立成绩。技能原始点增加 '+(pts-Standing29.skill(from,step.count))+' 点，同组取最高。'}});
   break
  }
  for(let rank=Math.max(2,from+1);rank<=sk.ceiling;rank++){
   const pts=Standing29.skill(rank);
   if(pts<=current)continue;
   const met=calc('S',pts,base)>=target;
   if(!met&&base&&rank===Math.max(from,base.rank)+1){
    // A modest verified attribute plus one skill step can avoid an extra rank.
    const rest=z.rows.filter(t=>t!==base);
    rest.push({lane:'S',points:pts,series:base.series});
    const codes=Object.keys(LIB.attrs.attributes).filter(code=>!z.rows.some(t=>t.lane==='A'&&t.series===code));
    if(codes.length)for(let mark=11;mark<=30;mark++){
     const power=Standing29.project([...rest,{lane:'A',points:Standing29.attribute(mark),series:codes[0]}]);
     if(power>=target){
      mixed.push({id:row.id,name:row.name,rank,mark,projected:display(power)});
      break
     }
    }
   }
   if(!met&&rank<sk.ceiling)continue;
   const pre=row.flags.slice(0,rank-1).flat().filter(v=>!v).length;
   const remaining=sk.levels[rank-1].items.filter((_,j)=>!row.flags[rank-1][j]);
   const cost=pre+remaining.length;
   routes.push({base,pts,cost,met,info:{id:sk.id,level:rank-1,remaining:cost,
    title:sk.name+'达到 '+rank+' 阶 · '+Assess.scale().ranks[rank],
    detail:(pre?'前置条件还有 '+pre+' 组待核。':'')+'本阶还需核验 '+remaining.length+' 组。'+remaining.join(' ')}});
   break
  }
 }
 routes.sort((a,b)=>Number(b.met)-Number(a.met)||a.cost-b.cost||Number(!!b.planned)-Number(!!a.planned)||
   Number(!!a.info.challenge)-Number(!!b.info.challenge)||b.pts-a.pts);
 const best=routes[0];
 if(best?.met){
  const main=propose('S',best.pts,best.base,best.info);
  // Keep the original ranking, and expose the cheapest qualifying route
  // of the other type without adding a second skill tab.
  const other=routes.find(t=>t.met&&!!t.info.challenge!==!!main.challenge);
  if(other)main.otherSkill=projectPath('S',other.pts,other.base,other.info)
 }
 else {
  // No verified candidate can cover the gap. Project a separate field, never a duplicate.
  let rank=2;
  while(rank<7&&calc('S',Standing29.skill(rank),null)<target)rank++;
  propose('S',Standing29.skill(rank),null,{level:rank-1,title:'独立技能达到 '+rank+' 阶 · '+Assess.scale().ranks[rank],detail:'从实际做过的项目开始核验。这里按新的独立领域试算。'})
 }
 // Compare only thresholds offered by a real protocol. Do not send a
 // player to a capped test when another attribute can actually qualify.
 const attributes=[];
 for(const [pos,code] of Object.keys(LIB.attrs.attributes).entries()){
  const base=z.rows.find(t=>t.lane==='A'&&t.series===code);
  const high=Attr29.available(code);
  const marks=[...Array.from({length:20},(_,i)=>11+i),...high];
  const n=marks.find(n=>Standing29.attribute(n)>(base?.points||0)&&calc('A',Standing29.attribute(n),base)>=target);
  if(n)attributes.push({base,code,n,pos})
 }
 attributes.sort((a,b)=>a.n-b.n||Number(!a.base)-Number(!b.base)||a.pos-b.pos);
 if(attributes.length){
  const {base,code,n}=attributes[0];
  const name=LIB.attrs.attributes[code];
  propose('A',Standing29.attribute(n),base,{id:code,title:name+'达到 '+n+' 分',detail:n<=30?'按该维有效项目试算。同方向择优，其他方向最多补足 2 分。':'仅限能达到该档的项目，需核对相应测评、公开成绩或专项依据。'})
 }
 const primary=options.find(t=>t.lane==='S');
 const alt=mixed.find(x=>x.id===primary?.id&&x.rank<primary.level+1);
 if(alt)primary.alternative=alt;
 const wr=z.rows.find(y=>y.lane==='W');
 { // The largest power prerequisite is covered by the 35M wealth anchor.
  let low=0,high=35e8;
  const points=c=>wealth({resources:{assets:c/100,debt:0}}).points;
  while(low<high){
   const m=Math.floor((low+high)/2);
   if(calc('W',points(m),wr)>=target)high=m;else low=m+1
  }
  const goal=Math.ceil(low/100);
  propose('W',points(goal*100),wr,{targetYuan:goal,title:'个人净资产约 '+goal.toLocaleString('zh-CN')+' 元',detail:(w.partial?'请先核对本人资产总额。':'')+(w.net==null?'按净资产补齐战力条件。':'按当前记录还差 '+Math.max(0,goal*100-Math.round(w.net*100))/100+' 元。')+(g.needsProof?'四境起还要核对实绩。':'战力达标后自动认定。')})
 }
 return options
}
function power(s=S,a=Assess.summary(s),l){
 const {found,waiting,z,excluded,wealth:w,records}=options(s,a,l);
 const proof=records[0]||null,proofIndex=proof?.index||0;
 const automatic=Standing29.autoIndex(z);
 const candidate=Standing29.candidate(z,proofIndex);
 const approved=Math.max(0,s.tier?.approved??0),index=s.tier?(approved>=3?approved:automatic):candidate;
 const best=result(z,candidate),live=s.tier?result(z,index):null;
 const ready=candidate>index,maxed=index===9,gap=Standing29.gap(z,index,proofIndex);
 const peak=(s.events||[]).reduce((n,r)=>r.stats?.model===8?Math.max(n,r.stats.power??0,r.stats.openingPower??0):n,best.value);
 const highest=(s.events||[]).reduce((n,r)=>r.stats?.model>=5?Math.max(n,Math.min(2,r.stats.step),
   Math.min(2,Math.floor((r.stats.openingPower??0)/100))):n,Math.max(index,approved));
 const proofReview=!!s.tier&&approved>=3&&proofIndex<approved;
 if(index>candidate)waiting.push('按当前战力与实绩可达「'+Forms.title(candidate)+'」。已确认的历史境界单独保留。');
 if(proofReview)waiting.push('已确认境界保留。原实绩已变化，请核对是否需要更正历史评定。');
 const nextPaths=forecastPaths(s,z,w,index,a.skills,gap);
 const hint=ready?'战力与实绩均已达标，可核对「'+Forms.title(candidate)+'」。':maxed?'最高境界已解锁。继续记录新的实力与贡献。':
  (gap.powerMet?'战力已达标。':'距 '+gap.target+' 还差 '+short(gap.power)+' 战力。')+
  (!gap.needsProof?'达标后自动认定。':gap.proofMet?'对应实绩已具备。':'还需「'+levels[index+1].label+'」的现实成就。');
 return {index,highest,peak,proof,proofIndex,records,proofReview,nextPaths,pending:!live,ready,best,live,waiting,found,excluded,hint,stage:'',percent:(live||best).score,
  value:best.value,maxed,rows:Standing29.labels.map((label,i)=>[label,best.leads[Standing29.kinds[i]],[620,620,null][i]]),gap,wealth:w,
  route:ready?'可突破':maxed?'已登顶':gap.powerMet?'待核实绩':gap.proofMet?'提升战力':'两项未达标'}
}
function levelInfo(s=S,a,l){
 const p=power(s,a,l),v=levels[p.index];return {index:p.index,name:v.name,label:'',pending:p.pending,detail:Standing29.automatic(p.index)?gate(p.index):v.label,gap:p.hint}
}
function stats(s){
 const p=power(s);
 return {reserve:Flow.coverage(s.resources),step:p.live?.index??-1,power:p.value,stepPhase:'',model:8,coreKey:p.live?.primary.key||'',basis:p.live?.primary.title||''}
}
function migrationPrompt(s){
 const p=power(s);return '启用 4.4 并保留升级前的原档？\n旧版 '+Honor.legacyPower(s).value+' 战力 · '+Forms.list[legacyForm(s.realm)][2]+' 形态保留。\n新版试算　'+(p.best?Forms.title(p.best.index)+' · '+p.best.value+' 战力，待确认':'待补依据，暂不定级')+'\n六境不按序号换算，旧回执保留。取消将不写入。'
}
const action=(k,title,v='',primary=false)=>'<button class="act'+(primary?' chosen':'')+'" type="button" data-rk="'+k+'" data-arg="'+esc(v)+'">'+esc(title)+'</button>';
const mark=i=>Forms.title(i);
const fmt=p=>p?mark(p.index)+'　'+show(p.value)+' 战力':'待评定';
const num=n=>Number(n).toLocaleString('zh-CN');
function panel(html,fn){
 page.innerHTML='<div class="hn stack rk-root">'+html+'</div>';$('.sheet').scrollTop=0;
 const root=page.firstElementChild;
 root.onclick=ev=>{const b=ev.target.closest('[data-rk],[data-h]');if(b){ev.preventDefault();fn(b.dataset.rk||b.dataset.h,b.dataset.arg??b.dataset.key,b)}};
 return q=>root.querySelector(q)
}
const compare=s=>!s.tier?'<section class="card rk-migrate"><h4>旧档预览　·　未写入</h4><p>1.4 战力 '+Honor.legacyPower(s).value+'　·　已解锁 '+esc(Forms.list[legacyForm(s.realm)][2])+'</p><p>4.4 试算　'+fmt(power(s).best)+'</p><p class="muted">旧记录与形态保留。新旧战力口径不同，首次保存会留存一份升级前原档。</p>'+action('migrate','保留旧档并启用 4.4')+'</section>':'';
function preview(selected){
 const p=power(),live=p.live,b=p.best,index=Number.isInteger(selected)&&levels[selected]?selected:(p.ready?b.index:live?.index??b?.index??0);
 const row=levels[index],cur=live?.index??-1;
 const status=index===cur?'当前':index<cur?'已达成':p.ready&&b?.index===index?'可核对':index===cur+1?'下一境':'参照';
 const provisional=S.tier&&!live&&b;
 const top=Forms.top({index:live?.index??provisional?.index??Forms.index(S),label:'',pending:!live&&!provisional,detail:live?(Standing29.automatic(cur)?'按战力认定':levels[cur].label)+'　·　巅峰战力 '+show(p.peak):provisional?levels[b.index].label+'　·　'+b.primary.title:p.hint},live?'当前战力　'+show(live.value):provisional?'初评战力　'+show(b.value)+'　·　未正式定级':'现实实力', '<div class="rk-stamp">已解锁　'+esc(Forms.list[Forms.index(S)][2])+'</div>');
 const next=p.ready?'<div class="rk-call"><div>'+(provisional?'<h4>'+(levels[b.index+1]?'下一境　'+Forms.title(b.index+1):'当前最高档')+'</h4><p>'+esc(levels[b.index].goal)+'</p>':'<h4>候选　'+fmt(b)+'</h4><p>'+esc(p.proof?.title||'已核验')+' · '+esc(p.route)+'</p>')+'</div>'+action('approve',live?'核对突破':'核对定级','',true)+'</div>':'';
 const history=(S.proofs||[]).filter(x=>!x.void);
 const active=new Map(p.records.map(x=>[x.id,x]));
 const log=history.map(x=>{
  const used=active.get(x.id);
  const state=used?mark(used.index)+' · '+(used.legacy?'旧版待核，暂按':'')+'第 '+(used.index+1)+' 层实绩':
   x.rankReview?'更正后待复核':legacyHigh(x)?'待补传承与时间依据':p.excluded.some(v=>v.proofId===x.id)?'仅收藏，不用于定境':
   stale(S,x)?'来源待复核':'依据待复核';
  return '<div class="rk-proof"><div><small>'+esc(x.date)+' · '+state+'</small><b>'+esc(x.title)+'</b><p>'+esc(x.role)+' · '+esc(x.field)+'　'+(x.impact?'V'+x.impact+' '+values[x.impact]:'贡献待核')+'</p></div>'+action('change','核对',x.id)+'</div>'
 }).join('');
 const how=Standing29.automatic(index)?'<div class="rk-equation">'+gate(index)+'</div><p class="muted">属性、技能、净资产都能提供战力。前三境随当前战力变化，历史最高单独保留。</p>':'<div class="rk-equation">'+gate(index)+'</div><div class="rk-guide"><div><small>实绩路线</small><p>'+row.test+'</p></div><div><small>现实参照</small><p>'+row.example+'</p></div><div><small>仅凭这些还不够</small><p>'+row.fail+'</p></div><div><small>'+(index===9?'长期验证':'下一步')+'</small><p>'+row.goal+'</p></div></div>';
 const tickets=(S.events||[]).filter(e=>/^实力定级|^境界突破|^境界更正/.test(e.label)).reverse();
 const open=panel(top+compare(S)+next+(!p.ready&&live?'<div class="rk-call"><div><h4>'+(p.maxed?'最高境界':'下一境　'+mark(cur+1))+'</h4><p>'+esc(p.hint)+'</p></div></div>':'')+
 '<div class="row"><h4>十境图鉴</h4><button type="button" class="actionlink" data-panel="战力">战力明细 ›</button></div>'+Forms.steps(index,cur)+
 '<section class="card stack">'+Forms.focus(index,{detail:Standing29.automatic(index)?Forms.list[index][3]:row.label},status)+how+
 '<div class="rk-equation">'+(index?('当前战力 '+show(p.value)+' / '+Standing29.threshold(index)+'　·　'+(Standing29.automatic(index)?'按战力自动认定':p.proofIndex>=index?'已有相应实绩':'待核对第 '+(index+1)+' 层实绩')):'一境是起点。')+'</div>'+
 '<div class="actions">'+(Standing29.automatic(index)?action('edit','记录代表作',index):action('edit','用代表作评定',index,true))+btn('查看已有成果 ›','联动')+'</div></section>'+
 '<section class="card"><h4>我的代表作　·　'+history.length+'</h4>'+(log||'<p class="muted">不用从头闯关。任选一个方向，核对能体现个人水平的实际成果。</p>')+
 (S.profile?.past?'<details><summary>建档时的经历</summary><p class="verbatim">'+esc(S.profile.past)+'</p></details>':'')+
 (p.waiting.length?'<p class="warning">'+esc(p.waiting.join('　·　'))+'</p>':'')+'</section>'+
 (tickets.length?'<details><summary>定级与突破记录 · '+tickets.length+'</summary>'+tickets.map(e=>'<p>'+esc(e.date+'　'+Forms.log(e.label))+'</p>').join('')+'</details>':'')+
 '<div class="actions">'+btn('成长轨迹','成长')+Reference.link('境界','十境评定标准')+(S.tier?.approved>=3?action('correct','更正历史评定'):'')+'</div>',(k,arg)=>{
  if(k==='pick'){
   const box=$('.sheet'),pos=box.scrollTop;
   preview(+arg);box.scrollTop=pos;
   const chosen=page.querySelector('.form-pick.is-focus'),section=page.querySelector('.form-focus');
   chosen?.focus({preventScroll:true});
   if(section&&section.getBoundingClientRect().top+190>box.getBoundingClientRect().bottom)
    section.parentElement.scrollIntoView({block:'start',behavior:move?'smooth':'instant'})
  }
  const y=$('.sheet').scrollTop,back=()=>{preview(index);$('.sheet').scrollTop=y};
  if(k==='edit')edit({index:+arg},back);
  if(k==='change')edit({id:arg},back);
  if(k==='approve')approve(back);if(k==='correct')correctRank();
  if(k==='transform')Evolution.play(+arg,true);
  if(k==='migrate'&&confirm(migrationPrompt(S))){
    if(commit('启用十境 · 保留旧档',d=>initialize(d),'按已有证据试算，不自动定级'))preview(index)
  }
 });
}
function approve(back=null){
 const p=power(),b=p.best;if(!p.ready||!p.proof)return preview();
 const x=p.proof;
 const q=panel('<div class="row">'+action('back','‹ 十境图鉴')+'<span class="pill">突破核对</span></div>'+
 '<section class="card stack"><h3>'+mark(b.index)+'</h3><h4>✓ 综合战力　'+show(p.value)+' / '+Standing29.threshold(b.index)+'</h4>'+
 '<p>'+p.found.map(t=>esc(t.title)).join('　·　')+'</p><h4>✓ 第 '+(x.index+1)+' 层实绩　'+esc(x.title)+'</h4><p class="verbatim">'+esc(x.text)+'</p>'+
 auditSummary(x)+'<p>本人负责　'+esc(x.own)+'</p><p>核验方式　'+esc(x.check)+'</p>'+(x.validation?'<p>实际验证　'+esc(x.validation)+'</p>':'')+
 '<div class="rk-equation">'+levels[b.index].test+'</div><p>解锁形态　'+esc(Forms.list[Math.max(b.index,Forms.index())][2])+'。后续实力波动会影响战力，保留已确认境界。</p></section>'+
 '<form class="stack" id="rk-confirm"><label><input type="checkbox" name="ok" required>我已核对本人贡献、实际结果与战力依据</label><button type="submit" class="act chosen">确认突破 · '+mark(b.index)+'</button></form>',k=>{if(k==='back')back?back():preview(b.index)});
 if(back)q('[data-rk=back]').setAttribute('data-desk-back','');
 q('#rk-confirm').onsubmit=ev=>{
  ev.preventDefault();
  if(!S.tier&&!confirm(migrationPrompt(S)))return;
  const now=power();
  if(!now.ready||b.index!==now.best.index||x.id!==now.proof?.id||p.value!==now.value)return preview();
  if(commit('境界突破 · '+levels[b.index].name+'境',d=>{
    initialize(d,S);
    d.tier.approved=b.index;d.tier.form=Math.max(d.tier.form,b.index);
    d.tier.confirmation={index:b.index,proofId:x.id,model:8,power:p.value,date:today()}
  },x.title+' · 战力 '+show(p.value))){
   if(overlay.open)preview(b.index);else notice('已确认 · '+mark(b.index))
  }
 }
}
function correctRank(){
 const approved=S.tier?.approved;
 if(!integer(approved,9,3))return;
 const p=power(),base=p.value>=Standing29.threshold(2)?2:p.value>=Standing29.threshold(1)?1:0;
 const choices=[base,...levels.slice(3,approved).map(x=>x.index)];
 const options=choices.map(i=>'<option value="'+i+'" '+(i===choices.at(-1)?'selected':'')+'>'+esc(mark(i))+(i===base?' · 按当前战力':'')+'</option>').join('');
 const held=index=>p.records.filter(x=>x.index>=3&&x.index>index);
 const q=panel('<div class="row">'+action('back','‹ 返回图鉴')+'<h4>更正历史评定</h4></div>'+
 '<form id="rk-correct" class="card stack"><p>仅在原评定有误时更正。资产变化、退役或复测回落不必更正境界。过往回执和已解锁形态保留。</p>'+
 '<label>保留的最高有效境界<select name="level">'+options+'</select></label><p class="muted" data-review-list></p>'+
 '<label>更正依据<textarea required name="reason" minlength="4" maxlength="500" placeholder="说明原记录的具体错误"></textarea></label>'+
 '<label><input type="checkbox" required>已核实原评定错误</label><button class="act" type="submit">确认更正</button></form>',k=>{if(k==='back')preview()});
 const form=q('form'),level=form.elements.level;
 const explain=()=>{
  const names=held(+level.value).map(x=>'「'+x.title+'」');
  q('[data-review-list]').textContent=names.length?names.join('、')+' 将保留为待复核。到「我的代表作」重新核对后，才会再用于突破。':'没有需要暂缓认定的高境实绩。'
 };
 level.onchange=explain;explain();
 form.onsubmit=ev=>{
  ev.preventDefault();const f=ev.currentTarget.elements,index=+f.level.value,why=f.reason.value.trim();
  if(why.length<4||!choices.includes(index))return notice('请核对保留的境界，并说明错误依据');
  const review=new Set(held(index).map(x=>x.id));
  if(confirm('将已确认境界更正为「'+mark(index)+'」？')&&commit('境界更正 · '+levels[index].name+'境',d=>{
   for(const x of d.proofs)if(review.has(x.id))x.rankReview=true;
   d.tier.approved=index;delete d.tier.confirmation
  },why))preview(index)
 }
}
const choice=(opts,n)=>opts.map((x,i)=>'<option value="'+i+'" '+(+n===i?'selected':'')+'>'+esc(x)+'</option>').join('');
function auditSummary(p){
 if(!p.audit||p.index<7||auditIssue(p))return '';
 const a=p.audit;
 const summary=p.index===7?'两个独立群体的后续成果':yearsBetween(a.start,p.date)+' 年 · '+(p.index===8?'两个领域与两类材料':'两代传承 · 跨'+a.axis);
 return '<details class="rk-origin"><summary>'+summary+'</summary>'+Object.entries(auditFields[p.index]).map(([k,label])=>'<p>'+label+'　'+esc(a[k])+'</p>').join('')+'</details>'
}
function auditInputs(v){
 const a=v.audit||{};
 return [7,8,9].map(i=>{
  const value=k=>v.index===i?a[k]||'':'';
  const inputs=Object.entries(auditFields[i]).map(([k,label])=>{
   const n='audit'+i+'_'+k,opts=k==='axis'?crossings:k.startsWith('type')?sourceTypes:null;
   const choose=opts?'<select name="'+n+'"><option value="">请选择</option>'+opts.map(x=>'<option '+(value(k)===x?'selected':'')+'>'+x+'</option>').join('')+'</select>':'';
   const input=k==='start'?'<input type="date" name="'+n+'" max="'+today()+'" value="'+esc(value(k))+'">':
    k.startsWith('result')?'<textarea name="'+n+'" rows="2" maxlength="480">'+esc(value(k))+'</textarea>':
    '<input type="text" name="'+n+'" maxlength="80" value="'+esc(value(k))+'">';
   return '<label class="rk-audit-'+k+'">'+label+(choose||input)+'</label>'
  });
  return '<fieldset class="rk-audit" data-audit="'+i+'" hidden disabled><legend>'+levels[i].label+' · 核验</legend><p>'+auditHints[i]+'</p><div class="grid2">'+inputs.join('')+'</div>'+(i>7?'<small data-audit-span role="status"></small>':'')+'</fieldset>'
 }).join('')
}
function eventInputs(v){
 const tests=Assess.history(S).slice().reverse(),has=tests.some(t=>t.id===v.eventTest);
 const options=tests.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===v.eventTest?'selected':'')+'>'+esc(t.date+' · '+t.name+' '+t.value+(t.unit||'')+'　'+(t.eventTag||t.special?.event||t.source||'').slice(0,28))+'</option>').join('');
 const missing=v.eventTest&&!has?'<option selected value="'+esc(v.eventTest)+'">旧测评已变更，请重新关联或解除</option>':'';
 return '<details class="rk-origin" '+(v.eventTest||v.eventTag?'open':'')+'><summary>同一事件关联（选填）</summary><p class="muted">比赛成绩已在其他地方登记时，选择同场测评，或填写相同的赛事场次号、凭证号。同一成绩可以分别支持属性和技能。实绩用于核对境界。</p><div class="grid2"><label>同一事件编号<input name="eventTag" maxlength="80" value="'+esc(v.eventTag||'')+'" placeholder="同一场次使用相同编号"></label>'+
 '<label>同场测评<select name="eventTest"><option value="">不关联测评</option>'+missing+options+'</select></label></div></details>'
}
function edit(seed={},back=null){
 const past=(S.proofs||[]).find(p=>!p.void&&(seed.id?p.id===seed.id:seed.sourceId&&p.sourceId===seed.sourceId));
 const src=source(S,seed.sourceId||past?.sourceId);
 const v={index:0,phase:0,impact:0,field:'',role:roles[0],date:today(),...seed,...past,sourceId:seed.sourceId||past?.sourceId||''};
 if(past&&src&&stale(S,past))v.text=src.text;
 const area=(name,label,hint,key='always')=>'<label data-rule="'+key+'">'+label+'<textarea name="'+name+'" maxlength="1600" rows="2" placeholder="'+esc(hint)+'">'+esc(v[name]||'')+'</textarea></label>';
 const root=panel('<div class="row">'+action('back',back?'‹ 返回图鉴':'查看十境图鉴')+'<span class="pill">'+(past?'复核已有记录':'一件代表作')+'</span></div>'+
 (src?'<div class="card"><h4>关联　'+esc(src.name)+'</h4><p>'+esc(src.date)+' · '+(src.stale?'来源待复核':'保留同一份依据')+'</p></div>':'')+
 '<form id="rk-work" class="stack"><div class="grid2"><label>成果名称<input required name="title" maxlength="78" placeholder="如 独立交付一套工具" value="'+esc(v.title||'')+'"></label><label>本档达成日期<input name="date" type="date" required max="'+today()+'" value="'+esc(v.date)+'"></label>'+
 '<label>所属领域<input required name="field" maxlength="36" list="rk-fields" placeholder="例如 后端开发" value="'+esc(v.field)+'"><datalist id="rk-fields">'+paths.map(t=>'<option>'+t+'</option>').join('')+'</datalist></label>'+
 '<label>成果系列（选填）<input name="series" maxlength="60" placeholder="同一项目沿用同名" value="'+esc(v.series||'')+'"></label><label>本人角色<select name="role">'+roles.map(t=>'<option '+(t===v.role?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div>'+
 eventInputs(v)+
 '<label id="rk-worldSkill">对应已核七阶技能（选填）<select name="worldSkill"><option value="">只登记实绩</option>'+Assess.summary(S).skills.filter(x=>x.standalone!==false&&(x.currentRank===7||v.worldSkill===x.id)).map(x=>'<option value="'+esc(x.id)+'" '+(v.worldSkill===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><small>仅同一专项且七阶核验有效时，公认人类前沿突破才提升对应技能。不同项目请留空。</small></label>'+

 area('text','实际成果','描述完成的事、难点与结果')+area('own','你负责什么','你亲自作了哪些决定，解决了什么问题？')+
 '<aside id="rk-review" class="rk-review" aria-label="依据预审" hidden></aside>'+
 '<div class="card stack"><div class="grid2"><label>实绩达到的水平<select name="index">'+choice(levels.map(r=>mark(r.index)+' · '+r.label),v.index)+'</select></label><label>复验程度（仅存档）<select name="phase">'+choice(phases,v.phase)+'</select></label></div><div id="rk-criterion" class="rk-criterion"></div>'+
 '<label id="rk-world">世界水平对照<select name="world">'+[0,10,20].map((x,i)=>'<option value="'+x+'" '+(v.world===x?'selected':'')+'>'+['世界前列','世界冠军或等效标杆','公认人类前沿突破'][i]+'</option>').join('')+'</select></label>'+
 auditInputs(v)+
 area('validation','本档验证','根据上方标准列出不同场景、关键验证或独立来源','2')+
 area('check','可核实的依据','交付日期、验收人或作品记录，不必上传原件')+
 area('compare','选择与对照','比较过哪些办法？同口径的前后结果是什么？','3')+
 area('peer','外部核验','不同场景的复现、评审意见或正式成绩','4')+
 area('reach','实际范围','采用方、持续时间或世界级参照与本人位置','5')+
 area('legacy','传承与时间检验','哪些独立群体继承后做出了什么？','7')+
 '<label id="rk-external"><input type="checkbox" name="external" '+(v.external?'checked':'')+'>已核对独立复现、第三方评审或真实使用记录，可追溯至具体来源</label>'+
 '<label id="rk-frontier"><input type="checkbox" name="frontier" '+(v.frontier?'checked':'')+'>已有公开成绩或独立同行对照，能证明我负责的部分达到相应前沿水平</label>'+
 area('repeat','重复或持续验证','另一次实践时间和结果，或后续采用证据','repeat')+
 area('edge','更高难度的迹象','已接近下一境的具体表现，或长期传承','edge')+'</div>'+
 '<section class="card stack"><label>实际价值（仅存档）<select name="impact">'+choice(values.map((t,i)=>i?'V'+i+' · '+t:t),v.impact)+'</select></label><p id="rk-vhint" class="muted"></p>'+
 '<label id="rk-used"><input name="usedForRank" type="checkbox" '+(v.usedForRank?'checked':'')+'>影响已在上述实绩中说明</label>'+
 area('effect','额外影响','受益者是谁，发生了什么可验证的变化？','effect')+area('witness','独立影响依据','发布、采用或独立确认记录','witness')+'</section>'+
 '<label><input type="checkbox" name="honest" required>本人已对照所选标准核实，不借用团队整体成果或重复记账</label>'+
 '<p class="muted" id="rk-status" role="status"></p><button type="submit" class="act chosen">保存并查看试算</button></form>'+
 (past?'<details><summary>更正或撤回</summary><p class="muted">修订时保留原始回执。撤回后本条不再用于核对突破，关联的经历折算也会重算。</p>'+action('retire','撤回这条依据')+'</details>':''),k=>{
  if(k==='back')back?back():preview(+v.index);
  if(k==='retire'){
   const reason=prompt('撤回原因（保留记录）')?.trim();
   if(reason&&commit('撤回实力依据 · '+past.title,d=>{const item=d.proofs.find(t=>t.id===past.id);item.void=true;item.reason=reason},reason))preview()
  }
 });
 if(back)root('[data-rk=back]').setAttribute('data-desk-back','');
 const form=root('#rk-work'),f=form.elements;
 function spanHint(){
  const i=+f.index.value;
  if(i<8)return;
  const from=f['audit'+i+'_start'].value,to=f.date.value;
  const target=root('[data-audit="'+i+'"] [data-audit-span]');
  const required=i===8?5:30;
  target.textContent=!validDay(from)||!validDay(to)?'按起始日至本档达成日期计算完整周年。':to<from?'起始日期不能晚于达成日期。':'已满 '+yearsBetween(from,to)+' 年　·　要求至少 '+required+' 年'
 }
 function receipt(){
  const row=readForm(form);for(const k of ['index','phase','impact'])row[k]=Number(row[k]);
  row.model=3;row.world=row.index===6?Number(row.world):0;row.external=row.index>=3&&f.external.checked;row.frontier=row.index>=6&&f.frontier.checked;
  row.usedForRank=!!row.impact&&f.usedForRank.checked;
  if(row.index>=7){
   row.audit={version:1};
   for(const key of Object.keys(auditFields[row.index])){
    const name='audit'+row.index+'_'+key;
    row.audit[key]=row[name];delete row[name]
   }
  }
  if(!row.eventTag)delete row.eventTag;
  if(row.world!==20||!row.worldSkill)delete row.worldSkill;
  return row
 }
 function preflight(){
  const box=root('#rk-review');
  box.hidden=!f.text.value.trim()&&!f.own.value.trim();
  if(box.hidden)return;
  const row=receipt();
  // The event link is checked against the actual receipt only on submit.
  delete row.eventTest;
  const r=reviewEvidence(row.text,row);
  const line=(title,x)=>'<p><b>'+title+' · '+esc(x.status)+'</b> '+esc(x.issue||x.gap||x.basis)+'</p>';
  box.innerHTML=line('技能'+(r.skill.level?' '+r.skill.level+' 阶':''),r.skill)+line('实绩 '+(row.index+1)+' 层',r.achievement)+(r.guide?'<p>'+esc(r.guide)+'</p>':'')+'<small>只预审这段经历。技能仍需按专项考核核验。</small>'
 }
 form.addEventListener('input',()=>{spanHint();preflight()});
 function paint(){
  const i=+f.index.value,j=+f.phase.value,v=+f.impact.value,used=f.usedForRank.checked;
  const r=levels[i];
  f.text.placeholder=i===2?'第一种场景、具体交付物、验收结果':'描述做成的事、难点和实际效果';
  f.own.placeholder=i===2?'说明你亲自解决的异常、判断依据和复验结果':'你亲自作了哪些判断，解决了什么问题？';
  f.validation.placeholder=i===2?'第二种不同的场景、你的实际交付和验收依据':'列出不同场景、关键验证或独立来源';
  root('#rk-criterion').innerHTML='<b>'+r.test+'</b><p>'+r.example+'</p><small>证据不足　'+r.fail+'</small><p>'+phases[j]+'　'+phaseHelp[j]+'</p>';
  spanHint();root('#rk-world').hidden=i!==6;root('#rk-worldSkill').hidden=i!==6||+f.world.value!==20;
  for(const block of form.querySelectorAll('[data-audit]')){
   const active=+block.dataset.audit===i;
   block.hidden=block.disabled=!active;
   for(const field of block.querySelectorAll('input,select,textarea'))field.required=active
  }
  for(const [k,min] of [['external',3],['frontier',6]]){root('#rk-'+k).hidden=i<min;f[k].required=i>=min}
  root('#rk-vhint').textContent=valueHelp[v];root('#rk-used').hidden=!v;
  form.querySelectorAll('[data-rule]').forEach(el=>{
   const k=el.dataset.rule,on=k==='always'||k==='repeat'&&j>0||k==='edge'&&j>1||k==='effect'&&v>1&&!used||k==='witness'&&v>=3&&!used||i>=Number(k);
   el.hidden=!on;el.querySelector('textarea').required=on
  });
  root('#rk-status').textContent='第 '+(i+1)+' 层实绩 · '+mark(i)+'。'+(Standing29.automatic(i)?'前三境按战力直接认定。':i?'突破另需 '+Standing29.threshold(i)+' 战力。':'')+'实绩本身不另加战力。';
  preflight()
 }
 form.onchange=paint;paint();
 form.onsubmit=ev=>{
  ev.preventDefault();
  const row=receipt();row.id=past?.id||uid();row.sourceId=v.sourceId||'';row.sourceVersion=src?.version??'';
  if(src?.award?.reviewVersion)row.awardRevision=src.award.reviewVersion;
  if(past&&(past.model!==3||past.migratedPractice))row.migratedPractice=true;
  if(row.eventTest){
   const linked=source(S,'attr:'+row.eventTest);
   if(!linked||linked.stale)return notice('同场测评已变更，请重新选择或解除关联。');
   const t=S.attrs.find(t=>t.id===row.eventTest),tag=t?.eventTag||t?.special?.event;
   if(tag&&row.eventTag&&eventCode(tag)!==eventCode(row.eventTag))return notice('事件编号与同场测评不一致，请核对或清空编号。');
   row.eventTestVersion=linked.version
  }else delete row.eventTest;
  const error=defect(row)||evidenceIssue(row)||reviewEvidence(row.text,row).conflict;
  if(error){root('#rk-status').textContent=error;return notice(error)}
  if(row.sourceId?.startsWith('attr:')||src?.award?.collectionOnly)return notice('这项记录仅作收藏或能力评估，请另行核对实际成果。');
  if(stale(S,row))return notice('请核对原始记录和任务交付，达成日期不能早于所选依据。');
  const keys=proofKeys(S,row);
  if((S.proofs||[]).some(t=>t.id!==row.id&&!t.void&&(norm(t.text)===norm(row.text)||proofKeys(S,t).some(k=>keys.includes(k))||norm(t.title)===norm(row.title)&&t.date===row.date)))return notice('已有同一成果。请在「我的代表作」里核对原记录。');
  if(past&&JSON.stringify(row)===JSON.stringify(past))return notice('没有新的变动。');
  if(commit((past?'复核':'登记')+'代表作 · '+row.title,d=>{d.proofs??=[];if(past)d.proofs=d.proofs.map(t=>t.id===past.id?row:t);else d.proofs.push(row)},row.own+'　'+row.check,row.date)){
    preview(row.index);notice('已记录。'+(power().ready?'请核对定级依据。':'已核对实绩层次。'))
  }
 }
}
function milestones(){
 const l=Honor.eligible(S);
 const rows=cards().map(c=>{
  const m=metric(S,c.milestone),got=l.stored(c),unit=' 个月';
  const state=got?.review?'依据待核':got?'已获':l.bySeries(c.series)?.tier>=c.tier?'已覆盖':m.achieved?'可核实':'待解锁';
  const detail=m.latest==null?'资料不足':(c.milestone.startsWith('reserve')?'覆盖 ':'最近连续 ')+num(m.latest)+unit;
  return '<section class="card stack"><div class="row"><h4>'+c.name+'</h4><span class="pill">'+state+'</span></div><p>'+c.standard+'</p><div class="rk-measure"><i style="width:'+Math.max(0,Math.min(100,100*(m.latest||0)/m.target))+'%"></i></div><p>'+detail+'　·　'+(m.current?'最近快照满足':'当前未证实')+'</p><small class="muted">'+(m.first?'首次达标 '+esc(m.first)+'　':'')+'最近快照 '+esc(m.asof||'待记录')+'</small>'+action('card',state==='可核实'?'核对成就':'查看条件',c.id)+'</section>'
 }).join('');
 panel('<div class="row"><h3>资源里程碑</h3>'+action('snapshot','更新快照')+'</div><p>历史里程碑与当前状态分开显示。缺失月份不补算，同系列只取最高品质。这些记录不直接增加战力。</p><div class="grid2">'+rows+'</div>'+btn('成就图鉴','成就'),(k,v)=>{
  if(k==='card'){openPanel('成就');Honor.detail(v)}
  if(k==='snapshot'){openPanel('资源');resources('edit')}
 })
}
return {fieldExamples,levels,values,phases,valid,priorDelivery,evidence,legacyHigh,auditIssue,reviewEvidence,power,gate,wealth,levelInfo,options,stats,cards,linkMilestone,stale,initialize,migrationPrompt,preview,edit,milestones,approve};
})();
