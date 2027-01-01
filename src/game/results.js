// Explicit first-person test reports. Parse the entire message before making one revision.
window.Results=(()=>{
'use strict';
const aliases={
 // Recognize a legacy code but route new push-up reports to muscular endurance.
 // Longer names must precede their short aliases.
 'STR-01':'(?!)',
 'END-05':'(?:连续|标准)?(?:俯卧撑|俯卧撐|伏地挺身)',
 'STR-05':'(?:杠铃)?(?:平板)?卧推(?:1rm)?',
 'STR-06':'(?:杠铃)?深蹲(?:1rm)?',
 'STR-07':'(?:杠铃)?硬拉(?:1rm)?',
 'STR-08':'(?:原地)?(?:纵跳|垂直跳)(?:高度)?',
 'STR-09':'(?:男子\\s*)?(?:7\\.26(?:kg|公斤|千克)\\s*)?铅球',
 'AGI-05':'(?<![\\d.])(?:50|五十)米(?:短跑|跑步|跑)?',
 'AGI-06':'(?:(?:25|二十五)米?[×x*乘](?:4|四)米?|(?:4|四)[×x*乘](?:25|二十五)米)(?:折返跑?|往返跑?)?',
 'AGI-07':'(?:15|十五)米绕杆(?:跑)?',
 'AGI-08':'(?:30|三十)秒(?:钟)?(?:单摇)?跳绳|(?:单摇)?跳绳(?:30|三十)秒(?:钟)?',
 'INT-05':'(?:瑞文|瑞雯|瑞温)(?:标准|高级)?(?:推理|矩阵推理|智力)?(?:测验|测试)?',
 'INT-06':'(?:标准化)?智力综合(?:报告|测验|测评)?',
 'MEM-05':'列表排序(?:工作记忆)?',
 'MEM-06':'(?:图片|图像)顺序记忆',
 'MEM-07':'词语延迟回忆',
 'PER-05':'视觉搜索',
 'PER-06':'flanker\\s*(?:选择性)?(?:注意力|注意)?(?:测验|测试)?',
 'REA-05':'图形比较(?:处理速度)?',
 'STR-02':'(?:正握)?(?:引体向上|引体)',
 'STR-03':'立定跳远|原地跳远',
 'STR-04':'(?:双手平均)?握力(?:计)?',
 'AGI-01':'(?:100米|一百米|百米)(?:短跑|跑步|跑)?',
 'AGI-02':'(?:(?:4|四)[×x*乘](?:10|十)米)?折返跑',
 'AGI-03':'(?:(?:1|一)分钟)?(?:单摇)?跳绳(?:(?:1|一)分钟)?',
 'AGI-04':'闭眼单(?:脚|腿)(?:站立|站|平衡)',
 'END-01':'(?:(?:1000|一千|千)米|(?:1|一)(?:公里|千米|km))(?:跑步|长跑|跑)?',
 'END-02':'(?:(?:5000|五千)米|(?:5|五)(?:公里|千米|km))(?:跑步|长跑|跑)?',
 'END-03':'(?:肘撑)?平板支撑',
 'END-04':'(?:背)?靠墙(?:静蹲|静坐)',
 'FLX-01':'(?:坐位|坐姿)?体前屈',
 'FLX-02':'横(?:劈)?叉|横向劈叉',
 'FLX-03':'竖(?:劈)?叉|纵向劈叉',
 'FLX-04':'(?:背后|背部)(?:双手|两手|手指)?(?:互扣|互摸|相扣|触碰)',
 'INT-01':'(?:(?:1|一)分钟)?(?:两位数|2位数)?(?:加减法?)?心算(?:(?:1|一)分钟)?',
 'INT-02':'(?:24|二十四)点(?:游戏|心算)?',
 'INT-03':'(?:矩阵|图形)推理',
 'INT-04':'(?:空间|立体|图形)旋转',
 'MEM-01':'(?:(?:1|一)分钟)?(?:记数字|数字记忆|顺背数字)',
 'MEM-02':'数字倒背|倒背数字|倒序复述数字',
 'MEM-03':'(?:(?:5|五)分钟)?(?:记(?:忆)?(?:随机)?(?:词语|单词|词汇)|词语记忆|记词)',
 'MEM-04':'(?:24|二十四)小时后(?:回忆|记忆)(?:词语|单词|词汇)|(?:延迟|隔天|次日)回忆(?:词语|单词|词汇)',
 'PER-01':'(?:5[×x*乘]5|五乘五)舒尔特(?:方格|表)?|舒尔特(?:方格|表)?(?:5[×x*乘]5|五乘五)',
 'PER-02':'(?:7[×x*乘]7|七乘七)舒尔特(?:方格|表)?|舒尔特(?:方格|表)?(?:7[×x*乘]7|七乘七)',
 'PER-03':'找不同|找茬',
 'PER-04':'找指定数字|寻找指定数字',
 'REA-01':'(?:视觉|看色|变色)反应(?:速度|时间|时)?',
 'REA-02':'(?:听觉|声音)反应(?:速度|时间|时)?',
 'REA-03':'(?:(?:标准)?仪器选择|(?:四|4)方向(?:选择)?)反应(?:速度|时间|时)?',
 'REA-04':'(?:(?:30|三十)个?)?随机目标点击|点击(?:30|三十)个随机目标|随机点击(?:30|三十)个目标'
};
const ids=Object.keys(aliases);
const projects=new RegExp(ids.map(id=>'('+id+'(?![0-9])|'+aliases[id]+')').join('|'),'gi');
const datePattern=/(?:\d{4}[-/.年])?\d{1,2}月\d{1,2}[号日]?|\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|今天|今日|今早|今晚|昨天|昨日|昨晚|昨早|前天|前日|刚刚|刚才/g;
function day(token){
 if(/^刚/.test(token))return today();
 if(/^(今|昨|前)/.test(token))return today(token[0]==='今'?0:token[0]==='昨'?-1:-2);
 const a=token.match(/\d+/g);
 if(a.length===2)a.unshift(today().slice(0,4));
 const iso=a.map(n=>n.padStart(2,'0')).join('-');
 return validDay(iso)&&iso<=today()?iso:null
}
// Only complete clauses are accepted. Unrecognized prose, goals, questions and third-person reports never write.
const glue=/^(?:小辰怡|小兰|小岚|我本人|我自己|本人|自己|我的|我|刚|实际|这次|本次|已经|已|一起|另外|以及|还有|然后|顺便|同时|和|并且|并|也|又|再|是|的|都|只|了|共计|总共|一共|共|连续|一口气|一次性|单次|一下|完成|最终|结果|成绩|测评|测试|实测|复测|测得|测出|测到|测|答对|做对|做完|做到|做|达到|达|得到|得|记一下|记入|记录|更新|同步|保存|属性|录入|记下|登记|为|用时|耗时|花了|用|跑完|跑步|跑|跳了|坚持|保持|持续|撑了|拉了|记住|记对|正确|中位数|平均值|平均|速度|距离为|角度|最长|最快|最好|上午|下午|早上|晚上|中午|[,、。!;:=()…\s])/;
const amount=/^([+-]?(?:\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千]+(?:点[零〇一二三四五六七八九]+)?))(?:([:分'′])(?:钟)?(\d+(?:\.\d+)?|[零一二两三四五六七八九十]+|半)(?:秒钟|秒|"|″)?|(百分位数?|毫秒|分钟|小时|秒钟|千克|公斤|公分|厘米|毫米|道题|个词语|个词|词语|kg|ms|cm|mm|min|秒|分|时|度|°|个|次|下|米|题|道|位|斤|克|词|s|m|g)?)/;
function number(v){
 if(Number.isFinite(+v))return +v;
 if(v==='半')return 30;
 const [integer,fraction]=v.replace(/^[-+]/,'').replaceAll('两','二').replaceAll('〇','零').split('点');
 const digit=c=>'零一二三四五六七八九'.indexOf(c);
 let n=0,d=null,last=1e4;
 for(const c of integer){
  const k={十:10,百:100,千:1000}[c];
  if(k){
   if(k>=last||d===null&&c!=='十')return NaN;
   n+=(d??1)*k;d=null;last=k
  }else{
   if(d!==null&&d!==0)return NaN;
   d=digit(c)
  }
 }
 if(d&&last>=100&&last<10000&&!integer.includes('零'))return NaN;
 return (v.startsWith('-')?-1:1)*(n+(d||0)+(fraction?Number('0.'+[...fraction].map(digit).join('')):0))
}
function convert(t,raw,unit,byId){
 const f={
  个:{个:1,次:1,下:1},次:{次:1,个:1,下:1},位:{位:1,个:1},
  题:{题:1,道:1,道题:1},'°':{'°':1,度:1},
  秒:{秒:1,秒钟:1,s:1,毫秒:.001,ms:.001,分:60,分钟:60,min:60,小时:3600},
  ms:{秒:1000,秒钟:1000,s:1000,毫秒:1,ms:1},
  cm:{cm:1,厘米:1,公分:1,m:100,米:100,mm:.1,毫米:.1},
  米:{米:1,m:1,厘米:.01,cm:.01},
  百分位:{百分位:1,百分位数:1},
  kg:{kg:1,千克:1,公斤:1,斤:.5,g:.001,克:.001}
 };
 if(t.attribute==='MEM'&&t.unit==='个')f.个={个:1,词:1,词语:1,个词:1,个词语:1};
 if(!unit&&!byId&&!['个','次','位','题'].includes(t.unit))return NaN;
 const scale=f[t.unit]?.[unit||t.unit],n=raw*scale;
 if(!Number.isFinite(n)||!Number.isFinite(scale))return NaN;
 const value=scale===1?n:Number(n.toPrecision(12));
 // Suspect magnitudes go to the ordinary manual form instead of guessing the unit.
 const scaleTable=t.thresholds||Attr29.info(t)?.scale.map(p=>p[1]);
 if(!scaleTable?.length)return NaN;
 if(t.better==='lower'&&(value<=0||value<scaleTable.at(-1)*.5))return NaN;
 if(value>Math.max(t.zero,...scaleTable)*4)return NaN;
 return value
}
function parse(text){
 if(typeof text!=='string')return null;
 const message=text.normalize('NFKC').toLowerCase().replace(/[−﹣]/g,'-').replace(/，/g,',').replace(/\s+/g,' ').trim();
 if(!message||message.length>1400)return null;
 // Leave unrelated commands and hypothetical questions to the other assistant routes.
 if(/游泳|游了|游完|泳池|泳程|蛙泳|自由泳|骑车|骑行|步行|散步|任务|帮我规划|记住我|复盘|记录行动|成就|技能|战力|标准是|评分标准|怎么评分|测评清单|更正|上次.*错|怎么测|如何测|什么水平|怎么练|列出|制定/.test(message))return null;
 const records=[];
 const weights=[];
 let tokenized=message.replace(datePattern,a=>{records.push({date:day(a)});return '\x01'+(records.length-1)+'\x02'})
   .replace(/(\d)\s+(?=[米分秒点个小舒%]|kg|千克|公斤|斤|rm)|(?<=[×x])\s+|\s+(?=[×x])/g,'$1')
   .replace(/体重\s*(?:为|是|:)?\s*(\d+(?:\.\d+)?)(公斤|千克|kg|斤)/g,(_,n,u)=>{records.push({weight:+n/(u==='斤'?2:1)});return '\x01'+(records.length-1)+'\x02'});
 tokenized=tokenized.replace(projects,(name,...matches)=>{
   const key=ids[matches.slice(0,ids.length).findIndex(x=>x!==undefined)];
   const id=Attr29.effective(key);
   const item=LIB.attrs.items.find(x=>x.id===id);if(!item)return name;
   records.push({item,byId:name.toUpperCase()===key,...(name.includes('仪器选择')?{method:'standard'}:{})});return '\x01'+(records.length-1)+'\x02'
 });
 const sample=records.find(z=>z.item)?.item;
 if(!sample){
  if(/舒尔特/.test(message)&&/\d+(?:\.\d+)?\s*(?:秒|s)/.test(message))return {item:LIB.attrs.items.find(t=>t.id==='PER-01'),error:'请说明是 5×5 还是 7×7 舒尔特方格。'};
  if(/反应/.test(message)&&/\d+(?:\.\d+)?\s*(?:毫秒|ms)/.test(message))return {item:LIB.attrs.items.find(t=>t.id==='REA-01'),error:'请说明是视觉、听觉还是四方向反应。'};
  return null
 }
 const uncertain=why=>({item:sample,error:why});
 if(/[\x00-\x08]/.test(message)||/\d\s+\d/.test(tokenized))return uncertain();
 if(!/[0-9零一二三四五六七八九十百千万半]/.test(tokenized.replace(/\x01\d+\x02/g,'')))return null;
 if(records.some(z=>Attr29.continuousItem(z.item))&&
   (Assess.multiplePeriods(message)||/累计|累积|总共|总计|总量|一共|合计|共计|共|分段|分组|分开|多次|组|间歇|中途休息|\d\s*[×x*+]\s*\d/.test(message)))
  return uncertain('请单独写明一次连续完成的成绩，累计训练量可记到任务里。');
 if(/\?|吗|么|呢|如何|能否|多少|什么|怎么|是否|想要|想做|计划|如果|打算|准备|将要|明天|后天|希望|目标是|应该|假如|每天|每组|每次|练习|训练|组|大概|约|至少|还没|没有|没能|没做|不想|不要|暂不|举例|例如|比如|假设|朋友|同事|家人|别人|对方|同学|他|她|他们|教练|我俩|我们|挑战|明年/.test(message))return uncertain();
 const tokens=[],rows=[];
 let input=tokenized.replace(/\s+/g,'').replace(/[。.]$/,'').replace(/半分钟/g,'30秒').replace(/半小时/g,'30分钟').replace(/负(?=\d|[一二三四五六七八九十])/g,'-');
 // Only an explicit percentile is comparable. A percentage and a raw IQ score
 // do not describe an individual's rank within a norm group.
 input=input.replace(/(?:百分位数?(?:为|是|:)?p?|p)(\d+(?:\.\d+)?)/g,'$1百分位')
   .replace(/第(?=\d+(?:\.\d+)?百分位)/g,'');
 // Politeness belongs to a recording request, never to an instruction to exercise.
 // Reject the entire message before assembling even the first row of a mixed batch.
 input=input.replace(/(?:(?:请|麻烦)(?:帮我|给我)?|帮我|给我)(?=记录|录入|记下|登记|记入|记一下|保存|更新|同步)/g,'');
 if(/请|麻烦|帮我|给我|(?<![已刚])做(?!了|到|完|对)|(?:^|[,、。;!]|再|然后|一起|小辰怡)(?:做完|做到|完成|坚持|保持|持续|达到|跑|测)(?!了|得|到|出|完|试|评)/.test(input))
  return uncertain('这句话像训练指令，还不能确认已经完成。');
 while(input){
  const key=input.match(/^\x01(\d+)\x02/);
  if(key){
   const z=records[+key[1]];
   if(!z||z.date===null)return uncertain('日期无效或晚于今天。');
   const prev=tokens.at(-1);
   if(prev?.item&&z.item&&prev.item.id===z.item.id&&prev.byId!==z.byId)prev.byId=true;
   else tokens.push(z);
   input=input.slice(key[0].length);continue
  }
  const g=input.match(glue);
  if(g){input=input.slice(g[0].length);continue}
  const qty=input.match(amount);
  if(!qty)return uncertain();
  let raw=number(qty[1]),unit=qty[4]||'';
  if(qty[2]){
   const secs=number(qty[3]);
   if(!Number.isInteger(raw)||raw<0||!Number.isFinite(secs)||secs>=60)return uncertain('请核对分、秒的写法。');
   raw=60*raw+secs;unit='秒'
  }
  tokens.push({raw,unit});input=input.slice(qty[0].length)
 }
 let date=today(),pending=null,lastDate=false;
 for(const token of tokens){
  if(token.date){
   if((lastDate&&date!==token.date)||pending?.raw!==undefined)return uncertain('请把日期放在对应项目之前。');
   date=token.date;lastDate=true;continue
  }
  if(token.weight!==undefined){
   if(pending)return uncertain('请把体重和对应的测试成绩分别写完整。');
   weights.push({date,value:token.weight});lastDate=false;continue
  }
  if(!pending){pending=token;continue}
  const project=token.item?token:pending,quantity=token.item?pending:token;
  if(!project.item||quantity.raw===undefined)return uncertain('每项只写一个最终成绩。');
  const t=project.item,value=convert(t,quantity.raw,quantity.unit,project.byId);
  if(!Number.isFinite(value))return uncertain('请核对「'+t.name+'」的数值和单位（'+t.unit+'）。');
  const error=Assess.issue(t.id,value);
  if(error)return uncertain('「'+t.name+'」'+error);
  const prior=rows.find(r=>r.item.id===t.id&&r.date===date);
  if(prior&&prior.value!==value)return uncertain('同一天、同一项目有多个数字，请说明最终成绩。');
  if(!prior)rows.push({item:t,value,date,...(project.method?{method:project.method}:{})});
  pending=null;lastDate=false
 }
 if(pending||lastDate||!rows.length)return uncertain();
 const lifts=rows.filter(r=>Attr29.lift(r.item));
 if(lifts.length){
  if(weights.length!==1||weights[0].value<50||weights[0].value>100||lifts.some(r=>r.date!==weights[0].date))
   return uncertain('三大项请按测试日期分开登记，并写明当次体重（50–100 kg），例如“今天体重 61 kg，卧推 70 kg”。');
  for(const r of lifts)r.bodyWeight=weights[0].value
 }else if(weights.length)return uncertain('体重请与卧推、深蹲或硬拉成绩一起填写。');
 return {rows}
}
const detail=t=>({title:'查看'+LIB.attrs.attributes[t.attribute],fn:()=>{openPanel('属性');Assess.detail(t.attribute)}});
function clarify(t,why=''){
 return {text:why+'这次没有写入。请告诉我实测项目、成绩和单位。补录时请带上测试日期。',actions:[detail(t),{title:'按项目登记',fn:()=>Assess.record(t.id,'',today(),'')}]}
}
const format=n=>Number.isFinite(n)?String(Attr29.shown(n)):'未测';
const values=s=>new Map((window.Baseline?.attrs?.(s)||Assess.summary(s).attrs).map(a=>[a.code,a.score]));
function respond(text){
 if(!S||typeof text!=='string')return null;
 const explicit=/^\s*(?:按|记录|登记)?(?:系统|游戏)考核(?:\s*[：:,，]\s*|\s+|(?=我|今天|昨天|前天|刚才))/u;
 const game=explicit.test(text),result=parse(game?text.replace(explicit,''):text);
 if(!result)return null;
 if(!result.rows)return clarify(result.item,result.error);
 const staged={attrs:[...S.attrs]},added=[],same=[],history=Assess.history(S);
 for(const {item,value,date,bodyWeight,method} of result.rows){
  if(game&&!method&&!Attr29.game(item,bodyWeight))return clarify(item,'这个项目没有系统考核档。请按项目原测法单独登记。');
  const review=S.attrs.find(r=>Attr29.heldOral(r)&&Attr29.effective(r.itemId)===item.id&&r.date===date&&r.value===value);
  if(review)return {text:'这项成绩已留在旧记录中。请在测评记录里确认单次连续或转为训练，本次没有重复写入。',actions:[{title:'核对旧口述',fn:()=>{openPanel('属性');Assess.logs(item.attribute)}}]};
  const latest=history.findLast(r=>Attr29.effective(r.itemId)===item.id&&r.date===date);
  if(latest?.value===value){
   if(bodyWeight!=null&&latest.bodyWeight!==bodyWeight)return clarify(item,'同日同成绩的体重不同，请在原记录里更正。');
   const comparable=latest.eligible&&Attr29.main(item)&&!Attr29.options(item).length;
   if(!comparable&&(method||game)&&latest.method!==(method||'game'))return clarify(item,'同日同成绩已有其他测法。请在原记录里更正测法。');
   same.push(item.name);continue
  }
  if(!Assess.importRecord(staged,item.id,value,date,'小辰怡 · 本人口述实测｜'+text.trim(),method||(game?'game':''),{bodyWeight})){
   return clarify(item,'请核对「'+item.name+'」的成绩，或在测评记录中更正同日旧成绩。')
  }
  added.push(staged.attrs.at(-1))
 }
 const first=result.rows[0].item;
 if(!added.length)return {text:'同一天的相同成绩已经保存，没有重复计入。',actions:[detail(first)]};
 const before=values(S),ids=added.map(v=>v.id),powerBefore=window.Rank?.power?.(S).value;
 const label=spiritName()+(game?' · 系统考核 ':' · 登记测评 ')+added.length+' 项',summary=added.map(v=>v.date+' '+v.name+' '+v.value+' '+v.unit+(v.bodyWeight?'（体重 '+v.bodyWeight+' kg）':'')).join('；');
 if(!commit(label,d=>d.attrs.push(...added),summary))return {text:'本次未保存。请先检查档案状态，再核对测评记录。',actions:[detail(first)]};
 const who=S.id,rev=S.rev,receipt=S.events?.at(-1)?.id,after=values(S);
 const recent=Assess.history(S), lines=added.map(v=>{
  const row=recent.find(x=>x.id===v.id);
  return v.date+'　'+v.name+' '+v.value+' '+v.unit+(v.bodyWeight?'（体重 '+v.bodyWeight+' kg）':'')+(row?.calibrated&&Number.isFinite(row.score)?'　项目 '+format(row.score)+' 分':row?.status==='替代参照'&&Number.isFinite(row.score)?'　替代参照 '+format(row.score)+' 分，不参与定境':row?.eligible?'　'+row.status:'　仅记训练')
 });
 for(const code of new Set(added.map(v=>v.code))){
  const old=before.get(code),next=after.get(code);
  if(old!==next)lines.push(LIB.attrs.attributes[code]+'　'+format(old)+' → '+(next==null?'待复测，旧参考分已停用':format(next)+' 分'))
 }
 const projects=added.map(v=>recent.find(x=>x.id===v.id)).filter(Boolean);
 const powerAfter=window.Rank?.power?.(S).value;
 if(added.some(v=>v.method==='game'&&Attr29.race(v.itemId)))lines.push('已按日常计时登记。正式电计成绩可补充比赛依据后重新核算。');
 else if(game&&added.some(v=>v.method==='game'))lines.push('已按各项目成绩线登记。');
 else if(projects.some(v=>!v.eligible&&history.some(x=>x.itemId===v.itemId&&x.method==='game'))){
  lines.push('本次按原测法记录，保留原有系统考核成绩。若是同规程复测，可从原记录更正测法。下次也可直接说“系统考核，我今天……”。')
 }else if(projects.some(x=>!x.eligible&&Attr29.game(x.itemId)))lines.push('本次按原测法记录。指定“系统考核”可与同规程成绩复测。');
 if(Number.isFinite(powerBefore)&&Number.isFinite(powerAfter)){
  lines.push(powerBefore===powerAfter?'综合战力未变，仍为 '+powerAfter.toFixed(2)+'。':'综合战力　'+powerBefore.toFixed(2)+' → '+powerAfter.toFixed(2))
 }
 if(projects.filter(r=>r.calibrated).some((r,i,arr)=>arr.slice(0,i).some(prev=>prev.code===r.code)))lines.push('同方向取最高分，独立方向可补足最多 2 分，补足上限为 30 分。');
 if(projects.some(r=>!r.calibrated&&!r.eligible&&!Attr29.game(r.itemId)&&Attr29.choices(LIB.attrs.items.find(t=>t.id===r.itemId)).length))lines.push('口述未核对测法。若符合考核规程，可在记录中更正测法与依据。');
 if(same.length)lines.push(same.join('、')+' 已记录，未重复计入。');
 if(added.some(v=>history.concat(added).some(r=>r.itemId===v.itemId&&r.date>v.date)))lines.push('补录按实际测试日排序，当前水平以最近的可比成绩为准。');
 const respondUndo=msg=>window.Spirit?.receipt?Spirit.receipt(msg):notice(msg);
 const undo=()=>{
  if(!S||S.id!==who||S.rev!==rev||S.events?.at(-1)?.id!==receipt||!added.every(v=>S.attrs.some(r=>r.id===v.id&&r.type==='正式'))){
   respondUndo('档案已有后续变动，请在测评记录中逐条更正。');return false
  }
  const ok=commit('撤销本次测评录入',d=>{for(const v of d.attrs)if(ids.includes(v.id)){v.type='无效';v.score=null;v.reason='撤销本次口述录入'}},summary);
  if(ok){
   const recalculated=values(S);
   respondUndo('已撤销本次 '+ids.length+' 条录入。'+[...new Set(added.map(v=>v.code))].map(k=>LIB.attrs.attributes[k]+' '+format(recalculated.get(k))+(recalculated.get(k)==null?'':' 分')).join('，')+'。')
  }
  return ok
 };
 return {text:'已保存 '+added.length+' 条实测成绩。\n'+lines.join('\n'),actions:[detail(result.rows.find(r=>r.item.id===added[0].itemId).item),...(!game&&added.length===1&&!projects[0]?.eligible&&Attr29.game(added[0].itemId)?[{title:'核对测法',fn:()=>Assess.correct(added[0].id)}]:[]),{title:'撤销本次录入',fn:undo}]}
}
return {respond,parse}
})();
