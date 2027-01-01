'use strict';

// One user decision can span several ordinary engine events. Only the final
// state reaches commitBook, so a failed check leaves the entire book untouched.
const {createCharacter,operate,preferences,engine} = require('./gameops.cjs');
const {attributes} = require('../src/attributes.json');
const status = cur => operate(cur, {kind:'status'}).result;
const realm = s => s.realmLevel ? '第' + '一二三四五六七八九十'[s.realmLevel-1] + '境「' + s.realm + '」' : s.realm;
const wish = '宿主，你想成为什么样的人？';

function awaken(book) {
  const {custom,appearanceMode} = preferences(book?.cur);
  if (!book) return {saved:false, data:{
    state:'new', custom, message:'叮！这次，主角是你。\nThis time, you’re the hero.\n我是你的系统精灵' + custom.spirit + '。' + wish,
    questions:{wish}
  }};
  const s = status(book.cur);
  const {name,main,power,realm:current,realmLevel} = s;
  const next = {
    '待接取':'宿主，是否接取？',
    '进行中':'上次之后，你实际做了什么？',
    '待验收':'行动次数够了，一起核对成果、验收任务吗？',
    '已暂停':'现在适合恢复这项任务吗？',
    '已到期':'要补记期限内做过的事，还是调整计划？',
    '已完成':'上一关已过，要看下一关吗？',
    '本期完成':'这一期有什么想保留到下次的经验？'
  };
  const message = '叮！欢迎回来，' + name + '！我是' + custom.spirit + '。' +
    '当前战力 ' + power + '，' + realm(s) + '。' +
    (main ? main.type + '「' + main.name + '」' + main.status + '，进度 ' + main.done + '/' + main.total + '。' : '');
  return {base:book.stamp, rev:book.cur.rev, saved:false, data:{
    state:'resume', name, main, power, realm:current, realmLevel, message, custom, appearanceMode,
    questions:main ? {next:next[main.status] || '接下来想怎么安排？'} : {wish}
  }};
}

function insist(test,message) {
  if (!test) throw Error(message);
}
function journey(cur,op,preview=false) {
  if (!['mission','settle'].includes(op.kind)) return operate(cur,op);
  const start = op.kind === 'mission';
  const fields = start ? ['goal','name','action','criteria','benefit'] : ['id','text','itemId','benefit','next'];
  insist(Object.keys(op).every(k=>['kind','confirmed',...fields].includes(k)), '操作中包含不支持的字段');
  insist(op.confirmed===true, '请先征得本人对这一步的明确同意。');
  const original = cur;
  function step(action) {
    const r = operate(cur,action);
    insist(r.next,r.result.message || '记录没有变化，请核对后再试。');
    cur = r.next;
    return r.result;
  }
  const finish = data => ({ok:true,next:cur,result:{...data,rev:cur.rev,changed:true}});
  if (start) {
    const {name,goal,action,criteria,benefit} = op;
    const draft = step({kind:'task',type:'主线',name,goal,action,criteria,benefit}).task;
    insist(!draft.swim && draft.total===1 && draft.type==='主线', '周期、多次或泳程任务请分步保存和接取。');
    const {task} = step({kind:'accept',id:draft.id});
    return finish({task,message:'叮！' + (preview?'即将接取':'已接取') + '主线「' + task.name + '」 0/1\n' +
      task.next + '\n验收 · ' + task.criteria + '\n奖励 · ' + task.benefit});
  }

  // The caller checks the user's actual report against the agreed criteria.
  // No natural-language guess about a wish or a hypothetical earns credit.
  const {id,text,itemId,benefit,next} = op;
  insist(typeof id==='string' && id.length>0, '请给出已接取的主线编号。');
  const before = status(original);
  const t = operate(cur,{kind:'view',section:'tasks',id,limit:1}).result.tasks[0];
  insist(t?.type==='主线' && !t.swim && t.total===1 &&
    t.status==='进行中' && !t.done, '仅限尚未达标的一次性普通主线，其他任务请分步记录或验收。');
  const progress = step({kind:'progress',id,text,valid:true}).task;
  insist(progress.status==='待验收', '尚未达到验收条件。');
  let measurement;
  if (itemId!==undefined) {
    insist(typeof itemId==='string' && itemId.length>0, '请给出本次测试的项目编号。');
    const count = cur.attrs.length;
    step({kind:'test',text});
    const row = cur.attrs.at(-1);
    insist(cur.attrs.length===count+1 && row.itemId===itemId && row.date===before.today,
      '实测项目、日期或数量与本次约定不符，请核对后分步记录。');
    const {name,value,unit,score} = row;
    measurement = {itemId,name,value,unit,score};
    // Only ordinary timed races share these anchors and the 35-point limit.
    const {Attr29} = engine();
    if (Attr29.race(itemId) && !row.method && Number.isFinite(score)) {
      const target = Attr29.info(itemId).scale.find(([points])=>points>score && points<=35);
      if (target && target[1]<value) {
        measurement.nextMark = {score:target[0],value:target[1],gap:Number((value-target[1]).toFixed(2))};
      }
    }
  }
  const {task} = step({kind:'review',id,task:'达成',goal:'观察中',note:text,
    ...(benefit!==undefined?{benefit}:{}),...(next!==undefined?{next}:{})});
  insist(task.status==='已完成','任务尚未验收。');
  const after = status(cur);
  const gain = Number((after.power-before.power).toFixed(2));
  const lines = [preview ? '预演 · 主线「'+task.name+'」可完成 1/1' :
    '叮！恭喜' + after.name + '完成主线「' + task.name + '」 1/1！'];
  if (measurement) {
    const {name,value,unit,score,nextMark} = measurement;
    const display = unit==='秒' && Number.isInteger(value) && value>=60
      ? Math.floor(value/60)+' 分 '+value%60+' 秒' : value+' '+unit;
    lines.push(name+' · '+display+(Number.isFinite(score)?'，项目 '+score+' 分':''));
    if (nextMark) lines.push('距本项目 '+nextMark.score+' 分线还差 '+nextMark.gap+' '+unit+'。');
  }
  for (const [code,label] of Object.entries(attributes)) {
    if (after.attributes[code]!==before.attributes[code])
      lines.push(label+' '+before.attributes[code]+' → '+after.attributes[code]);
  }
  lines.push(gain ? '战力 '+before.power+' → '+after.power+'（'+(gain>0?'+':'')+gain+'）' :
    '战力 '+after.power+'，本次不变。');
  if (after.realmLevel && before.realmLevel && after.realmLevel>before.realmLevel)
    lines.push('境界突破！'+realm(before)+' → '+realm(after));
  else if (after.realm!==before.realm) lines.push('当前境界 · '+realm(after));
  if (next) lines.push('下一关 · '+next);
  const stats = ({power,realm,realmLevel,attributes})=>({power,realm,realmLevel,attributes});
  return finish({task,measurement,before:stats(before),after:stats(after),gain,message:lines.join('\n')});
}

// All example scores go through the ordinary rules. No file or current user is read.
function demoRun() {
  let cur = createCharacter('宿主');
  function step(op) {
    const r = journey(cur,op);
    cur = r.next;
    return r.result;
  }
  step({kind:'test',text:'系统考核，我今天1分钟记数字20位。'});
  step({kind:'test',text:'系统考核，我今天5×5舒尔特方格中位数24秒。'});
  const s = status(cur);
  const goal = '成为世界上跑得最快的人';
  const {task} = step({kind:'mission',confirmed:true,name:'跑出第一公里',goal,
    action:'去熟悉的跑道，按舒服的速度跑 1000 米',criteria:'跑完 1000 米，报出全程用时',
    benefit:'解锁首份耐力成绩，按实测重算战力'});
  const report = '我今天跑了1000米，用时4分32秒。';
  const end = step({kind:'settle',id:task.id,confirmed:true,text:report,itemId:'END-01',benefit:'达成',next:'测一次百米，看看离博尔特的 9 秒 58 还有多远。'});
  const message = [
    '【虚构演示 · 已完成两项测评，不读写个人档】',
    awaken(null).data.message,
    '我：我要'+goal+'！',
    '收到宿主愿望。当前战力 '+s.power+'，'+realm(s)+'。百米成绩未知。',
    '修炼路线 · 测耐力 → 测百米 → 练起跑',
    '【新手任务】'+task.name+' · '+task.next+'。回来告诉我用了多久。',
    '【奖励】'+task.benefit+'。宿主，是否接取？',
    '我：接！',
    '叮！主线已接取。准备好就开始计时。',
    '我：跑完了，4 分 32 秒！',
    end.message
  ].join('\n');
  return {demo:true,saved:false,data:{task:task.name,before:end.before,after:end.after,gain:end.gain,message}};
}

const creativeExamples = {
  pitch:{
    name:'雷小米',
    mission:{
      name:'一句话发布会',goal:'我想让爸妈也能听懂我的新品发布会',
      action:'把发布会开场白改成一句家常话。',
      criteria:'只用一句话，说清谁在什么场景能得到什么好处，不用技术词。',
      benefit:'拿到一句能直接讲给家人听的开场白'
    },
    exchange:['雷小米：初稿是「我们升级了夜景算法」。','小辰怡：要是今天过生日，你会怎么跟妈妈说？'],
    report:'妈，吹蜡烛的时候不用开灯，我也能拍清你笑的样子。',
    feedback:'从夜景算法变成了妈妈吹蜡烛时的笑脸。这回我能想象那张照片了。',
    next:'请一个没听过介绍的人复述这句话，听听他记住了什么。'
  },
  song:{
    name:'周董董',
    mission:{
      name:'十秒副歌',goal:'我想写一首让人听一遍就会哼的歌',
      action:'自己录两版原创副歌，每版十秒，找一位朋友盲听。',
      criteria:'每版只听一遍，记下朋友能哼回哪一版、哪一处。',
      benefit:'找到这位听众听一遍就记住的地方'
    },
    exchange:['周董董：两版都录好了，第二版中间停了一拍。','小辰怡：先别告诉朋友改了哪儿。两版各放一遍，请他哼一哼。'],
    report:'朋友只哼回了第二版，正是我停了一拍的地方。',
    feedback:'这一拍，第一位听众记住了。先留着它。',
    next:'换一位听众再试，调换播放顺序，看看对方会哼回哪一版。'
  }
};

function demoCompare() {
  const cards = engine().demoCards();
  const line = ({name,power}) => name+' · 战力 '+power.toFixed(2);
  const message = [
    '【Zenith · 虚构角色对决】',line(cards.pitch),line(cards.song),
    '相差 '+cards.gap.toFixed(2)+'。如果雷小米把公众演讲练到六阶呢？',
    line(cards.upgraded)+(cards.tied?'，刚好追平！':'。')
  ].join('\n');
  return {demo:true,saved:false,data:{...cards,message}};
}

function demoCreative(kind) {
  const card = engine().demoCards()[kind];
  const {name,mission,exchange,report,feedback,next} = creativeExamples[kind];
  const start = journey(createCharacter('宿主'),{kind:'mission',confirmed:true,...mission});
  const {id} = start.result.task;
  const end = journey(start.next,{kind:'settle',confirmed:true,id,text:report,benefit:'达成',next});
  const [task] = operate(end.next,{kind:'view',section:'tasks',id,limit:1}).result.tasks;
  const {before,after,gain} = end.result;
  const message = [
    '【虚构演示 · 人物设定和台词均为虚构，不读写个人档】',
    awaken(null).data.message,
    name+' · 角色战力 '+card.power.toFixed(2),
    name+'：'+task.goal+'。',
    '【新手任务】'+task.name+' · '+task.action,
    '【验收】'+task.criteria,
    '【奖励】'+task.benefit+'。宿主，是否接取？',
    name+'：接！',
    ...exchange,
    name+'：'+task.events[0].text,
    '叮！「'+task.name+'」'+task.status+' '+task.done+'/'+task.total+'！',
    '小辰怡：'+feedback,
    '下一关 · '+task.next
  ].join('\n');
  return {demo:true,saved:false,data:{
    name,card,task:task.name,status:task.status,done:task.done,total:task.total,goalStatus:task.result.goal,
    gain,promoted:after.realmLevel>before.realmLevel,next:task.next,message
  }};
}

module.exports = {awaken,journey,demoRun,demoCreative,demoCompare};
