const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const body=document.body, root=document.documentElement, game=$('#game'), overlay=$('#overlay'), page=$('#content'), soundButton=$('#audio');
const icons={人物:'user',资源:'coin',任务:'paper',技能:'sword',成就:'laurel'};
const icon=k=>'<svg class="icon i-'+k+'" aria-hidden="true"><use href="#'+k+'"/></svg>';
const btn=(name,p)=>'<button class="act" data-panel="'+p+'">'+name+'</button>';
// Imported preferences cannot change the public artwork selection.
const ki=false;
function applyKi(){body.classList.remove('ki')}
let on=false,quiet=false,earth=false,sound=false,move=!matchMedia('(prefers-reduced-motion: reduce)').matches,noteTimer,lastPanel='',audioEngine,travel=0;
body.classList.toggle('still',!move);
function notify(t){
  const n=$('#notice'); n.textContent=t;n.classList.add('show');clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>n.classList.remove('show'),2200)
}
function ping(isLan=false){
  if(!sound)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    const ac=audioEngine||(audioEngine=new AC());
    if(ac.state==='suspended')ac.resume().catch(()=>setAudio(false));
    const t=ac.currentTime;
    const frequency=isLan?1160:814;
    for(const [ratio,vol,duration] of [[1,.038,.47],[2.69,.011,.25],[4.18,.004,.14]]){
      const g=ac.createGain(),o=ac.createOscillator();o.type='sine';o.frequency.value=frequency*ratio;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.007);g.gain.exponentialRampToValueAtTime(.00001,t+duration);
      o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+duration+.015)
    }
  }catch{setAudio(false);notify('当前浏览器无法播放音效')}
}
function setAudio(v){
  sound=v;
  const title=sound?'关闭交互音效':'开启交互音效';
  soundButton.innerHTML=icon(sound?'sound':'mute');soundButton.setAttribute('aria-pressed',sound);soundButton.setAttribute('aria-label',title);soundButton.title=title;
}
function recenter(){
  game.style.setProperty('--x','0px');game.style.setProperty('--y','0px')
}
function showWorld(v){
  if(overlay.open)overlay.close();
  if(v)syncHome(); else updateDoor();
  on=v;if(v&&move)window.MountainMotion?.replay();travel=0;recenter();body.classList.toggle('arrived',v);
  if(document.activeElement!==body) document.activeElement.blur();
  $('#start').inert=v;$('#play').inert=!v;$('#people').inert=!v;
  $('#start').setAttribute('aria-hidden',String(v));
  $('#play').setAttribute('aria-hidden',String(!v));
  $('#people').setAttribute('aria-hidden',String(!v));
  $('#notice').classList.remove('show');
  if(document.activeElement!==body) document.activeElement.blur();
}
function switchQuiet(v){
  quiet=v;body.classList.toggle('quiet',v);
  $('#start').inert=v||on;$('#play').inert=v||!on;$('#people').inert=v||!on;
  $('.tools').inert=v;$('.restore').title='恢复界面';
  if(v) $('.restore').focus({preventScroll:true}); else $('#clean').focus({preventScroll:true})
}
const realms=[['凡尘','人间小镇','修行始于寻常的一天。'],['觉知','听风渡','风来时，辨认自己真正想要的方向。'],['修身','云泉台','日日练习，遇见阻力时调整方法。'],['明心','照心湖','心有所定，愿意为自己的选择承担代价。'],['圆融','万象山','在牵挂与责任之间，找到彼此都能走远的路。'],['自在','天外天','有选择的自由，也有放下的从容。']];
function celebrate(idx){
 if(overlay.open)Evolution.play(idx,false)
}
const artList=[
 ['主角是你','logo','「自在」的 Z，是一个从书页里跃起的人。指尖点亮星光的那一刻，叮！这次，主角是你。'],
 ['剑修','hero','青年剑修身披月白广袖，腰间的玉佩刻着「自在」的 Z。发间的一抹朱红，与小辰怡铃铛上的红绳相应。'],
 ['小辰怡','xiaolan','系统精灵小辰怡，一对青玉色的小角之间，藏着金色的 Z。遇事拿不定主意时，点点它，听它说几句。'],
 ['云海','dawn','云海日出。旅人站在崖边，远处的山路隐入云端。'],
 ['境界场景','town','选择境界预览对应场景。'],
 ['十境山水','town2','点选任意一境，预览沿途山水。预览不会写入存档。']
];
function art(i){
 // Older shortcuts used 7 for the atlas.
 if(i===7)i=5;
 if(!artList[i])return;
 const [label,k,desc]=artList[i],album=i===5;
 const a=$('.art');$('.realmMenu').hidden=i!==4;
 delete a.dataset.stage;
 a.className='art'+(i===3||i===4?' land':i===0?' logo':album?' form-album':'');
 a.innerHTML=i===0?$('.signature .brand').outerHTML:album?Forms.atlas():'';
 a.style.setProperty('--asset',i===0||album?'none':'var(--'+k+(i===3&&!earth?'2':'')+')');
 page.restoreDesk=()=>art(i);
 a.setAttribute('aria-label',label);a.setAttribute('role',album?'group':'img');
 if(album)$$('[data-ev-preview]').forEach(b=>b.onclick=()=>Evolution.play(+b.dataset.evPreview,true));
 $('.artText').textContent=desc;
 if(i===4)displayLandscape(on?Forms.index(S):0);
 $$('.artMenu button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
}
function displayLandscape(n){
 const a=$('.art'),site=Forms.site(n);
 page.restoreDesk=()=>{art(4);displayLandscape(n)};
 a.dataset.stage=String(n);
 a.style.setProperty('--asset',Forms.field(n));a.style.setProperty('--ev-hue',Forms.tint(n));
 a.setAttribute('aria-label',site);
 $$('.realmMenu button').forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',String(i===n))});
 $('.artText').textContent=Forms.title(n)+' · '+site+'　'+Forms.list[n][3]+(!on||Forms.index(S)<n?'　场景预览。':'');
}
function gallery(){
 page.innerHTML='<div class="actions artMenu">'+artList.map(([k],i)=>'<button class="act" data-art="'+i+'">'+k+'</button>').join('')+'</div><div hidden class="tabs realmMenu">'+Forms.list.map(([r],i)=>'<button>'+Forms.styled(i)+'</button>').join('')+'</div><div class="art" role="img"></div><p class="artText" aria-live="polite"></p>';
 $$(".realmMenu button").forEach((b,i)=>b.onclick=()=>displayLandscape(i));
 art(on?2:0)
}
const displays=()=>document.fullscreenEnabled&&document.documentElement.requestFullscreen;
function settingRow(id,t,v){
 return '<button class="setting" data-setting="'+id+'" aria-pressed="'+v+'"><span>'+t+'</span><span class="switch"></span></button>'
}
/*routes*/
async function configure(k){
 if(k==='leave'){showWorld(false);return}
 if(k==='hide'){overlay.close();switchQuiet(true);return}
 if(k==='sound')setAudio(!sound);
 if(k==='motion'){move=!move;body.classList.toggle('still',!move);recenter();if(move)playFx();if(on&&S)syncHome()}
 if(k==='earth'){earth=!earth;body.classList.toggle('earth',earth);if(on&&S)syncHome()}
 if(k==='full'){try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{overlay.close();notify('当前浏览器不支持全屏');return}}
 savePrefs();prefs(k)
}
document.addEventListener('fullscreenchange',()=>{if(overlay.open&&lastPanel==='设置')prefs('full')});
document.addEventListener('click',ev=>{
 let b=ev.target.closest('button');
 if(!b){
   if(ev.target===overlay){const r=overlay.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)overlay.close()}
   if(quiet)switchQuiet(false);
   return
 }
 const d=b.dataset;
 if(b.id==='audio'){setAudio(!sound);savePrefs()}
 if(d.setting)configure(d.setting);
 ping(d.panel==='小辰怡'||d.question!==undefined);
 if(d.panel)openPanel(d.panel);

 else if(d.art!==undefined)art(Number(d.art));
 else if(b.id==='enter'||b.id==='back')b.id==='enter'?enterGame():showWorld(false);
 else if(b.classList.contains('close'))overlay.close();
 else if(b.classList.contains('restore')||b.id==='clean')switchQuiet(!quiet);
 else if(b.id==='trace'){
   overlay.close();recenter();
   if(!move||!Quest.main(S)){openPanel('任务');return}
   travel=performance.now();const task=$('.mission');task.focus({preventScroll:true});
   task.animate([{filter:'brightness(1)'},{filter:'brightness(1.45) drop-shadow(0 0 20px #fff0a5)'},{filter:'brightness(1)'}],{delay:940,duration:1450,easing:'ease-in-out'});
 }
});
document.addEventListener('keydown',ev=>{
 if(overlay.open||ev.repeat)return;
 if(ev.key==='Escape'){if(quiet)switchQuiet(false);else if(on)showWorld(false);return}
 if(ev.key.toLowerCase()==='h'&&!ev.metaKey&&!ev.altKey&&!ev.ctrlKey)switchQuiet(!quiet);
 if(!on&&!quiet&&ev.key==='Enter'&&ev.target===body){ev.preventDefault();enterGame();ping()}
});
game.addEventListener('pointermove',e=>{
 if(!move||e.pointerType==='touch'||overlay.open)return;
 game.style.setProperty('--x',((.5-e.clientX/innerWidth)*Math.min(12,innerWidth*.017)).toFixed(2)+'px');
 game.style.setProperty('--y',((.5-e.clientY/innerHeight)*Math.min(7,innerHeight*.014)).toFixed(2)+'px')
});
game.addEventListener('pointerleave',recenter);
// Wind, light and the guide's trail
const air=$('#air'),c=air.getContext('2d');
let w,h,scale,raf=0,last=0,seed=117;
const rand=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
const motes=Array.from({length:90},()=>[rand(),rand(),rand(),rand()]);
function measure(){
 w=game.clientWidth;h=game.clientHeight;scale=Math.min(window.devicePixelRatio||1,2);
 air.width=Math.round(w*scale);air.height=Math.round(h*scale);
 c.setTransform(scale,0,0,scale,0,0)
}
measure();window.addEventListener('resize',measure);
function glint(x,y,r,a,color='#fff3bd',star=false){
 c.save();c.translate(x,y);c.globalAlpha=a;c.fillStyle=color;c.shadowColor='#f9ac38';c.shadowBlur=5*scale;c.beginPath();
 if(!star)c.arc(0,0,r,0,2*Math.PI);
 else{c.moveTo(0,-r*3);c.quadraticCurveTo(r*.18,-r*.24,r*2,0);c.quadraticCurveTo(r*.18,r*.24,0,r*3);c.quadraticCurveTo(-r*.18,r*.24,-r*2,0);c.quadraticCurveTo(-r*.18,-r*.24,0,-r*3)}
 c.fill();c.restore()
}
function petal(x,y,r,a,t){
 c.save();c.translate(x,y);c.rotate(t*.58+Math.sin(t)*.53);c.scale(r,r*(.36+Math.sin(t*.83)*.24));
 c.globalAlpha=a;c.fillStyle='#ffb7a2';c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.4,-1.5,.65,-1.12,1,0);c.bezierCurveTo(.6,1,-.7,1.4,-1,0);c.fill();
 c.fillStyle='#ffe0c7';c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.4,-1.3,.65,-1.12,1,0);c.bezierCurveTo(.4,0,-.35,.22,-1,0);c.fill();c.restore()
}
function render(ms){
 raf=0;
 if(!move||document.hidden)return;
 raf=requestAnimationFrame(render);
 if(ms-last<30)return;
 last=ms;const t=ms/1000;
 c.clearRect(0,0,w,h);
 if(overlay.open)return;
 const size=Math.min(1.25,Math.max(.74,w/1350));
 for(let i=0;i<(w<650?44:82);i++){
  const [a,b,d,z]=motes[i];
  const leaf=on&&i%5===0;
  const breeze=t*(.013+.018*z)*(leaf?1.26:1);
  const x=((a-breeze+Math.sin(t*.29+b*5)*.022)%1+1)%1*w;
  const y=((b+t*(leaf?.039:-.018)*(.45+d)+Math.sin(t*.41+z*9)*.016)%1+1)%1*h;
  const alpha=(.3+.7*(.5+.5*Math.sin(t*(.62+d)+a*10)))*Math.min(1,y/55,(h-y)/55);
  if(leaf)petal(x,y,(2.2+d*6)*size,alpha,t+d*100);
  else glint(x,y,(.45+d*1.21)*size,alpha*(on?.74:.96),'#fff2aa',z>.89);
 }
 if(!on)return;
 const g=$('.guide').getBoundingClientRect(),r=g.width;
 for(let i=0;i<10;i++){
   const a=t*.38+i*2.4;
   const x=g.left+r*(.45+(.54+.09*Math.cos(t*.75+i))*Math.cos(a)),y=g.top+r*(.43+.51*Math.sin(a));
   glint(x,y,Math.max(1,r*.016)*(.8+.24*Math.cos(i+t)),.52+Math.sin(i+2*t)*.43,i%2?'#ffef94':'#ffffde',true)
 }
 if(travel){
  const dst=$('.target').getBoundingClientRect(),time=(ms-travel)/1250;
  if(time>1.7||quiet){travel=0;return}
  const sx=g.left+.35*r,sy=g.top+.58*r,ex=dst.left+dst.width/2,ey=dst.top+dst.height/2;
  for(let i=0;i<74;i++){
   const u=time-i*.007;
   if(u<0||u>1)continue;
   const x=sx+(ex-sx)*u, y=sy+(ey-sy)*u+Math.sin(u*2*Math.PI)*h*.10;
   glint(x,y+(i?Math.sin(i*2+t)*i*.25:0),i===0?5:(1.91-i*.018),1-i/80,i%2?'#fff0a0':'#fffbea',i%12===0);
  }
 }
}
function playFx(){if(!raf&&move&&!document.hidden)raf=requestAnimationFrame(render)}
document.addEventListener('visibilitychange',playFx);
playFx();
