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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zizai-test-'));
  t.after(() => fs.rmSync(tmp, {recursive:true, force:true}));
  const home = path.join(tmp, '虚构档案');
  const file = path.join(home, 'book.json');
  const options = {cwd:tmp, env:{...process.env, ZIZAI_HOME:home}, encoding:'utf8', timeout:15000};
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

test('awaken asks only the first three questions, then resumes the current task without writing', t => {
  const {home,run,raw} = fixture(t);
  const first = run(['awaken']);
  assert.equal(first.saved, false);
  assert.equal(first.data.state, 'new');
  assert.match(first.data.message, /系统精灵小辰怡/);
  assert.deepEqual(Object.keys(first.data.questions), ['nickname','goal','minutes']);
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
    assert.equal(r.data.name, '小晴');
    assert.equal(Object.hasOwn(r.data.questions, 'nickname'), false);
    assert.equal(raw(), before);
    assert.doesNotMatch(JSON.stringify(r), /纪事内容|私人细节/);
    return r.data;
  }
  save({kind:'note',text:'虚构的纪事内容'});
  const blank = resume();
  assert.equal(blank.main, null);
  assert.deepEqual(Object.keys(blank.questions), ['goal','minutes']);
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

test('both demos stay in memory, init creates a blank profile once, all panels are readable', t => {
  const {home,run,raw} = fixture(t);
  const trial = run(['demo']);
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
  assert.deepEqual(run(['demo']), trial);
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
  assert.equal(run(['demo','swim']).saved, false);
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
