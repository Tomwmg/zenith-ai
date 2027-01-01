'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const {createCharacter,operate} = require('../cli/gameops.cjs');

test('loopback and CLI share one save, reject stale edits and never serve private files',async t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'zenith-local-'));
  process.env.ZENITH_HOME=tmp;
  const {server,url}=await require('../server.cjs').serve();
  t.after(()=>{server.closeAllConnections();server.close();fs.rmSync(tmp,{recursive:true,force:true})});
  const {origin,hash}=new URL(url);
  function post(data,{key=hash.slice(1),site=origin}={}){
    return fetch(origin+'/book',{method:'POST',headers:{
      origin:site,'x-zizai-session':key,'content-type':'application/json'
    },body:JSON.stringify(data)});
  }
  function cli(command,input){
    return JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'../cli/game.cjs'),command],
      {input:input&&JSON.stringify(input)}));
  }
  const read={action:'read'};
  assert.deepEqual(await (await post(read)).json(),{book:null});
  assert.equal((await post(read,{key:'bad'})).status,403);
  assert.equal((await post(read,{site:'https://example.invalid'})).status,403);
  const start={stamp:'fresh-demo',cur:createCharacter('小舟'),undo:null};
  const add={action:'write',base:null,book:start};
  assert.equal((await post(add)).status,200);
  assert.equal((await post(add)).status,409);
  const state=cli('status');
  assert.equal(state.base,start.stamp);
  const day={kind:'day',energy:4,note:'虚构演示，小舟写下了第一条记录。'};
  const saved=cli('save',{base:state.base,op:day});
  const {book}=await (await post(read)).json();
  assert.equal(book.stamp,saved.base);
  assert.equal(book.cur.rev,2);
  assert.deepEqual(await (await post({...read,base:book.stamp})).json(),{unchanged:true});
  const newer={stamp:'next-demo',cur:operate(book.cur,{kind:'note',text:'虚构演示，尝试了第一节课。'}).next,undo:book.cur};
  assert.equal((await post({action:'write',base:state.base,book:newer})).status,409);
  assert.equal((await post({action:'write',base:book.stamp,book:newer})).status,200);
  assert.equal(cli('status').rev,3);
  for (const file of ['/book','/.local/book.json','/src/game/core.js','/book.json','/.git/config'])
    assert.equal((await fetch(origin+file)).status,404);
  assert.ok(!(await (await fetch(origin)).text()).includes(day.note));
  assert.equal((await post({action:'remove',base:book.stamp})).status,409);
  assert.equal((await post({action:'remove',base:newer.stamp})).status,200);
  assert.deepEqual(await (await post(read)).json(),{book:null});
});
