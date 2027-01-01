(() => {
'use strict';
const groups=['求学与成长','独立生活','工作与创造','家人与伙伴','探索与传承','属性与资源','技能与任务','综合挑战'];
/*  条件、核对办法、数据来源。面板联动项仅保存达标情况，不存个人原始测评或金额。 */
const achievements=[
['学有所成','完成一段至少持续一学期或 3 个月的系统学习，通过结业考核或毕业作品答辩。','毕业证、结业成绩或答辩记录，任选一项即可。','学习经历'],
['凭实力入选','凭自己的作品、考试或现场表现，通过一次有名额限制和择优规则的正式选拔。','可用录取、入选、奖学金或代表队名单。抽签、付费报名和先到先得不计。','学习经历'],
['第一次登台','独立准备一场至少 10 分钟的公开分享，面向至少 10 位听众，并现场回答 3 个未预告问题。','用活动记录或一次回忆说明主题、听众和问题。只出席或照读他人讲稿不计。','真实任务'],
['作品问世','独立完成一件原创作品，交给真实读者、用户或观众，并根据至少 2 人的具体反馈完成一次修订。','可用作品的初版与修订版，或者记下来自两人的反馈和自己做的改动。','作品记录'],
['第一份劳动报酬','首次靠劳动获得报酬，完整履行一个约定的工作周期，或独立交付一件通过委托人验收的作品。','回忆自己交付了什么、谁验收、是否拿到约定报酬。兼职、一阶工作和项目委托都可，不限金额。','工作经历'],
['经济独立','连续 6 个月靠自己的收入承担本人应付的基本生活费用，无需他人代付或新增借款填补缺口。','按月回看即可，合住时只核对自己应承担的部分。不要求搬离原住处。','资源 · 月度记录'],
['安顿新家','主导一次搬迁，完成住处安排、预算、搬运和基本生活设施恢复，并在新住处正常生活满 30 天。','说明承担了哪几项、何时安顿。租住、合住、自有住房均可。','生活经历'],
['自己的远方','独立规划并完成一次至少 3 天 2 夜的跨城旅行，自行安排交通、住宿和行程，总开销在出发前的预算内。','同行人数不限。需承担主要规划与执行，报团跟随或只购买机票不计。','资源 · 任务'],
['独当一面','首次带领至少 2 名伙伴，负责分工、协调和交付，完成一个有明确验收标准的项目。','保留交付物和委托方或使用者的确认。工作、学校及公益项目都可。','项目任务'],
['改进被采用','亲手改进一项真实流程，至少 3 人持续使用 1 个月，且同类工作用时或错误数较之前下降至少 20%。','比较两组各至少 5 次同类记录。原值须大于零，不能牺牲原有验收质量。','工作成果'],
['回头客','用同一项本领完成首次有偿交付后，又获得同一委托人 2 次独立委托，全部通过验收。','3 次均须有独立约定的成果。合同分期付款、返工和自动续费不另计。','技能 · 交付'],
['换一条路','进入与原职责不同的新领域，独立交付至少 3 项通过验收的成果，第一项和最后一项相隔至少 90 天。','记录新旧职责的区别及 3 次成果。转岗、转行、再就业和第二职业均可。','职业经历'],
['共同经营','与伴侣或家人共同承担一项持续 6 个月的家庭计划，完成事前约定的成果，并共同核对分工和结果。','例如婚后共同规划新家并实际入住，或一起完成长辈的居家改造。写明个人分工、难点和共同验收结果。','关系 · 责任'],
['陪你长大','持续至少 3 个月陪伴孩子或晚辈学习一项生活能力，直到对方能在两个不同日期独立完成。','例如自己准备一顿家常饭。记下起点、你的帮助和两次独立完成的结果。','关系 · 陪伴'],
['扛起一段责任','在亲友有需要时，连续至少 8 周承担一项固定照护或生活支持，每周履约并完成约定目标或交接。','可回顾整个阶段，无须逐日打卡或录入他人隐私。以实际履行的责任为准。','关系 · 照护'],
['留下家史','访谈至少 3 位长辈或重要亲友，整理 10 段可追溯的故事，制作一份经受访者确认的图文或音频档案。','作品可以只留在家里。只需要确认已完成，无须上传材料。','家庭作品'],
['多年心愿','完成一个提出至少 1 年的个人目标，经历至少 3 个不同准备阶段，并达到当初约定的完成标准。','例如在退休后实现酝酿多年的个人展览。列出最早的计划、三个阶段及成果。单纯等待日期到来、购买或收礼不计。','人生目标'],
['再当学生','离开系统学习环境至少 1 年后，重新学习一门陌生本领，持续至少 12 周并独立完成一项通过他人验收的作品或服务。','提交学习前后的变化和成果。不限年龄，允许工作后、照护间隙或退休后完成。','技能 · 学习'],
['薪火相传','把自己的实践整理为指南或课程，使 3 名初学者都能在你不代做的情况下独立完成同一项完整任务。','记录指南、任务验收标准和 3 份完成结果。只统计学习人数不够。','技能 · 传授'],
['让一件好事继续','发起或主导一个服务他人的项目，持续至少 3 个月，交接后，接手者又独立完成至少 2 次服务。','可用活动记录和交接结果。需要真实受益者，单纯捐款或报名不计。','公益 · 项目'],
['突破之后','同一正式考核项目较首次基准提高至少 10 分，且此后另一天复测仍保持这 10 分的提升。','同一项目、同一测法，同一量表换算三天的原始表现。补充名次或升级凭据不会改变进步分。','人物属性',[
 ['首次正式分','初次基准',0,100,.1],['突破时得分','突破记录',0,100,.1],['另一天复测得分','复测记录',0,100,.1]],v=>Math.min(v[1],v[2])-v[0]>=9.999999,'请核对两次成绩均比首次高至少 10 分，并确认三次记录分属不同日期。'],
['八维均衡','同一次快照中，八项属性均以有效实测达到 Lv.2（20 分）。专项单项和训练纪录不替代整维。','在同一份记录里找最低的属性分，以及各属性所含正式项目数的最小值。不对空白数据估分。','人物属性',[
 ['八项中最低属性分','最低分',0,100,.1],['每项已测项目数的最小值','最少项数',0,999,1]],v=>v[0]>=20&&v[1]>=1,'最低属性分需达到 20，每维至少有 1 项正式测评。'],
['半年有余','连续 6 个完整月份，靠本人劳动或经营的实际收入覆盖当月全部支出，并且每月都有结余。','按月汇总即可。借款、赠与、账户间转账和出售原有资产不算劳动或经营收入。','资源',[
 ['连续有结余的完整月数','月',0,1200,1]],v=>v[0]>=6,'需有 6 个连续的完整结余月。'],
['攒下一季','用自己积累的可用储备，首次覆盖此前 3 个完整月份的实际生活支出总和。','用同一币种和同一生活支出口径。储备不含借款和未变现的资产。也可直接填检验过的倍数，无需记录金额。','资源',[
 ['可用储备 ÷ 前 3 个月生活支出总和','倍数',0,999999,'any']],v=>v[0]>=1,'比值达到 1 即可。实际支出为零或记录不全时先不判定。'],
['三栖探索者','游泳、驾驶、攀岩三项均达到二阶或以上，且其中至少 1 项达到三阶。','按已确认的技能等级核对，一阶不算二阶。三种专长只用于本项组合判断。','技能',[
 ['游泳','rank'],['驾驶','rank'],['攀岩','rank']],v=>Math.min(...v)>=2&&Math.max(...v)>=3,'三项都要二阶，其中至少一项三阶。'],
['一专多能','同时具备 1 项四阶技能和另外 2 项至少达到三阶的独立技能。','以独立技能名称计数。蛙泳、自由泳不能拆成两项游泳技能。','技能',[
 ['四阶或以上的技能数','项',0,999,1],['三阶或以上的技能总数（含四阶）','项',0,999,1]],v=>v[0]>=1&&v[1]>=3&&v[0]<=v[1],'总数应包含四阶，至少 3 项三阶及以上，其中至少 1 项四阶。'],
['坚持有果','同一目标的连续 12 周中，至少 10 周在两个不同日期完成了有效任务，且最终成果通过预设验收。','用已有周记录或项目复盘。重复提交不算第二天，拆分任务不能增加天数。','任务',[
 ['12 周内符合要求的周数','周',0,12,1],['最终成果已通过原定验收','yes']],v=>v[0]>=10&&v[1]===1,'需达到 10 个合格周，并交付成果。'],
['再战告捷','曾在明确的达标任务中失利。改变方法后，按原标准在两个不同日期成功达标。','保留原先的目标、失利结果和一次有实质内容的方法调整。降低目标后过关不计。','任务',[
 ['有原始未达标记录，且调整过方法','yes'],['调整后按原标准通过的不同日期数','天',0,9999,1]],v=>v[0]===1&&v[1]>=2,'需能说明调整前后的差别，并有两天达标记录。'],
['千米常客','游泳达到二阶，在 3 个不同日期分别连续游完至少 1,000 米。','可沿用原游泳技能考核中的合格泳程。同一天多次只记一天。不要求速度，按场馆规则完成。','游泳 · 任务',[
 ['游泳等级','rank'],['千米连续泳达标的不同日期数','天',0,9999,1]],v=>v[0]>=2&&v[1]>=3,'游泳须达到二阶，并有 3 天单次连续千米记录。'],
['陌路从容','驾驶达到二阶，独立规划并完成 3 条通往不同陌生目的地的路线，每次均独立停车入位。','仅核对符合当地规则的实际经历，可用导航。有违规、碰撞或需要紧急接管的行程不计。没有时间或里程竞赛。','驾驶 · 任务',[
 ['驾驶等级','rank'],['符合条件的不同目的地数量','个',0,9999,1]],v=>v[0]>=2&&v[1]>=3,'驾驶须达到二阶，并完成 3 个不同陌生目的地的行程。'],
['读懂岩壁','攀岩达到二阶，在 2 家岩馆分别预选 3 条同一路径的陌生线路，每馆首次尝试至少完攀 2 条。','本成就按同一种方式核对抱石 V2 或顶绳 5c 及以上。按场馆要求接受专业保护，两馆不能合并凑数。','攀岩 · 任务',[
 ['攀岩等级','rank'],['第一家首试完攀数（共 3 条）','条',0,3,1],['第二家首试完攀数（共 3 条）','条',0,3,1]],v=>v[0]>=2&&Math.min(v[1],v[2])>=2,'攀岩须达到二阶，两个场馆均需至少 2/3。'],
['计划成真','事先为一项新技能定下预算和交付目标。在预算内学到二阶及以上，并用它完成一次由他人验收的真实任务。','资金或时间预算任选一项，开始前确定并沿用同一单位。目标为零经费时，可用时间预算。使用实际投入总量，无需实时更新。','资源 · 技能 · 任务',[
 ['新技能最终等级','rank'],['事前预算（元或小时）','预算',.01,999999999,'any'],['同单位实际投入','实际',0,999999999,'any'],['真实任务已由接收人验收','yes']],v=>v[0]>=2&&v[2]<=v[1]&&v[3]===1,'核对新技能达到二阶、实际投入不超预算、真实交付已验收。']
];

const tiers=[
 ['普通',1,'#455361','#eef1f3','完成一件有难度的事','独立完成一次有明确门槛的挑战，或交付一件可验收的实际成果。能指出自己克服的具体困难。'],
 ['优秀',3,'#106340','#dbf5e4','证明稳定性或综合执行力','满足一条即可。① 在 3 次独立实践中达标，或在不同日期两次确认同一实质突破。② 持续承担至少 4 周的责任并兑现结果。③ 完成有明确约束的多阶段目标，或协调多人并通过验收。'],
 ['稀有',7,'#6925a9','#efe1ff','跨场景攻克难题或带来可复核的改变','满足一条即可。① 在两个不同场景通过事先定义的进阶挑战，或同时通过多项独立能力门槛，其中有明确的广度或深度要求。② 在新领域持续至少 3 个月并多次交付。③ 方法使至少 3 人独立达标或取得量化改善，或经持续培养、交接后他人能独立重复成果。'],
 ['史诗',18,'#694c00','#ffed94','四阶难题，且有第二重验证','有四阶水平的实绩，并在独立评审、不同场合复现或另外两门三阶本领中得到进一步验证。也可凭本人主导的高难成果，经至少 3 家独立机构持续应用 1 年且证实有效。'],
 ['传说',47,'#9e3a00','#ffdfbf','领域顶尖或行业标杆','获得有实质选拔与公开成绩的全国最高组冠军或同等顶尖成绩，或主导的创新进入行业标准并有跨机构推广成效。须有可核实的独立记录。'],
 ['神话',123,'#a4092c','#ffe2e7','改变已知的历史边界','有独立确认的历史性首创或人类极限突破，并有跨地区复现、长期沿用或改变领域做法的证据。首创和后续影响须分别核验。']
];
const ratings=[
 [1,'完成系统学习周期并通过考核，体现持续投入后的交付。'],
 [0,'通过一次真实选拔。基础条件没有限定竞争规模。'],
 [0,'首次完成独立准备、公开表达和现场答疑。'],
 [0,'完成一件原创作品并据反馈修订，构成一次完整交付。'],
 [0,'首次兑现有偿劳动约定，不按报酬金额升级。'],
 [1,'连续 6 个月独立承担生活开支。'],
 [1,'主导多项安置任务，并让新生活稳定运转满 30 天。'],
 [0,'在预算内独立完成一次有规划要求的旅行。'],
 [1,'协调至少 2 位伙伴，带队完成验收。'],
 [2,'至少 3 人持续采用，并有不降低质量的前后对照改善。'],
 [1,'完成同一客户的 3 次独立委托，验证稳定交付。'],
 [2,'在新领域跨至少 90 天完成 3 项独立验收。'],
 [1,'履行半年共同责任并验收结果。'],
 [2,'持续培养至少 3 个月，受助者在两天独立复现。'],
 [1,'连续 8 周承担固定责任并完成目标或交接。'],
 [1,'整合至少 3 人、10 段故事，形成经核对的档案。'],
 [1,'有 3 个实际准备阶段和预定成果，等待本身不计分。'],
 [1,'持续学习 12 周，并交付经他人验收的成果。'],
 [2,'可复用的方法让 3 名初学者独立完成任务。'],
 [2,'项目交接后仍独立运行至少 2 次，证明成果可延续。'],
 [1,'同一正式项目提升 10 分，且在另一天保持提升。'],
 [2,'八项均达到 20 分，每维都有代表项目的正式成绩。'],
 [1,'连续 6 个完整月份验证收支持续为正。'],
 [1,'自积储备跨过 3 个月生活支出的多期目标。'],
 [2,'跨三项独立技能达标，其中至少一项达到三阶。'],
 [3,'一项正式四阶能力，加上另外两项三阶能力，深度与广度分别有据。'],
 [1,'12 周内达到有效训练要求，并有最终验收。'],
 [1,'调整方法后在两个日期复现同一标准。'],
 [1,'在三个不同日期独立完成连续千米泳程。'],
 [1,'在三条陌生路线重复验证完整驾驶能力。'],
 [2,'在两家不同岩馆均通过预设的进阶首试要求。'],
 [1,'按事前约束完成学习、达标和实际交付。']
];

const marks=[
  '<path d="M12 6.3Q8.3 3.4 2.5 4.8v13.3q5.8-1.4 9.5 1.5 3.7-2.9 9.5-1.5V4.8Q15.7 3.4 12 6.3Zm0 .1v13M5.7 9q1.7-.2 3.2.4m-3.2 3q1.7-.2 3.2.4m6.2-3.4q1.5-.6 3.2-.4m-3.2 3.8q1.5-.6 3.2-.4"/>',
  '<path d="m2 11 10-8.5L22 11M4.7 9v10a1.4 1.4 0 0 0 1.4 1.4h11.8a1.4 1.4 0 0 0 1.4-1.4V9m-9.5 11.4v-6.6h4.4v6.6M16.7 6.5V4h2.6v4.7"/><circle cx="12" cy="9.2" r="1.1"/>',
  '<rect x="2.5" y="6.7" width="19" height="13.6" rx="2.2"/><path d="M8.2 6.7V5q0-1.7 1.8-1.7h4q1.8 0 1.8 1.7v1.7M2.5 10.3Q5.2 13 10 13.3m4 0q4.8-.3 7.5-3"/><rect x="10" y="12" width="4" height="3.5" rx=".7"/>',
  '<path d="M12 12.6C10 11 6.7 8.7 6.7 6.2a2.85 2.85 0 0 1 5.3-1.5 2.85 2.85 0 0 1 5.3 1.5c0 2.5-3.3 4.8-5.3 6.4ZM10.3 21v-2.5c0-1.1-.3-1.8-1.1-2.6l-3-2.8a1.25 1.25 0 0 0-1.8 1.7l2 2M4.1 13.6l-.2-3.1a1.12 1.12 0 0 0-2.2.1v4.7c0 .8.2 1.4.9 2.1L6.2 21m7.5 0v-2.5c0-1.1.3-1.8 1.1-2.6l3-2.8a1.25 1.25 0 0 1 1.8 1.7l-2 2m2.3-3.2.2-3.1a1.12 1.12 0 0 1 2.2.1v4.7c0 .8-.2 1.4-.9 2.1L17.8 21"/>',
  '<path d="M12 19v-8.3Q12 3.2 21 3q-.4 8-9 7.7ZM12 15Q3.7 15 3 7.5q9 .1 9 7.5ZM4.5 21q7.5-4 15 0M12 10.7l3.5-3M12 15l-3-2.6"/>',
  '<circle cx="12" cy="12" r="8.1"/><path d="m12 1.5 2.2 8.3 8.3 2.2-8.3 2.2-2.2 8.3-2.2-8.3L1.5 12l8.3-2.2ZM5 5l2.4 2.4M19 5l-2.4 2.4M5 19l2.4-2.4M19 19l-2.4-2.4"/><circle cx="12" cy="12" r=".65" fill="currentColor"/>',
  '<path d="M19.7 10.6a8.95 8.95 0 1 1-6.3-6.3m2.2 7.7a4.8 4.8 0 1 1-3.6-3.6M11 13l6.1-6.1m0 0V4.4L20 1.5V4h2.5l-2.9 2.9Z"/><circle cx="11" cy="13" r=".6" fill="currentColor"/>',
  '<path d="M1.6 20.5 8 10.2l2 3.1M6 20.5 14.3 7l8.1 13.5Zm-4.4 0H6m5.1-8.3 2 1.5 1.6-1.3 1.8 1 1-1.1M14.3 7V1.8l6 1.6-6 1.7"/>'
];

const realmNames=['凡尘','觉知','修身','明心','圆融','自在'];
const titleTypes=['属性','技能','成就','特殊'];
const levelNames=['未评定','一阶','二阶','三阶','四阶','五阶','六阶','七阶'];
const grade=t=>tiers[t][0], pts=t=>tiers[t][1];
const colors=['#dce5ec','#86edb1','#d1a1ff','#ffdb57','#ffa15c','#ff837e'];
const tierTag=t=>'<span class="hn-grade" style="--grade:'+colors[t]+'">'+grade(t)+' · '+pts(t)+' 分</span>';
const batch=achievements.map(([name,standard,proof,source,fields,test,fail],i)=>({
  id:'a'+String(i+1).padStart(2,'0'),n:i+1,name,series:name,standard,proof,source,
  fields:fields||[],test,fail,tier:ratings[i][0],why:ratings[i][1],group:Math.floor(i/4)
}));
const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'');
const validDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&x<='9999-12-31'&&x<=today()&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const unique=xs=>[...new Set(xs)];
const all=s=>batch.concat(window.Rank?.cards(s)||[],(s.customAwards||[]).map(c=>({...c,group:7,fields:[],n:0,source:c.source||'个人规则',why:tiers[c.tier][4]})));
const byCode=(xs,key)=>xs.find(x=>x.id===key);
// 同类共用纹章轮廓，独立的小图案标识具体门槛。
const signs=[
 marks[0],
 'M12 2l3 6 6 1-4.6 4.4 1 6.2L12 17l-5.4 2.6 1-6.2L3 9l6-1zM9 11l2 2 4-4',
 'M5 12h14l-2 4H7zM8 17l1 4h6l1-4M10 11V8q0-2-3-2M6 6h2M14 7l4-3m-3 5 6-1M5 20h14',
 'M4 19c2-9 4-12 15-16C18 14 12 18 4 19Zm-1 2L15 9m-2-1-1 4h4M11 21h10',
 'M3 8h18v12H3zM4 8l13-5 2 5M21 12h-5a2 2 0 0 0 0 4h5m-5-2h.5',
 'M3 20h18M5 17v-5h3v5m3 0V9h3v8m3 0V5h3v12M3 8l7-5 4 1',
 marks[1],
 'M12 2l2 8 7 4-8-1-1 9-2-9-8 1 8-4zM6 17q2 3 4 3m5 0 4-3',
 marks[2],
 'M4 5h7v6H4zM4 13h7v6H4zM13 13h7v6h-7zM12 8l2 2 6-6',
 'M20 7v5h-5m5 0A8 8 0 0 0 5 8M4 17v-5h5m-5 0a8 8 0 0 0 15 4M9 11l2 2 4-4',
 'M3 5h13l4 3-4 3H3zM5 14h15v5H5l-3-2.5zM12 2v3m0 6v3m0 5v3',
 marks[3],
 marks[4],
 'M3 11h4l3 3h6q1 2-1 3h-5m6 0 4-4q2-1.5 2 1l-5 6H6l-3-2M11 5q-4-5-5 0 0 2 5 5 6-4 5-6-2-4-5 1',
 'M3 5h14v6H3zM8 5V3h5v2M10 11v4H5v3m5-3h9v3M3 18h4v3H3zm14 0h4v3h-4z',
 marks[6],
 'M2 8l10-5 10 5-10 5zM5 10v6q7 6 14 0v-6m3-2v9',
 'M12 2q-3 2-3 5t-3 1Q4 16 12 16q8-1 4-10-1 5-4 5 2-5 0-9M9 18h6m-5 3h4',
 'M3 12q0-7 5-7t8 7q4 6 6 0M21 12q0-7-5-7t-8 7q-4 6-6 0M7 20l5-3 5 3',
 'M3 18l6-7 4 3 8-10m-7 1 7-1v7M3 21h18',
 'M12 2l7 3 3 7-3 7-7 3-7-3-3-7 3-7zM12 2v20M2 12h20M5 5l14 14M5 19 19 5',
 'M4 20V8h16v12zM3 8l9-5 9 5M8 8v5l4-3 4 3V8m-7 9h6',
 'M3 8q9 4 18 0l-3 9q-6 3-12 0zM8 9q4-8 8 0M9 14h6M3 20h18',
 'M12 2l10 18H2zM12 2v12L2 20m10-6 10 6M9 8l6 0',
 'M12 2l8 5v10l-8 5-8-5V7zM12 2v9l8 6M4 7l8 4 8-4M4 17l8-6v11',
 'M4 5h16v15H4zM8 3v4m8-4v4M4 10h16M8 15l3 2 5-5',
 'M3 12a9 9 0 1 0 2-6L2 9m0-5v5h5m0 3 3 3 6-6',
 'M2 15q3-3 6 0t6 0 7 0M2 19q3-3 6 0t6 0 7 0M4 12l6-5 4 5m-4-5 4-4 5 1M18 10a2 2 0 1 0 0-.1',
 'M3 13l3-8h12l3 8v6H3zM3 13h18M6 16h3m6 0h3M5 20v1m14-1v1',
 marks[7],
 'M3 4h18v13H3zM7 21h10m-5-4v4M6 11l4 3 7-7'
].map(s=>s.startsWith('<')?s:'<path d="'+s+'"/>');

const marker=(i,t,n=0)=>'<span class="hn-medal" style="--grade:'+colors[t]+'"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.35">'+(signs[n-1]||marks[i])+'</svg></span>';
function takeSkills(xs,key='currentRank'){
 const groups=new Map();
 for(const x of xs){const k=norm(x.group||x.name),r=x[key]??(x.review?0:x.rank);if(!groups.has(k)||groups.get(k).r<r)groups.set(k,{...x,r})}
 return [...groups.values()].sort((a,b)=>b.r-a.r)
}
// Project measurements onto today's protocol, keeping the original item/version
// on each receipt for later corrections. Match the END-05 alias in Attr29.summarize.
const progressProtocol=x=>Attr29.effective(x.itemId)==='END-05'?'base06':x.protocolKey;
const progressKey=x=>Attr29.effective(x.itemId)+'|'+progressProtocol(x);
function context(s){
 const a=Assess.summary(s), allHistory=Assess.history?.(s)||[], hist=allHistory.filter(x=>x.calibrated&&Number.isFinite(x.score)), list=takeSkills(a.skills);
 const days=unique(Quest.swimDays?.(s)||[]).filter(validDay).sort();
 const streak=Quest.streak?.(s)||{weeks:0,passed:false};
 // Compare actual performance under one protocol. Credential tiers and special
 // citations describe evidence quality and never count as an improvement.
 const records=new Map();
 for(const x of hist){
   if(!Number.isFinite(x.progressScore))continue;
   const key=progressKey(x);
   if(!records.has(key))records.set(key,new Map());
   records.get(key).set(x.date,x)
 }
 let lift=[],max=-Infinity;
 for(const dates of records.values()){
   const [base,...later]=dates.values(),g=[base];
   const definition=LIB.attrs.items.find(t=>t.id===base.itemId);
   if(!definition)continue;
   const sources=new Set([base.sourceId].filter(Boolean)),tags=new Set([norm(base.eventTag)].filter(Boolean));
   for(const x of later){
    const tag=norm(x.eventTag);
    if(x.sourceId&&sources.has(x.sourceId)||tag&&tags.has(tag))continue;
    if((definition.better==='lower'?x.value>=base.value:x.value<=base.value)||x.progressScore-base.progressScore<10-1e-8)continue;
    g.push(x);if(x.sourceId)sources.add(x.sourceId);if(tag)tags.add(tag);
    if(g.length===3)break
   }
   const weight=g.length*200+g.at(-1).progressScore-base.progressScore;
   if(weight>max){max=weight;lift=g}
 }
 const main8=a.attrs.filter(x=>['STR','AGI','END','FLX','INT','MEM','PER','REA'].includes(x.code));
 const rank=name=>{const row=a.skills.find(x=>x.name===name);return row?.currentRank??(row&&!row.review?row.rank:0)};
 return {a,hist,allHistory,days,streak,lift,list,rank,main8,s}
}
const generatedAttr=c=>typeof c?.source==='string'&&c.source.startsWith('属性 · ')?c.source.slice(5):'';
function linked(c,ctx){
 if(c.milestone)return Rank.linkMilestone(ctx.s,c);
 const {days,streak,lift,list,rank,main8}=ctx;
 const swimmers=['游泳','驾驶','攀岩'],gr=swimmers.map(rank);
 let msg='',ready=false,values=[],fixed=[],refs={};
 if(generatedAttr(c))refs.attr=generatedAttr(c);
 const scores=xs=>xs.map(x=>[x.id,x.score,x.date,x.itemId,x.version]);
 switch(c.n){
 case 21:
   values=lift.map(x=>x.progressScore); fixed=[0,1,2];
   msg=lift.length?lift[0].name+' · 实测 '+lift.map(v=>v.value).join(' → ')+' '+lift[0].unit+' · 同法换算 '+values.map(v=>Attr29.shown(v)).join(' → ')+' 分':'等待正式基准与两次异日复测';
   refs.scores=lift.map(x=>[x.id,x.progressScore,x.date,x.itemId,x.version]);
   if(lift.length){refs.attr=Attr29.effective(lift[0].itemId).split('-')[0];refs.progressProtocol=progressProtocol(lift[0])}
   break;
 case 22:{
   const count=main8.filter(x=>x.level>=2&&x.count>=1).length;
   const used=main8.flatMap(x=>x.ids||[]);
   const assessed=main8.filter(x=>x.count>0&&Number.isFinite(x.score));
   values=assessed.length===8?[Math.min(...assessed.map(x=>x.score)),Math.min(...assessed.map(x=>x.count))]:[];
   fixed=[0,1];msg=assessed.length?'八项属性 · '+count+' 项达标'+(assessed.length<8?' · '+(8-assessed.length)+' 项未测':''):'八项属性待测';
   refs.scores=scores(ctx.hist.filter(x=>used.includes(x.id))); break
 }
 case 25: values=gr;fixed=[0,1,2];msg=swimmers.map((x,i)=>x+' '+levelNames[gr[i]]).join(' · ');break;
 case 26: values=[list.filter(x=>x.r>=4).length,list.filter(x=>x.r>=3).length];fixed=[0,1];msg=list.some(x=>x.r)?'四阶及以上 '+values[0]+' 项 · 三阶及以上 '+values[1]+' 项':'等待技能定阶';break;
 case 27: values=[streak.weeks,streak.passed?1:0];msg='近 12 周 · '+streak.weeks+' 周满足频次'+(streak.passed?' · 已验收':' · 验收待核');break;
 case 29: values=[gr[0],days.length];fixed=[0,1];msg='游泳 '+levelNames[gr[0]]+' · 千米 '+days.length+'/3 天';refs.days=days;break;
 case 30: case 31:{const k=c.n-29;values=[gr[k]];fixed=[0];msg=swimmers[k]+' '+levelNames[gr[k]]+' · 需核对不同场景';break}
 case 32:values=[list[0]?.r||0];fixed=[0];msg='需核对新技能、预算与交付结果';break;
 }
 if(c.test&&values.length===c.fields.length)ready=!!c.test(values);
 return {msg,values,fixed,ready,refs}
}
// 申领和回看使用达成日已有的证明，不能用后来才通过的技能补齐历史条件。
function skillsAt(ctx,date){
 const proofs=new Map(ctx.s.skills.map(x=>[x.id,x.proof]));
 const rows=ctx.a.skills.map(x=>{
  let rank=x.currentRank;
  for(const [key,v] of Object.entries(proofs.get(x.id)||{})){
   if(v?.pass&&v.date>date)rank=Math.min(rank,Number(key.split('.').at(-2))-1)
  }
  return {...x,currentRank:rank}
 });
 return {rank:name=>rows.find(x=>x.name===name)?.currentRank||0,list:takeSkills(rows)}
}
function streakAt(s,id,date){
 const tasks=s.tasks.filter(t=>!t.legacy&&(id===true||t.id===id)).map(t=>{
  const latest=new Map(t.reviews.map(r=>[r.key,r]));
  // 保留原达成日。后来只补写目标和收益不影响验收，撤销交付则不能沿用旧结论。
  const reviews=t.reviews.filter(r=>{
   const current=latest.get(r.key);
   return r.date<=date&&current.task==='达成'&&!current.stale
  });
  return {...t,events:t.events.filter(e=>e.date<=date),reviews}
 });
 return Quest.streak({...s,tasks})
}
// 保留已获荣誉，来源更正时先转交复核。正常状态变化不会自动收回。
function needsReview(x,ctx){
 if(x.refs?.milestone)return !Rank.linkMilestone(ctx.s,{milestone:x.refs.milestone},x.date).ready;
 if(x.sourceId&&(!/^(action|fact|review|note):/.test(x.sourceId)||window.Rank?.stale(ctx.s,x)))return true;
 if(x.imported)return false;const ref=x.refs||{};
 if(x.cardId==='a21'&&ref.scores?.length){
  const [first]=ref.scores;
  const used=ref.scores.map(([id])=>ctx.allHistory.find(y=>y.id===id));
  if(!used[0])return true;
  const key=progressKey(used[0]);
  if(ref.progressProtocol&&ref.progressProtocol!==progressProtocol(used[0])&&ref.progressProtocol!==used[0].protocolKey)return true;
  if(ctx.hist.some(y=>y.date<first[2]&&progressKey(y)===key&&Number.isFinite(y.progressScore)))return true;
  if(first[4]!=='0.1'||ref.progressProtocol){
   if(used.length!==3||used.some(y=>!y?.calibrated||progressKey(y)!==key||!Number.isFinite(y.progressScore)))return true;
   if(new Set(used.map(y=>y.date)).size!==3||!batch[20].test(used.map(y=>y.progressScore)))return true;
   const test=LIB.attrs.items.find(t=>t.id===first[3]);
   if(!test||used.slice(1).some(y=>y.date<=first[2]||(test.better==='lower'?y.value>=used[0].value:y.value<=used[0].value)))return true;
   for(const values of [used.map(y=>y.sourceId),used.map(y=>norm(y.eventTag))]){
    const fields=values.filter(Boolean);
    if(new Set(fields).size!==fields.length)return true
   }
  }
 }
 // Use the value at issuance for older medals. A voided or replaced source still requires review.
 if(ref.scores?.some(([id,v,date,it,ver])=>{
   const rec=ctx.allHistory.find(r=>r.id===id&&r.date===date&&r.itemId===it&&r.version===ver);
   if(!rec)return true;
   const comparison=x.cardId==='a21'&&ref.progressProtocol?rec.progressScore:rec.score;
   if(rec.calibrated&&Number.isFinite(comparison)&&Math.abs(comparison-v)<1e-7)return false;
   const raw=ver==='0.1'?ctx.s.attrs.find(r=>r.id===id):null;
   return !Number.isFinite(raw?.score)||Math.abs(raw.score-v)>=1e-7
 }))return true;
 if(x.cardId==='a25'||x.cardId==='a26'||ref.skill){
  const {rank,list}=skillsAt(ctx,x.date);
  if(x.cardId==='a25'&&!batch[24].test(['游泳','驾驶','攀岩'].map(rank)))return true;
  if(x.cardId==='a26'&&!batch[25].test([list.filter(z=>z.r>=4).length,list.filter(z=>z.r>=3).length]))return true;
  if(ref.skill&&rank(ref.skill)<2)return true
 }
 if(x.cardId==='a29'&&unique([...ctx.days,...(ref.extra||[])]).filter(d=>d<=x.date).length<3)return true;
 if(ref.streak&&!streakAt(ctx.s,ref.streak,x.date).passed)return true;
 return false
}
function ledger(s,ctx=context(s)){
 const cards=new Map(all(s).map(c=>[c.id,c]));
 const best=new Map(),events=(s.awards||[]).filter(x=>!x.void).map(x=>{
  const card=cards.get(x.cardId),attr=generatedAttr(card);
  return {...x,...(attr?{refs:{...x.refs,attr}}:{}),collectionOnly:!canAssess(card,x.refs||{}),review:needsReview(x,ctx)}
 });
 for(const x of events){
   const k=norm(x.series),old=best.get(k);
   if(!old||old.tier<x.tier)best.set(k,x)
 }
 const awards=[...best.values()];
 return {events,awards,points:awards.reduce((m,x)=>m+pts(x.tier),0),count:awards.length,review:events.filter(x=>x.review).length,
 bySeries:n=>best.get(norm(n)),stored:c=>events.find(x=>x.cardId===c.id)}
}
function summary(s=S){
 const ctx=context(s),l=ledger(s,ctx),idx=s.realm||0;
 const pending=batch.concat(window.Rank?.cards(s)||[]).filter(c=>(l.bySeries(c.series)?.tier??-1)<c.tier&&linked(c,ctx).ready).length;
 const position=s.tier&&window.Rank?Rank.levelInfo(s,ctx.a,l):null;
 const worn=byCode(s.titles||[],s.equipped);
 return {points:l.points,count:l.count,awards:l.awards,review:l.review,pending,
  title:worn&&!titleStale(worn,l,ctx)?worn.name:'',realm:position?(position.pending?'待评定':position.name):realmNames[idx],next:position?position.gap:idx===5?'保持自主与从容':realmNames[idx+1]+' · '+matrix[idx+1].intro}
}
function titleStale(x,l,ctx){
 return x.award&&!l.events.some(v=>v.id===x.award&&!v.review)||x.type==='技能'&&x.source&&!ctx.a.skills.some(y=>y.id===x.source&&y.currentRank>=2)||x.type==='属性'&&x.source&&!ctx.a.attrs.some(y=>y.code===x.source&&y.level>=3&&y.count>=1)
}
function sync(d){
 if(d.equipped&&!byCode(d.titles||[],d.equipped))d.equipped='';
}
const mount=(html,action)=>{
 const root=document.querySelector('#content'); root.innerHTML='<div class="hn stack">'+html+'</div>';
 const m=root.firstElementChild;
 m.addEventListener('click',ev=>{const b=ev.target.closest('button[data-h]');if(b)action?.(b.dataset.h,b.dataset.key,b)});
 const sheet=document.querySelector('.sheet');if(sheet)sheet.scrollTop=0;
 return q=>m.querySelector(q)
};
const button=(k,t,id='',cl='act')=>'<button type="button" class="'+cl+'" data-h="'+esc(k)+'" '+(['existing','gen','tab','up','contribute','make','skill'].includes(k)?'data-leave-form ':'')+'data-key="'+esc(id)+'">'+t+'</button>';
const go=(p,t=p)=>'<button type="button" class="act" data-panel="'+p+'">'+t+'</button>';
const fold=(label,html)=>'<details class="hn-fold"><summary>'+label+'</summary><div class="stack">'+html+'</div></details>';
function head(k,name,msg,kind=''){
 return '<section class="hn-head '+kind+'"><small>'+esc(k)+'</small><h3>'+esc(name)+'</h3><p>'+esc(msg)+'</p></section>'
}
const check=(name,text,ok=false)=>'<label class="hn-check"><input type="checkbox" name="'+name+'" '+(ok?'checked':'')+'><span>'+text+'</span></label>';
function grades(){
 const examples=[3,5,18,25].map(k=>batch[k].name+'。'+batch[k].standard);
 examples.push('在有公开选拔和成绩的全国最高组比赛中夺冠，可查到正式赛果。','首次突破一项公认的世界纪录极限，经独立核实，且新方法在多地复现并长期沿用。');
 return tiers.map(([name,points,,,label,detail],i)=>({name,points,label,detail,example:examples[i]}))
}
function explanation(){
 return fold('成就怎么评？看六档品质、分值与实例',
  '<p>先核对你做了什么、难在哪里、结果由谁验收。同一成果只计一次，同一系列只取最高档。普通升优秀补 2 分，优秀升稀有补 4 分。</p>'+
  grades().map((r,i)=>'<div class="hn-grade-example"><div>'+tierTag(i)+'<b>'+esc(r.label)+'</b></div><p>'+esc(r.detail)+'</p><p class="hn-rule">举例　'+esc(r.example)+'</p></div>').join('')+
  '<p class="muted">成就分用于收藏，不直接折算战力。现实成就分十层。用代表作核对个人贡献和实际结果，层次与徽章品质分别评定。</p>'+Reference.link('成就','查看成就标准'))
}
const pad=n=>String(n).padStart(2,'0');
function achievementsPage(filter='全部',q='',quality='',scroll=0){
 const ctx=context(S),l=ledger(S,ctx),candidates=all(S),cards=candidates.map(c=>({...c,...linked(c,ctx),earned:l.stored(c),prior:l.bySeries(c.series)}));
 for(const c of cards)c.ready=c.ready&&(c.prior?.tier??-1)<c.tier;
 const available=cards.filter(x=>x.ready).length,map=evidenceIndex(S);
 for(const c of cards)if(c.earned)c.reality=awardState(c,c.earned,map);

 const past=typeof S.profile?.past==='string'?S.profile.past.trim():'';
 let f=filter;
 const $=mount(head('成 就 图 鉴',l.points+' 成就分','已点亮 '+l.count+' 个系列　·　'+available+' 项可确认　·　'+map.verified.size+' 项实绩'+(l.review?'　·　'+l.review+' 项待复核':''))+
 '<div class="pg25-toolbar" id="hn-actions05"></div><div class="ax23-folds">'+explanation()+(past?fold('过往经历 · 对照成就手动核对','<p class="hn-past">'+esc(past)+'</p><p class="muted">这些是档案中的自述。请在下方查找对应成就，核对条件和证据后亲自确认。仅记录经历不会授予成就或积分。</p>'):'')+
 '</div><div class="row hn-bar"><label class="hn-search"><input id="hn-search" type="search" aria-label="搜索成就" placeholder="查找名称、能力或经历" value="'+esc(q)+'" maxlength="80"></label><select id="ax23-quality" aria-label="成就品质"><option value="">全部品质</option>'+tiers.map(([name])=>'<option'+(quality===name?' selected':'')+'>'+name+'</option>').join('')+'</select></div>'+
 '<div class="tabs hn-tabs hn-tabs05">'+['全部','人生','联动','已获','实绩','待核','个人'].map(t=>button('filter',t,t,'hn-tab')).join('')+'</div>'+
 '<div class="row ax23-count"><span class="muted" role="status" id="ax23-count"></span></div><div class="hn-cards" id="hn-list"></div>',
 (a,k)=>{
  const state=[f,q,quality,document.querySelector('.sheet').scrollTop],back=()=>achievementsPage(...state);
  if(a==='new')create({},back);
  if(a==='gen')generator('',back);
  if(a==='filter'){f=k;draw()}
  if(a==='work'&&map.works.some(v=>v.id===k)){openPanel('境界');Rank.edit({id:k},()=>{openPanel('成就');back()})}
  if(a==='recordWork'){openPanel('境界');Rank.edit({},()=>{openPanel('成就');back()})}
  if(a==='card')detail(k,back,state)
 });
 function showWorks(){
  const term=norm(q);
  const works=map.works.filter(v=>!term||norm([v.title,v.text,v.field,v.date,v.own].join(' ')).includes(term)).sort((a,b)=>
    (map.verified.get(b.id)?.index??-1)-(map.verified.get(a.id)?.index??-1)||b.date.localeCompare(a.date));
  $('#ax23-count').textContent=term?'找到 '+works.length+' 项实绩':'已核 '+map.verified.size+' 项实绩　·　四境起需要相应实绩';
  $('#hn-list').innerHTML=works.map(v=>{
    const item=map.verified.get(v.id);
    const title=item?layerText(item.index):'待核原始依据';
    const medal=l.events.find(x=>map.find(x)?.id===v.id);
    const extra=medal?'关联成就 · '+medal.name:'独立代表作';
    return button('work','<span class="hn-tileinfo"><small>'+esc(v.date+' · '+v.field)+'</small><b>'+esc(v.title)+'</b>'+
       '<strong class="hn-rank05">'+esc(title)+'</strong><small>'+esc(extra)+'</small></span><span aria-hidden="true">›</span>',v.id,'hn-tile hn-work05'+(item?' is-owned':' is-ready'))
  }).join('')||'<p class="muted">'+(term?'没有匹配的代表作。':'还没有代表作。可以先记录一次独立交付，写下你负责的部分和验收结果。')+'</p>'
 }
 function draw(){
  for(const b of $('.hn-tabs').children){b.classList.toggle('active',b.dataset.key===f);b.setAttribute('aria-pressed',String(b.dataset.key===f))}
  const works=f==='实绩';
  const toolbar=$('#hn-actions05');
  if(toolbar.dataset.mode!==String(works)){
   toolbar.dataset.mode=String(works);
   toolbar.innerHTML='<div class="pg25-primary">'+(works?button('recordWork','＋ 登记代表作','','act chosen')+go('境界','查看十境图鉴'):button('new','＋ 评定新成就','','act chosen')+button('gen','生成配套成就'))+
    '</div><div class="pg25-links">'+(works?go('战力','战力明细 ›')+Reference.link('成就','实绩标准'):go('称号','称号收藏 ›')+go('里程碑','资源里程碑 ›'))+'</div>';
   $('.ax23-folds').hidden=works
  }
  $('#ax23-quality').hidden=works;
  $('#hn-search').closest('.hn-bar').classList.toggle('is-works05',works);
  $('#hn-search').setAttribute('aria-label',works?'搜索代表作':'搜索成就');
  $('#hn-search').placeholder=works?'查找代表作、领域或日期':'查找名称、能力或经历';
  if(works){showWorks();return}
  const visible=cards.filter(c=>({'全部':true,人生:c.n&&c.n<=20,联动:c.n>20,已获:!!c.earned,待核:c.ready||c.earned?.review,个人:!c.n}[f])&&(!quality||grade(c.tier)===quality)&&(!q.trim()||norm([c.n,c.name,c.series,c.standard,c.source,groups[c.group],grade(c.tier)].join('')).includes(norm(q))));
  $('#ax23-count').textContent='共 '+visible.length+' 项成就';
  const order=c=>c.earned?.review?0:c.ready?1:c.n===29&&ctx.days.length&&!c.earned?2:3;
  $('#hn-list').innerHTML=visible.sort((a,b)=>order(a)-order(b)).map(c=>{
    const state=c.earned?.review?'待复核':c.earned?'已获':c.ready?'可确认':c.prior?.tier>=c.tier?'已覆盖':'';
    return button('card',marker(c.group,c.tier,c.n)+'<span class="hn-tileinfo"><small>'+esc(c.n?pad(c.n)+'　'+groups[c.group]:'个人　'+c.source)+'</small><b>'+esc(c.name)+'</b><span class="hn-tileline">'+tierTag(c.tier)+'<em>'+state+'</em></span>'+(c.reality?'<small class="hn-rank05">'+esc(c.reality.index==null?c.reality.label:'实绩 · '+c.reality.label)+'</small>':'')+'<small class="ax23-condition">'+esc(c.standard)+'</small>'+(c.msg&&!c.earned?'<small>'+esc(c.msg)+'</small>':'')+'</span>',c.id,'hn-tile'+(c.earned?' is-owned':'')+(c.ready||c.earned?.review?' is-ready':''))
  }).join('')||'<p class="muted">暂无符合条件的成就。</p>'
 }
 $('#ax23-quality').onchange=e=>{quality=e.target.value;draw()};
 $('#hn-search').oninput=e=>{q=e.target.value;draw()};draw();
 if(scroll)document.querySelector('.sheet').scrollTop=scroll
}
const area=(id,label,placeholder='',value='')=>'<label>'+label+'<textarea name="'+id+'" rows="3" maxlength="800" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></label>';
const dateField=()=>'<label>达成日期<input type="date" name="date" max="'+today()+'" value="'+today()+'"></label>';
const selected=(a,b)=>a===b?' selected':'';
function fieldHtml(f,i,link,ctx){
 const id='value'+i,v=link.values[i]??'',locked=link.fixed.includes(i);
 if(f[1]==='yes')return check(id,esc(f[0]),!!v);
 if(f[1]==='rank'){
   if(f[0]==='新技能最终等级')return '<label>新技能<select name="skill"><option value="">选择已核技能</option>'+ctx.a.skills.filter(x=>(x.currentRank??x.rank)>=2).map(x=>'<option value="'+esc(x.name)+'">'+esc(x.name)+' · '+levelNames[x.currentRank??x.rank]+'</option>').join('')+'</select></label>';
   return '<p class="hn-rule">'+esc(f[0])+'　<b>'+levelNames[v]+'</b></p>';
 }
 if(locked)return '';
 return '<label>'+esc(f[0])+'<input type="number" name="'+id+'" min="'+f[2]+'" max="'+f[3]+'" step="'+f[4]+'" value="'+v+'"></label>'
}
// Collection and real-world evidence are projected independently. A medal can
// point to its original fact, but neither quality nor points imply a level.
function canAssess(c,refs={}){
 if(!c||c.milestone||c.n>=21&&c.n<=32||generatedAttr(c))return false;
 // 旧档品质变过时会生成同名自定义卡，仍沿用原卡的用途。
 if(c.source==='旧档迁入'&&batch.slice(20,32).concat(window.Rank?.cards()||[]).some(v=>norm(v.name)===norm(c.name)))return false;
 return !refs.attr&&!refs.scores&&!refs.skill&&!refs.groups&&!refs.milestone
}
const layerText=i=>['一','二','三','四','五','六','七','八','九','十'][i]+'层 · '+Rank.levels[i].label;
function evidenceIndex(s){
 const verified=new Map((window.Rank?.evidence?.(s)||[]).map(p=>[p.id,p]));
 const works=(s.proofs||[]).filter(p=>!p.void),bySource=new Map(works.filter(p=>p.sourceId).map(p=>[p.sourceId,p]));
 const find=a=>bySource.get('award:'+a.id)||a.sourceId&&bySource.get(a.sourceId)||null;
 return {works,verified,find}
}
function awardState(c,a,map){
 const allowed=canAssess(c,a?.refs);
 const raw=a&&map.find(a),verified=raw&&map.verified.get(raw.id);
 const index=a&&!a.review&&allowed&&verified?verified.index:null;
 const status=!allowed?'仅收藏':a?.review||raw&&!verified?'待复核':verified?'已核实绩':'未定层';
 return {index,label:index==null?status:layerText(index),status,proofId:allowed&&raw?raw.id:null}
}
function reality(s,awardId){
 const event=ledger(s).events.find(a=>a.id===awardId);
 if(!event)return null;
 const card=all(s).find(c=>c.id===event.cardId);
 return card?awardState(card,event,evidenceIndex(s)):null
}
function evidencePath(c,entry,link){
 const refs=entry?.refs||link.refs||{},group=c.n,personal=canAssess(c,refs);
 const state=awardState(c,entry,evidenceIndex(S)),work=state.proofId&&(S.proofs||[]).find(p=>p.id===state.proofId);
 const guide=c.milestone||[23,24].includes(group)?'这枚徽章记录资源里程碑。财富按本人净资产单独核算。要核对经营成果，请提供经营决策和实际效果。':
  [21,22].includes(group)||refs.attr?'成绩进入属性评估。徽章记录个人突破或均衡发展，复验成绩不会自动认定实绩层次。':
  [27,28].includes(group)?'任务次数用于衡量执行情况。若有独立交付和验收结果，可在成果联动中选取原始记录。':
  !personal?'通过技能考核可提升专业实力。若另有个人作品、比赛或交付成果，可凭原始记录单独核对。':
  state.index!=null?'来自已核代表作。前三境按战力认定，四境起还需本人实绩。':
  entry?.review?'请先核对这项成就的原始依据，再评定实绩。':work?'关联代表作仍缺少有效依据，请核对来源及达标条件。':
  entry?'核对本人贡献、验收和实际改变后，再评定这项成果支持的层次。':'解锁后可用原始成果核对现实影响。品质和实绩层次分别评定。';
 let originals='';
 if(refs.scores?.length){
  const history=new Map(Assess.history(S).map(x=>[x.id,x]));
  const entries=refs.scores.map(([id,v,date,item])=>{
   const source=history.get(id);
   const label=source?source.name+' · '+source.value+' '+source.unit+' · '+source.status+' · '+source.source:item+' · 原记录已变动';
   return '<p>'+esc(date+'　'+label)+'</p>'
  }).join('');
  originals=fold('原始成绩 · '+refs.scores.length+' 条',entries)
 }
 const available=entry&&personal&&!entry.review&&!work?(S.proofs||[]).filter(v=>!v.void&&!v.sourceId):[];
 const attach=available.length?fold('这件事已有代表作？','<p class="muted">选择记录后核对个人贡献与达成日期，保存时才会建立关联，原来的代表作只保留一份。</p><label>已有代表作<select id="hn-attach">'+available.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.date+' · '+p.title)+'</option>').join('')+'</select></label>'+button('attach','核对并关联现有记录')):'';
 const title=state.index==null?(personal&&!entry?'解锁后可核对':state.label):state.label;
 const status=work?'<p class="hn-rule">关联实绩　'+esc(work.title)+(state.index!=null&&work.index!==state.index?' · 按已核实的层次显示':'')+'</p>':'';
 return '<section class="card stack hn-real"><div class="row"><h4>现实成就</h4><b>'+esc(title)+'</b></div>'+status+
  '<p>'+guide+'</p>'+originals+'<p class="muted">成就分计入收藏，不直接增加战力。</p><div class="actions">'+
  (entry&&!entry.review&&personal?button('contribute',work?'核对关联实绩':'用原始成果评定','','act chosen'):'')+
  (state.index!=null?button('gate','查看对应境界',String(state.index)):'')+
  go('战力','查看计分依据')+'</div>'+attach+'</section>'
}
function detail(id,back=()=>achievementsPage(),list=null){
 const c=byCode(all(S),id);
 if(!c){back();return}
 const ctx=context(S),l=ledger(S,ctx),entry=l.stored(c),prior=l.bySeries(c.series),link=linked(c,ctx);
 const old=prior?pts(prior.tier):0,delta=Math.max(0,pts(c.tier)-old);
 const panel=c.milestone?'资源':[21,22].includes(c.n)||generatedAttr(c)?'属性':[23,24].includes(c.n)?'资源':[25,26,30,31,32].includes(c.n)?'技能':c.n===29&&ctx.rank('游泳')<2?'技能':[27,28,29].includes(c.n)?'任务':'';
 const missing=c.milestone&&!link.ready||[21,22,25,26].includes(c.n)&&!link.ready||[29,30,31].includes(c.n)&&link.values[0]<2||c.n===32&&!ctx.list.some(x=>x.r>=2);
 const claimable=!entry&&delta>0&&!missing;
 const details='<div class="hn-banner">'+marker(c.group,c.tier,c.n)+'<div>'+tierTag(c.tier)+'<h3>'+esc(c.name)+'</h3><p>'+esc(c.source)+' · '+esc(c.series)+'系列</p></div></div>'+
 '<div class="card stack"><p>'+esc(c.standard)+'</p><p class="muted">'+esc(c.proof)+'</p>'+(link.msg?'<p class="hn-rule">'+esc(link.msg)+'</p>':'')+(c.n===29&&ctx.days.length?'<p class="muted">泳程日期　'+ctx.days.join('、')+'</p>':'')+
 '<p class="hn-rule">系列已计 '+old+' 分　·　'+(entry?'已获此档':!delta?'已由同档或高档覆盖':'本次可得 +'+delta)+' </p></div>';
 let form='';
 if(entry){
  form='<div class="card stack"><h4>'+(entry.review?'原依据有变动，请复核':'已点亮　'+esc(entry.date))+'</h4><p>'+esc(entry.evidence)+'</p>'+
  (entry.review?'<p>荣誉与分值暂时保留，复核前不会用于新的突破。若当时确实达成，请补回有效证据。若误授，请说明原因并更正。</p>':'')+
  fold('更正误授',area('reason','更正原因','仅更正误录、重复或原本不达标的记录')+button('void','查看更正影响'))+'</div>';
 }else if(claimable){
  const defaultText=c.sourceId&&window.Flow?.source(S,c.sourceId)?.text|| (link.ready?c.name+' · '+link.msg+(c.n===29?'，泳程记录 '+ctx.days.join('、'):''):'');
  form='<form class="card stack" id="hn-award"><h4>核对成果</h4>'+c.fields.map((f,i)=>fieldHtml(f,i,link,ctx)).join('')+
   (c.n===29?area('extra','补录泳程日期（可选）','年-月-日，多个日期用空格分隔。请在下方写明记录来源。'):'')+
   (c.milestone?dateField().replace('value="'+today()+'"','value="'+(link.refs.first||today())+'"'):dateField())+area('evidence','贡献、难点与结果依据','写下你做了什么、跨过的门槛，以及核对结果的方式',defaultText)+
   (c.tier>=3&&c.n!==26?area('external','独立证明','独立评审、公开记录或采用机构可查的证据摘要'):'')+
   check('accept','确由本人达成，符合完整条件，已核对同一成果未重复计分')+
   '<button class="act chosen" type="submit">确认解锁　+'+delta+' 分</button></form>'
 }else if(missing)form='<p class="muted">还缺对应的正式记录。先补齐依据，再回来确认解锁。</p>';
 const restore=entry?.review&&entry.sourceId&&!Rank.stale(S,{sourceId:entry.sourceId})&&Flow.source(S,entry.sourceId);
 if(restore&&!restore.stale)form+='<section class="card stack"><h4>更正后的关联记录</h4><p>'+esc(restore.text)+'</p>'+area('amend','更新后的成就依据','请重新说明核验结果',restore.text)+button('recheck','核实并恢复关联')+'</section>';
 form+=evidencePath(c,entry,link);
 const skill=panel==='技能'&&Assess.library().find(v=>v.name===({29:'游泳',30:'驾驶',31:'攀岩'})[c.n]);
 const $=mount('<div class="row">'+button('back',list?'‹ 返回图鉴':'查看全部成就')+(skill?button('skill','查看'+esc(skill.name)+' ›'):panel?go(panel,'查看'+panel+' ›'):'')+'</div>'+details+form+
  fold('判定理由','<p>'+esc(c.why)+'</p>')+
  (prior&&prior.tier<5?button('up','另拟更高档标准'):''),
  (a,k)=>{
   if(a==='back')back();
   if(a==='recheck'&&restore&&!restore.stale){
    const updated=$('[name=amend]').value.trim();
    if(!norm(updated)||l.events.some(x=>x.id!==entry.id&&norm(x.evidence)===norm(updated)))return notice('请填写一份独立的成就依据。');
    if(restore.date>entry.date)return notice('原始记录晚于成就日期。请先核对日期，或更正误授后重新申报。');
    if(!confirm('已重新核实本人贡献和达标条件？保留原成就，不重复记分。'))return;
    if(commit('复核成就 · '+c.name,d=>{
     const x=byCode(d.awards,entry.id);
     x.evidence=updated;x.sourceVersion=restore.version;
     // 即使沿用原摘要，已关联的代表作也须重新核对这次更正。
     x.reviewVersion=(x.reviewVersion||0)+1
    },updated))detail(id,back,list)
   }
   if(a==='skill'&&skill){openPanel('技能');Assess.skillDetail(skill.id)}
   if(a==='attach'&&entry&&!entry.review&&canAssess(c,entry.refs)){
     const id=$('#hn-attach')?.value;
     if(!id||!(S.proofs||[]).some(v=>v.id===id&&!v.void&&!v.sourceId)||evidenceIndex(S).find(entry))return notice('关联记录有变化，请重新核对。');
     openPanel('境界');Rank.edit({id,sourceId:'award:'+entry.id})
   }
   if(a==='gate'){openPanel('境界');Rank.preview(+k)}
   if(a==='contribute'&&entry&&!entry.review&&canAssess(c,entry.refs)){
     const sourceId='award:'+entry.id,existing=evidenceIndex(S).find(entry);
     openPanel('境界');Rank.edit(existing?{id:existing.id}:{title:c.name,text:entry.evidence,date:entry.date,sourceId})
   }
   if(a==='up')create({series:c.series,sourceId:c.sourceId||''},()=>detail(id,back,list));
   if(a==='void'){
    const reason=$('[name=reason]').value.trim();
    if(!reason)return notice('请先填写更正原因');
    const remaining=ledger({...S,awards:S.awards.filter(x=>x.id!==entry.id)},ctx);
    const impact=l.points-remaining.points;
    if(!confirm('确认原先误授「'+c.name+'」？成就总分将由 '+l.points+' 变为 '+remaining.points+' 分。'+(impact?'同系列自动保留其余最高有效档。':'')+'相关称号需要另行核对。'))return;
    if(commit('更正误授 · '+c.name+'　−'+impact+' 分',d=>{const x=byCode(d.awards,entry.id);x.void=true;x.reason=reason;x.voidAt=today()},reason))back()
   }
  });
 page.firstElementChild.awardDetail={card:id,list};
 if(list)$('[data-h=back]').setAttribute('data-desk-back','');
 if(claimable)$('#hn-award').onsubmit=e=>{
  e.preventDefault();
  const form=new FormData(e.currentTarget),get=n=>String(form.get(n)||'').trim();
  const evidence=get('evidence'),date=get('date'),refs={...link.refs};
  const values=c.fields.map((f,i)=>{
   if(f[0]==='新技能最终等级'){refs.skill=get('skill');return ctx.rank(get('skill'))}
   if(link.fixed.includes(i))return link.values[i];
   if(f[1]==='yes')return form.has('value'+i)?1:0;
   return get('value'+i)===''?NaN:Number(get('value'+i))
  });
  if(c.n===29){
   const extras=unique(get('extra').split(/[\s,，、;；]+/).filter(Boolean));
   if(extras.some(d=>!validDay(d)||d>date))return notice('补录日期须为有效日且不晚于达成日期');
   refs.extra=extras.filter(d=>!ctx.days.includes(d));values[1]=unique([...extras,...ctx.days]).filter(d=>d<=date).length;
  }
  if([29,30,31].includes(c.n))refs.skill=['游泳','驾驶','攀岩'][c.n-29];
  if(c.n===25)refs.groups=['游泳','驾驶','攀岩'];
  if(c.n===26)refs.groups=[];
  if(c.n===27&&link.ready&&values[0]===ctx.streak.weeks)refs.streak=ctx.streak.id||true;
  if(c.test&&(!values.every(Number.isFinite)||!c.test(values)))return notice(c.fail||'请检查各项条件');
  if(!validDay(date)||date>today())return notice('请核对达成日期');
  if(refs.streak&&!streakAt(S,refs.streak,date).passed)return notice('达成日尚无这项任务的完整 12 周记录和通过验收的依据。');
  if(refs.groups||refs.skill){
    const {rank,list:ranked}=skillsAt(ctx,date),eligible=c.n===25?
      c.test(refs.groups.map(rank)):
      c.n===26?ranked.filter(x=>x.r>=3).length>=3&&ranked.some(x=>x.r>=4):
      rank(refs.skill)>=2;
    if(!eligible)return notice('达成日早于相关技能的已核记录，请先核实日期');
    if(c.n===26)refs.groups=ranked.slice(0,3).map(x=>x.group||x.name);

  }
  if(refs.scores?.some(x=>x[2]>date))return notice('达成日期不能早于所用测评');
  if(!norm(evidence)||!form.has('accept'))return notice('请补充实际依据并确认条件');
  if(form.has('external')&&!norm(get('external')))return notice('本档还需独立证明');
  if(l.events.some(x=>norm(x.evidence)===norm(evidence)))return notice('相同依据已使用。如有独立成果，请写明区别');
  if(c.milestone&&!Rank.linkMilestone(S,c,date).ready)return notice('达成日须有可核对的历史快照。');
  const roots=id=>id?[id,...(id.startsWith('review:')?Flow.source(S,id)?.related||[]:[])]:[];
  const ids=new Set(roots(c.sourceId));
  if(c.sourceId&&l.events.some(x=>norm(x.series)!==norm(c.series)&&roots(x.sourceId).some(k=>ids.has(k))))return notice('这份来源已经记入其他成就，请核对原系列。');
  if(c.sourceId&&Flow.source(S,c.sourceId)?.date>date)return notice('达成日期不能早于原始记录。');
  if(c.sourceId&&Rank.stale(S,{sourceId:c.sourceId,date}))return notice('请先核实原始记录和任务交付。');
  const event={id:uid(),sourceId:c.sourceId||'',sourceVersion:c.sourceId?Flow.source(S,c.sourceId).version:'',cardId:c.id,series:c.series,name:c.name,tier:c.tier,grade:grade(c.tier),points:pts(c.tier),evidence,date,external:get('external'),values,refs};
  if(commit('成就 · '+c.name+'　+'+delta+' 分',d=>d.awards.push(event),evidence,date)){
    detail(id,back,list);notice('解锁「'+c.name+'」　+'+delta+' 成就分')
  }
 };
}
function create(seed={},back=null){
 const cards=all(S),l=ledger(S),chips=unique(cards.map(c=>c.series));
 const $=mount('<div class="row">'+button('back',seed.series?'‹ 成就详情':back?'‹ 返回图鉴':'查看全部成就')+(seed.sourceId?'':go('联动','从已有成果中选 ›'))+'</div>'+
 '<h3>评定新成就</h3><p class="muted">先核对已有系列。相同结果只计一次，换名字或提高次数仍计入原系列。</p>'+
 '<form id="hn-create" class="stack"><div class="grid2"><label>成就名称<input name="name" maxlength="30" required value="'+esc(seed.name||'')+'" placeholder="例如 初次独立交片"></label><label>系列名<input name="series" maxlength="36" value="'+esc(seed.series||'')+'" list="hn-known" placeholder="留空则沿用成就名"></label></div>'+
 '<datalist id="hn-known">'+chips.map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist><div id="hn-similar"></div>'+
 area('standard','可核对的达成标准','做成了什么、样本数、验收门槛与本人贡献',seed.description||'')+
 area('proof','如何核对','记录、作品、交付方确认或独立评审')+
 '<div class="card stack"><h4>证据能独立支持到哪一档？</h4><label><select name="decision" aria-label="认定类型"><option value="none">只是经历，或尚缺结果</option><option value="candidate">先立标准，日后认定</option><option value="done">有个人贡献、有挑战、已完成且可核对</option></select></label><div id="hn-rubric" class="stack" hidden>'+
 tiers.map((x,i)=>'<label class="hn-check"><input type="radio" name="tier" value="'+i+'"><span>'+tierTag(i)+'<br>'+esc(x[5])+'</span></label>').join('')+'</div><p id="hn-preview" class="hn-rule"></p></div>'+
 '<button type="submit" class="act chosen">确认标准，进入核对</button></form>',(a,k)=>{
  if(a==='back')(back||achievementsPage)();
  if(a==='existing')detail(k,back||achievementsPage);
 });
 if(back)$('[data-h=back]').setAttribute('data-desk-back','');
 const f=$('#hn-create'),els=f.elements;
 function preview(){
  const name=els.namedItem('name').value.trim(),series=els.series.value.trim()||name;
  const hits=cards.filter(c=>(norm(name).length&&[c.name,c.standard].some(v=>norm(v).includes(norm(name))||norm(name).includes(norm(c.name))))||(norm(series).length&&norm(c.series)===norm(series)));
  $('#hn-similar').innerHTML=hits.length?'<p class="muted">先看相近标准</p><div class="actions">'+hits.slice(0,4).map(c=>button('existing',esc(c.name),c.id)).join('')+'</div>':'';
  const active=els.decision.value!=='none',value=els.tier.value;
  $('#hn-rubric').hidden=!active;
  const prior=l.bySeries(series),before=prior?pts(prior.tier):0;
  $('#hn-preview').textContent=!active?'暂不认定，不发分。可以等有实际结果时再核对。':!value?'选择一档，先看分差。':'系列已计 '+before+' 分。核对通过后可补 '+Math.max(0,pts(+value)-before)+' 分。';
  $('[type=submit]').disabled=!active||!value;
  $('[type=submit]').textContent=els.decision.value==='done'?'确认标准，进入核对':'保存候选标准';
 }
 f.oninput=preview;preview();
 f.onsubmit=e=>{
  e.preventDefault();const fd=new FormData(f),get=n=>String(fd.get(n)||'').trim();
  const name=get('name'),series=get('series')||name,standard=get('standard'),proof=get('proof'),tier=+get('tier');
  if(!norm(name)||!norm(series)||!norm(standard)||!norm(proof))return notice('请补充名称、达成标准和核对方法');
  if(!get('tier')||get('decision')==='none')return notice('请选择可核验的档位');
  if(cards.some(c=>norm(c.name)===norm(name)||norm(c.standard)===norm(standard)))return notice('已有同名或标准一致的成就，请回图鉴查找');
  if(cards.some(c=>norm(c.series)===norm(series)&&tier===c.tier))return notice('这个系列已经有同档标准');
  const id=uid();
  if(commit('新增成就标准 · '+name,d=>{d.customAwards.push({id,name,series,tier,standard,proof,sourceId:seed.sourceId||'',source:'个人规则',created:today()})},proof)){
   if(get('decision')==='done')detail(id);else achievementsPage('个人')
  }
 }
}
function generator(name='',back=null){
 const candidates=unique([...(name?[name]:[]),...(S.customSkills||[]).map(x=>x.name),...Assess.summary(S).skills.map(x=>x.name)]);
 const $=mount(button('back',back?'‹ 返回图鉴':'查看全部成就','','hn-link')+'<h3>生成系列草案</h3><p class="muted">三档均可直接核验。同一系列后续只补差额。名称与标准可以修改，未确认前不写入图鉴。</p>'+
 '<div class="grid2"><label>领域<select id="hn-domain"><option>技能</option><option>属性</option></select></label><label>能力名<input id="hn-cap" maxlength="16" value="'+esc(candidates[0]||'')+'" list="hn-suggest"><datalist id="hn-suggest">'+candidates.map(x=>'<option value="'+esc(x)+'"></option>').join('')+'</datalist></label></div>'+button('make','生成三档候选','','act chosen')+'<div class="stack" id="hn-drafts"></div>',a=>{
  if(a==='back')(back||achievementsPage)();
  if(a==='make')make()
 });
 if(back)$('[data-h=back]').setAttribute('data-desk-back','');
 function make(){
  const x=$('#hn-cap').value.trim(),domain=$('#hn-domain').value,skill=domain==='技能',series=x+(skill?'独立交付':'稳定突破');
  if(!norm(x))return notice('先填入能力名');
  const defs=skill?[
   ['初成','在有明确验收要求的真实场景独立运用'+x+'完成一件成果，由接收方按约定核对质量并通过。'],
   ['如约','在 3 个不同日期独立运用'+x+'交付 3 件不同成果，均通过事前约定的质量标准。'],
   ['应变','在两种不同的陌生进阶场景中各独立运用'+x+'完成 2 项高难任务，4 次均按事前约定难点通过独立评审。']
  ]:[
   ['起势','选择两项相互独立的'+x+'正式考核，每项在两个不同日期均达到 20 分。'],
   ['持稳','在 3 个不同日期完成同一组两项独立的'+x+'正式考核，每次均达到 30 分。'],
   ['知变','选择两个相互独立的'+x+'正式考核项目，在 4 个不同日期按相同测法复测，两项每次均达到 30 分，覆盖两种不同的实际场景。']
  ];
  const proof=skill?'约定的任务、日期、独立完成的成果及接收方验收记录。':'同版的正式考核记录、日期、原始结果和计分依据。';
  const cards=all(S);
  $('#hn-drafts').innerHTML='<form id="hn-batch" class="stack"><h4>'+esc(series)+'</h4>'+defs.map(([suffix,standard],i)=>cards.some(c=>norm(c.series)===norm(series)&&c.tier===i)?'<p>'+grade(i)+'档已有标准</p>':'<div class="card stack">'+check('include'+i,tierTag(i),true)+'<label>名称<input name="name'+i+'" value="'+esc(x+' · '+suffix)+'" maxlength="30"></label>'+area('rule'+i,'标准','',standard)+'</div>').join('')+area('proof','核对方式','',proof)+'<button class="act chosen" type="submit">确认所选标准</button></form>';
  $('#hn-batch').onsubmit=e=>{
   e.preventDefault();const data=new FormData(e.currentTarget),get=n=>String(data.get(n)||'').trim();
   const rows=defs.map((def,i)=>data.has('include'+i)?{id:uid(),series,name:get('name'+i),standard:get('rule'+i),proof:get('proof'),tier:i,source:domain+' · '+x,created:today()}:null).filter(Boolean);
   if(!rows.length||rows.some(r=>!norm(r.name)||!norm(r.standard)||!norm(r.proof)))return notice('至少选一档，填写标准与核对方式');
   if(rows.some(r=>cards.concat(rows).some(c=>r.id!==c.id&&(norm(c.name)===norm(r.name)||norm(c.standard)===norm(r.standard)))))return notice('名称或标准重复，请先核对');
   if(commit('配套成就 · '+series,d=>{d.customAwards.push(...rows)},'确认 '+rows.length+' 档标准'))achievementsPage('个人');
  }
 }
 $('#hn-domain').onchange=$('#hn-cap').oninput=()=>$('#hn-drafts').replaceChildren();
 if(candidates.length)make()
}
function importAward(d,key,g,date,evidence){
 const name=String(key).replace(/^\s*\d+\s+/,'').trim(),tier=tiers.findIndex(t=>t[0]===g);
 if(!norm(name)||tier<0)return false;
 let card=all(d).find(c=>norm(c.name)===norm(name)&&c.tier===tier);
 const series=card?.series||name;
 if((d.awards||[]).some(x=>!x.void&&norm(x.series)===norm(series)&&x.tier>=tier))return false;
 if(!card){
  card={id:uid(),name,series,standard:'旧档已核 · '+g,proof:String(evidence||'沿用旧档记录'),tier,source:'旧档迁入'};
  d.customAwards.push(card)
 }
 d.awards.push({id:uid(),cardId:card.id,name,series,tier,grade:g,points:pts(tier),date:date||'未知',evidence:String(evidence||'旧档已核'),imported:true});
 return true
}
const matrix=[
 {intro:'修行从寻常的一天开始。'},
 {lv:2,skill:1,tier:0,intro:'看见自己的惯性，主动验证一次改变。',inside:['认识自己的优势、欲望与情绪。','主动发现一个问题，行动后验证了结果。']},
 {lv:3,skill:3,tier:2,intro:'持续推进 90 天，核对一次实质突破。',inside:['有目标地推进至少 90 天。','曾做出取舍，根据反馈主动纠偏。','有一次可核对的实质突破。'],number:90,unit:'成长计划实际持续天数'},
 {lv:5,skill:7,tier:3,intro:'有稳定方向，能自己选择并承担代价。',hold:6,months:6,hours:10,outer:'独立承担基本生活，能独立做重要决定。',inside:['有独立判断、稳定方向和自我接纳。','至少两次做出有真实机会成本的重要选择并承担后果。'],number:2,unit:'有真实取舍的选择次数'},
 {lv:5,skill:7,tier:3,intro:'协调复杂关系，让冲突得到持续解决。',hold:12,months:24,hours:20,outer:'稳定承担生活及责任，具备调整路径的能力。',inside:['能在复杂关系中调整路径，协调冲突。','至少两项涉及多方利益的现实问题得到可持续解决。'],number:2,unit:'已持续解决的多方冲突数'},
 {lv:5,skill:7,tier:3,intro:'能主动追求，也能主动放下。',hold:24,outer:'生活不依赖某一特定工作，有可持续保障及应对收入中断的方案。主要时间、节奏和生活方式能自行决定，愿意承担相应代价。',inside:['内心自主，能主动追求，也能主动放下。','长期生活与自己认可的方向一致。']}
];
// 生活描述用于解释已确认的记录。具体门槛与核验表单共用 matrix。
const portraits=[
 ['记录起点','首次突破还未核实。先回顾已经做成的事，记录不足时无法判断实际能力。'],
 ['主动改变','能看出自己的习惯和情绪如何影响行动，试过一次改变，也核实了结果。'],
 ['持续精进','为了一个目标坚持至少 '+matrix[2].number+' 天，能根据反馈调整做法，拿得出一次具体进步。'],
 ['独立抉择','已能独立承担基本生活，有时间和储备做选择，也曾为两次重要决定承担后果。'],
 ['协调多方','在稳定承担生活责任的同时，能协调不同人的诉求，让至少两件难题得到持续解决。'],
 ['生活自主','即使离开某一份工作，生活也有持续保障。能长期自主安排时间，选择投入或放下。']
];
const innerExamples=[
 '',
 '发现自己怕让人失望，总把任务全接下来。试着先核对可用时间，再承诺交期，回看延期次数是否减少。',
 '为学会独立剪片，坚持练习三个月以上。根据试映反馈，把时间从做特效转到练叙事，最终交出第一部通过验收的短片。',
 '两次选择都有具体代价。例如放弃加薪机会换取照护时间，后来又放弃短期项目去进修。分别写下当时的另一种选择和后续影响。',
 '分别回顾家庭照护排班和团队交接两次分歧。写清各方原本的诉求、共同接受的方案，以及一段时间后仍然有效的依据。',
 '回顾过去两年如何自主分配工作和生活时间，曾为什么放弃一项收益，又把时间放在了哪里。说明某份工作中断后，生活如何继续。'
];
function goals(spec){
 return ['两项属性各达 Lv.'+spec.lv+'（'+spec.lv*10+' 分），各有至少一项主测成绩',
  '独立技能合计至少 '+spec.skill+' 分，同源取最高，只算二阶起的前三项',
  '至少一项'+(spec.tier?grade(spec.tier)+'及以上':'任意品质')+'成就']
}
function living(spec){
 if(!spec.hold)return '无额外的生活或资源要求。';
 return spec.outer+(spec.months?'储备覆盖至少 '+spec.months+' 个月必要开支，每周自主时间至少 '+spec.hours+' 小时。':'')+'上述条件持续至少 '+spec.hold+' 个月。'
}
function benchmarks(){
 return matrix.map((spec,i)=>({
  name:realmNames[i],label:portraits[i][0],detail:portraits[i][1],
  outer:i?'三类任选两类，成果须相互独立。'+goals(spec).join('。')+'。'+living(spec):'起始境界，无前置条件。',
  inner:i?spec.inside.join(''):'无前置条件，可从一件真实经历开始核对。'
 }))
}
const sumSkill=xs=>xs.slice(0,3).reduce((n,x)=>n+x.points,0);
function independentSources(v,attrs,skills){
  const attrOnly=v.cardId==='a22'?[]:v.cardId==='a21'?attrs.filter(x=>v.refs?.attr&&x.code!==v.refs.attr):attrs;
  const block=v.refs?.groups||({a25:['游泳','驾驶','攀岩'],a26:skills.slice(0,3).map(x=>x.name),a29:['游泳'],a30:['驾驶'],a31:['攀岩'],a32:v.refs?.skill?[v.refs.skill]:skills.map(x=>x.name)})[v.cardId]||[];
  const allowed=skills.filter(x=>!block.includes(x.name)&&!block.includes(x.group));
  return {attrOnly,allowed}
}
function basis(ctx,l,i){
 const spec=matrix[i],attrs=ctx.a.attrs.filter(x=>x.count>=1&&x.level>=spec.lv);
 const skills=ctx.list.filter(x=>x.r>=2),score=sumSkill(skills);
 const medals=l.awards.filter(x=>x.tier>=spec.tier&&!x.review);
 const pairs=[];
 const add=(a,b,award,key)=>pairs.push({label:a+' ＋ '+b,award:award?.id||'',key:key+(award?.id||'')});
 const attrText=rows=>'属性 · '+rows.slice(0,2).map(x=>x.name).join('、');
 const skilText=rows=>'技能 · '+rows.slice(0,3).map(x=>x.name).join('、');
 if(attrs.length>=2&&score>=spec.skill)add(attrText(attrs),skilText(skills),null,'as');

 for(const v of medals){
  const badge='成就 · '+v.name;
  const {attrOnly,allowed}=independentSources(v,attrs,skills);
  if(attrOnly.length>=2)add(attrText(attrOnly),badge,v,'ah');
  if(sumSkill(allowed)>=spec.skill)add(skilText(allowed),badge,v,'sh');
 }
 return {pairs,attrs,skills,medals,score,matched:[attrs.length>=2,score>=spec.skill,!!medals.length]}
}
function outerCheck(r,spec){
 const valid=v=>Number.isFinite(v)&&v>=0;
 const money=valid(r.reserve)&&valid(r.expense)&&r.expense>0;
 const enough=money&&r.reserve>=spec.months*r.expense;
 const hrs=valid(r.hours)&&r.hours>=spec.hours;
 const rows=!spec.months?[]:[
  ['储备覆盖',spec.months+' 个月',money?Math.floor(r.reserve/r.expense*10)/10+' 个月':r.expense===0?'开支为零，暂无法计算':'待补储备和开支',enough],
  ['每周自主时间',spec.hours+' 小时',valid(r.hours)?r.hours+' 小时':'未记录',hrs]
 ];
 return {ok:!spec.months||enough&&hrs,rows}
}
const hasValue=v=>v!=null&&String(v).trim()!=='';
const selfProof=x=>x?.state==='已达成'&&!!norm(x.proof);
function diagnosis(s,ctx,l,i){
 const spec=matrix[i],draft=s.realmDrafts?.[i]||{},b=basis(ctx,l,i),outer=outerCheck(s.resources||{},spec);
 const count=b.matched.filter(Boolean).length;
 const overlap=count>=2&&!b.pairs.length;
 const routeOk=b.pairs.some(p=>p.key===draft.routeKey)&&!!norm(draft.independent);
 const inside=spec.inside.map((line,k)=>draft.inside?.[k]);
 const numberOk=!spec.number||+draft.number>=spec.number;
 const innerOk=numberOk&&inside.every(selfProof);
 const livingOk=outer.ok&&(!spec.hold||+draft.hold>=spec.hold&&!!norm(draft.outerText));
 const message=overlap?'达标项共用了相同依据，需补一份独立成果。':!count?'先核对技能能否合计 '+spec.skill+' 分，或确认一项'+grade(spec.tier)+'及以上成就。':
  !b.pairs.length?'还缺一类独立依据，可核对'+['属性','技能','成就'].filter((_,k)=>!b.matched[k]).join('或')+'。':
  !routeOk?'选定两类依据，分别写下可独立核对的成果。':
  !outer.ok?'请核对'+outer.rows.filter(row=>!row[3]).map(row=>row[0]+'至少 '+row[1]).join('、')+'。':
  !livingOk?'请补充生活条件持续至少 '+spec.hold+' 个月的时间段与依据。':
  !numberOk?'请核对'+spec.unit+'，至少 '+spec.number+'。':
  !innerOk?'还需核实'+inside.filter(x=>!selfProof(x)).length+'项内在修为，分别写下经过和结果。':
  '分项依据已齐，请核对原始记录并确认突破。';
 return {...b,outer,draft,inside,count,overlap,livingOk,innerOk,message}
}
function levelInfo(s=S,ctx=context(s),l=ledger(s,ctx)){
 const index=s.realm||0,[label,detail]=portraits[index],next=realmNames[index+1]||'';
 const d=next?diagnosis(s,ctx,l,index+1):null;
 const pending=!index&&!ctx.a.attrs.some(x=>x.count)&&!ctx.list.some(x=>x.r)&&!l.awards.some(x=>!x.review)&&!d.inside.some(selfProof);
 const gap=pending&&typeof s.profile?.past==='string'&&s.profile.past.trim()?'到成就页核对过往经历，先确认一件有依据的成果。':d?.message||'六境已逐一确认，可回看每次突破的真实依据。';
 return {index,name:realmNames[index],label,detail,pending,next,gap}
}
// Power is a projection of the same records as diagnosis(). It can be
// recomputed on a restored save, so previews never create ledger entries.
const limits=[5,100,500,1500,5000,10000];
function power(s=S){
 const index=s.realm||0,i=index+1,base=limits[index],target=limits[i]??base,span=target-base;
 if(!span)return {index,value:base,base,target,left:0,percent:100,ready:false,maxed:true,limits,rows:[],hint:'六境都已突破。可在境界页回看每一份依据。'};
 const ctx=context(s),l=ledger(s,ctx),d=diagnosis(s,ctx,l,i),spec=matrix[i],f=d.draft||{};
 const cap=x=>Math.min(1,Math.max(0,Number(x)||0)),avg=a=>a.reduce((n,v)=>n+v,0)/a.length;
 const profile=ctx.a.attrs.filter(v=>v.count).map(v=>({...v,ratio:cap(v.score/(10*spec.lv))*cap(v.count/2)})).sort((a,b)=>b.ratio-a.ratio);
 const ratioOfAttrs=arr=>avg([arr[0]?.ratio||0,arr[1]?.ratio||0]);
 const ar=ratioOfAttrs(profile),sr=cap(d.score/spec.skill),qualified=l.awards.filter(x=>!x.review);
 const aratio=v=>cap((v.tier+1)/(spec.tier+1)),mr=Math.max(0,...qualified.map(aratio));
 // Evaluate each pair with the same provenance exclusions as the real gate.
 let best=ar+sr,pick='属性 ＋ 技能';
 const improve=(n,name)=>{if(n>best){best=n;pick=name}};
 for(const v of qualified){
  const {attrOnly,allowed}=independentSources(v,profile,d.skills);
  improve(ratioOfAttrs(attrOnly)+aratio(v),'属性 ＋ 成就');
  improve(cap(sumSkill(allowed)/spec.skill)+aratio(v),'技能 ＋ 成就')
 }
 const route=d.pairs.some(v=>v.key===f.routeKey)&&!!norm(f.independent);
 const seen=d.inside.map(x=>selfProof(x)?1:0),verified=seen.filter(Boolean).length;
 if(spec.number)seen.push(cap(f.number/spec.number));
 const inner=avg(seen);
 const days=Quest.actionDays?.(s,s.realms?.at(-1)?.date||'')||0;
 const ceiling=spec.hold ? .40 : .60,capacity=i===1?60:Math.round(span*ceiling);
 const check=i===1?10:Math.round(span*.10),outer=spec.hold?Math.round(span*.25):0;
 const inside=span-capacity-check-outer;
 const rows=[],row=(name,points,max,detail,panel)=>rows.push({name,points,max,detail,panel});
 const proportion=(n,max)=>n>=1?max:Math.min(max-1,Math.floor(max*cap(n)+1e-8));
 const basisMax=d.pairs.length?capacity:proportion(best/2,capacity);
 row('基础实力',basisMax,capacity,(best?'当前取 '+pick+'。':'属性、技能、成就三选二。')+(d.overlap?'有证据重叠，已去重。':'同一成果不重复计分。'),'境界');
 row('成果核对',route?check:0,check,route?'两份独立成果已选定并填写说明。':d.pairs.length?'选定两份独立成果，说明各自依据后保存待核。':'需先有两类相互独立的达标成果。','境界');
 if(spec.hold){
  const r=s.resources||{},factors=[cap(f.hold/spec.hold),norm(f.outerText)?1:0];
  if(spec.months)factors.push(r.expense>0?cap(r.reserve/r.expense/spec.months):0,cap(r.hours/spec.hours));
  row('生活条件',d.livingOk?outer:proportion(avg(factors),outer),outer,
   (spec.months?d.outer.rows.map(([k,goal,real])=>k+' '+real+' / '+goal).join('，')+'。':'')+'持续 '+(Number(f.hold)||0)+' / '+spec.hold+' 个月，'+(norm(f.outerText)?'已写明依据。':'待补时间段与依据。'),'境界')
 }
 const raw=proportion(inner,inside),bonus=Math.floor((inside-raw)*Math.min(5,days)/25);
 row('内在修为',raw+bonus,inside,'已核对 '+verified+' / '+d.inside.length+' 项经历'+(spec.number?'，'+spec.unit+' '+(Number(f.number)||0)+' / '+spec.number:'')+'。本境有效行动 '+days+' 天，已计入 '+bonus+' 点。','境界');
 const value=base+rows.reduce((n,r)=>n+r.points,0),ready=value===target;
 return {index,value,base,target,left:target-value,percent:ready?100:Math.floor((value-base)*100/span),rows,ready,maxed:false,limits,days,
  hint:levelInfo(s,ctx,l).gap,details:[
   ['属性',ar,profile.slice(0,2).map(x=>x.name+' '+Attr29.shown(x.score)+' 分（'+x.count+' 项）').join('、')||'还没有正式成绩','两项各 '+spec.lv*10+' 分，每维至少一项有效主测'],
   ['技能',sr,'已核 '+d.score+' / '+spec.skill+' 技能分','同源取最高，只取二阶起的前三门'],
   ['成就',mr,qualified.length?'最高'+grade(Math.max(...qualified.map(x=>x.tier)))+'，需'+grade(spec.tier)+'及以上':'需一项'+grade(spec.tier)+'及以上成就','仅计已确认且无需复核的成就']
  ]}
}

function titleIdeas(ctx,l){
 const names={STR:'力能扛鼎',AGI:'踏风而行',END:'行远不辍',FLX:'柔若春柳',INT:'见微知著',MEM:'过目留痕',PER:'明察秋毫',REA:'应变如风'};
 const skills={游泳:'逐浪人',驾驶:'远行客',攀岩:'问壁者'};
 const ideas=[];
 for(const x of ctx.a.attrs){
  const ready=x.count>=1&&x.level>=3;
  ideas.push({name:names[x.code]||x.name+'达人',type:'属性',tier:1,ready,source:x.code,standard:x.name+'达 Lv.3，至少有一项主测成绩。',evidence:x.name+' Lv.'+x.level+' · '+x.count+' 项正式记录。'})
 }
 for(const x of ctx.a.skills){
  ideas.push({name:skills[x.name]||x.name+'行者',type:'技能',tier:0,ready:x.currentRank>=2,source:x.id,standard:x.name+'通过二阶综合考核。',evidence:x.name+' · '+levelNames[x.currentRank]})
 }
 for(const x of l.awards.filter(x=>!x.review)){
  ideas.push({name:x.name,type:'成就',tier:x.tier,ready:true,award:x.id,standard:'正式解锁「'+x.name+'」成就。',evidence:x.evidence})
 }
 return ideas
}
function titles(tab='收藏',previous='收藏'){
 const ctx=context(S),l=ledger(S,ctx);
 const owned=S.titles||[],wear=byCode(owned,S.equipped);
 const ideas=titleIdeas(ctx,l).filter(x=>!owned.some(o=>norm(o.name)===norm(x.name))).sort((a,b)=>Number(b.ready)-Number(a.ready));
 const visible=tab==='收藏'?owned:ideas.filter(x=>x.type===tab);
 const tBadge=x=>'<span style="color:'+colors[x.tier]+'">'+grade(x.tier)+'</span>';
 const tabBar='<div class="tabs hn-tabs pg25-titles">'+['收藏',...titleTypes.filter(t=>t!=='特殊')].map(k=>button('tab',k,k,'hn-tab '+(tab===k?'active':''))).join('')+'</div>';
 const cards=visible.map((x,i)=>{
  const stale=titleStale(x,l,ctx);
  return '<div class="card stack"><div class="row hn-title"><div>'+marker([5,6,7,0][titleTypes.indexOf(x.type)],x.tier)+'</div><div><h4>'+esc(x.name)+'</h4><small>'+esc(x.type)+' · '+tBadge(x)+'</small></div></div>'+
  '<p>'+esc(tab==='收藏'?x.evidence:x.standard)+'</p>'+
  (stale?'<p class="warning">来源已变化，称号保留在收藏，待复核后再佩戴。</p>':'')+
  (tab==='收藏'?'<div class="actions">'+(stale&&S.equipped!==x.id?'':button('wear',S.equipped===x.id?'卸下':'佩戴',x.id,'act '+(S.equipped===x.id?'':'chosen')))+button('correct','撤销误授',x.id)+'</div>':x.ready?button('claim','确认规则并收藏',i,'act chosen'):'<span class="muted">尚未达成</span>')+'</div>'
 }).join('');
 const tools='<div class="pg25-toolbar">'+Reference.link('称号','称号获取规则')+button('custom','＋ 自定义称号','','act chosen')+'</div>';
 const $=mount((tab==='特殊'?button('back','‹ 返回称号收藏','','hn-link'):head('称 号 典 藏',wear?wear.name:'未佩戴称号','已收藏 '+owned.length+' 枚　·　每次可佩戴一枚','hn-titles')+tabBar+tools)+
 (tab!=='收藏'&&tab!=='特殊'?'<p class="muted">以下为建议称号。确认后才作为个人规则收藏，称号不增加积分、属性或突破名额。</p>':'')+
 (tab==='收藏'&&!owned.length&&!ideas.some(x=>x.ready)?'<p class="card">查看属性、技能或成就中的可用称号，也可以记录自己的专属称号。</p>':'')+
 (tab==='收藏'&&ideas.some(x=>x.ready)?button('tab','查看可领取的称号 · '+esc(ideas[0].name)+' ›',ideas[0].type,'hn-link'):'')+
 (tab==='成就'&&!visible.length?'<p class="muted">成就解锁后，对应的称号建议会出现在这里。</p>'+go('成就','查看成就图鉴 ›'):'')+
 (cards?'<div class="grid2">'+cards+'</div>':'')+
 (tab==='特殊'?'<form class="stack card" id="hn-special"><h4>专属称号</h4><label>称号名<input maxlength="24" name="title" required placeholder="如 身经百战"></label>'+
 '<label>品质<select name="grade">'+tiers.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('')+'</select></label><p class="muted" id="hn-grade-rule"></p>'+
 area('story','故事、门槛与实际依据','只表述事实能证明的能力与经历。高阶荣誉应有独立可核实的记录。')+dateField()+check('ok','确认此称号有相应依据，收录为个人规则')+
 '<button class="act chosen" type="submit">确认收藏</button></form>':''),(a,k)=>{
  if(a==='custom')titles('特殊',tab);
  if(a==='back')titles(previous);
  if(a==='tab')titles(k);
  if(a==='wear'){
   if(commit(S.equipped===k?'卸下称号':'佩戴称号 · '+byCode(owned,k).name,d=>{d.equipped=d.equipped===k?'':k},'本人主动选择'))titles()
  }
  if(a==='claim'){const v=visible[+k];if(v?.ready)collect({...v,date:today()})}
  if(a==='correct'){
   const target=byCode(owned,k);
   const reason=prompt('只有原始证据有误时才移除「'+target.name+'」。请输入误授原因，临时卸下请取消。');
   if(!reason?.trim())return;
   if(commit('更正误授称号 · '+target.name,d=>{d.titles=d.titles.filter(x=>x.id!==k);if(d.equipped===k)d.equipped=''},reason.trim()))titles()
  }
 });
 function collect(v){
  if(!norm(v.name)||owned.some(x=>norm(x.name)===norm(v.name)))return notice('请检查名称或重复称号');
  if(commit('收藏称号 · '+v.name,d=>{d.titles.push({...v,id:uid()})},v.evidence,v.date)){titles();notice('已收藏「'+v.name+'」')}
 }
 const form=$('#hn-special');
 if(form){
  $('[data-h=back]').setAttribute('data-desk-back','');
  const paint=()=>$('#hn-grade-rule').textContent=tiers[+form.elements.grade.value][5];
  form.oninput=paint;paint();
  form.onsubmit=e=>{e.preventDefault();
   const fd=new FormData(form),str=k=>String(fd.get(k)||'').trim();
   if(!norm(str('story'))||!fd.has('ok')||!validDay(str('date')))return notice('请核实依据和达成日期');
   collect({type:'特殊',tier:+str('grade'),name:str('title'),evidence:str('story'),date:str('date')})
  }
 }
}
function validate(s){
 try{
  const text=x=>typeof x==='string'&&!!x.trim()&&x.length<10000;
  const hasTier=x=>Number.isInteger(x.tier)&&x.tier>=0&&x.tier<=5&&text(x.name)&&text(x.id);
  const goodNumbers=xs=>Array.isArray(xs)&&xs.every(Number.isFinite);
  const named=xs=>Array.isArray(xs)&&xs.every(hasTier)&&new Set(xs.map(x=>x.id)).size===xs.length;
  if(!named(s.awards)||!named(s.customAwards)||!named(s.titles))return false;
  if(s.customAwards.some(x=>!text(x.standard)||!text(x.proof)||!text(x.series)||x.id.startsWith('life-')||batch.some(c=>c.id===x.id)))return false;
  const cards=all(s);
  if(s.awards.some(x=>{
   const card=byCode(cards,x.cardId);
   return !card||card.tier!==x.tier||norm(card.series)!==norm(x.series)||!text(x.evidence)||!text(x.date)||
    x.grade!==grade(x.tier)||pts(x.tier)!==x.points||x.values&&!goodNumbers(x.values)||
    x.refs?.scores&&(!Array.isArray(x.refs.scores)||!x.refs.scores.every(k=>Array.isArray(k)&&k.length===5&&Number.isFinite(k[1])))||
    x.refs?.groups&&(!Array.isArray(x.refs.groups)||!x.refs.groups.every(text))||
    x.refs?.extra&&(!Array.isArray(x.refs.extra)||!x.refs.extra.every(validDay))
  }))return false;
  if(s.titles.some(x=>!text(x.evidence)||!text(x.date)||!titleTypes.includes(x.type)))return false;
  if(s.equipped&&!byCode(s.titles,s.equipped))return false;
  if(!Number.isInteger(s.realm)||s.realm<0||s.realm>5||!Array.isArray(s.realms)||s.realms.length!==s.realm)return false;
  if(s.realms.some((x,i)=>x.idx!==i+1||!text(x.date)||!Array.isArray(x.inside)||x.inside.some(t=>!text(t?.proof))))return false;
  if(s.realmDrafts&&(!Array.isArray(s.realmDrafts)||s.realmDrafts.some(x=>x&&!Array.isArray(x.inside))))return false;
  return true
 }catch{return false}
}
window.Honor={reality,directory:(s=S)=>all(s).map(({id,name})=>({id,name})),legacyPower:power,power:(s=S)=>Rank.power(s),eligible:(s=S)=>ledger(s),achievements:achievementsPage,realm:(i)=>Rank.preview(i),titles,summary,sync,create,generator,importAward,validate,detail,levelInfo:(s=S)=>Rank.levelInfo(s),benchmarks:()=>Rank.levels,grades};
})();
