'use strict';

// Every invocation gets an isolated home, even when run from a live checkout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync, execFile} = require('node:child_process');
const command = path.join(__dirname, '../cli/game.cjs');

function fixture(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zenith-test-'));
  t.after(() => fs.rmSync(tmp, {recursive:true, force:true}));
  const home = path.join(tmp, '虚构档案');
  const file = path.join(home, 'book.json');
  const options = {cwd:tmp, env:{...process.env, ZENITH_HOME:home}, encoding:'utf8', timeout:15000};
  const raw = () => fs.readFileSync(file,'utf8');
  function run(args, input='', ok=true) {
    const r = spawnSync(process.execPath, [command,...args], {
      ...options, input:typeof input === 'string' ? input : JSON.stringify(input)
    });
    assert.ifError(r.error);
    assert.equal(r.status, ok ? 0 : 1, r.stdout + r.stderr);
    assert.equal(r.stderr, '');
    const value = JSON.parse(r.stdout);
    assert.equal(value.ok, ok);
    return value;
  }
  return {tmp,home,file,options,run,raw};
}

test('awaken asks for one wish, then resumes the current task without writing', t => {
  const {home,run,raw} = fixture(t);
  const first = run(['awaken']);
  assert.equal(first.saved, false);
  assert.equal(first.data.state, 'new');
  assert.equal(first.data.message, '叮！这次，主角是你。\nThis time, you’re the hero.\n我是你的系统精灵小辰怡。宿主，你想成为什么样的人？');
  assert.deepEqual(Object.keys(first.data.questions), ['wish']);
  assert.equal(run(['awaken','other'], '', false).code, 'INVALID_INPUT');
  assert.equal(fs.existsSync(home), false);
  let current = run(['init','--stdin'], {name:'小晴'});
  const save = op => {
    current = run(['save'], {base:current.base,op});
    return current.data.task;
  };
  function resume() {
    const before = raw();
    const r = run(['awaken']);
    assert.equal(r.saved, false);
    assert.equal(r.base, current.base);
    assert.equal(r.rev, current.rev);
    assert.equal(r.data.state, 'resume');
    assert.doesNotMatch(r.data.message, /这次，主角是你/);
    assert.equal(r.data.name, '小晴');
    assert.equal(Object.hasOwn(r.data.questions, 'nickname'), false);
    assert.equal(raw(), before);
    assert.doesNotMatch(JSON.stringify(r), /纪事内容|私人细节/);
    return r.data;
  }
  save({kind:'note',text:'虚构的纪事内容'});
  const blank = resume();
  assert.equal(blank.main, null);
  assert.deepEqual(Object.keys(blank.questions), ['wish']);
  assert.equal(blank.power, 0);
  assert.equal(blank.realm, '平平无奇普通人');
  const {id} = save({kind:'task',type:'主线',name:'练习自我介绍',action:'录音',criteria:'录 60 秒并回听'});
  assert.match(resume().questions.next, /接取/);
  save({kind:'accept',id});
  const active = resume();
  assert.equal(active.main.id, id);
  assert.equal(active.main.status, '进行中');
  assert.match(active.message, /主线「练习自我介绍」.*0\/1/);
  save({kind:'progress',id,text:'回听了 60 秒录音，包含虚构的私人细节',valid:true});
  const pending = resume();
  assert.equal(pending.main.status, '待验收');
  assert.match(pending.questions.next, /验收/);
  assert.equal(pending.main.done, 1);
});

test('a confirmed first mission and its measured settlement are each atomic and reversible', t => {
  const {run,raw} = fixture(t);
  const fresh = run(['init','--stdin'], {name:'宿主'});
  const empty = raw();
  const mission = {
    kind:'mission', confirmed:true, name:'跑出第一公里', goal:'我要成为世界上跑得最快的人',
    action:'计时跑完 1000 米', criteria:'跑满 1000 米并报全程用时', benefit:'取得首个耐力成绩'
  };
  for (const change of [
    {confirmed:false},
    {name:'每周跑三次',criteria:'每周跑三次，每次报全程用时'},
    {name:'连续游 800 米',action:'游泳',criteria:'在泳池连续游 800 米'}
  ]) {
    run(['save'], {base:fresh.base,op:{...mission,...change}}, false);
    assert.equal(raw(), empty);
  }
  const draft = run(['preview'], {base:fresh.base,op:mission});
  assert.equal(draft.saved, false);
  assert.equal(draft.data.task.status, '进行中');
  assert.equal(raw(), empty);
  const accepted = run(['save'], {base:fresh.base,op:mission});
  assert.equal(accepted.saved, true);
  const {task,message} = accepted.data;
  assert.ok(message.includes(mission.name));
  assert.equal(task.goal, mission.goal);
  assert.deepEqual([task.type,task.status,task.done,task.total], ['主线','进行中',0,1]);
  assert.equal(run(['awaken']).data.main.id, task.id);

  const undone = run(['undo'], {base:accepted.base});
  assert.deepEqual(JSON.parse(raw()).cur, JSON.parse(empty).cur);
  const {base} = run(['undo'], {base:undone.base});
  const active = raw();
  const settle = {
    kind:'settle', id:task.id, confirmed:true, text:'我今天跑了1000米，用时4分32秒。',
    itemId:'END-01', benefit:'达成', next:'下次测一次百米'
  };
  for (const op of [mission, {...settle,confirmed:false}, {...settle,text:'跑完了，忘了计时。'},
    {...settle,itemId:'MEM-01'}]) {
    run(['save'], {base,op}, false);
    assert.equal(raw(), active);
  }
  const preview = run(['preview'], {base,op:settle});
  assert.equal(preview.saved, false);
  assert.equal(preview.data.gain, 38);
  assert.equal(raw(), active);
  const finished = run(['save'], {base,op:settle});
  assert.equal(finished.saved, true);
  const {before,after,gain} = finished.data;
  assert.deepEqual([before.power,after.power,gain], [0,38,38]);
  assert.match(finished.data.message, /38/);
  assert.equal(run(['awaken']).data.power, after.power);
  const [completed] = run(['view','tasks','--id',task.id]).data.tasks;
  assert.deepEqual([completed.status,completed.done,completed.events.length], ['已完成',1,1]);
  assert.equal(completed.events[0].text, settle.text);
  assert.equal(completed.next, settle.next);
  assert.equal(completed.result.benefit, '达成');
  assert.deepEqual(finished.data.measurement.nextMark, {score:25,value:260,gap:12});
  assert.notEqual(completed.result.goal, '达成');
  const final = raw();
  run(['save'], {base:finished.base,op:settle}, false);
  assert.equal(raw(), final);
  run(['undo'], {base:finished.base});
  assert.deepEqual(JSON.parse(raw()).cur, JSON.parse(active).cur);
});

test('a creative mission can be completed without inventing a measurement or power gain', t => {
  const {run} = fixture(t);
  const {base} = run(['init']);
  const accepted = run(['save'], {base,op:{
    kind:'mission',confirmed:true,name:'拍第一场戏',goal:'拍出一部短片',
    action:'用手机拍一场戏',criteria:'拍完 30 秒无对白镜头',benefit:'得到第一版素材'
  }});
  const result = run(['save'], {base:accepted.base,op:{
    kind:'settle',confirmed:true,id:accepted.data.task.id,text:'拍了 30 秒无对白镜头，主角一直在看表。'
  }});
  assert.equal(result.saved, true);
  assert.equal(result.data.task.status, '已完成');
  assert.equal(result.data.gain, 0);
  assert.equal(run(['status']).data.power, 0);
});

test('customization is previewable and reversible and resumes with the current task', t => {
  const {run,raw} = fixture(t);
  const first = run(['awaken']);
  const {base,data:initial} = run(['init','--stdin'], {name:'小晴'});
  const before = raw();
  assert.equal(Object.hasOwn(JSON.parse(before).cur, 'custom'), false);
  const {defaults,options,custom} = run(['view','custom']).data;
  assert.deepEqual(custom, defaults);
  assert.deepEqual(custom, first.data.custom);
  assert.equal(custom.spirit, '小辰怡');
  const desired = {
    role:'刚开始练习表达的普通人', spirit:'小星', voice:'温柔直接，每次只问一件事',
    theme:'星夜', hero:'星辉旅人', companion:'星灵'
  };
  for (const key of ['theme','hero','companion']) assert.ok(options[key].includes(desired[key]));
  const op = {kind:'customize',name:'小雪',...desired};
  const trial = run(['preview'], {base,op});
  assert.equal(trial.saved, false);
  assert.equal(trial.base, base);
  assert.equal(trial.data.name, '小雪');
  assert.deepEqual(trial.data.custom, desired);
  assert.equal(raw(), before);
  const saved = run(['save'], {base,op});
  assert.equal(saved.saved, true);
  assert.deepEqual(saved.data, trial.data);
  assert.equal(run(['save'], {base,op}, false).code, 'CONFLICT');
  assert.equal(run(['save'], {base:saved.base,op}).saved, false);
  assert.equal(run(['status']).data.name, '小雪');
  assert.equal(run(['status']).data.power, initial.power);
  assert.doesNotMatch(JSON.stringify(run(['view','records'])), /小雪|温柔|小星|练习表达/);
  const undo = run(['undo'], {base:saved.base});
  assert.equal(undo.data.name, '小晴');
  assert.deepEqual(run(['view','custom']).data.custom, defaults);
  const redo = run(['undo'], {base:undo.base});
  const task = run(['save'], {base:redo.base, op:{kind:'task',type:'主线',
    name:'练习表达',action:'录音',criteria:'录一段 60 秒自我介绍'}});
  const {id} = task.data.task;
  const accepted = run(['save'], {base:task.base,op:{kind:'accept',id}});
  const resumed = run(['awaken']);
  assert.equal(resumed.base, accepted.base);
  assert.equal(resumed.data.main.id, id);
  assert.match(resumed.data.message, /小雪.*我是小星.*练习表达/);
  assert.deepEqual(resumed.data.custom, desired);
  const reset = run(['save'], {base:accepted.base,op:{kind:'customize',spirit:null,theme:'烟火'}});
  assert.deepEqual(reset.data.custom, {...desired,spirit:defaults.spirit,theme:'烟火'});
  assert.equal(run(['awaken']).data.main.id, id);
  assert.match(run(['awaken']).data.message, /我是小辰怡/);
});

test('customization rejects invalid values and keeps local pictures out of CLI responses', t => {
  const {file,run,raw} = fixture(t);
  const {base} = run(['init']);
  const old = JSON.parse(raw());
  old.cur.appearance = {mode:'photo',img:'data:image/png;base64,AA=='};
  fs.writeFileSync(file, JSON.stringify(old));
  const before = raw();
  for (const patch of [{}, {name:null}, {name:'a'.repeat(21)}, {name:'a\nb'}, {role:5},
    {voice:'长'.repeat(121)}, {spirit:' '}, {spirit:'星'.repeat(13)}, {spirit:'小\n星'}, {spirit:'小\0星'},
    {theme:'未提供'}, {hero:'file:///invalid'}, {companion:'https://invalid.example/'}, {image:'不应泄露'}]) {
    const error = run(['save'], {base,op:{kind:'customize',...patch}}, false);
    assert.equal(error.code, 'INVALID_OPERATION');
    assert.doesNotMatch(JSON.stringify(error), /不应泄露|invalid/);
  }
  assert.equal(raw(), before);
  const keep = run(['save'], {base,op:{kind:'customize',voice:'请简短回答'}});
  assert.equal(keep.data.appearanceMode, 'photo');
  const panel = run(['view','custom']);
  const awake = run(['awaken']);
  const changed = run(['save'], {base:keep.base,op:{kind:'customize',hero:'赤焰侠客'}});
  assert.equal(changed.data.appearanceMode, 'hero');
  assert.equal(JSON.parse(raw()).cur.appearance.img, old.cur.appearance.img);
  assert.doesNotMatch(JSON.stringify([keep,panel,awake,changed]), /data:image|AA==/);
  old.cur.custom = {theme:'未知选项'};
  fs.writeFileSync(file, JSON.stringify(old));
  assert.equal(run(['awaken'], '', false).code, 'STORE_ERROR');
  assert.equal(raw(), JSON.stringify(old));
});

test('fictional career cards use the same scoring rules without reading or changing a save', t => {
  const {home,run,raw}=fixture(t);
  const compare=()=>run(['demo','compare']);
  const res=compare();
  assert.equal(res.demo,true);
  assert.equal(res.saved,false);
  const {pitch,song,upgraded,gap,tied,message}=res.data;
  assert.deepEqual([pitch.power,song.power,upgraded.power,gap,tied],[371.85,382.54,382.54,10.69,true]);
  assert.equal(fs.existsSync(home),false);
  assert.match(message,/虚构角色/);
  run(['init','--stdin'],{name:'临时档'});
  const before=raw();
  assert.deepEqual(compare(),res);
  assert.equal(raw(),before);
});

test('creative demos settle one fictional task without scoring a person or touching the save', t => {
  const {home,run,raw} = fixture(t);
  const examples = [
    ['pitch','雷小米','一句话发布会','复述',[
      '我想让爸妈也能听懂我的新品发布会','不用技术词','我们升级了夜景算法',
      '要是今天过生日，你会怎么跟妈妈说？','妈，吹蜡烛的时候不用开灯，我也能拍清你笑的样子。',
      '从夜景算法变成了妈妈吹蜡烛时的笑脸'
    ]],
    ['song','周董董','十秒副歌','换一位听众',[
      '我想写一首让人听一遍就会哼的歌','自己录两版原创副歌','盲听','每版只听一遍',
      '朋友只哼回了第二版，正是我停了一拍的地方'
    ]]
  ];
  const trials = examples.map(([kind,name,task,next,phrases]) => {
    const trial = run(['demo',kind]);
    const d = trial.data;
    assert.equal(trial.demo, true);
    assert.equal(trial.saved, false);
    assert.equal(d.name, name);
    assert.equal(d.task, task);
    assert.deepEqual([d.status,d.done,d.total,d.goalStatus], ['已完成',1,1,'观察中']);
    assert.deepEqual([d.gain,d.promoted], [0,false]);
    assert.ok(d.next.includes(next));
    assert.equal(d.message.match(/叮！这次，主角是你。/g)?.length, 1);
    assert.equal(d.card.power,kind==='pitch' ? 371.85 : 382.54);
    assert.equal(d.card.name,name);
    assert.ok(d.message.includes('角色战力 '+d.card.power));
    assert.doesNotMatch(d.message, /境界|晋升|undefined/);
    for (const phrase of ['虚构',name,task,'已完成 1/1',...phrases,d.next])
      assert.ok(d.message.includes(phrase), phrase);
    return trial;
  });
  assert.equal(run(['demo','pitch','song'], '', false).code, 'INVALID_INPUT');
  assert.equal(fs.existsSync(home), false);
  run(['init','--stdin'], {name:'演示之外的昵称'});
  const before = raw();
  examples.forEach(([kind],i) => assert.deepEqual(run(['demo',kind]), trials[i]));
  assert.equal(raw(), before);
});

test('all demos stay in memory, init creates a blank profile once, all panels are readable', t => {
  const {home,run,raw} = fixture(t);
  const race = run(['demo']);
  assert.equal(race.demo, true);
  assert.equal(race.data.message.match(/叮！这次，主角是你。/g)?.length, 1);
  assert.ok(race.data.message.includes(run(['awaken']).data.message));
  assert.equal(race.saved, false);
  assert.deepEqual([race.data.before.power,race.data.after.power,race.data.gain], [98.42,103.81,5.39]);
  assert.deepEqual([race.data.before.attributes.END,race.data.after.attributes.END], [10,22]);
  for (const phrase of ['跑出第一公里','98.42','103.81','5.39','初入江湖小菜鸟']) {
    assert.ok(race.data.message.includes(phrase), phrase);
  }
  const trial = run(['demo','speech']);
  assert.equal(trial.demo, true);
  assert.match(trial.data.task, /60 秒自我介绍/);
  assert.equal(trial.data.actions.length, 1);
  const [action] = trial.data.actions;
  assert.match(action.text, /10 分钟.*60 秒.*语速太快/);
  assert.deepEqual([action.recorded,action.done,action.total,action.status], [true,1,1,'待验收']);
  assert.equal(trial.saved, false);
  const swim = run(['demo','swim']);
  assert.deepEqual(swim.data.actions.map(a => a.done), [0,1]);
  assert.equal(swim.saved, false);
  assert.equal(run(['demo','other'], '', false).code, 'INVALID_INPUT');
  assert.equal(run(['status'], '', false).code, 'NO_SAVE');
  assert.equal(fs.existsSync(home), false);
  const created = run(['init','--stdin'], {name:'云舟'});
  assert.equal(created.data.name, '云舟');
  assert.equal(created.data.taskCount, 0);
  assert.equal(created.rev, 1);
  assert.equal(Object.keys(created.data.attributes).length, 8);
  const before = raw();
  assert.equal(run(['init'], '', false).code, 'ALREADY_EXISTS');
  assert.equal(run(['undo'], {base:created.base}, false).ok, false);
  assert.equal(run(['status']).base, created.base);
  for (const panel of ['power','abilities','achievements','challenges','tasks','diary','memory','notes','records','resources','portrait','profile']) {
    const value = run(['view', panel, '--limit', '1']);
    assert.equal(value.base, created.base);
    if (panel === 'power') assert.equal(value.data.model, 8);
  }
  assert.equal(run(['view','profile','--field','vision']).data.profile.vision, '');
  run(['view','tasks','--limit','0'], '', false);
  assert.deepEqual(run(['demo']), race);
  assert.deepEqual(run(['demo','speech']), trial);
  assert.deepEqual(run(['demo','swim']), swim);
  assert.equal(raw(), before);
});

test('preview, save, duplicate detection, stale writes, undo and redo', t => {
  const {file,run,raw} = fixture(t);
  const {base} = run(['init']);
  const before = raw();
  const op = {kind:'day',energy:4,note:'读完第一章'};
  const preview = run(['preview'], {base,op});
  assert.equal(preview.data.changed, true);
  assert.equal(preview.saved, false);
  assert.equal(preview.base, base);
  assert.equal(raw(), before);
  const saved = run(['save'], {base,op});
  assert.equal(saved.rev, 2);
  assert.equal(saved.saved, true);
  assert.notEqual(saved.base, base);
  assert.equal(run(['view','diary']).data.days[0].energy, 4);
  const after = raw();
  assert.equal(run(['save'], {base:saved.base,op}).saved, false);
  assert.equal(run(['save'], {base,op}, false).code, 'CONFLICT');
  run(['save'], {base:saved.base,op:{kind:'day',energy:7}}, false);
  run(['save'], {base:saved.base,op:{kind:'day',energy:3,extra:1}}, false);
  run(['save'], '{"base":"'+saved.base+'","op":{"kind":"day","energy":3,"__proto__":{}}}', false);
  run(['save'], 'broken', false);
  assert.equal(raw(), after);
  const undo = run(['undo'], {base:saved.base});
  assert.equal(undo.rev, 1);
  assert.notEqual(undo.base, base);
  assert.equal(run(['view','diary']).data.days.length, 0);
  const redo = run(['undo'], {base:undo.base});
  assert.equal(redo.rev, 2);
  assert.notEqual(redo.base, saved.base);
  assert.equal(run(['view','diary']).data.days[0].note, op.note);
  if (process.platform !== 'win32') assert.equal(fs.statSync(file).mode & 0o077, 0);
});

test('a split swim is recorded, not credited, completion still needs a review', t => {
  const {run} = fixture(t);
  let {base} = run(['init','小舟']);
  const save = op => {
    const r = run(['save'], {base,op});
    assert.equal(r.saved, true);
    base = r.base;
    return r.data.task;
  };
  const task = save({kind:'task',name:'连续游 800 米',action:'游泳',criteria:'在泳池连续游 800 米',targetMeters:800});
  assert.equal(task.status, '待接取');
  const id = task.id;
  save({kind:'accept',id});
  const short = {kind:'progress',id,text:'分两次各游了 500 米',meters:500,valid:false};
  run(['save'], {base,op:{...short,valid:true}}, false);
  assert.equal(save(short).done, 0);
  run(['save'], {base,op:{kind:'review',id,task:'达成',note:'完成'}}, false);
  const reached = save({kind:'progress',id,text:'连续游了 800 米',meters:800,valid:true});
  assert.equal(reached.status, '待验收');
  assert.equal(reached.done, 1);
  const reviewed = save({kind:'review',id,task:'达成',note:'连续游达标'});
  assert.equal(reviewed.result.task, '达成');
  assert.equal(reviewed.result.growth, '待核实');
  assert.equal(run(['view','tasks','--id',id]).data.tasks[0].events.length, 2);
});

test('only one writer can win a race at the same base', async t => {
  const {options,run} = fixture(t);
  const {base} = run(['init']);
  const write = energy => new Promise((resolve, reject) => {
    const child = execFile(process.execPath, [command,'save'], options, (err,stdout) => {
      if (err && err.code !== 1) return reject(err);
      try { resolve(JSON.parse(stdout)); }
      catch (failure) { reject(failure); }
    });
    child.stdin.on('error', error => { if (error.code !== 'EPIPE') reject(error); });
    child.stdin.end(JSON.stringify({base,op:{kind:'day',energy}}));
  });
  const results = await Promise.all([write(1),write(2),write(3)]);
  assert.equal(results.filter(r => r.saved).length, 1);
  assert.equal(results.filter(r => r.code === 'CONFLICT').length, 2);
  assert.equal(run(['status']).rev, 2);
});

test('malformed files, links and locks cannot silently overwrite a save', t => {
  const {tmp,home,file,raw,run} = fixture(t);
  const {base} = run(['init']);
  const before = raw();
  const lock = path.join(home, '.book.lock');
  fs.writeFileSync(lock, '');
  assert.equal(run(['save'], {base,op:{kind:'day',energy:3}}, false).code,'CONFLICT');
  assert.equal(raw(), before);
  fs.unlinkSync(lock);
  const invalid = JSON.parse(before);
  invalid.cur.events[0].prev = 'bad';
  fs.writeFileSync(file, JSON.stringify(invalid));
  run(['status'], '', false);
  run(['init'], '', false);
  assert.equal(raw(), JSON.stringify(invalid));
  fs.writeFileSync(file, 'broken');
  run(['init'], '', false);
  assert.equal(run(['awaken'], '', false).code, 'STORE_ERROR');
  assert.equal(run(['demo']).saved, false);
  assert.equal(run(['demo','speech']).saved, false);
  assert.equal(run(['demo','swim']).saved, false);
  assert.equal(run(['demo','pitch']).saved, false);
  assert.equal(run(['demo','song']).saved, false);
  assert.equal(raw(), 'broken');
  if (process.platform !== 'win32') {
    const other = path.join(tmp, 'alternate.json');
    fs.renameSync(file, other);
    fs.symlinkSync(other, file);
    run(['init'], '', false);
    assert.equal(fs.readFileSync(other, 'utf8'), 'broken');
    fs.unlinkSync(file);
    fs.rmdirSync(home);
    fs.symlinkSync(tmp, home, 'dir');
    run(['init'], '', false);
    assert.equal(fs.existsSync(path.join(tmp,'book.json')), false);
  }
});

test('spoken equal legs keep one 500 m record for an 800 m task, never a goal or a sum', () => {
  const {createCharacter,operate} = require('../cli/gameops.cjs');
  const role = createCharacter('小舟');
  const planned = operate(role, {kind:'task',name:'连续游 800 米',action:'游泳',criteria:'每次连续游 800 米'});
  const id = planned.result.task.id;
  assert.equal(planned.result.task.targetMeters, 800);
  const accepted = operate(planned.next, {kind:'accept',id}).next;
  const progress = (text,extra={}) => operate(accepted, {kind:'progress',id,text,valid:false,...extra});
  for (const text of ['分两次，每次五百米','分两次，每次 500 米','分两次各游了 500 米',
    '目标连续游 800 米，实际分两次，每次五百米，总共一千米']) {
    const {next,result} = progress(text);
    assert.equal(result.task.done, 0);
    assert.equal(result.task.total, 1);
    const events = next.tasks[0].events;
    assert.equal(events.length, 1);
    assert.equal(events[0].meters, 500);
    assert.equal(events[0].continuous, true);
    assert.equal(events[0].valid, false);
    assert.throws(() => progress(text,{meters:1000,valid:true}));
    assert.throws(() => progress(text,{valid:true}));
  }
  for (const text of ['目标是分两次，每次五百米','计划分两次，每次 500 米',
    '我打算分两次各游了 500 米','每周游泳两次，每次连续游 800 米',
    '分两次，总计一千米','每次 500 米','明天分两次，每次 500 米']) {
    assert.throws(() => progress(text,{meters:500}));
  }
  assert.equal(accepted.tasks[0].events.length, 0);
});

test('阅读十分钟：练习可以留档，满足约定才计次', t => {
  const {run} = fixture(t);
  let state=run(['init','小舟']);
  const save=op=>(state=run(['save'],{base:state.base,op})).data;
  const {id}=save({kind:'task',name:'读十分钟书',action:'读一本书并写下感想',
    criteria:'读满十分钟，写一句自己的理解'}).task;
  save({kind:'accept',id});
  // Generic tasks use the player's decision, with the original account as evidence.
  const attempt=save({kind:'progress',id,text:'读了六分钟，留下半页笔记。',valid:false});
  assert.equal(attempt.task.done,0);
  const done=save({kind:'progress',id,text:'读了十分钟，写下了我对结局的理解。',valid:true});
  assert.equal(done.task.done,1);
  assert.equal(done.task.status,'待验收');
  assert.equal(run(['view','tasks','--id',id]).data.tasks[0].events.length,2);
});
