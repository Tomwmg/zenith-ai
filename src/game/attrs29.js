// Keep historic receipts verifiable. Derive the current score from raw results.
window.Attr29=(()=>{
 'use strict';
 const table={
  "STR-01":{"kind":"基准","hint":"21 / 27 / 35 次","note":"连续动作按原规程。高次数偏局部耐力，不推最大力量。","scale":[[10,21],[20,27],[30,35]]},
  "STR-02":{"kind":"训练","hint":"原协议","note":"正握、全幅、无摆动。单列体重与动作深度，不和助力版本互换。","scale":[]},
  "STR-03":{"kind":"替代","hint":"210 / 230 / 250 cm","note":"改用锻炼标准表 4-29 的 60、80、100 分档作代理，起点不称全国均值。","scale":[[10,210],[20,230],[30,250]]},
  "STR-04":{"kind":"改测","hint":"44.7 / 49.7 / 54.7 kg","note":"改为有力手两次取优。双手平均另留旧版记录，不能直接换算。","scale":[[10,44.7],[20,49.7],[30,54.7]]},
  "AGI-01":{"kind":"专项","hint":"高段见下表","note":"电计、合规风速，冻结世界年度第八人 9.86 秒。短跑不能单独定义敏捷。","scale":[[40,12.55],[45,11.54],[50,10.88],[60,10.5],[70,10.25],[90,9.86],[100,9.58]]},
  "AGI-02":{"kind":"训练","hint":"可换 25 m × 4","note":"原 4×10 米仅训练。新测法 25.3 / 22.9 / 20.5 秒。距离改变后不可按比例折。","scale":[]},
  "AGI-03":{"kind":"训练","hint":"可换 30 秒跳绳跑","note":"原 1 分钟单摇仅训练。新测法 62 / 74 / 86 次。不能把成绩翻倍。","scale":[]},
  "AGI-04":{"kind":"基准","hint":"27 / 33 / 56 秒","note":"按习惯支撑脚两次取优。全国均值 26.8 秒，首档取整到 27。","scale":[[10,27],[20,33],[30,56]]},
  "END-01":{"kind":"替代","hint":"5:20 / 4:40 / 4:00","note":"采用锻炼标准表 4-29 的三档。旧 2:13 不能代表极限。另列核准过的 2:11.83。","scale":[[10,320],[20,280],[30,240]]},
  "END-02":{"kind":"专项","hint":"高段见下表","note":"仅场地 5,000 米电计。2024 年度第八人 12:49.65，旧满分 12:49 与它几乎相同。","scale":[[40,1026],[45,955.72],[50,880],[60,850],[70,811.4],[90,769.65],[100,755.36]]},
  "END-03":{"kind":"训练","hint":"原协议","note":"固定姿势与终止口径，比较有效时长。不能由一次静力成绩推心肺上限。","scale":[]},
  "END-04":{"kind":"训练","hint":"原协议","note":"固定角度与判停条件，与平板支撑同属静力表现，不能当成同时验证心肺。","scale":[]},
  "FLX-01":{"kind":"基准","hint":"5.2 / 10.4 / 15.6 cm","note":"固定零点，负值有效。量表满档与生理上限分开。","scale":[[10,5.2],[20,10.4],[30,15.6]]},
  "FLX-02":{"kind":"训练","hint":"原协议","note":"固定角度测量位置。180° 是本项量程终点，不授予人类极限。","scale":[]},
  "FLX-03":{"kind":"训练","hint":"原协议","note":"左右分开录，两侧均受协议约束。不能凭单侧最好成绩外推全身。","scale":[]},
  "FLX-04":{"kind":"训练","hint":"原协议","note":"正负距离与左右侧分开。肢体比例与项目条件需一并保留。","scale":[]},
  "INT-01":{"kind":"训练","hint":"换等难新卷","note":"固定位数、运算种类、时间及错误数。熟题单独存档。","scale":[]},
  "INT-02":{"kind":"训练","hint":"换等难新卷","note":"固定题目可解性、难度与有效解法，重复题不计正式复测。","scale":[]},
  "INT-03":{"kind":"训练","hint":"满卷换卷","note":"30 题最多 30。达到满分后换高难等值卷，不把满卷解释为智力极限。","scale":[]},
  "INT-04":{"kind":"训练","hint":"满卷换卷","note":"固定旋转角、遮挡、选项及用时。最多 30 题，换卷须核对难度。","scale":[]},
  "MEM-01":{"kind":"训练","hint":"随机数字串","note":"固定呈现速度、分组和回忆时间。不得复用已背熟的序列。","scale":[]},
  "MEM-02":{"kind":"训练","hint":"新串分级","note":"按长度分档记录正确率，起始长度、通过次数与终止规则一致。","scale":[]},
  "MEM-03":{"kind":"训练","hint":"保留题量上限","note":"150 词答对 151 个拒收。历史赛有 5 分钟 145 词，旧 130 不能宣称极限。语言、顺序和扣分不同不可直套。","scale":[]},
  "MEM-04":{"kind":"训练","hint":"固定回忆间隔","note":"独立新词表，记录延迟时间与复习情况，同词表的即时和延迟结果不作两条独立证据。","scale":[]},
  "PER-01":{"kind":"训练","hint":"随机方格","note":"同尺寸、随机新布局、固定点按方式，记录错点。","scale":[]},
  "PER-02":{"kind":"训练","hint":"随机方格","note":"49 个目标独立建表，不按 5×5 方格的耗时比例推算。","scale":[]},
  "PER-03":{"kind":"训练","hint":"平行图组","note":"固定差异的显著程度和位置分布，漏报与误报一并记。","scale":[]},
  "PER-04":{"kind":"训练","hint":"平行题组","note":"控制干扰项数量、字体和布局，固定目标数，先看正确率。","scale":[]},
  "REA-01":{"kind":"训练","hint":"同一设备","note":"视觉刺激，记录设备与输入延迟、有效次数和中位数，剔除预按。","scale":[]},
  "REA-02":{"kind":"训练","hint":"同一设备","note":"音频和视觉刺激分开，耳机与外放模式不混比。","scale":[]},
  "REA-03":{"kind":"改测","hint":"550 / 500 / 460 ms","note":"改用标准声光仪器五次应答、两轮取优。网页四方向键仅训练，不可套仪器分数。","scale":[[10,550],[20,500],[30,460]]},
  "REA-04":{"kind":"训练","hint":"固定设备与目标","note":"记录目标大小、移动距离、命中率和输入方式。鼠标与触屏分开。","scale":[]}
 };
 const version='0.6',gameVersion='0.7',idOf=t=>typeof t==='string'?t:t?.id;
 // Existing immutable receipts are verified using the exact original anchors.
 const previous={...table};
 const grades=[10,15,20,25,30],percentiles=[50,75,90,95,98];
 const pairs=values=>values.map((v,i)=>[grades[i],v]);
 // Men's Strength Level body-weight tables at 5 kg intervals from 50 to 100 kg.
 // The intermediate/advanced midpoint supplies the 25-point marker.
 const liftStandards=[[50,27,41,58,78,101],[55,32,47,65,87,110],[60,37,53,72,95,119],[65,42,59,79,102,128],[70,47,64,85,110,136],[75,51,70,92,117,144],[80,56,75,98,124,151],[85,60,80,104,130,158],[90,65,85,109,137,165],[95,69,90,115,143,172],[100,73,95,120,149,179],[50,36,55,78,106,137],[55,43,63,88,118,150],[60,49,71,98,129,162],[65,56,79,107,139,174],[70,62,86,116,149,185],[75,69,94,124,159,196],[80,75,101,132,168,206],[85,81,108,140,177,216],[90,87,115,148,186,226],[95,93,121,156,194,235],[100,98,128,163,203,244],[50,46,68,96,129,164],[55,54,77,107,141,178],[60,61,86,117,153,191],[65,68,95,127,164,204],[70,75,103,137,175,216],[75,82,111,146,186,228],[80,89,119,155,196,239],[85,96,127,164,205,250],[90,102,134,172,215,260],[95,108,141,180,224,270],[100,114,148,188,232,279]];
 const lift=t=>['STR-05','STR-06','STR-07'].includes(idOf(t));
 function liftCurve(t,w=60,old=false){
  if(!Number.isFinite(w)||w<50||w>100)return null;
  const i=Math.min(9,Math.floor((w-50)/5)),f=(w-50)/5-i;
  const pos=i+11*(Number(idOf(t).slice(-1))-5);
  const a=liftStandards[pos],b=liftStandards[pos+1];
  const v=a.slice(1).map((x,j)=>x+f*(b[j+1]-x));
  v.splice(3,0,(v[2]+v[3])/2);
  v.splice(5,0,(v[4]+v[5])/2);
  return v.slice(0,old?5:7).map((x,j)=>[10+5*j,Math.round(x*10)/10])
 }
 const liftNote='按测量时体重对照男性训练者单次最大有效重量。25、35 分取相邻档中点，40 分对应 Strength Level 的 Elite 档。';
 const report='填报告的常模百分位，如 P90 填 90，请勿填正确率。注明报告、参考群体和年龄校正口径。P99 及以上有报告依据最高 35 分。';
 const items=[];
 const specFor=(scale,note,unit,kind='基准')=>({kind,note,scale,hint:scale.filter(([n])=>[10,20,30].includes(n)).map(x=>x[1]).join(' / ')+' '+unit});
 function add(id,name,unit,values,protocol,better='higher'){
  items.push({id,name,unit,version,attribute:id.split('-')[0],better,protocol,thresholds:null,zero:0});
  table[id]=specFor(lift(id)?liftCurve(id,60,true):pairs(values),protocol,unit)
 }
 add('STR-05','卧推','kg',null,liftNote);
 add('STR-06','深蹲','kg',null,liftNote);
 add('STR-07','硬拉','kg',null,liftNote);
 add('STR-08','纵跳','cm',[34.6,39.2,42.3,44.6,48.1],'原地纵跳，记录高度。');
 add('STR-09','男子 7.26 kg 铅球','米',[],'按成年男子 7.26 kg 铅球正式比赛成绩核对。');
 table['STR-09']={kind:'专项',hint:'按比赛成绩核对',note:'40 至 70 分参照运动员技术等级成绩线。90 分以 2024 巴黎奥运男子铅球季军 22.15 米作参照，另核世界级成绩。纪录档须核准。',scale:[[40,11],[45,12.5],[50,16.2],[60,18],[70,20.1],[90,22.15],[100,23.56]]};
 add('AGI-05','50 米跑','秒',[9,8,7,6.8,6.6],'直线跑，按男大学生体测线参照。','lower');
 add('AGI-06','25 米 × 4 折返跑','秒',[25.3,24.1,22.9,21.7,20.5],'按男子 30–34 岁国家体育锻炼标准。','lower');
 add('AGI-07','15 米绕杆跑','秒',[11.1,10.5,9.9,9.3,8.7],'按男子 30–34 岁国家体育锻炼标准。','lower');
 add('AGI-08','30 秒跳绳','次',[62,68,74,80,86],'记录 30 秒实际过绳次数。');
 add('END-05','连续俯卧撑','次',[21,27,31,35,40],'上肢肌肉耐力，连续完成次数。');
 for(const [id,name] of [['INT-05','瑞文推理'],['INT-06','标准化智力综合报告'],['MEM-05','列表排序'],['MEM-06','图片顺序记忆'],['MEM-07','词语延迟回忆'],['PER-05','视觉搜索'],['PER-06','Flanker 注意测验'],['REA-05','图形比较']])add(id,name,'百分位',percentiles,report);
 // Public senior finals only. Discrete national / world / ratified-record
 // lines use the 2024 podium and frozen world records, with no lower curve.
 const comparable={
  'AGI-09':['女子 100 米跑',[11.41,10.92,10.49],9],
  'AGI-10':['男子 200 米跑',[20.85,19.70,19.19],17],
  'AGI-11':['男子长池 100 米自由泳',[48.33,47.49,46.40],41]
 };
 const specialOnly=t=>Object.hasOwn(comparable,idOf(t));
 for(const [id,[name,lines]] of Object.entries(comparable)){
  const protocol=id==='AGI-11'?'男子 50 米长池个人自由泳决赛，自动计时。仅体现水中短程速度，不以分段、接力或出发反应替代。':
    name+'室外个人决赛，全自动电计，顺风不超过 2.0 米/秒。起跑反应不计入反应属性。';
  add(id,name,'秒',[],protocol,'lower');
  table[id]={kind:'专项',hint:'按公开组决赛成绩核对',note:protocol,scale:lines.map((v,i)=>[[75,90,100][i],v])}
 }
 const catalog=window.LIB?.attrs?.items;
 if(Array.isArray(catalog))for(const item of items)if(!catalog.some(v=>v.id===item.id))catalog.push(item);
 const added=new Set(items.map(x=>x.id));
 for(const [id,u,a] of [
  ['STR-01','次',[21,27,31,35,40]],['STR-04','kg',[44.7,49.7,52.6,54.7,57.8]],
  ['AGI-04','秒',[23,33,45,56,76]],['END-01','秒',[320,300,280,260,240]],
  ['FLX-01','cm',[6,10.4,13.4,15.6,19.1]],['REA-03','ms',[550,500,470,460,440]]
 ]){
  table[id]=specFor(pairs(a),id==='STR-01'?'旧版俯卧撑归入耐力，新成绩使用连续俯卧撑。':id==='END-01'?'国家体育锻炼标准男子 30–34 岁组。':previous[id].note,u,previous[id].kind==='改测'?'改测':'基准')
 }
 const main=t=>['基准','改测'].includes(table[idOf(t)]?.kind)&&idOf(t)!=='STR-01';
 // Calibration belongs to the scoring receipt, independently of the test protocol.
 const calibration=8;
 // Never advertise an unearned whole point by rounding a fractional score up.
 function shown(x){
  if(!Number.isFinite(x))return null;
  const eps=Number.EPSILON*Math.max(1,Math.abs(x))*4;
  const rounded=Math.round((x+eps)*100)/100;
  return Number.isInteger(rounded)&&rounded>x+eps?rounded-.01:rounded
 }
 const race=t=>['AGI-01','END-01','END-02'].includes(idOf(t));
 const event=t=>race(t)||idOf(t)==='STR-09'||specialOnly(t);
 // Men's Running Level snapshots plus explicitly interpolated milestones.
 // 1000 m bridges the 30–34 exercise table and the university year 1–2 line.
 // Higher 1000 m anchors use equal WA 2025 points with men's 800 m, not titles.
 const runs={
  'AGI-01':[[10,17.7],[15,16.1],[20,14.5],[25,14.01],[30,13.53],[35,13.04]],
  'END-01':[...table['END-01'].scale,[35,197]],
  'END-02':[[10,1838],[15,1578],[20,1361],[25,1273.5],[30,1186],[35,1050]]
 };
 const thousand=[[40,167.83],[45,157.98],[50,147.87],[60,143.22],[70,137.01],[90,132.77],[100,131.83]];
 const refreshed={};
 for(const [id,levels] of Object.entries(runs)){
  const band=id==='END-01'?thousand:table[id].scale;
  refreshed[id]={...table[id],scale:[...levels,...band],note:id==='END-01'?
   '10–30 分参照国家体育锻炼标准，35 分参照大学男生体测。40–70 分由世界田联 800 米同积分折算，非官方 1000 米等级。':
   '日常计时参照 Running Level 男性样本，40–70 分参照体育总局男子田径等级。'}
 }
 for(const t of items)if(t.unit==='百分位')refreshed[t.id]={...table[t.id],scale:[...table[t.id].scale,[35,99]]};
 function info(t,w=60,old=false){
  if(lift(t))return specFor(liftCurve(t,w,old)||[],liftNote,'kg');
  return (!old&&refreshed[idOf(t)])||table[idOf(t)]
 }
 const availableFor=t=>(info(t)?.scale||[]).map(x=>x[0]).filter(n=>n>30).concat(event(t)&&!specialOnly(t)?[75]:[]).sort((a,b)=>a-b);
 const available=code=>[...new Set(Object.keys(table).filter(id=>id.startsWith(code+'-')).flatMap(availableFor))].sort((a,b)=>a-b);
 const groups={
  '上肢推力':['STR-05'],'下肢力量':['STR-06'],'髋部拉力':['STR-07'],'爆发力':['STR-03','STR-08','STR-09'],'握力':['STR-04'],'上肢拉力':['STR-02'],
  '直线速度':['AGI-01','AGI-05','AGI-09','AGI-10','AGI-11'],'变向':['AGI-02','AGI-06','AGI-07'],'协调':['AGI-03','AGI-08'],'平衡':['AGI-04'],
  '心肺耐力':['END-01','END-02'],'肌肉耐力':['END-03','END-04','END-05','STR-01'],
  '躯干与下肢':['FLX-01'],'髋部活动':['FLX-02','FLX-03'],'肩部活动':['FLX-04'],
  '推理参照':['INT-03','INT-05','INT-06'],'计算':['INT-01','INT-02'],'空间处理':['INT-04'],
  '工作记忆':['MEM-01','MEM-02','MEM-05'],'情景记忆':['MEM-03','MEM-04','MEM-06','MEM-07'],
  '观察辨别':['PER-01','PER-02','PER-03','PER-04','PER-05'],'选择性注意':['PER-06'],
  '简单反应':['REA-01','REA-02'],'选择反应':['REA-03'],'处理速度':['REA-04','REA-05']
 };
 const directions=Object.fromEntries(Object.entries(groups).flatMap(([name,ids])=>ids.map(id=>[id,name])));
 const direction=t=>directions[idOf(t)]||idOf(t);
 const family=direction;
 const protocols={
  'STR-09':'男子 7.26 kg 铅球 · 正式比赛',
  'STR-04':'握力计 · 有力手两次取优',
  'AGI-04':'闭眼单脚 · 习惯支撑脚两次取优',
  'REA-03':'标准声光仪器 · 5 次应答，两轮取优',
  'AGI-01':'男子 100 米 · 电计，风速合规',
  'END-02':'男子场地 5000 米 · 电计'
 };
 const names={'STR-09':'男子 7.26 kg 铅球','STR-04':'有力手握力','AGI-04':'习惯支撑脚闭眼单脚站立','REA-03':'仪器选择反应','AGI-01':'电计 100 米跑','END-02':'场地电计 5000 米跑'};
 const previousOptions=t=>!protocols[t?.id]?[]:[
  ['','原测法 · 仅训练'],['standard',protocols[t.id]],
  ...(info(t).kind==='专项'?[['national','上述规程 · 另有全国顶尖凭据'],['world','上述规程 · 另有世界前沿凭据'],['record','上述规程 · 另有核准纪录凭据']]:[])
 ];
 // Older selector-only awards still round-trip, but cannot be created again.
 const options=t=>previousOptions(t).slice(0,2);
 // 3.0 permits opt-in gameplay scales, independent of 0.3 protocols and trial cards.
 // No blank method, historical training entry or oral report silently opts in.
 const priorGame='0.4';
 const oldGames={
  'STR-01':[21,27,35,55], 'STR-02':[2,5,10,17], 'STR-03':[210,230,250,280],
  'AGI-02':[13,12.2,11.5,10.5], 'AGI-03':[100,130,160,205],
  'END-01':[320,280,240,210], 'END-03':[60,120,180,360], 'END-04':[60,120,180,360],
  'FLX-01':[5.2,10.4,15.6,22], 'FLX-03':[100,115,130,150], 'FLX-04':[-15,-10,-5,2],
  'INT-01':[10,15,20,29], 'INT-02':[3,5,8,15], 'INT-03':[10,14,18,24], 'INT-04':[10,14,18,24],
  'MEM-01':[10,15,20,33], 'MEM-02':[4,5,6,8], 'MEM-03':[10,15,20,33],
  'PER-01':[30,26,23,18], 'PER-02':[90,78,68,54], 'PER-03':[180,150,120,80], 'PER-04':[40,35,30,23],
  'REA-01':[280,255,235,208], 'REA-02':[230,210,190,168], 'REA-03':[500,460,420,360], 'REA-04':[18,16,14,11]
 };
 // Keep the stored v0.4 scale solely to validate historical scores. Repeat the
 // changed tests before using them as evidence, and never alter a prior receipt.
 const revised={'INT-03':[14,19,24],'INT-04':[21,25,28],'PER-03':[100,75,55],'MEM-03':[10,15,20]};
 const games={...oldGames,...revised};
 const oldGame=t=>oldGames[idOf(t)]?.map((x,i)=>[[10,20,30,45][i],x])||null;
 const priorScale=t=>games[idOf(t)]?.slice(0,3).map((x,i)=>[[10,20,30][i],x])||null;
 const game=(t,w=60,old=false)=>!old&&race(t)?runs[idOf(t)]:lift(t)?liftCurve(t,w,old):((main(t)&&!protocols[idOf(t)])||idOf(t)==='STR-01'?info(t,w,old).scale:priorScale(t));
 const changed=id=>Object.hasOwn(revised,id);
 const specialTests=new Set(['STR-09','STR-02','STR-03','AGI-01','AGI-03','END-01','END-02','FLX-01','INT-01','INT-02','MEM-02','PER-01','PER-04','REA-01','REA-03']);
 const supportsSpecial=t=>event(t);
 const gameNote=t=>race(t)?'日常计时最高 35 分。40 分起请选择正式电计并填写比赛成绩依据。':main(t)&&!protocols[idOf(t)]?info(t).note:({
  'INT-03':'每次换 30 道图阵题，14 题起计。','INT-04':'30 题随机混排，至少答对 21 题。只选同一答案无法过线。',
  'PER-03':'三轮取含罚时的中位数，每轮最多误点 3 次。第 4 次误点时，本次只练习。',
  'MEM-03':'使用新词表。重复词只计一次，每多写一个错误词扣 1 个，按扣除后的净答对数计分。'
 })[idOf(t)]||({
  STR:'按同样动作和器械计数或测距。',AGI:'按相同距离、器材和计时规程复测。',
  END:'一项测跑步，一项测肌肉耐力。平板支撑与静蹲只选一项。',
  FLX:'保持测量位置、零点与左右口径一致。',INT:'不同日期请换等难度的新题，熟题只作训练。',
  MEM:'每次使用不同内容，保持呈现速度与回忆间隔一致。',PER:'每次随机换题并按规程计入错点。两种方格只选一项。',
  REA:'使用相同设备和输入方式。视觉与听觉简单反应只选一项，另选方向判断或目标点击。'
 })[idOf(t)?.split('-')[0]]||'';
 function choices(t,online=false){
  if(specialOnly(t))return [['','训练 · 只留成绩'],...(online?[]:[['special','最高公开组 · 核实决赛成绩']])];
  const old=options(t);
  const base=old.length&&!online?old:[['',!old.length&&['基准','替代'].includes(info(t)?.kind)?'原测法 · '+info(t).kind:'原测法 · 仅训练']];
  return [...base,...(idOf(t)==='END-01'?[['standard','男子场地 1000 米 · 正式电计']]:[]),
   ...(game(t)?[['game',(race(t)?'日常计时':'拓展考核')+' · 最高 '+game(t).at(-1)[0]+' 分']]:[]),
   ...(supportsSpecial(t)&&!online?[['special','独立专项 · 另核公开依据']]:[]),
   ...(!old.length&&info(t)?.kind==='基准'?[['training','训练 · 不参与复测']]:[])]
 }
 const isNew=method=>['game','special','training'].includes(method);
 const specialVersion='0.8';
 const validVersion=v=>['0.3',priorGame,'0.5',version,gameVersion,specialVersion].includes(v);
 const clean=x=>typeof x==='string'?x.normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu,'').toLowerCase():'';
 const hasProof=(x,n)=>typeof x==='string'&&x.length<=1600&&clean(x).length>=n&&!/(待补|暂无|不详|不确定|待核|示例|未认证|未核实|尚未|没有凭据|没有证据|^(.)\1+$)/.test(clean(x));
 const meets=(t,x,threshold)=>t.better==='lower'?x<=threshold:x>=threshold;
 // Pre-calibration specialty thresholds are receipt-only. The published
 // athletics results remain comparable, generic self-selected honors do not.
 const specialLevels=[45,60,75,90,100];
 const highLines={
  'STR-02':[17,25,40,60,80], 'STR-03':[280,290,320,350,373],
  'AGI-03':[205,250,295,350,400], 'END-01':[210,180,157.5,140,131.83],
  'FLX-01':[22,24,28.5,34,38], 'INT-01':[29,40,58,80,100],
  'INT-02':[15,23,35,52,65], 'MEM-02':[8,9,11,15,20],
  'PER-01':[18,15,12,9,7], 'PER-04':[23,18,13.5,9,6],
  'REA-01':[208,185,162.5,140,120], 'REA-03':[360,310,265,220,190]
 };
 // The three event tables keep their original official result anchors.
 // Our 75 line interpolates 1/4 of the distance from the 70 to 90 reference.
 for(const id of ['AGI-01','END-02','STR-09']){
  const a=table[id].scale.map(v=>v[1]),v=a[4]+(a[5]-a[4])/4;
  highLines[id]=[a[1],a[3],Number(v.toFixed(2)),a[5],a[6]]
 }
 const frozenFloor=(t,level)=>highLines[idOf(t)]?.[specialLevels.indexOf(level)];
 const specialLevelsFor=t=>event(t)?[75,90,100]:[];
 const specialFloor=(t,level)=>!event(t)?undefined:specialOnly(t)?table[idOf(t)].scale.find(([n])=>level===n)?.[1]:idOf(t)!=='END-01'?frozenFloor(t,level):
  level===75?Number((thousand[4][1]*.75+thousand[5][1]*.25).toFixed(2)):thousand.find(([n])=>n===level)?.[1];
 const specialScale=t=>supportsSpecial(t)?(specialOnly(t)?specialLevelsFor(t):specialLevels).map(i=>[i,specialFloor(t,i)]):[];
 const eventScale=t=>specialOnly(t)?specialScale(t):info(t).scale.concat([[75,specialFloor(t,75)]]).sort((a,b)=>a[0]-b[0]);
 const oldTier=m=>['national','world','record'].includes(m);
 // Old verbal entries stored only a generic source and the canonical item
 // name. A label such as “连续俯卧撑” cannot prove the original wording.
 const continuousItem=t=>['STR-01','END-05','STR-02','END-03','END-04'].includes(idOf(t));
 function oralState(r,t=r?.itemId){
  if(!r||!continuousItem(t)||!['正式','等价'].includes(r.type)||
    !(r.method==='game'||!r.method&&['STR-01','END-05'].includes(idOf(t)))||
    !/^(?:小辰怡|小兰|小岚)\s*·\s*本人口述实测$/.test(String(r.source||'').trim()))return '';
  const a=r.oralReview;
  return a&&a.measured===r.date&&a.value===r.value&&['continuous','training'].includes(a.decision)?a.decision:'pending'
 }
 const heldOral=r=>['pending','training'].includes(oralState(r));
 // Input sanity limits only. Timed counts allow a wide margin, reverse
 // digits stop at 20 and each grid tap allows at least 50 ms.
 const cognitiveBounds={
  'INT-01':[0,300],'INT-02':[0,300],'MEM-02':[0,20],
  'PER-01':[1.25,86400],'PER-02':[2.45,86400],'PER-03':[.5,86400],'PER-04':[.5,86400]
 };
 function cognitiveIssue(t,x){
  const bounds=cognitiveBounds[idOf(t)];
  if(!bounds)return '';
  if(!Number.isFinite(x)||x<bounds[0]||x>bounds[1])return '数值超出本项目的录入范围，请核对成绩和单位。';
  return ''
 }
 function oldFloor(t,level){
  const spec=table[idOf(t)];
  return spec?.kind==='专项'?spec.scale[({45:1,60:3,75:3,90:5,100:6})[level]][1]:oldGames[idOf(t)]?.[3]
 }
 function comparableError(t,r){
  const v=r.special,swim=t.id==='AGI-11';
  if(v.discipline!==t.id||v.division!==(v.level===75?'national':'world')||v.senior!==true||v.electronic!==true)
   return '请核实本项目、全国或世界最高公开组个人决赛及全自动计时。';
  const proof=[v.event,r.source].join(' ').normalize('NFKC');
  if(/(?:世青|青奥|青运|青年(?:组|赛|田径|游泳|锦标赛)|青少年|少年组|分龄|学生组|校运|职工组|业余组|大师组|预赛|半决赛|接力|首棒|分段|手计|手动计时|起跑反应|出发反应|U[- ]?(?:1[0-9]|2[0-3])\b|junior|youth|relay|semi[- ]?final)/i.test(proof))
   return '仅接受同项目最高公开组个人决赛的完整正式成绩。';
  if((t.id==='AGI-09'?/男子|男生|男百|\bmen\b/i:/女子|女生|女百|\bwomen\b/i).test(proof))return '成绩单组别与项目不符。';
  if(Math.abs(r.value*100-Math.round(r.value*100))>1e-7)return '请按正式成绩单录入，精确到百分之一秒。';
  if(swim){
   if(v.poolLength!==50||v.stroke!=='freestyle'||v.wind!=null||/短池|25\s*(?:米|m)\s*池|蝶泳|仰泳|蛙泳|混合泳|短跑|田径|(?:200|400|800|1500)\s*(?:米|m)|50\s*(?:米|m)\s*(?:自|free)/i.test(proof))return '须为 50 米长池男子 100 米自由泳个人决赛。'
  }else if(!Number.isFinite(v.wind)||v.wind>2||v.wind< -20||v.poolLength!=null||v.stroke!=null||
    /室内|游泳|自由泳|风速未知|超风速/.test(proof)||(t.id==='AGI-09'?/200\s*(?:米|m)|二百米/i:/100\s*(?:米|m)|(?<![二两])百米/i).test(proof))
    return '请核对室外短跑项目与实测风速，顺风最多 2.0 米/秒。';
  if(!swim){
   const reported=proof.match(/(顺风|逆风|风速)(?:为)?\s*[:：]?\s*([+-]?\d+(?:\.\d+)?)\s*(?:米|m)\s*\/\s*(?:秒|s)/i);
   if(reported&&(reported[1]==='逆风'?-Math.abs(+reported[2]):+reported[2])!==v.wind)return '成绩单风速与录入风速不一致。'
  }
  return ''
 }
 function specialError(t,r,old=false){
  const v=r.special;
  if(!(old?specialTests.has(t.id):supportsSpecial(t))||!v||!['正式','无效'].includes(r.type))return '专项必须使用本人的正式成绩。';
  if(!(old?r.version===priorGame?[60,75,90,100]:specialLevels:[75,90,100]).includes(v.level)||v.confirmed!==true)return '请核实本人、公开组别和成绩层次。';
  if(!hasProof(v.event,3)||v.event.length>80||!hasProof(v.issuer,3)||v.issuer.length>120||
     !hasProof(r.source,6)||/^本人按项目流程实测$/.test(r.source.trim())||new Set([v.event,v.issuer,r.source].map(clean)).size<3)
    return '请分别填写场次编号、核验机构与可追溯的成绩单依据。';
  if(v.level>=75&&(!Number.isInteger(v.place)||v.place<1||v.place>(v.level===100?1:3)))return '请核对公开组正式名次。';
  if(v.level===100&&(!hasProof(v.record,5)||v.record.length>160||[v.event,v.issuer,r.source].some(x=>clean(v.record)===clean(x))))return '请另填世界纪录核准文件或公告编号。';
  if(specialOnly(t)){
   const issue=comparableError(t,r);if(issue)return issue
  }
  const floor=(old?r.version===specialVersion?frozenFloor:oldFloor:specialFloor)(t,v.level);
  if(!Number.isFinite(v.benchmark)||v.benchmark<=0||!meets(t,v.benchmark,floor))return '独立对照线需至少达到 '+floor+' '+t.unit+'，并与本次测法一致。';
  if(!meets(t,r.value,v.benchmark))return '实际成绩还未达到所填对照线。';
  return ''
 }
 function check(t,r,verifyStored=false){
  const method=r.method;
  if(!t)return '无法识别测评项目。';
  const old=verifyStored&&r.calibration!==calibration;
  if(specialOnly(t)){
   if(r.calibration!==calibration||(method==='special'?r.version!==specialVersion:!!method||r.version!==version))return '该项目仅支持本版训练记录或公开组专项核验。';
   if(!Number.isFinite(r.value)||r.value<comparable[t.id][2]||r.value>86400)return '请核对完整项目用时，单位为秒。'
  }
  if(r.calibration!=null&&(r.calibration!==calibration||![version,gameVersion,specialVersion].includes(r.version)))return '无法识别成绩标尺。';
  if(!verifyStored&&r.type!=='无效'){
   const issue=cognitiveIssue(t,r.value);if(issue)return issue
  }
  if(r.version===specialVersion&&method!=='special')return '请核对专项版本。';
  if(added.has(t.id)){
   if(![version,gameVersion,specialVersion].includes(r.version)||(r.unit!=null&&r.unit!==t.unit)||(r.code!=null&&r.code!==t.attribute))return '请核对考核版本、属性和单位。';
   if(!Number.isFinite(r.value)||r.value<0||r.value>1e7)return '请核对实际成绩。';
   if(t.unit==='百分位'&&r.value>100)return '测评报告百分位须在 0 至 100 之间。';
   if(t.unit==='次'&&!Number.isInteger(r.value))return '次数须为非负整数。';
   if((t.better==='lower'||lift(t)||t.id==='STR-09')&&r.value<=0)return '请填写大于零的成绩。';
   if(lift(t)&&!liftCurve(t,r.bodyWeight??null))return '三大项须同时填写测量时体重，当前对照范围 50 至 100 kg。';
   if(!lift(t)&&r.bodyWeight!=null)return '仅三大项需要另填体重。'
  }

  if(r.eventTag!=null&&(!clean(r.eventTag)||r.eventTag.length>80||method==='special'))return '请核对场次编号。';
  if(method!=='special'&&r.special!=null)return '专项资料与测法不匹配。';
  if(isNew(method)){
   if(![priorGame,'0.5',gameVersion,specialVersion].includes(r.version))return '请核对新版测法。';
   if(method==='special')return specialError(t,r,old);
   if(!choices(t).some(x=>x[0]===method)||old&&method==='game'&&!game(t,60,true))return '请核对新版测法。';
   return ''
  }
  if([priorGame,'0.5',gameVersion].includes(r.version))return '未选择新版测法。';
  if(method==null||method==='')return '';
  const thousandRace=!old&&t.id==='END-01'&&method==='standard'&&r.version===version;
  if(!thousandRace&&(![version,'0.3'].includes(r.version)||!(old?previousOptions:options)(t).some(x=>x[0]===method)))return '请核对测法。';
  const {kind,scale}=table[t.id];
  if(!thousandRace&&kind!=='专项')return '';
  if(!r.source?.trim()||r.source.trim().length<6||/^本人按项目流程实测$/.test(r.source.trim())||(!old&&!hasProof(r.source,6)))return '请补充独立竞赛或机构成绩单，注明赛事、日期和成绩依据。';
  const bound={national:r.version===version?3:0,world:5,record:6}[method];
  if(bound!=null&&!meets(t,r.value,scale[bound][1]))return '未达到对应成绩线，请核对成绩与外部依据。';
  return ''
 }
 function interpolate(points,x,lower){
  let [p,v]=points[0];
  if(lower?x>v:x<v)return null;
  for(const [q,w] of points.slice(1)){
   if(lower?x>w:x<w)return p+(q-p)*((x-v)/(w-v));
   p=q;v=w
  }
  return p
 }
 function project(t,r,verifyStored=false){
  const historical=verifyStored&&!([version,gameVersion,specialVersion].includes(r.version));
  const old=verifyStored&&r.calibration!==calibration;
  const spec=historical?previous[t?.id]:info(t,r.bodyWeight,old);
  const method=validVersion(r.version)?r.method:'',lower=t?.better==='lower';
  // Baseline and explicit game records on the same new test have identical standards.
  // Do not treat the keyboard REA-03 and the dedicated device as interchangeable.
  const protocolKey=specialOnly(t)?method==='special'?'final44':'training44':!old&&race(t)?(['standard','special'].includes(method)||oldTier(method)?'standard03':'timed08'):main(t)&&!protocols[t.id]?'base06':method==='game'?(changed(t.id)?r.version===priorGame?'game04':'game05':'game04'):method==='special'&&spec?.kind!=='专项'?'special04':method&&method!=='training'?'standard03':'original';
  const result=(status,score=null,eligible=false,progressScore=score)=>({score,status,eligible,protocolKey,progressScore,calibrated:eligible&&score!=null,direction:direction(t)});
  if(!spec||!['正式','等价'].includes(r.type))return result(r.type);
  if(!verifyStored&&window.Assess?.plausibility?.(t,r.value,r.source))return result('数值或凭据待核对');
  if(!verifyStored){
   const state=oralState(r,t);
   if(state==='pending')return result('单次成绩待复核');
   if(state==='training')return result('仅训练')
  }
  // Preserve exact old receipts. Current credit for a legacy dropdown comes
  // only from the underlying race result, never from the selected tier.
  if(specialOnly(t)){
   if(check(t,r,verifyStored))return result('待核验');
   return method==='special'?result('专项核验',r.special.level,true,r.special.level):result('训练')
  }
  const unverified=!verifyStored&&oldTier(method);
  const competition=old?spec.kind==='专项':event(t);
  const measured=()=>{
   const raw=interpolate(spec.scale.filter(([n])=>n<=70),r.value,lower);
   return raw!=null&&raw<40?Math.floor(raw+1e-9):raw
  };
  // A retired specialty can retain a comparable ordinary mark. The generic
  // distinction itself earns no points. Instrument and keyboard reaction
  // protocols cannot be inferred from an undifferentiated legacy proof.
  if(!verifyStored&&method==='special'&&!event(t)&&!check(t,r,true)){
   const curve=game(t);
   if(!curve||t.id==='REA-03')return result('旧专项 · 请按现行测法复测');
   const raw=interpolate(curve,r.value,lower);
   const v=result('旧专项 · 按常规成绩换算',raw==null?null:Math.floor(raw+1e-9),true);
   return {...v,protocolKey:main(t)?'base06':'game04'}
  }
  const err=check(t,unverified?{...r,method:'standard'}:r,verifyStored);
  if(err){
   // A genuine archived competition result survives a stricter podium cutoff.
   // Reuse its measured time/distance, never the unsupported award.
   if(!verifyStored&&method==='special'&&competition&&!check(t,r,true)){
    const n=measured();
    return result('按现行成绩线换算 · 高档需补证',n,true,n)
   }
   return result('待核验')
  }
  if(method==='special'){
   if((old&&r.version!==specialVersion)||!competition)return result('独立专项',r.special.level,false,null);
   const raw=measured();
   return result('专项核验',Math.max(raw??0,r.special.level),true,raw)
  }
  const mark=x=>x==null||historical?x:Math.floor(x+1e-9);
  if(!old&&t.unit==='百分位'&&method!=='training'&&r.value>98&&
     (!hasProof(r.source,6)||!/(报告|常模|量表|测验机构|NIH|Pearson|Raven|WAIS)/i.test(r.source)))
   return result('补充报告及常模后可核高档',30,true);
  if(method==='game'){
   if(!verifyStored&&r.version===priorGame&&changed(t.id))return result('旧规程 · 仅训练，请按新规程复测');
   const curve=historical?(r.version===priorGame?oldGame(t):priorScale(t)):game(t,r.bodyWeight,old);
   if(!curve)return result('待核验');
   const n=mark(interpolate(curve,r.value,lower));
   const title=!old&&race(t)?'日常计时':'拓展考核';
   return result(n==null?title+' · 低于 10 分线':title,n,true)
  }
  if(method==='training'||!spec.scale.length||protocols[t.id]&&!method)return result('训练');
  const sport=competition&&!!method,proxy=spec.kind==='替代';
  const raw=sport?measured():interpolate(!old&&race(t)?runs[t.id]:spec.scale,r.value,lower);
  const n=sport&&raw!=null?(verifyStored?({national:75,world:90,record:100})[method]??raw:raw):mark(raw);
  if(proxy)return result('替代参照',n);
  return result(n==null?'低于 '+spec.scale[0][0]+' 分线':unverified?'按现行成绩线换算 · 高档需补证':sport?'专项核验':'可比实测',n,true,sport?raw:n)
 }
 const effective=id=>id==='STR-01'?'END-05':id;
 const byBest=(a,b)=>b.score-a.score||b.date.localeCompare(a.date);
 function summarize(code,name,history){
  // Each protocol uses its latest valid result. An actual below-floor retest
  // replaces a prior mark, while practice, voids and review entries never do.
  const rows=history.filter(r=>effective(r.itemId)?.split('-')[0]===code);
  const latest=new Map(),proofs=new Map(),counts={};
  let ever=false;
  for(const r of rows){
   const id=effective(r.itemId);
   const map=r.status==='独立专项'&&r.method==='special'&&r.score!=null?proofs:r.eligible?latest:null;
   if(!map)continue;
   const key=id+'|'+(id==='END-05'?'base06':r.protocolKey);
   const prev=map.get(key);
   if(!prev||prev.date<=r.date)map.set(key,r);
   if(r.calibrated)ever=true
  }
  const best=new Map();
  let below=false;
  for(const r of latest.values()){
   const id=effective(r.itemId),familyName=direction(id);
   counts[id]=Math.max(counts[id]||0,Number(r.score!=null));
   if(r.score==null){below=true;continue}
   const prev=best.get(familyName);
   if(!prev||byBest(r,prev)<=0)best.set(familyName,r)
  }
  const ranked=[...best.values()].sort(byBest);
  const specials=[...proofs.values()].sort(byBest).map(r=>({score:r.score,ids:[r.id],name:r.name,itemId:r.itemId,date:r.date}));
  // Only evidence actually responsible for a higher score enters the receipt.
  // An independent extra direction can supplement by +1/+2, never above 30.
  let score=ranked[0]?.score??null,ids=ranked.length?[ranked[0].id]:[];
  for(let i=1;i<Math.min(3,ranked.length);i++){
   if(ranked[i].score<=10)break;
   const candidate=Math.min(30,ranked[i].score+i);
   if(candidate>score){score=candidate;ids=ranked.slice(0,i+1).map(r=>r.id)}
  }
  const pairsForRank=score==null?[]:[{score,ids}];
  const directions=ranked.map(r=>({name:direction(r.itemId),itemId:r.itemId,id:r.id,score:r.score}));
  return {code,name,score,level:score==null?0:Math.floor(score/10),count:ranked.length,ids,directions,
   bonus:score==null?0:score-ranked[0].score,
   availableTests:Object.keys(table).filter(id=>id!=='STR-01'&&id.startsWith(code+'-')&&(game(id)||!['训练','替代'].includes(table[id].kind))).length,
   testsCount:new Set(rows.map(x=>effective(x.itemId))).size,pairs:ranked.length,counts,
   assessed:latest.size>0,hasPairHistory:ever,belowFloor:below&&score==null,specials,pairsForRank}
 }
 return {calibration,shown,event,race,specialOnly,specialLevelsFor,available,availableFor,version,specialVersion,specialScale,eventScale,oldTier,cognitiveIssue,continuousItem,oralState,heldOral,info,options,check,project,specialFloor,family,summarize,names,game,gameNote,choices,supportsSpecial,isNew,gameVersion,validVersion,items,lift,main,direction,effective}
})();
