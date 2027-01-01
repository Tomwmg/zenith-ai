// Connected mode keeps only an in-memory view in the browser. Each mutation must
// be acknowledged by the loopback store before the game can show a receipt.
window.SaveLink=(()=>{
 'use strict';
 const live=window.zizaiLocal===true;
 const key=location.hash.slice(1);
 let current=null, busy=false, waiting=false, epoch=0;
 let info={state:'pending',message:'正在读取本机档案'};
 function report(state,message){
   info={state,message,rev:current?.cur.rev,canApply:state==='pending'};
   document.dispatchEvent(new Event('linkchange'));
 }
 // Optional personal artwork is available only after loopback pairing.
 async function appearance(id){
   const html=document.documentElement;
   const slots=['hero','companion','theme'];
   for(const slot of slots){
     html.removeAttribute('data-ai-'+slot);
     html.style.removeProperty('--ai-'+slot);
   }
   if(!id)return;
   try{
     const r=await fetch('/book',{method:'POST',headers,cache:'no-store',
       body:JSON.stringify({action:'appearance',id}),signal:AbortSignal.timeout(8000)});
     if(!r.ok)return;
     const {art}=await r.json();
     if(current?.cur.id!==id)return;
     for(const slot of slots){
       const data=art[slot];
       if(!data||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/u.test(data))continue;
       html.style.setProperty('--ai-'+slot,'url("'+data+'")');
       html.setAttribute('data-ai-'+slot,'');
     }
   }catch{/* A missing override must not interrupt the personal archive. */}
 }
 function install(book){
   if(book)checked(book.cur);
   if(current)sessionData.delete(SLOT+current.cur.id);
   const previousId=current?.cur.id;
   current=book; epoch++;
   if(previousId!==current?.cur.id)appearance(current?.cur.id);
   personal=book?.cur.id||'';
   if(book)sessionData.set(SLOT+personal,JSON.stringify(book));
   updateDoor();
   report('ready','当前档案与本项目的 AI 命令同步，进度保存在本机。');
 }
 const headers={'Content-Type':'application/json','X-Zizai-Session':key};
 function call(q){
   const req=new XMLHttpRequest();
   req.open('POST','/book',false);
   for(const [k,v] of Object.entries(headers))req.setRequestHeader(k,v);
   req.send(JSON.stringify(q));
   const result=JSON.parse(req.responseText);
   if(req.status!==200)throw Object.assign(Error(result.message),{status:req.status});
   return result;
 }
 function failure(e){
   const msg=e.status?e.message:'本机连接中断。请保留输入，重新启动后核对进度。';
   report(e.status===409?'conflict':'offline',msg);notice(msg);
 }
 function write(k,v){
   if(!live)return false;
   if(current&&k!==SLOT+current.cur.id){
     notice('共享模式只支持一份个人档案。其他档案请用离线版或独立存档目录。');return false
   }
   try{
     const book=v===null?null:JSON.parse(v);
     if(book&&k!==SLOT+book.cur.id)throw Error();
     const d=call({action:book?'write':'remove',base:current?.stamp??null,book});
     if(book?d.stamp!==book.stamp:!d.removed)throw Error();
     install(book);waiting=false;return true
   }catch(e){failure(e);return false}
 }
 async function poll(){
   if(!live||busy)return;
   const before=epoch;
   busy=true;
   try{
     const r=await fetch('/book',{method:'POST',headers,cache:'no-store',
       body:JSON.stringify({action:'read',base:current?.stamp??null}),signal:AbortSignal.timeout(6000)});
     const d=await r.json();
     if(before!==epoch)return;
     if(!r.ok)throw Object.assign(Error(d.message),{status:r.status});
     if(d.unchanged||(!current&&!d.book)){
       if(info.state!=='ready')report('ready','本机存档已同步。');
       return
     }
     if(overlay.open){
       if(!waiting)notice('本机有新进度。已保留输入，关闭面板后自动载入。');
       waiting=true;report('pending','当前输入已保留，关闭面板后载入新记录。');return
     }
     waiting=false;
     install(d.book);
     if(S){
       setCurrent(d.book,false);
       if(!d.book)showWorld(false)
     }
     notify(d.book?'进度已同步 · r'+d.book.cur.rev:'本机档案已移除')
   }catch(e){if(epoch===before)failure(e)}
   finally{busy=false}
 }
 function start(){
   if(!live)return;
   try{install(call({action:'read'}).book)}
   catch(e){failure(e);$('#enter').disabled=true;$('#enter').title='请打开终端中带完整标识的启动地址';return}
   setInterval(()=>{if(!document.hidden)poll()},4000);
   window.addEventListener('focus',poll);
   overlay.addEventListener('close',()=>{if(waiting)poll()});
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
 }
 function apply(){
   if(overlay.open&&!confirm('关闭面板并载入新进度？未保存的输入将丢失。'))return;
   if(overlay.open)overlay.close();
   poll()
 }
 return {start,write,poll,apply,status:()=>live?info:null,linked:()=>live,onSlot:()=>document.dispatchEvent(new Event('linkchange'))}
})();
