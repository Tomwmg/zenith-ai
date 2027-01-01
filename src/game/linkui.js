// Local character storage only. Opening this disclosure never reads or writes a save.
window.LinkUI=(()=>{
 'use strict';
 const labels={ready:'已同步',offline:'连接中断',conflict:'进度有冲突',pending:'正在同步',other:'档案未关联',disabled:'未连接'};
 function html(){
  if(!window.zizaiLocal||!window.S||S.example||!window.SaveLink)return '';
  return '<aside class="lc-link" aria-label="本机共享档" hidden><details><summary><span class="lc-dot" aria-hidden="true"></span><span role="status" aria-live="polite" data-lc-state></span><span class="lc-rev" data-lc-rev></span></summary>'+
   '<div class="lc-info"><p data-lc-message></p><p class="muted" data-lc-tip></p><p class="muted" data-lc-last></p></div></details>'+
   '<button type="button" class="actionlink" data-lc-action hidden></button></aside>'
 }
 function refresh(){
  const box=document.querySelector('#content .lc-link');
  if(!box||!window.SaveLink)return;
  const s=SaveLink.status();
  box.hidden=!window.S||S.example||!s;
  if(box.hidden)return;
  function set(key,value){
   const el=box.querySelector('[data-lc-'+key+']');
   el.hidden=!value;
   if(el.textContent!==value)el.textContent=value
  }
  const state=Object.hasOwn(labels,s.state)?s.state:'disabled';
  box.dataset.state=state;
  set('state','共享档 · '+(s.canApply?'有新进度':labels[state]));
  set('rev',s.rev==null?'':'r'+s.rev);
  set('message',s.message||'');
  set('tip','在项目目录中使用 Codex 或 Claude Code 查看进度。外部 AI 可能接收命令结果，请只分享必要内容。');
  set('last',s.last||'');
  const action=box.querySelector('[data-lc-action]');
  const retry=state==='offline'||state==='conflict';
  set('action',s.canApply?'载入更新':retry?'重试':'');
  action.onclick=()=>s.canApply?SaveLink.apply():SaveLink.poll()
 }
 document.addEventListener('linkchange',refresh);
 return {html,refresh}
})();
