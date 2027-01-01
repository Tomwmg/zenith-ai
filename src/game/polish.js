// Shortcuts share the normal panel stack, so Back always leads to the preceding screen.
(()=>{
 const header=overlay.querySelector('.sheet>header'), close=header.querySelector('.close');
 if(!header || header.querySelector('#panelRoute'))return;
 const route=document.createElement('nav');
 route.id='panelRoute';route.setAttribute('aria-label','切换面板');
 const names=['人物','资源','任务','技能','成就','小辰怡','日志','标准'];
 const jump=(name,label=name)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.jump=name;
  b.addEventListener('click',()=>{if(on&&S)openPanel(name)});
  return b
 };
 names.forEach(name=>route.append(jump(name)));
 overlay.insertBefore(route,header.parentElement);
 const areas={战报:'任务',联动:'成就',清单:'人物',日记:'日志',复盘:'日志',属性:'人物',化身:'人物',境界:'人物',战力:'人物',成长:'人物',里程碑:'资源',称号:'成就',画像:'小辰怡'};
 function align(){
  const view=overlay.dataset.view,main=areas[view]||view;
  route.hidden=!names.includes(main)||!on||!S;
  for(const b of route.children){
   if(b.dataset.jump===main)b.setAttribute('aria-current',view===main?'page':'location');
   else b.removeAttribute('aria-current')
  }
 }
 window.alignPanels=align; new MutationObserver(align).observe(overlay,{attributes:true,attributeFilter:['data-view']});
 align();
 const bar=$('#lifeTools');
 const radar=jump('人物','八维属性');radar.id='quickStats';
 radar.insertAdjacentHTML('afterbegin','<svg class="ki-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 1.4 18 6v9l-8 4-8-4V6z M10 2v17M2 6l16 9M18 6 2 15"/><path d="m6 7 4-3 6 3-1 6-5 2-5-2z" fill="currentColor" fill-opacity=".35"/></svg>');
 bar.insertBefore(radar,bar.lastElementChild);
 const records=jump('日志','修行录');records.id='quickArchive';records.setAttribute('aria-label','修行录');records.title='修行录 · 写日记、近七日与战报';records.insertAdjacentHTML('afterbegin',icon('paper'));
 bar.append(records);
 const focusAxes=()=>requestAnimationFrame(()=>{
  if(!overlay.open||overlay.dataset.view!=='人物')return;
  const target=page.querySelector('.cp-axes'),sheet=overlay.querySelector('.sheet');
  if(!target)return;
  const line=target.previousElementSibling?.classList.contains('cp-line')?target.previousElementSibling:target;
  const y=header.getBoundingClientRect().bottom;
  sheet.scrollTop+=line.getBoundingClientRect().top-y-10;
 });
 window.focusAxes=focusAxes;
 radar.addEventListener('click',focusAxes);$('#mapStats').addEventListener('click',focusAxes);
})();
