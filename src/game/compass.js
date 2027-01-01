// One diagram for the world and the profile. Unknown axes never participate in the polygon.
(()=>{
'use strict';
const types={hero:'云游剑修',photo:'自选形象'};
const mode=s=>Object.hasOwn(types,s?.appearance?.mode)?s.appearance.mode:'hero';
const p=(n,r)=>[160+Math.sin(n*Math.PI/4)*r,148-Math.cos(n*Math.PI/4)*r].map(v=>Number(v.toFixed(2)));
const coords=a=>a.map((r,i)=>p(i,r).join(',')).join(' ');
const ring=r=>coords(Array(8).fill(r));
const line=(a,b,cls='')=>'<line class="'+cls+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>';
const dot=(q,r,cls)=>'<circle class="'+cls+'" cx="'+q[0]+'" cy="'+q[1]+'" r="'+r+'"/>';
// Scale the plotted radius only. All readouts and labels remain on the 0–100 game scale.
const radius=(a,ref=0)=>Math.min(100,Math.max(20,ref*10,...a.map(x=>Math.ceil(((x.score??0)+2)/10)*10)));
function radar(a,ref=1,mini=false,max=100,current=false){
 const count=a.filter(x=>x.score!=null).length;
 const pos=x=>x.score*100/max;
 let web='',actual='',legend='';
 for(let i=0;i<8;i++)web+=line(p(i,0),p(i,100),'axis');
 for(let i=1;i<=10;i++)web+='<polygon points="'+ring(i*10)+'" class="'+(i%2?'odd':'even')+'"/>';
 if(ref)web+='<polygon class="base" points="'+ring(ref*1000/max)+'"/>';
 if(count===8)actual+='<polygon points="'+coords(a.map(pos))+'" class="filled"/>';
 for(const [i,row] of a.entries()){
  const b=a[(i+1)%8],have=row.score!=null;
  if(have&&b.score!=null&&count<8)actual+=line(p(i,pos(row)),p(i+1,pos(b)),'partial');
  if(have)actual+=dot(p(i,pos(row)),4,!current&&row.count<1?'prov':'hit');
  web+=dot(p(i,100),2.2,'rim');
  const [x,y]=p(i,mini?(i%2?140:137):(i%2?133:128)),txt=have?(!current&&row.count<1?'~':'')+Attr29.shown(row.score):'—';
  legend+='<g '+(mini?'data-home-axis="'+row.code+'" role="button" tabindex="0" aria-label="'+row.name+' '+txt+'，查看考核"':('data-axis="'+row.code+'"'))+'><rect x="'+(x-(mini?31:27))+'" y="'+(y-(mini?25:20))+'" width="'+(mini?62:54)+'" height="'+(mini?50:40)+'" fill="transparent"/><text class="axis-name" x="'+x+'" y="'+(y-(mini?3:1))+'">'+row.name+'</text><text class="'+(have?'v':'u')+'" x="'+x+'" y="'+(y+(mini?17:15))+'">'+txt+'</text></g>';
 }
 return '<svg viewBox="'+(mini?'-12 -14 344 324':'0 0 320 296')+'" class="octa" data-limit="'+max+'" role="'+(mini?'group':'img')+'" aria-label="八维雷达图，外圈 '+max+' 分。'+a.map(z=>z.name+(z.score==null?'未测':Attr29.shown(z.score))).join('，')+'">'+
  '<circle cx="160" cy="148" r="107" class="orbit"/><circle cx="160" cy="148" r="111" class="second"/>'+web+actual+legend+'</svg>';
}
let prev='',avatarURL='';
function change(s){
 const k=mode(s),img=s.appearance?.img||'',custom=Customize.read(s);
 for(const key of ['hero','theme','companion'])body.dataset[key]=custom[key];
 $('#spiritName').textContent=custom.spirit;
 const guide=$('#people .guide'),route=$('#panelRoute [data-jump="小辰怡"]');
 guide.title=custom.spirit+(custom.voice?' · '+custom.voice:'');
 guide.setAttribute('aria-label','与系统精灵'+custom.spirit+'交谈');
 if(route){route.title=custom.spirit;route.lastElementChild.textContent=custom.spirit}
 if(prev!==k||avatarURL!==img){
  prev=k;avatarURL=img;
  for(const opt of Object.keys(types))game.classList.toggle(opt+'Mode',k===opt);
  if(img)root.style.setProperty('--personalImage','url("'+img+'")');else root.style.removeProperty('--personalImage');
  root.style.setProperty('--chosenImage',k==='photo'?'var(--personalImage)':'var(--'+k+')');
  document.body.dataset.look=k;
 }
 $('.walker').setAttribute('aria-label',s.name+' · '+(k==='photo'?types.photo:custom.hero));
 Evolution.home(k,Forms.index(s));
}
function home(s,h,m){
 change(s);
 const a=window.Baseline?.attrs(s)||Assess.summary(s).attrs,n=a.filter(x=>x.count).length,d=Honor.levelInfo(s);
 const r=$('#mapStats'),active=window.Baseline?.enabled(s),limit=active?radius(a):100;
 const caption=active?'查看各项能力':(n?'已测 '+n+' 项　·　看详情':'查看测评项目');
 $('#radarToggle small').textContent=active?'外圈 '+limit+' 分':'已测 '+n+' / 8';
 r.innerHTML='<button class="hud-radar-all" type="button" data-panel="人物" aria-label="查看完整八维雷达图"><span>'+caption+' ›</span></button>'+radar(a,0,true,limit,active);
 r.title=active?'图中外圈 '+limit+' 分，满分 100 分。':'查看八维属性';
 const id=$('.identity small');
 id.textContent=s.example?'示例档案':h.title||s.custom?.role||'';
 id.classList.toggle('role-label',!!s.custom?.role&&!s.example&&!h.title);
 id.classList.toggle('demo-label',!!s.example);
 Forms.home(s,d);
 const actor=$('#heroAction'),hint=move&&mode(s)!=='photo'&&!root.hasAttribute('data-ai-hero')?'点击人物，展示招式':'更换形象';
 actor.title=hint;actor.setAttribute('aria-label',hint);
 $('.idcard').title=active?'查看人物与战力':(d.pending?'尚未评定。已解锁的外观会保留。':d.detail)+' '+d.gap;
 const path=Quest.pathInfo(s),selected=path.goals.find(g=>g.id===(m?.goalId||path.selected));
 window.WorldHud?.task(m,selected);
 const q=$('#currentQuest');q.classList.toggle('cp-intent',!m&&!!selected);
 if(!m&&selected){
  $('.taskname small').textContent='近期目标';$('.taskname em').textContent='待安排';
  const short=selected.title.replace(/[。！？]+$/,'');
  $('#currentQuest strong').textContent=short.split(/[，。；]/)[0].replace(/[、， ]+$/,'');
  $('#currentQuest .steps').innerHTML='<span class="path-count">'+path.goals.length+' 项目标　·　查看任务</span>';
  q.title=short;q.setAttribute('aria-label','查看目标与任务 · '+short)
 }else if(m?.goalId&&selected)q.title='近期目标　'+selected.title+'\n'+(m.next||'');
}
function overview(s,a,h){
 const rows=window.Baseline?.attrs(s,a.attrs)||a.attrs,n=rows.filter(x=>x.count).length,lev=Honor.levelInfo(s),path=Quest.pathInfo(s);
 const active=window.Baseline?.enabled(s),points=active?Baseline.points(s,Baseline.skills(s,a.skills)):a.points;
 const power=active?Rank.power(s):null,cur=power?.live||power?.best;
 const level=cur?Forms.title(cur.index):active?'查看十境':lev.pending?'境界待评定':Forms.title(lev.index);
 const summary=path.goals.find(x=>x.id===path.selected)?.title||path.vision||'打开任务，写下你想改变的事。';
 const name=mode(s)==='photo'?types.photo:Customize.read(s).hero;

 page.innerHTML='<section class="p-profile cp-top"><button data-panel="化身" class="p-art cp-art" aria-label="更换我的形象"><span>'+name+'　换形象 ›</span></button><div class="p-info">'+
 '<div class="ax23-id"><h3><small>宿主</small>'+esc(s.name)+'</h3>'+(h.title?'<span class="ax23-title">✦ '+esc(h.title)+'</span>':'')+'</div>'+
 '<button class="ax23-tier" data-panel="境界" title="'+esc(cur?Rank.gate(cur.index):'对照十境')+'">'+(cur?'第 '+(cur.index+1)+' 境　':'')+level+(cur?'<span class="ax23-real">'+esc(cur.index<3?'战力认定':Rank.levels[cur.index].label)+'</span>':'')+' ›</button>'+
 '<div class="p-meta"><button data-panel="战力"><b>'+(cur?cur.value.toFixed(2):'—')+'</b>战力</button><button data-panel="技能"><b>'+points+'</b>技能分</button><button data-panel="成就"><b>'+h.points+'</b>成就分</button><button data-panel="称号" aria-label="我的称号，点击管理或佩戴"><b>'+s.titles.length+'</b>称号</button></div></div></section>'+
 (s.custom?.role?'<div class="cp-fact"><p>'+esc(s.custom.role)+'</p><button class="actionlink" data-panel="化身">个性化 ›</button></div>':'')+
 (power?Power.player(power):'')+
 '<div class="cp-fact"><button class="cp-goal" data-panel="任务"><small>'+(path.goals.length?'近期目标':path.vision?'长期愿景':'当前方向')+'</small>'+esc(summary.slice(0,85))+(summary.length>85?'…':'')+' ›</button></div>'+
  '<div class="row cp-line"><h4>八维雷达图　<small>'+(active?'满分 100':n+' / 8 已测')+'</small></h4>'+'<button class="actionlink" data-panel="清单">测评清单 ›</button>'+'</div>'+
 '<section class="cp-axes'+(active?' bl-current':'')+'"><div><div id="chart"></div><div class="cp-key">'+(active?'<span>当前值</span>　<span id="bl-compare" hidden>等级对照</span>':'<i></i>实测　<i></i>单项　<i></i>对照线')+'</div>'+
 (active?'<button class="bl-ruler" id="bl-ruler" type="button" aria-pressed="false"></button>':'')+'</div>'+
 '<div class="cp-rows"><label class="cp-reference">对照等级<select aria-label="雷达图对照等级" id="refLevel"><option value="0">隐藏参考线</option>'+Assess.scale().stats.slice(1).map((t,i)=>'<option value="'+(i+1)+'" '+(i===0&&!active?'selected':'')+'>Lv.'+(i+1)+' · '+t+' · '+(i+1)*10+' 分</option>').join('')+'</select></label>'+
 rows.map(v=>'<button class="p-stat" data-attribute="'+v.code+'"><span>'+v.name+' <small>'+v.code+'</small></span><span class="p-line"><b style="width:'+(v.score||0)+'%"></b></span><span>'+(v.score==null?'未测':Attr29.shown(v.score)+' · '+(v.level?'Lv.'+v.level:'未入级'))+'</span><small>'+(active?'›':v.count+'/4'+(v.count===1?' 单项':''))+'</small></button>').join('')+'</div></section>'+
 '<p class="muted">'+(active?'点选图上的属性或列表中的数值，可录入成绩。':(n?'每圈 10 分。仅连相邻的已测轴，满八项才填色。':'每圈 10 分。虚线是系统门槛，未测留空。')+'点属性名查看测法。一项代表成绩即可计分，点开查看各方向表现。')+'</p>'+
 (s.example?'<div class="row card slim"><span class="muted">示例进度不带入个人档。</span>'+btn('建立我的档案','建档')+'</div>':'')+
 '<div class="row"><button type="button" class="actionlink" data-panel="属性">八维考核与记录 ›</button>'+Reference.link('属性','属性评分标准')+'</div>';
 let full=false;
 const draw=()=>{
  const lv=Number($('#refLevel').value),limit=active&&!full?radius(rows,lv):100;
  $('#chart').innerHTML=radar(rows,lv,false,limit,active);
  const plotted=rows.filter(row=>row.score!=null);
  $('#chart').querySelectorAll('.hit,.prov').forEach((point,i)=>{
   if(plotted[i])point.dataset.point=plotted[i].code
  });
  if(active){
   const ruler=$('#bl-ruler');$('#bl-compare').hidden=!lv;
   ruler.textContent='外圈 '+limit+' 分　·　'+(full?'自动缩放':'切换百分图');
   ruler.setAttribute('aria-pressed',String(full));
   ruler.onclick=()=>{full=!full;draw()}
  }
  const level=$('#refLevel').value,wide=full;
  page.restoreDesk=()=>{
   const box=$('#refLevel');if(!box)return;
   box.value=level;box.onchange();
   if(wide&&$('#bl-ruler')?.getAttribute('aria-pressed')==='false')$('#bl-ruler').click()
  }
 };
 $('#refLevel').onchange=draw;draw();
 const go=code=>{openPanel('属性');Assess.detail(code)};
 $('#chart').onclick=e=>{const code=e.target.closest('[data-axis]')?.dataset.axis||e.target.dataset.point;if(code)go(code)};
 $$('.p-stat').forEach(b=>b.onclick=()=>go(b.dataset.attribute));
 const axes=$('.cp-axes');
 const highlight=target=>{
  const hit=target.closest('[data-axis],[data-attribute],[data-point]'),key=hit?.dataset.axis||hit?.dataset.attribute||hit?.dataset.point;
  axes.querySelectorAll('[data-axis],[data-attribute],[data-point]').forEach(item=>item.classList.toggle('ax23-on',!!key&&(item.dataset.axis||item.dataset.attribute||item.dataset.point)===key))
 };
 axes.onpointerover=e=>highlight(e.target);axes.onpointerleave=()=>highlight(axes);
 axes.onfocusin=e=>highlight(e.target);axes.onfocusout=()=>highlight(axes)
}
function wardrobe(){
 const initial=Customize.read(S),fields=Object.keys(initial);
 let pick=mode(S),image=S.appearance?.img||'';
 const text=(key,label,limit,value,hint)=>{
  const attrs=' id="cp-'+key+'" name="'+key+'" maxlength="'+limit+'" placeholder="'+hint+'"';
  return '<label>'+label+(key==='role'||key==='voice'?'<textarea'+attrs+' rows="2">'+esc(value)+'</textarea>':'<input'+attrs+' value="'+esc(value)+'">')+'</label>'
 };
 const select=(key,label)=>'<label>'+label+'<select id="cp-'+key+'" name="'+key+'">'+Customize.options[key].map(x=>'<option'+(x===initial[key]?' selected':'')+'>'+x+'</option>').join('')+'</select></label>';
 page.innerHTML='<div class="cp-dress" id="personalize">'+
  '<div class="cp-showcase" id="cp-stage"><div id="cp-look"></div><span id="cp-pet"></span><div class="cp-caption"><strong id="cp-kind"></strong><span id="cp-caption"></span></div></div>'+
  '<form id="cp-settings" class="stack">'+
   '<h3>我的人物</h3><div class="cp-pair">'+text('name','我的名字',20,S.name,'昵称')+select('hero','人物外观')+'</div>'+
   text('role','角色设定',120,initial.role,'例如，练习当众表达的设计师')+
   '<div class="cp-pick"><button type="button" class="act" data-lookid="hero">内置人物</button><button type="button" class="act" data-lookid="photo" id="own-look">自选形象</button></div>'+
   '<div class="actions compact"><button type="button" class="actionlink" id="cp-file">从本机选图</button><button type="button" class="actionlink" id="cp-remove">移除自选图</button><input id="cp-image" type="file" accept="image/png,image/webp,image/jpeg" hidden></div>'+
   '<p class="muted fine">自选人物图随档案导出。切换至内置人物会保留图片，移除后再保存才会清除当前档的图片。</p>'+
   '<h3>我的系统精灵</h3><div class="cp-pair">'+text('spirit','精灵名字',12,initial.spirit,'精灵的名字')+select('companion','精灵外观')+'</div>'+
   text('voice','精灵性格',120,initial.voice,'例如，温柔坚定，每次只问一个问题')+
   '<p class="muted">性格供项目里的 AI 对话参考。网页助手仍按离线规则回复。</p>'+
   select('theme','界面主题')+
   '<p class="muted cp-local-art">已启用 AI 配对的本机图。它优先于相应的内置图，自选人物图最优先。要换回内置图，请让 AI 移除对应配图并刷新。配图不随档案导出。</p>'+
   '<button type="submit" id="look-save" class="act chosen">保存并返回主界面</button>'+
   '<button type="button" class="actionlink" id="cp-play">返回主界面</button></form></div>';
 const form=$('#cp-settings'),stage=$('#cp-stage'),frame=$('#cp-look');
 const value=key=>form.elements.namedItem(key).value.trim();
 const changed=()=>fields.some(k=>value(k)!==initial[k])||value('name')!==S.name||pick!==mode(S)||image!==(S.appearance?.img||'');
 function preview(){
  for(const k of ['hero','theme','companion'])stage.dataset[k]=value(k);
  stage.dataset.look=pick;
  frame.style.backgroundImage=pick==='photo'?'url("'+image+'")':'var(--ai-hero,var(--hero))';
  $('#cp-kind').textContent=value('name')||'我的名字';
  $('#cp-caption').textContent='系统精灵 · '+(value('spirit')||'未命名');
  for(const b of $$('[data-lookid]'))b.setAttribute('aria-pressed',String(b.dataset.lookid===pick));
  $('#cp-remove').hidden=!image;$('#own-look').hidden=!image;
  $('#cp-play').textContent=pick==='photo'||root.hasAttribute('data-ai-hero')||move?'返回主界面':'开启动效并返回主界面';
  $('#look-save').disabled=!changed();$('#cp-play').hidden=changed();
 }
 form.oninput=e=>{if(e.target.name==='hero')pick='hero';preview()};
 const input=$('#cp-image');
 $('#cp-file').onclick=()=>input.click();
 for(const b of $$('[data-lookid]'))b.onclick=()=>{pick=b.dataset.lookid;preview()};
 $('#cp-remove').onclick=()=>{image='';if(pick==='photo')pick='hero';preview()};
 input.onchange=async()=>{
  const file=input.files[0];input.value='';
  if(!file)return;
  if(!['image/webp','image/png','image/jpeg'].includes(file.type)||file.size>16*1024*1024)return notice('请选择 16 MB 以内的 PNG、WebP 或 JPG。');
  const url=URL.createObjectURL(file),pic=new Image();
  try{
   pic.src=url;await pic.decode();if(!input.isConnected)return;
   const canvas=document.createElement('canvas');let scale=Math.min(1,1100/pic.naturalHeight,820/pic.naturalWidth);
   for(let i=0;i<5;i++){
    canvas.width=Math.max(1,Math.round(pic.naturalWidth*scale));canvas.height=Math.max(1,Math.round(pic.naturalHeight*scale));
    canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);
    const data=canvas.toDataURL('image/webp',.91-i*.05);
    if(data.length<650000&&data.startsWith('data:image/')){image=data;pick='photo';preview();return}
    scale*=.8
   }
   notice('图像较复杂，请选择更小的文件。')
  }catch{notice('暂时无法识别这张图片，请换一张。')}finally{URL.revokeObjectURL(url)}
 };
 form.onsubmit=event=>{
  event.preventDefault();
  if(!changed())return;
  const name=value('name');
  if(!name||name!==S.name&&(name.length>20||name.startsWith('--')||/[\u0000-\u001f\u007f]/u.test(name)))return notice('名字需要 1 至 20 个字符。');
  const custom=Object.fromEntries(fields.map(k=>[k,value(k)]));
  try{Customize.validate(custom)}catch(e){return notice(e.message)}
  if(commit('修改个性化设定',d=>{
   d.name=name;d.custom=custom;
   d.appearance={mode:pick,...(image?{img:image}:{})}
  },'个人偏好不影响评定')){
   overlay.close();if(move)window.MountainMotion?.replay();notify('已保存个性化设定')
  }
 };
 $('#cp-play').onclick=()=>{
  if(!move&&pick!=='photo'&&!root.hasAttribute('data-ai-hero')){configure('motion');savePrefs()}
  overlay.close()
 };
 preview()
}
$('#heroAction').onclick=()=>{if(!move||mode(S)==='photo'||root.hasAttribute('data-ai-hero'))return openPanel('化身');window.MountainMotion?.replay()};
function facts(s){
 const history=String(s.profile?.past||'');
 const heads=Array.from(history.matchAll(/^【([^】\n]+)】/gm),m=>m[1].split('｜').at(-1).trim()).filter(v=>v&&v.length<=32&&!v.includes('其他'));
 const done=heads.filter(v=>/(交付|受托|完成|委托|从事|创业|负责|获奖|发表)/.test(v));
 if(!done.length)return '';
 const line=done.slice(0,2).join('　·　');
 const tip=done.some(v=>/一次.*(有偿|付费).*(交付|委托)/.test(v))?'有过一次有偿交付。能否持续接到委托，仍需后续记录。':'可用已交付的成果和外部反馈核对能力。';
 return '<section class="cp-real"><div><small>我的实际经历 · 自述</small><p>'+esc(line)+'</p><p>'+tip+'</p></div><button class="actionlink" data-panel="技能">核实技能 ›</button></section>'
}
window.Compass={facts,radar,home,change,overview,wardrobe}
})();
