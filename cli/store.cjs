'use strict';

// The browser and the AI command use exactly the same local book.
// Readers see a complete old or new file. Writers also compare the version
// *inside* an exclusive lock, since two processes may have read the same book.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { isDeepStrictEqual: equal } = require('node:util');
const { engine } = require('./gameops.cjs');

const location = process.env.ZENITH_HOME || process.env.ZIZAI_HOME;
const home = location
  ? path.resolve(location)
  : path.resolve(__dirname, '..', '.local');
const file = path.join(home, 'book.json');
const lock = path.join(home, '.book.lock');
const limit = 12 * 1024 * 1024;
const stampOK = x => typeof x === 'string' && /^[A-Za-z0-9_-]{6,96}$/.test(x);
const conflict = '存档版本已变化。请重新读取并核对，原记录未覆盖。';

class StoreError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function need(ok, message = '存档格式有误，请检查备份。', status = 422) {
  if (!ok) throw new StoreError(status, message);
}
function io(fn) {
  try {
    return fn();
  } catch (err) {
    if (err instanceof StoreError) throw err;
    throw new StoreError(500, '无法读写本机存档，请检查目录权限与可用空间。');
  }
}
function owned(stat) {
  return process.platform === 'win32' || (stat.uid === process.getuid() && !(stat.mode & 0o022));
}
function directory(create) {
  if (create) fs.mkdirSync(home, {recursive:true, mode:0o700});
  const stat = fs.lstatSync(home, {throwIfNoEntry:false});
  if (!stat && !create) return false;
  need(stat?.isDirectory() && owned(stat), '请使用自己拥有的独立存档目录，禁止使用软链接或可被他人写入的目录。', 403);
  return true;
}
function validate(book) {
  need(book && Object.keys(book).sort().join(',') === 'cur,stamp,undo' && stampOK(book.stamp));
  const {cur, undo} = book;
  try {
    const e = engine();
    e.checked(cur);
    if (undo !== null) e.checked(undo);
  } catch {
    throw new StoreError(422, '档案或修订链未通过校验，未覆盖存档。');
  }
  need(!cur.example && cur.rev <= 100000, '只能使用个人档，最多保留十万条修订。');
  if (undo !== null) {
    need(undo.id === cur.id && undo.rev <= 100000 && undo.rev !== cur.rev &&
      (cur.rev > undo.rev ? extendsLog(cur, undo) : extendsLog(undo, cur)),
      '回退副本与当前档案或修订历史不符。');
  }
}
function extendsLog(next, previous) {
  return next.id === previous.id && next.rev > previous.rev &&
    equal(next.events.slice(0, previous.rev), previous.events);
}

function load() {
  if (!directory(false)) return null;
  const stat = fs.lstatSync(file, {throwIfNoEntry:false});
  if (!stat) return null;
  need(stat.isFile() && stat.nlink === 1 && owned(stat), '本机存档必须是个人目录中的普通文件。', 403);
  need(stat.size <= limit, '存档超过 12 MiB，请先备份。', 413);
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  let state;
  try {
    const raw = fs.readFileSync(fd, 'utf8');
    try { state = JSON.parse(raw); }
    catch { throw new StoreError(422, '存档文件损坏。保留原文件，请检查备份。'); }
  } finally {
    fs.closeSync(fd);
  }
  need(state && typeof state === 'object');
  const {previousStamps = [], ...book} = state;
  need(Array.isArray(previousStamps) && previousStamps.length <= 256 && previousStamps.every(stampOK));
  validate(book);
  return {book, previousStamps};
}

function readBook() {
  return io(() => load()?.book ?? null);
}
function write(base, action) {
  return io(() => {
    directory(true);
    let fd;
    try {
      fd = fs.openSync(lock, 'wx', 0o600);
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      throw new StoreError(409, '正在写入存档，请稍后再试。若持续出现，请在所有进程退出后检查 .book.lock。');
    }
    try {
      const state = load();
      need((state?.book.stamp ?? null) === base, conflict, 409);
      return action(state);
    } finally {
      fs.closeSync(fd);
      fs.unlinkSync(lock);
    }
  });
}
function replace(raw) {
  const tmp = path.join(home, '.book-' + randomBytes(16).toString('hex') + '.tmp');
  const fd = fs.openSync(tmp, 'wx', 0o600);
  try {
    try {
      fs.writeFileSync(fd, raw);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmp, file);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch {}
    throw err;
  }
}

function commitBook(base, next) {
  // Compare the JSON representation, including when game rules ran in a VM.
  let book;
  try { book = JSON.parse(JSON.stringify(next)); }
  catch { throw new StoreError(400, '存档必须为完整 JSON。'); }
  validate(book);
  return write(base, state => {
    const history = state?.previousStamps ?? [];
    if (state) {
      const old = state.book;
      need(book.stamp !== old.stamp && !history.includes(book.stamp), '存档版本号已使用。', 409);
      const rollback = equal(book.cur, old.undo) && equal(book.undo, old.cur);
      const advance = extendsLog(book.cur, old.cur) && (book.undo === null || equal(book.undo, old.cur));
      need(advance || rollback, '修订历史不连续，未覆盖现有进度。', 409);
      history.push(old.stamp);
    } else {
      need(book.undo === null, '建档时不能附带回退副本。');
    }
    const raw = JSON.stringify({...book, previousStamps:history.slice(-256)});
    need(Buffer.byteLength(raw) <= limit, '存档超过 12 MiB，未写入。', 413);
    replace(raw);
    return book;
  });
}

function removeBook(base) {
  need(stampOK(base), '删除前请先核对当前存档版本。', 400);
  return write(base, () => {
    fs.unlinkSync(file);
    return true;
  });
}

module.exports = { home, readBook, commitBook, removeBook, StoreError };
