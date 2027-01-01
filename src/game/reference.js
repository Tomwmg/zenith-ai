// Player-facing rules use the same rows and thresholds as the scorers.
(()=>{
'use strict';
const tabs=['属性','技能','境界','成就','任务','资源','称号','现实参照'];
const examples=['在指导下完成基本操作。','能独立完成基础实务。','换个场景仍能稳定完成，能处理例外或通过专项复测。','在多重约束下达到事前约定的高标准，有对照和复验。','解决同行认可的难题或达到同级竞技水平，有独立复验。','达到全国标杆，有正式成绩或同级独立对照。','达到同领域世界前沿，有公开成绩或同级独立对照。'];
const skillPower=Array.from({length:7},(_,i)=>Assess.skillRaw(i+1));
const refData=[
 ['握力','kg','2-12 / 2-13','按体测规程另测有力手两次取优。旧版双手平均值留作训练。',
 [[38.4,39.2,39.4,39,38.7,38.1,37,35.1],[46.3,47.2,47.4,47,46.6,45.9,44.6,42.8],[56.7,57.7,57.8,57,56.4,55.6,54.5,52.7]],
 [[23,23,23.4,23.6,23.8,23.4,22.5,21.9],[28.4,28.3,28.7,28.9,29.1,28.7,27.7,27],[35.8,35.6,36,36,36.2,35.8,34.9,34.2]]],
 ['坐位体前屈','cm','2-20 / 2-21','核对脚底零点、计次和器材。系统只使用按项目规则登记的距离。',
 [[2.3,.9,0,-.2,-.2,-.3,-.8,-1.7],[10.3,9,8.1,7.9,7.9,7.8,7.3,6.4],[21.3,19.9,19.1,18.8,18.9,18.8,18.3,17.4]],
 [[6.4,5.2,4.3,3.8,3.8,3.8,3.9,3.7],[14.1,13,12,11.5,11.6,11.7,11.9,11.7],[24.5,23.5,22.5,22,22.1,22.3,22.6,22.6]]],
 ['闭眼单脚站立','秒','2-22 / 2-23','按体测规程另测习惯支撑脚两次取优。旧版双脚平均时间留作训练。',
 [[12,11,11,10,9,8,7,7],[30,28,26,24,22,18,16,14],[86,80,76,71,64,55,46,38]],
 [[13,13,12,11,10,9,8,6],[33,31,29,27,24,21,17,14],[90,87,81,76,72,63,52,40]]]
];
const text=(t,c='')=>'<p class="'+c+'">'+esc(t)+'</p>';
const src=(href,label)=>'<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="'+href+'">'+label+' ↗</a>';
const link=(tab,label,id='')=>'<button class="ref-link" type="button" data-ref="'+tab+'" data-pick="'+esc(id)+'">'+label+'　›</button>';
function skillsNote(){
 const desc=S.profile?.skills||'';
 const list=skillEntries(desc);
 return '<div class="row ref-tools">'+link('技能','七阶标准与积分')+link('现实参照','职业能力对照','work')+'</div>'+
 (desc?'<details class="ref-proofs"><summary>我的实践经历'+(list.length?' · '+list.length+' 项':'')+'　查看或建为技能</summary>'+text('个人资料中的经历可用来申请考核。同一经历不会自动换成分数。','muted')+
 (list.length?list.map(([name,body],i)=>'<section><div class="row"><h4>'+esc(name)+'</h4><button class="actionlink" data-open-skill="'+i+'">'+(Assess.library().some(x=>x.name===name)?'查看技能':'起草标准')+' ›</button></div>'+text(body,'verbatim')+'</section>').join('')+'<details><summary>完整经历与待补项</summary>'+text(desc,'verbatim')+'</details>':text(desc,'verbatim'))+'</details>':'')
}
function skillEntries(str){
 return Array.from(str.matchAll(/^【([^】\n]+)】\s*([\s\S]*?)(?=^【|(?![\s\S]))/gm),m=>[m[1].trim(),m[2].trim()]).filter(([n,b])=>n&&n.length<=24&&!/^(其他|其他经历|运动|待补充|兴趣)/.test(n)&&b)
}
function bindSkills(){
 const entries=skillEntries(S.profile?.skills||'');
 $$('[data-open-skill]').forEach(b=>b.onclick=()=>{const [n]=entries[+b.dataset.openSkill],sk=Assess.library().find(x=>x.name===n);if(sk)Assess.skillDetail(sk.id);else Assess.newSkill(n)})
}
const row=(code,title,content,sub='',lit=false)=>'<section class="ref-row'+(lit?' here':'')+'"><span>'+esc(code)+'</span><div><h4>'+esc(title)+'</h4>'+text(content)+(sub?text(sub,'muted'):'')+'</div></section>';
function table(head,rows,cl=''){
 return '<div class="ref-twrap"><table class="ref-table '+cl+'"><thead><tr>'+head.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const section=(title,desc)=>'<div class="ref-lead"><h3>'+esc(title)+'</h3>'+text(desc)+'</div>';
const select=(opts,key,n)=>'<select id="refSub" aria-label="'+n+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===key?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
function attrRows(items,weight){
 const columns=[10,15,20,25,30,35,40].filter(n=>items.some(t=>Assess.mainScale(t,weight).some(([k])=>k===n)));
 return table(['主测项目',...columns.map(v=>v+' 分')],items.map(t=>{
  const scale=new Map(Assess.mainScale(t,weight));
  return [(Attr29.options(t).length?Attr29.names[t.id]||t.name:t.name)+' · '+t.unit+(t.better==='lower'?' ↓':' ↑'),...columns.map(k=>scale.get(k)??'—')]
 }),'ref-attr41')
}
function eventRefs44(){
 return '<div class="ref-sources29 ref-compare44">'+
 src('https://www.xinhuanet.com/sports/20240916/d85784a2664343b48f7b18684a0595ec/c.html','女子百米 · 全国田径锦标赛')+
 src('https://worldathletics.org/competitions/olympic-games/the-xxxiii-olympic-games-7153115/news/article/paris-2024-olympics-evening-day-3-alfred-lafond-bol-rooth-crouser','女子百米 · 巴黎决赛')+
 src('https://www.worldathletics.org/en/stats/records/by-event?discipline=100m&gender=women','女子百米 · 世界纪录')+
 src('https://www.sohu.com/a/809417803_121119505','男子 200 米 · 全国田径锦标赛')+
 src('https://worldathletics.org/competitions/olympic-games/la28/news/article/paris-2024-olympics-report-men-200m','男子 200 米 · 巴黎决赛')+
 src('https://worldathletics.org/competitions/world-athletics-ultimate-championship/2026/news/feature/whats-your-ultimate-usain-bolt','男子 200 米 · 世界纪录')+
 src('https://zjtyol.zjol.com.cn/zhzx/202404/t20240424_26798172_ext.shtml','男子百自 · 全国游泳冠军赛')+
 src('https://www.worldaquatics.com/news/4072542/pan-zhanle-sets-100m-freestyle-world-record-paris-2024olympic-games','男子百自 · 巴黎决赛与世界纪录')+
 '</div>'
}
function comparableEvents44(items){
 if(!items.length)return '';
 return '<h4>速度专项 · 最高公开组</h4>'+
 table(['个人决赛 · 秒 ↓','75 分','90 分','100 分'],items.map(t=>[t.name,...Attr29.eventScale(t).map(([,n])=>n.toFixed(2))]),'ref-compare-table44')+
 text('75 分须全国前三，90 分须世界前三，100 分须第一名和核准世界纪录。还须达到表中成绩。只核这三档，各项同属速度，取最高分。')+
 text('短跑须室外电计，顺风不超过 2.0 米/秒。长池百自只体现水中短程速度，须为 50 米池个人赛自动计时。出发反应不换算为反应属性。','muted')+
 '<details><summary>查看三项成绩依据</summary>'+text('三档分别冻结对照 2024 年全国锦标赛或游泳冠军赛季军、巴黎奥运季军和世界纪录。分值由系统设定，日常计时、青年组、接力与分段成绩只可留作训练。')+eventRefs44()+'</details>'
}
function attributes(key){
 const {stats,scope}=Assess.scale(),all=Baseline.attrs(S),idx=Math.max(0,all.findIndex(v=>v.code===key)),r=all[idx],items=LIB.attrs.items.filter(v=>v.attribute===r.code&&v.id!=='STR-01'),history=Assess.history();
 const main=items.filter(t=>Attr29.main(t)),sport=items.filter(Attr29.event);
 const extras=items.filter(t=>!Attr29.main(t)&&!sport.includes(t));
 const wt=Assess.benchmarkWeight(),weight=wt??60;
 const rows=items.map(t=>[t,history.findLast(v=>Attr29.effective(v.itemId)===t.id)]).filter(([,v])=>v).map(([t,v])=>[v.name||t.name,v.date,v.value+' '+t.unit+(v.bodyWeight?' · 体重 '+v.bodyWeight+' kg':''),v.score!=null?Attr29.shown(v.score)+' 分':v.status||'记录']);
 const first=r.score==null?(r.needsRetest?'待复测':'未定分'):Attr29.shown(r.score)+' 分 · '+stats[r.level];
 return section('八维属性 · 实力标尺','一次有效主测即可定分。同方向取最好的一项。属性和技能独立计分。')+
 '<div class="row ref-choose">'+select(all.map(v=>[v.code,v.name+' · '+v.code]),r.code,'选择属性')+'<div>'+esc(scope[idx])+'<br><b>'+esc(first)+(r.ids?.length?'　已实测':'')+'</b></div></div>'+
 '<div class="ref-jump">'+link('现实参照','查看参照与来源')+'<button class="actionlink" data-attrgo="'+r.code+'">查看考核项目 ›</button></div>'+
 (main.some(t=>Attr29.lift(t))?'<div class="ref-weight41"><label>体重（kg）<input type="number" id="refWeight" inputmode="decimal" step="any" min="50" max="100" value="'+esc(weight)+'"></label><span class="muted">'+(wt?'沿用最近体重资料':'默认按 60 kg 举例')+'，调整此处仅更新三大项对照。</span></div>':'')+
 '<div id="refPrimary">'+attrRows(main,weight)+'</div>'+
 text('↑ 至少达到　↓ 不超过。相邻分档按比例插值，常规项目向下取整，空白档位不外推。'+(r.code==='STR'?'三大项按男性训练者同体重表，25、35 分取相邻档中点。40 分达到训练者 Elite 参考线。':'')+(main.some(t=>t.unit==='百分位')?'填常模百分位，P90 填 90，不能填答题正确率。请记录参考群体和年龄修正口径。高于 P98 补充报告依据后，P99 及以上最高 35 分。':'')+(r.code==='END'?'1000 米 4 分整对应 30 分，3 分 17 秒对应 35 分。':''),'muted')+
 (r.needsRetest?text(r.note,'muted'):'')+
 (rows.length?'<details><summary>最近成绩 · '+rows.length+' 项</summary>'+table(['项目','日期','成绩','结果'],rows,'ref-test29')+'</details>':'')+
 '<details><summary>多个项目怎样合成属性分</summary>'+
 text('同一项目看最近一次有效考核。同方向只取最高项。不同方向从高到低排列，在第一项、第二项加 1、第三项加 2 中取最高。只有高于 10 分的独立方向可补分，最多补到 30 分。专业高段必须有直接成绩。')+
 text('例如卧推、深蹲、硬拉各 20 分，力量合计 22 分。折返跑和绕杆跑都测变向，两项都是 20 分也只算 20 分。','positive')+
 table(['主测项目','能力方向'],main.map(t=>[t.name,Attr29.direction(t)]))+'</details>'+
 sport.filter(t=>!Attr29.specialOnly(t)).map(t=>'<h4>'+esc(t.id==='AGI-01'?'男子 100 米跑':Attr29.race(t)?t.name:Attr29.names[t.id]||t.name)+' · 专项</h4>'+table(['项目分',(t.better==='lower'?'上限':'下限')+'（'+t.unit+'）','水平参照'],Attr29.eventScale(t).map(([n,v])=>[n,v,n<40?'日常计时':t.id==='END-01'&&n<=70?'800 米同积分折算':({40:'三级',45:'二级',50:'一级',60:'运动健将',70:'国际级运动健将',75:'全国前三 · 系统线',90:'世界前沿',100:'核准纪录'})[n]]))+
 text(Attr29.info(t).note+' 40–70 分须有正式成绩，仅作实力对照。','muted')).join('')+
 (sport.length?text('上表 75 分线取 70 至 90 分段的四分之一。75、90 分还须分别核对全国、世界最高公开组前三及成绩单，100 分另须第一名和世界纪录核准文件。','muted'):'')+
 comparableEvents44(sport.filter(Attr29.specialOnly))+
 (extras.length?'<details><summary>拓展与训练 · '+extras.length+' 项</summary>'+table(['项目','10 分','20 分','30 分'],extras.map(t=>{
  const levels=new Map(Attr29.game(t)||[]);
  return [t.name+' · '+t.unit,...[10,20,30].map(n=>levels.get(n)??'—')]
 })) + text('有成绩线的项目选相应考核方式后才会计分。没有对应分档的训练只保留个人趋势。','muted')+'</details>':'')+
 '<details><summary>属性怎样换算战力</summary>'+table(['维度分','原始点','仅此一项的战力'],[10,20,30,...Attr29.available(r.code)].map(n=>{
  const points=Standing29.attribute(n);return [n,points,Number(Standing29.personal(points).toFixed(2))]
 }))+
 text('表中只列本维度有测评依据的分档。总战力汇总属性与技能后统一折算，各项单独试算值不能直接相加。','muted')+link('境界','查看晋升条件')+'</details>'
}
function bindWeight(){
 const input=$('#refWeight'),container=$('#refPrimary');
 if(!input||!container)return;
 input.oninput=()=>{
  const w=input.valueAsNumber;
  container.innerHTML=w>=50&&w<=100?attrRows(LIB.attrs.items.filter(t=>t.attribute==='STR'&&Attr29.main(t)),w):text('当前体重对照范围为 50–100 kg。','muted')
 }
}
function skillChoices(){
 const all=Assess.library();
 for(const [i,entry] of Assess.skillBook03.entries()){
  if(all.some(k=>Assess.skillSpec(k.name)===entry))continue;
  const [name,scope,items]=entry;
  all.push({id:'template-03-'+i,template:true,name,scope,levels:items.map(items=>({items})),rules:Assess.skillRules03})
 }
 return all
}
function skills(id){
 const {ranks,prices}=Assess.scale(),all=skillChoices(),a=Baseline.skills(S),idx=Math.max(0,all.findIndex(x=>x.id===id)),current=all[idx],skill=a.find(s=>s.id===current.id);
 const level=skill?.displayRank||0,candidate=Assess.skillCandidates(S).find(x=>x.id===current.id);
 const ceiling=current.ceiling||7;
 const {raw,solo,world}=Assess.skillReading(S,candidate);
 const status=current.template?'可选标准':level?level+' 阶 · '+ranks[level]+(skill.review?' · 待复核':skill.estimated?skill.inherited?' · 经历折算':' · 个人参考':''):'尚未定级';
 return section('技能 · 七阶综合判定','属性和技能分别评价。同一技能组只取最高项，例如蛙泳和自由泳归入游泳。收藏分不增加战力。')+
 '<div class="row ref-choose">'+select(all.map(t=>[t.id,t.name+(t.template?' · 可添加':'')]),current.id,'选择技能')+'<button class="actionlink" data-skillgo="'+idx+'">'+(current.template?'起草这门技能':'查看技能详情')+' ›</button></div>'+
 text(status+(current.template?'':'　·　原始点 '+raw+'　·　单独折算 '+solo),'positive')+
 (world?text(world===20?'已核实同项目人类前沿突破，采用突破档。':'已记录同项目世界冠军，按七阶计分。','positive'):'')+
 (ceiling<7?text('这项技能的考核范围限于前 '+ceiling+' 阶。更广泛的成果请在所属完整技能中核对。','muted'):'')+
 (candidate?.note?text(candidate.note,'muted'):skill?.estimated?text('面板上的参考阶位未作为已通过的考核。','muted'):'')+text(current.scope,'muted')+
 text('单独折算只看这门技能，原始点超过 300 的部分按 40% 计。综合战力会合算其他项目。','muted')+
 '<details><summary>阶内挑战 · 每档推进四分之一</summary>'+text('先通过正式考核，再预设三档挑战与复核方式。各档使用独立成绩，按顺序通过，只取最高档。升阶后按新阶位计分。手填参考阶位和普通训练不计挑战。')+
 table(['当前阶位','一档累计','二档累计','三档累计'],Array.from({length:ceiling-1},(_,i)=>[(i+1)+' 阶',...Assess.skillSteps(i+1).map(n=>'+'+n)]))+text('表中为相对当前阶位增加的原始点。','muted')+'</details>'+
 (ceiling===7?'<details><summary>七阶巅峰与人类前沿突破</summary>'+text('完整核验七阶可得 '+skillPower[6]+' 原始点。世界冠军按七阶计分。另有同项目、可核实的人类前沿突破时，改按 '+Assess.skillRaw(7,0,true)+' 原始点计，单独折算 '+Assess.skillSolo(Assess.skillRaw(7,0,true))+'。')+'</details>':'')+
 '<div class="row ref-tools">'+link('现实参照','职业能力对照','work')+btn('战力明细','战力')+'</div>'+
 current.levels.slice(0,ceiling).map((l,i)=>'<details class="ref-level" '+(Math.min(ceiling-1,skill?.currentRank||0)===i?'open':'')+'><summary>'+esc((i+1)+'阶 · '+ranks[i+1]+'　原始点 '+skillPower[i]+'　单独折算 '+Assess.skillSolo(skillPower[i])+(skill?.currentRank===i+1?'　已核':''))+'</summary>'+text(examples[i]+'　收藏分 '+prices[i+1],'positive')+l.items.map((v,j)=>text((j+1)+'　'+v)).join('')+'</details>').join('')+
 '<details><summary>证据与考核条件</summary>'+current.rules.map(v=>text(v)).join('')+'</details>'
}
function reality(){
 const about=S.profile?.basic||'',age=Number(about.match(/(\d{1,3})\s*岁/)?.[1]),sex=about.match(/(?:[，,\s]|性别[：:]?)(男|女)(?=[，,\s。]|$)/)?.[1];
 const actual=age>=20&&age<60&&sex;
 return section('现实参照 · 另看同组数据','这里的数字来自体测评分表。可选择年龄与性别作独立对照，切换分组不会改变系统评分。')+
 '<h4>国民体质测定 · 成年人</h4><div class="ref-groups"><select aria-label="参照性别" id="refSex"><option>男</option><option '+(sex==='女'?'selected':'')+'>女</option></select><select aria-label="参照年龄" id="refAge">'+Array.from({length:8},(_,i)=>'<option value="'+i+'" '+((actual?Math.floor((age-20)/5):2)===i?'selected':'')+'>'+(20+i*5)+'–'+(24+5*i)+' 岁</option>').join('')+'</select></div><div id="realTable" data-group="'+(actual?(sex+'-'+Math.floor((age-20)/5)):'例')+'"></div>'+
 text('测法或设备有差异时，仅对照定义。官方的单项评分不能代替综合报告。此处不自动判定是否达标。','muted')+
 '<details><summary>核对测法与原始表号</summary>'+refData.map(v=>text(v[0]+'　表 '+v[2]+'　'+v[3])).join('')+'</details>'+
 src('https://www.sport.gov.cn/kys/n11031/c25880704/part/25880716.pdf#page=42','国家体育总局 · 国民体质测定标准（2023 年修订）')+
 '<details><summary>速度专项 · 全国、奥运与世界纪录</summary>'+eventRefs44()+'</details>'+
 '<details><summary>项目分档与来源</summary>'+
 text('整合成年男性体测、训练者数据和认知报告。系统分档由本系统制定，不同样本之间的同分只作近似对照。三大项采用男训练者的体重分档，中间体重按比例估算。100 米日常线 15、25、30、35 分与 5 公里 25 分为系统插值。1000 米 40–70 分取男子 800 米等级线在世界田联积分表中的同分成绩。')+
 '<div class="ref-sources29">'+src('https://www.sport.gov.cn/n315/n329/c24335066/content.html','第五次国民体质监测')+
 src('https://www.sport.gov.cn/n322/n382/c958111/part/606432.pdf#page=80','国家体育锻炼标准 · 表 4-29')+
 src('https://www.sport.gov.cn/jts/n4999/c29861878/part/29861988.pdf#page=21','体育总局 · 田径等级')+
 src('https://worldathletics.org/competitions/olympic-games/the-xxxiii-olympic-games-7153115/results/men/shot-put/final/result','巴黎奥运会 · 男子铅球决赛')+
 src('https://www.beijing.gov.cn/ywdt/gzdt/202606/P020260629348149956192.pdf#page=16','北京体质监测 · 30–34 岁男子样本')+
 src('https://tyb.shiep.edu.cn/f4/fb/c2893a193787/page.htm','50 米 · 男大学生参照')+
 src('https://tyxy.tsnu.edu.cn/__local/3/66/8E/27008B4EC0E5A885B179D96D691_E82D4949_1844C.pdf#page=2','大学生体测 · 1000 米')+
 src('https://runninglevel.com/running-times/100m-times','Running Level · 100 米')+
 src('https://runninglevel.com/running-times/5k-times','Running Level · 5 公里')+
 src('https://worldathletics.org/download/download?filename=b3a75258-100e-4915-9eac-7c7760e775a0.pdf&urlslug=World+Athletics+Scoring+Tables+of+Athletics','世界田联 2025 积分表')+
 src('https://www.worldathletics.org/en/news/ratified-world-records-kiplimo-tharp-wanyonyi','世界田联 · 男子 1000 米纪录核准')+
 src('https://resources.nihtoolbox.org/wp-content/uploads/2022/05/Toolbox_Scoring_and_Interpretation_Guide_for_iPad_v1.7-5.25.21.pdf#page=8','NIH Toolbox · 百分位和常模')+
 src('https://strengthlevel.com/strength-standards/bench-press/kg','Strength Level · 卧推')+
 src('https://strengthlevel.com/strength-standards/squat/kg','Strength Level · 深蹲')+
 src('https://strengthlevel.com/strength-standards/deadlift/kg','Strength Level · 硬拉')+
 src('https://www.pearsonassessments.com/content/dam/school/global/clinical/us/assets/ravens-2/ravens-2-sample-score-report-digital-form.pdf','瑞文推理 · 报告示例')+
 src('https://nihbabytoolbox.org/wp-content/uploads/2023/03/NIH-Toolbox-V3-Sample-ScoreReport.pdf#page=2','NIH Toolbox · 认知报告示例')+
 src('https://www.sport.gov.cn/jts/n4999/c28234029/part/28282167.pdf#page=109','体育总局 · 游泳等级')+'</div></details>'+
 '<hr class="sep"><h4 id="refWork">技术工作 · 独立负责到哪一步</h4>'+text('用以下问题回看项目。先确认谁做决定、谁验收、影响多大，再讨论个人能力。职位和工龄本身不决定级别。')+
 row('01','独立交付','能否把一个明确需求做成别人实际用过的成果？','对照记录　需求、个人实现、测试、验收和结果。')+
 row('02','处理复杂问题','你有没有在多种可行方案间权衡，定位陌生故障并验证收益？','对照记录　约束、关键决策、替代方案、前后指标。')+
 row('03','承担更大范围的责任','你的判断是否影响了多个团队的做法，结果能否持续？','对照记录　协作边界、采用时间、其他团队的独立反馈。')+
 text('以上为项目复盘问题。SFIA 9 从决策责任区分工作范围，没有直接映射到系统七阶。','muted')+
 src('https://sfia-online.org/en/sfia-9/responsibilities/generic-attributes-business-skills-behaviours/decision','SFIA 9 · 决策责任原文')+
 text('认知测验看同一版本报告的百分位。心算题数不代表智商，设备反应时也不代表人群百分位。','muted')
}
function drawReal(){
 const el=$('#realTable'),sex=$('#refSex').value,i=+$('#refAge').value;
 el.innerHTML=text((el.dataset.group===sex+'-'+i?'根据建档资料选组':'当前对照组')+'　·　对应体测单项分的最低原始值','muted')+table(['项目','60 分','80 分','100 分'],refData.map(z=>[z[0]+' ('+z[1]+')',...z[sex==='男'?4:5].map(x=>x[i])]))
}
const workLink=()=>'<button type="button" class="act" data-ref-works>我的实绩</button>';
function trial(){
 const field=(lane,name,opts)=>'<label>'+name+'<select data-trial-lane="'+lane+'">'+opts.map(([value,t])=>'<option value="'+value+'" '+(value===({A:80,S:160,W:200,E:0})[lane]?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 return '<div class="ref-trial05"><h4>换一组数试算</h4><p class="muted">假设每类各有一项有效记录。实绩仅判断可达境界，不增加战力。不会写入存档。</p><div>'+
  field('A','属性分',[10,15,20,25,30,35,40,45,50,60,70,75,80,90,100].map(n=>[Standing29.attribute(n),n+' 分']))+
  field('S','技能阶位',skillPower.map((n,i)=>[n,(i+1)+' 阶 · '+Assess.scale().ranks[i+1]]))+
  field('W','净资产',[[0,'0 元'],[20,'20 万'],[50,'50 万'],[100,'100 万'],[500,'500 万'],[3500,'3,500 万'],[10000,'1 亿'],[70000,'7 亿'],[700000,'70 亿'],[1000000,'100 亿'],[1e8,'1 万亿']].map(([n,t])=>[Standing29.wealth({resources:{assets:n*1e4,debt:0}}).points,t]))+
  field('E','最高实绩',[[0,'未计实绩'],...Rank.levels.slice(3).map(x=>[x.index,(x.index+1)+' 层 · '+x.label])])+
  '</div><output aria-live="polite"></output></div>'
}
function bindTrial(){
 const el=page.querySelector('.ref-trial05');
 if(!el)return;
 const update=()=>{
   const rows=[...el.querySelectorAll('select')].map(x=>({lane:x.dataset.trialLane,points:+x.value,series:'test-'+x.dataset.trialLane,keys:[]}));
   const proof=rows.pop().points,v=Standing29.evaluate(rows);
   el.querySelector('output').innerHTML='<span>属性与技能 '+Standing29.display(v.rawAbility)+' → 个人能力 '+Standing29.display(v.ability)+'　财富 '+Standing29.display(v.leads.W)+'</span><b>综合战力 '+Standing29.display(v.power).toFixed(2)+'</b><span>核实后可达 · '+Forms.title(Standing29.candidate(v,proof))+'</span>'
 };
 el.onchange=update;update()
}
function others(tab){
 if(tab==='境界'){
  const p=Rank.power(),current=p.index;
  return section('现实十境 · 4.4','一至三境按当前战力自动认定。四境起同时核对战力和本人实绩，已确认的高境保留，误评可更正。')+
   '<div class="pg25-ref-actions">'+btn('十境图鉴','境界')+btn('战力明细','战力')+workLink()+'</div>'+
   '<details class="ref-level"><summary>不同行业怎样核对个人实绩</summary>'+
   text('先对照目标层次，再找同场景下可复核的结果。以下示例用于整理依据，单一指标不直接授级。')+
   Rank.fieldExamples.map(([name,,body])=>text(name+'　'+body)).join('')+'</details>'+
   '<details class="ref-level"><summary>战力如何计算</summary>'+
   text('八维属性、技能和个人净资产分别计算。相同成绩可以同时证明属性和技能，两个面板各按标准计分。同一项目重复登记不叠加，同一技能的别名和子项归在一起。成就和收藏分不另加战力。')+
   '<div class="ref-formula05"><b>单项换算值 = 2<sup>原始点 ÷ 100</sup> − 1</b>'+
   text('100、200 和 300 点分别换成 1、3 和 7。每类独立项目由高到低，依次取换算值的全额、一半、四分之一，后续每项继续减半。')+
   '<b>个人原始点 = 100 × log₂（1 ＋ 属性和技能加权换算值之和）</b>'+
   text('个人原始点不超过 300 时全额保留，超过的部分只计 40%。例如六阶 450 点，单独折为 360 战力。财富不折减。')+
   '<b>综合战力 = 100 × log₂（1 ＋ 个人能力换算值 ＋ 财富换算值）</b></div>'+
   text('三阶技能单独计 160 战力，五阶单独计 320 战力。例如仅有 500 万元净资产时，战力为 300，已处三境。再核实四层及以上实绩可突破四境。')+
   trial()+
   text('按未舍入的值核对门槛。战力会随当前状态变化，历史巅峰单独记录。任务次数、称号和精灵的八维观察不参与计算。','muted')+
   '<div class="row ref-tools">'+link('属性','属性换算')+link('技能','七阶对照')+link('资源','财富档位')+'</div></details>'+
   '<details><summary>实绩怎么支持突破</summary>'+text('核对原始作品、个人贡献、独立验收和实际影响。多枚低层次徽章不能相加换取高层次实绩。同一份交付可以证明技能，也可核对实绩。')+
   text('四至七境分别需 300、320、360、400 战力。七境以上不再加码战力。八至十境继续核对传承、时代影响和跨代贡献。')+link('成就','查看品质与实绩层次')+'</details>'+
   Rank.levels.map((v,i)=>row(String(i+1).padStart(2,'0'),Forms.title(i)+(i===current?'　·　当前':''),Rank.gate(i),i<3?'当前战力落在本档时自动认定。':'实绩　'+v.test+'\n例　'+v.example+'\n未达标　'+v.fail,i===current)).join('')
 }
 if(tab==='成就')return section('成就 · 收藏与实绩','品质衡量难度和稀缺性，决定收藏分。实绩层次看做成的事及其现实影响，决定能支持哪一境。')+
  '<div class="pg25-ref-actions">'+btn('成就图鉴','成就')+workLink()+link('境界','查看突破条件')+'</div>'+
  '<details class="ref-level"><summary>十层实绩 · 从个人挑战到跨代贡献</summary>'+
  text('按本人实际贡献核对。同一件事可以解锁徽章，也可凭原始依据核对实绩。多项收藏不会自动合并升层。')+
  table(['层次','代表成果'],Rank.levels.map((v,i)=>[(i+1)+' 层',i?v.test:'完成一项有难度的个人挑战。一境本身没有成就要求。']),'ref-works05')+'</details>'+
  '<h4>六档收藏品质</h4>'+text('同一成果只计一次，同系列只取最高档。进步成就看同测法下的真实改善，单独升级凭据不算进步。')+
  Honor.grades().map(v=>row('+'+v.points,v.name+' · '+v.label,v.detail,'例如　'+v.example)).join('');
 if(tab==='称号')return section('称号 · 展示已核实的本领','称号是对达成条件的记录。佩戴称号只改变展示，不增加属性、技能分或境界。')+
 row('01','属性称号','一项属性通过实测达到 Lv.3。','例如达到要求的耐力可对应「行远不辍」。')+
 row('02','技能称号','一门技能通过二阶综合考核。','例如游泳的「逐浪人」，驾驶的「远行客」，攀岩的「问壁者」。')+
 row('03','成就称号','正式解锁相应成就并且依据有效。待复核成就须先核对。')+btn('称号收藏','称号');
 if(tab==='任务')return section('任务 · 对你而言有多难','难度相对当前精力、条件和熟练程度，由你选定。主线服务阶段目标，支线处理局部问题，日常用于周期行动。')+
 row('C','简单 · 已知做法','一次可完成。比如整理一份现有项目的成果清单。')+row('B','普通 · 多个步骤','需要协调或试验。比如把手工报表改为脚本并用两期数据对照。')+row('A','困难 · 关键条件待验证','已有经验不足以保证结果。比如从陌生需求到交付并获得客户验收。')+
 '<h4>四项核对</h4>'+text('任务　报表是否准时交付？\n目标　每周投入是否真的从 6 小时降到 2 小时？\n收益　省出的时间是否变成和家人相处的晚上？\n成长　有没有可比的作品或测试，能证明能力提升？','verbatim')+text('四项可以有不同结论。只有验收证据才能改变对应状态，完成次数不能替代收益。')+btn('查看任务','任务');
 if(tab==='资源')return section('资源 · 财富与可用储备','个人净资产反映资源实力。创造财富的能力与经营成果分别在技能和实绩中核对。净资产与属性、技能一样支持前三境自动晋升。四境起还要核对相应实绩，领域不限。')+
 table(['个人净资产','财富单项'],[['0',0],['50 万',100],['100 万',200],['500 万',300],['3,500 万',400],['7 亿',500],['70 亿',600],['100 亿','约 607.75'],['1 万亿','约 707.75']])+
 text('总资产含代存、现金等本人份额，减去本人负债。缺少总资产时，只取代存与可用现金中的较大项，扣除负债后作已知下限。资产和负债按分相减。没有负债请填 0，留空时暂不计分。','muted')+
 text('50 万元以内按比例计分，净资产为负时计 0。之后按对数比例计分。70 亿以上每增至原来的 10 倍加 50 点，连续折算。','muted')+
 '<details><summary>查看财富换算式</summary>'+text('50 万至 70 亿元之间，档内增加值 = 100 × ln（净资产 ÷ 本档起点）÷ ln（下一档起点 ÷ 本档起点）。先加回本档起点分，再参与战力合算。超过 70 亿元后，财富点 = 600 ＋ 50 × log₁₀（净资产 ÷ 70 亿元）。')+link('境界','查看晋升条件')+'</details>'+

 row('01','可动用储备 ÷ 月均必要开支','例如能动用 3 万元，每月必要开支 5 千元，覆盖 6 个月。','现金、储备和总资产存在重叠。定期和代存资金，需要确认可动用性。')+
 row('02','每周自主时间','按通常能够自己决定用途的时间登记，通勤、洗漱和必须休息的时间不能直接当作空余。','单次快照无法证明这些条件已持续数月。')+row('03','非工资净收入 ÷ 必要开支','按实收扣除成本。缺少月份不补零，不推算整年。')+'<div class="pg25-ref-actions">'+btn('资源里程碑','里程碑')+btn('资源总览','资源')+'</div>';
 return reality()
}
function show(tab='属性',key=''){
 const draw=()=>{page.innerHTML='<div class="ref-guide"><div class="tabs ref-tabs">'+tabs.map(n=>'<button class="'+(n===tab?'active':'')+'" data-table="'+n+'">'+n+'</button>').join('')+'</div>'+(tab==='属性'?attributes(key):tab==='技能'?skills(key):others(tab))+'</div>';
 $$('.ref-tabs button').forEach(t=>t.onclick=()=>show(t.dataset.table));
 const work=page.querySelector('button[data-ref-works]');
 if(work)work.onclick=()=>{openPanel('成就');Honor.achievements('实绩')};
 bindTrial();bindWeight();
 if($('#refSub'))$('#refSub').onchange=e=>{key=e.target.value;draw()};
 if($('#realTable')){drawReal();$('#refSex').onchange=$('#refAge').onchange=drawReal}
 const b=$('[data-attrgo]');if(b)b.onclick=()=>{openPanel('属性');Assess.detail(b.dataset.attrgo)};
 const sk=$('[data-skillgo]');if(sk)sk.onclick=()=>{const v=skillChoices()[+sk.dataset.skillgo];if(v.template)return Assess.newSkill(v.name);openPanel('技能');Assess.skillDetail(v.id)};
 $('.sheet').scrollTop=0;
 if(tab==='境界'&&key==='power')page.querySelector('.ref-level').open=true;
 if(tab==='现实参照'&&key==='work')$('#refWork').scrollIntoView({block:'start'})
 };
 draw()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ref]');if(!b||!S||!tabs.includes(b.dataset.ref))return;
 if(lastPanel!=='标准')openPanel('标准');
 show(b.dataset.ref,b.dataset.pick)
});
window.Reference={link,show,skillsNote,bindSkills,skillEntries}
})();
