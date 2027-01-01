// Private panel artwork is separate from the shareable source and book exports.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash,randomBytes}=require('node:crypto');
const {readBook}=require('../cli/store.cjs');
const slots=['hero','companion','theme'];
const maxBytes=5*1024*1024;
const folder=process.env.ZIZAI_HOME ? path.resolve(process.env.ZIZAI_HOME) : path.resolve(__dirname,'../.local');
function check(ok){if(!ok)throw Error('invalid input')}
function target(cur,key){
  check(slots.includes(key));
  const id=createHash('sha256').update(cur.id).digest('hex');
  return path.join(folder,'look-'+id+'-'+key+'.image');
}
function image(file){
  const info=fs.lstatSync(file);
  check(info.isFile()&&info.size>=16&&info.size<=maxBytes);
  const data=fs.readFileSync(file);
  check(data.length===info.size);
  let mime;
  if(data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))mime='image/png';
  if(data[0]===255&&data[1]===216&&data[2]===255)mime='image/jpeg';
  if(data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP')mime='image/webp';
  check(mime);
  return {mime,data};
}
function readArt(book,include=false){
  const entries={};
  for(const key of slots){
    const file=target(book.cur,key);
    if(!fs.lstatSync(file,{throwIfNoEntry:false}))continue;
    try{
      const {mime,data}=image(file);
      entries[key]=include?'data:'+mime+';base64,'+data.toString('base64'):{mime,bytes:data.length};
    }catch{if(!include)entries[key]={invalid:true}}
  }
  return entries;
}
module.exports={readArt};
if(require.main===module){
  try{
    const book=readBook();
    check(book);
    const cmd=process.argv[2];
    check(process.argv.length===3&&['status','preview','save'].includes(cmd));
    const result={ok:true,saved:false,base:book.stamp,art:readArt(book)};
    if(cmd!=='status'){
      const req=JSON.parse(fs.readFileSync(0,'utf8'));
      check(req&&Object.keys(req).sort().join(',')==='base,slot,source'&&req.base===book.stamp);
      const file=target(book.cur,req.slot);
      const next=req.source===null?null:image(path.resolve(req.source));
      result.change={slot:req.slot,bytes:next?.data.length||0,reset:!next};
      if(cmd==='save'){
        check(readBook()?.stamp===book.stamp);
        if(!next){
          if(fs.lstatSync(file,{throwIfNoEntry:false}))fs.unlinkSync(file);
        }else{
          const tmp=file+'-'+randomBytes(10).toString('hex')+'.tmp';
          fs.writeFileSync(tmp,next.data,{flag:'wx',mode:0o600});
          try{fs.renameSync(tmp,file)}finally{fs.rmSync(tmp,{force:true})}
        }
        result.saved=true;
        result.art=readArt(book);
      }
    }
    console.log(JSON.stringify(result));
  }catch{
    console.log(JSON.stringify({ok:false,saved:false,message:'未更新个人主题。请先建档，核对最新版本、槽位和本机图片（PNG、JPEG 或 WebP，限 5 MiB，勿用链接）。'}));
    process.exitCode=1;
  }
}
