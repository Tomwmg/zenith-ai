#!/usr/bin/env node
'use strict';

const {randomBytes} = require('node:crypto');
const {createCharacter, operate, preferences} = require('./gameops.cjs');
const {readBook, commitBook, StoreError} = require('./store.cjs');

const help = `自在极意 · 人生修炼系统
  node cli/game.cjs awaken           唤醒系统精灵，首次了解目标，回来时接续主线，只读
  node cli/game.cjs demo             体验虚构的自我介绍主线，不读写存档
  node cli/game.cjs demo swim        体验虚构的泳程任务，不读写存档
  node cli/game.cjs init [昵称]       建立个人档，默认昵称为「行者」
  node cli/game.cjs init --stdin      从标准输入读取 {"name":"行者"}
  node cli/game.cjs status           查看当前版本、境界、战力和任务
  node cli/game.cjs view custom      查看昵称、角色、界面和精灵偏好，以及可选形象
  node cli/game.cjs view 面板         可加 --limit 5、--id 编号、--field 字段
  node cli/game.cjs preview          试算，不写入
  node cli/game.cjs save             写入一项操作
  node cli/game.cjs undo             在相邻的两个版本间切换

面板可选 tasks、diary、power、challenges、abilities、achievements、
resources、notes、records、profile、portrait、memory、custom。
preview 和 save 从标准输入读取 {"base":"上次读取的版本","op":{"kind":"day","energy":3}}。
自定义示例 {"base":"上次读取的版本","op":{"kind":"customize","spirit":"星星","theme":"星夜"}}。
可按需修改 name、role、voice、spirit、theme、hero、companion。除 name 外，传 null 恢复默认。
undo 只接收 {"base":"上次读取的版本"}。不要把敏感内容放进命令行参数。
存档位于 .local/book.json，可通过 ZIZAI_HOME 指向独立的私人目录。\n`;

function requireInput(ok, message, code='INVALID_INPUT') {
  if (!ok) throw Object.assign(new Error(message), {code});
}
async function input() {
  requireInput(!process.stdin.isTTY, '请通过标准输入提供一条 JSON 操作。');
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    requireInput(size <= 262144, '操作内容不能超过 256 KiB。');
    chunks.push(chunk);
  }
  requireInput(size, '请提供一条 JSON 操作。');
  let value;
  try {
    value = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(Buffer.concat(chunks)));
  } catch {
    requireInput(false, '请检查输入是否为完整的 UTF-8 JSON。');
  }
  requireInput(value && typeof value === 'object' && !Array.isArray(value), '需要一个 JSON 对象。');
  return value;
}

function view(args) {
  const [section, ...options] = args;
  requireInput(section && options.length % 2 === 0, '请指定面板和完整参数，详见 help。');
  const op = {kind:'view', section};
  for (let i=0; i<options.length; i+=2) {
    const key = options[i];
    const value = options[i+1];
    requireInput(['--id','--limit','--field'].includes(key) && value && !Object.hasOwn(op, key.slice(2)),
      '面板参数不支持或有重复，请查看 help。');
    op[key.slice(2)] = key === '--limit' ? Number(value) : value;
  }
  return op;
}
const version = () => randomBytes(16).toString('hex');
const meta = b => ({base:b.stamp, rev:b.cur.rev});
const status = cur => operate(cur, {kind:'status'}).result;

function awaken(book) {
  const goal = '你现在最想改变的一件事是什么？';
  const minutes = '今天能留出几分钟？';
  const {custom,appearanceMode} = preferences(book?.cur);
  if (!book) return {saved:false, data:{
    state:'new', custom, message:'叮！我是你的系统精灵' + custom.spirit + '。我们从你今天能做的一小步开始。',
    questions:{nickname:'我怎么称呼你？用昵称就好。', goal, minutes}
  }};
  const {name,main} = status(book.cur);
  const next = {
    '待接取':'要先核对一下标准，再决定是否接取吗？',
    '进行中':'上次之后，你实际做了什么？',
    '待验收':'行动次数够了，想一起核对结果、验收任务吗？',
    '已暂停':'现在适合恢复这项任务吗？',
    '已到期':'要补记期限内做过的事，还是调整计划？',
    '已完成':'这次有什么收获？下一步你想做什么？',
    '本期完成':'这一期有什么想保留到下次的经验？'
  };
  const message = '欢迎回来，' + name + '！我是' + custom.spirit + '。' +
    (main ? '上次的' + main.type + '「' + main.name + '」' + main.status + '，进度 ' + main.done + '/' + main.total + '。' : '');
  return {...meta(book), saved:false, data:{
    state:'resume', name, main, message, custom, appearanceMode,
    questions:main ? {next:next[main.status] || '接下来想怎么安排？'} : {goal,minutes}
  }};
}

function demo(swim) {
  let cur = createCharacter('小舟');
  function step(op) {
    const result = operate(cur, op);
    cur = result.next;
    return result.result.task;
  }
  if (!swim) {
    const {id} = step({kind:'task', type:'主线', name:'录一段 60 秒自我介绍',
      action:'用 10 分钟准备，录完后回听一遍', criteria:'录一段 60 秒自我介绍并找出一处可改进的地方'});
    step({kind:'accept', id});
    step({kind:'progress', id, valid:true, text:'准备了 10 分钟，录了 60 秒自我介绍。回听发现开头语速太快，下次先停一拍。'});
    const [task] = operate(cur, {kind:'view', section:'tasks', id, limit:1}).result.tasks;
    const {name,done,total,status,events} = task;
    return {demo:true, saved:false, data:{
      name:cur.name, task:name,
      actions:[{text:events[0].text, recorded:true, done, total, status}],
      message:'小辰怡已读回这条虚构主线。行动已记录，接下来可以核对录音、验收任务。未读写个人存档。'
    }};
  }
  const {id,name} = step({kind:'task', name:'连续游 800 米', action:'游泳', criteria:'在泳池连续游 800 米', targetMeters:800});
  step({kind:'accept', id});
  function train(text, meters, valid) {
    const {done,total,status} = step({kind:'progress', id, text, meters, valid});
    return {text, recorded:true, done, total, status};
  }
  return {demo:true, saved:false, data:{
    name:cur.name, task:name,
    actions:[train('分两次各游了 500 米',500,false), train('连续游了 800 米',800,true)],
    message:'两次训练都有记录。第二次达到连续 800 米的标准，接下来可以验收。演示已结束，未读写个人存档。'
  }};
}
async function main(command, args) {
  if (command === 'demo') {
    requireInput(!args.length || (args.length === 1 && args[0] === 'swim'), '请使用 demo 或 demo swim。');
    return demo(args[0] === 'swim');
  }
  requireInput(['awaken','init','status','view','preview','save','undo'].includes(command), '未知命令，请查看 help。');
  if (!['init','view'].includes(command)) requireInput(!args.length, '请查看 help，操作数据仅从标准输入读取。');
  const b = readBook();
  if (command === 'awaken') return awaken(b);
  if (command === 'init') {
    requireInput(!b, '已有个人档。请使用 status 继续，原存档未覆盖。', 'ALREADY_EXISTS');
    requireInput(args.length <= 1, '仅需一个昵称，含空格时请加引号。');
    let name = args[0];
    if (name === '--stdin') {
      const value = await input();
      requireInput(Object.keys(value).join() === 'name', '建档仅接收 name 字段。');
      name = value.name;
    }
    requireInput(name === undefined || (typeof name === 'string' && !/[\u0000-\u001F\u007F]/u.test(name) && !name.startsWith('--')),
      '请提供有效昵称。');
    const cur = createCharacter(name);
    const data = status(cur);
    const book = commitBook(null, {cur, undo:null, stamp:version()});
    return {...meta(book), saved:true, data};
  }
  requireInput(b, '还没有个人档。使用 node cli/game.cjs init 建档，或用 demo 先体验。', 'NO_SAVE');
  if (command === 'status' || command === 'view') {
    const op = command === 'view' ? view(args) : {kind:'status'};
    return {...meta(b), data:operate(b.cur, op).result};
  }

  const q = await input();
  const undo = command === 'undo';
  requireInput(Object.keys(q).sort().join() === (undo ? 'base' : 'base,op') && typeof q.base === 'string',
    '请先读取当前版本，按 help 所示提交操作。');
  requireInput(q.base === b.stamp, '版本已变化，请重新读取并核对。', 'CONFLICT');
  let next, data;
  if (undo) {
    requireInput(b.undo, '没有可回退的版本。');
    next = b.undo;
    data = status(next);
  } else {
    requireInput(typeof q.op?.kind === 'string' && !['view','status'].includes(q.op.kind), '请提供有效的更新操作。');
    const result = operate(b.cur, q.op);
    next = result.next;
    data = result.result;
  }
  const preview = command === 'preview';
  if (!next || preview) return {...meta(b), saved:false, preview, data};
  const updated = commitBook(b.stamp, {cur:next, undo:b.cur, stamp:version()});
  return {...meta(updated), saved:true, preview:false, data};
}

(async () => {
  const [command='help', ...args] = process.argv.slice(2);
  if (['--help','-h','help'].includes(command)) {
    process.stdout.write(help);
  } else {
    try {
      process.stdout.write(JSON.stringify({ok:true, ...await main(command, args)}) + '\n');
    } catch (err) {
      // No stack traces, argument dumps, local paths, or partial input on failure.
      const code = err instanceof StoreError ? (err.status === 409 ? 'CONFLICT' : 'STORE_ERROR')
        : ['NO_SAVE','ALREADY_EXISTS','CONFLICT','INVALID_INPUT'].includes(err.code) ? err.code : 'INVALID_OPERATION';
      const error = /[\u4e00-\u9fff]/.test(err.message) && !err.syscall
        ? err.message.slice(0,180) : '操作未完成，请检查输入、存档和项目文件。';
      process.stdout.write(JSON.stringify({ok:false, code, error}) + '\n');
      process.exitCode = 1;
    }
  }
})();
