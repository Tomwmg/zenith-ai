'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
test('personal images stay out of exports and require a paired panel and current profile',async t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'zizai-looks-'));
  process.env.ZIZAI_HOME=tmp;
  const {server,url}=await require('../server.cjs').serve();
  t.after(()=>{server.closeAllConnections();server.close();fs.rmSync(tmp,{recursive:true,force:true})});
  const {hash,origin}=new URL(url);
  const post=(data,key=hash.slice(1))=>fetch(origin+'/book',{method:'POST',body:JSON.stringify(data),
    headers:{origin,'content-type':'application/json','x-zizai-session':key}});
  function cmd(file,argv,value,success=true){
    const r=spawnSync(process.execPath,[path.join(__dirname,'..',file),...argv],
      {input:value&&JSON.stringify(value),encoding:'utf8'});
    assert.equal(r.status,success?0:1,r.stderr);
    assert(!r.stdout.includes(tmp));
    return JSON.parse(r.stdout);
  }
  const art=(op,val,ok)=>cmd('scripts/appearance.cjs',[op],val,ok);
  const start=cmd('cli/game.cjs',['init','--stdin'],{name:'小岩'});
  const raw=()=>fs.readFileSync(path.join(tmp,'book.json'),'utf8');
  const initial=raw();
  const read={action:'appearance',id:JSON.parse(initial).cur.id};
  const source=path.join(__dirname,'../src/art/xiaolan.webp');
  const change={slot:'companion',base:start.base,source};
  assert.equal(art('preview',change).saved,false);
  assert.deepEqual(art('status').art,{});
  for(const bad of [{base:'stale'},{slot:'../anything'},{source:__filename},{source:'https://example.invalid/portrait.png'}]){
    assert.equal(art('save',{...change,...bad},false).saved,false);
  }
  assert(art('save',change).saved);
  assert.equal(art('status').art.companion.bytes,fs.statSync(source).size);
  assert.equal((await post(read,'wrong')).status,403);
  assert.equal((await post({...read,id:'wrong'})).status,409);
  const response=await (await post(read)).json();
  assert.equal(response.art.companion,'data:image/webp;base64,'+fs.readFileSync(source).toString('base64'));
  assert.equal(raw(),initial);
  assert(art('save',{...change,source:null}).saved);
  assert.deepEqual((await (await post(read)).json()).art,{});
  assert.equal(raw(),initial);
});
