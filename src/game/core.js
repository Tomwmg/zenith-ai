const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function today(delta=0){const d=new Date();d.setDate(d.getDate()+delta);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function uid(){return 'j'+Array.from(crypto.getRandomValues(new Uint32Array(3)),i=>i.toString(36)).join('')}
const copy=x=>JSON.parse(JSON.stringify(x)),isObj=v=>v&&typeof v==='object'&&!Array.isArray(v),formatNum=n=>n==null?'待填':n.toLocaleString('zh-CN',{maximumFractionDigits:2});
const KEY='zizai.community.v1.', SLOT=KEY+'book.';
let personal='',branchStamp='',pages=[],noteID=0,canStore=true,pendingOpen=null;
window.S=null;
function notice(text){
 if(!overlay.open)return notify(text);
 clearTimeout(noteID);$('#receipt').textContent=text;$('#receipt').classList.add('show');noteID=setTimeout(()=>$('#receipt').classList.remove('show'),2700)
}
// The local server uses a volatile cache. A double-clicked page uses its own browser slots.
const sessionData=new Map();
const cache=()=>window.zizaiLocal?{
 getItem:key=>sessionData.get(key)??null,
 setItem:(key,value)=>sessionData.set(key,value),
 removeItem:key=>sessionData.delete(key),
 get length(){return sessionData.size},
 key:i=>[...sessionData.keys()][i]
}:window.localStorage;
const db={
 get(k){try{return cache().getItem(k)}catch{canStore=false;return null}},
 set(k,v){try{
  if(k.startsWith(SLOT)&&window.SaveLink?.linked(k.slice(SLOT.length)))return SaveLink.write(k,v);
  cache().setItem(k,v);return true}catch{notice('本机存储不足或被禁用。更改未写入，请导出存档。');return false}},
 del(k){try{
  if(k.startsWith(SLOT)&&window.SaveLink?.linked(k.slice(SLOT.length)))return SaveLink.write(k,null);
  cache().removeItem(k);return true}catch{return false}}
};
function savePrefs(){db.set(KEY+'config',JSON.stringify({earth,sound,move,ki}))}
function refreshPrefs(){
 const raw=db.get(KEY+'config');
 if(!raw)return;
 try{const p=JSON.parse(raw);applyKi(p.ki!==false);earth=!!p.earth;move=p.move===undefined?move:!!p.move;body.classList.toggle('earth',earth);body.classList.toggle('still',!move);setAudio(!!p.sound)}catch{}
}
// The CLI loads the same vocabulary and validator. Free text is always treated as data.
window.Customize=(()=>{
 const options={
  theme:['山水','烟火','星夜'],
  hero:['云游剑修','赤焰侠客','星辉旅人'],
  companion:['灵狐','星灵','光团']
 };
 const defaults={role:'',spirit:'小辰怡',voice:'',theme:options.theme[0],hero:options.hero[0],companion:options.companion[0]};
 function validate(custom){
  if(!isObj(custom))throw Error('个性化设定需要一个对象');
  for(const [key,value] of Object.entries(custom)){
   if(!Object.hasOwn(defaults,key)||typeof value!=='string')throw Error('个性化字段或内容不正确');
   if(Object.hasOwn(options,key)){
    if(!options[key].includes(value))throw Error(key+' 可选 '+options[key].join('、'));
   }else if(key==='spirit'){
    if(!value.trim()||value.length>12||/[\u0000-\u001f\u007f]/u.test(value))throw Error('精灵名字需要 1 至 12 个字符');
   }else if(value.length>120)throw Error('角色设定和精灵性格各限 120 个字符')
  }
  return custom
 }
 const read=s=>({...defaults,...s?.custom});
 return {options,defaults,validate,read}
})();
function spiritName(s=window.S){return s?.custom?.spirit||Customize.defaults.spirit}
function blank(name,example=false){
 return {format:'见山/1',tier:{version:2,approved:-1,form:0},proofs:[],id:(example?'DEMO-':'JS-')+uid(),example,name,rev:0,created:today(),profile:{basic:'',vision:'',limits:'',skills:'',body:'',past:'',material:''},resources:{cash:null,reserve:null,expense:null,income:null,hours:null,assets:null,debt:null,week:'',items:[],note:'',asof:''},resourceHistory:[],tasks:[],attrs:[],skills:[],customSkills:[],awards:[],customAwards:[],titles:[],equipped:'',realm:0,realms:[],realmDrafts:[],memories:[],notes:[],temporary:[],events:[]}
}
function validDay(x){return typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x}
function safeTree(x,n=0){
 if(n>32)throw Error('存档层级过深');
 if(typeof x==='number'&&!Number.isFinite(x))throw Error('请检查数值');
 if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
  if(['__proto__','constructor','prototype'].includes(k))throw Error('不支持的字段');
  safeTree(v,n+1)
 }
}
function checked(s){
 const ok=(a,t)=>{if(!a)throw Error(t||'数据结构不完整')};
 safeTree(s);ok(s?.format==='见山/1'&&typeof s.name==='string'&&s.name.trim()&&s.name.length<=26&&typeof s.example==='boolean'&&typeof s.id==='string'&&/^(JS-|DEMO-)[\w-]{2,90}$/.test(s.id)&&s.example===s.id.startsWith('DEMO-'),'不支持的档案类型或名称');
 if(s.custom!==undefined)Customize.validate(s.custom);
 if(s.appearance!=null)ok(isObj(s.appearance)&&['hero','fighter','mini','photo'].includes(s.appearance.mode)&&(!s.appearance.img||typeof s.appearance.img==='string'&&s.appearance.img.length<=650000&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(s.appearance.img))&&(s.appearance.mode!=='photo'||!!s.appearance.img),'形象数据不完整');
 ok(isObj(s.profile)&&isObj(s.resources)&&Array.isArray(s.resources.items)&&Number.isInteger(s.realm)&&s.realm>=0&&s.realm<=5);
 for(const key of ['tasks','attrs','skills','customSkills','awards','customAwards','titles','realms','memories','notes','events','temporary','resourceHistory'])ok(Array.isArray(s[key])&&s[key].every(isObj),key+' 记录不完整');
 ok(s.resources.items.every(v=>isObj(v)&&typeof v.name==='string'&&typeof v.id==='string'&&Number.isFinite(v.qty)&&v.qty>=0),'物品条目异常');
 const numeric=['cash','reserve','expense','income','hours','assets','debt'];
 const validAmounts=r=>numeric.every(k=>r[k]==null||Number.isFinite(r[k])&&r[k]>=0&&(k!=='hours'||r[k]<=168));
 ok(validAmounts(s.resources)&&(!s.resources.asof||validDay(s.resources.asof)),'资源数值或日期不正确');
 ok(s.resourceHistory.every(r=>validDay(r.asof)&&validAmounts(r)),'历史快照数据不完整');
 ok(s.temporary.every(t=>typeof t.text==='string'&&validDay(t.date)&&(!t.until||validDay(t.until))&&(!t.ended||validDay(t.ended))),'临时状态或复查日期不正确');
 ok([...s.memories,...s.notes].every(n=>typeof n.text==='string'&&typeof n.date==='string'),'记忆或纪事内容缺失');
 const statsOk=a=>isObj(a)&&(a.openingPower==null||[5,6,7,8].includes(a.model)&&Number.isFinite(a.openingPower)&&a.openingPower>=0&&a.openingPower<1050&&a.openingPower===Number(a.openingPower.toFixed(2)))&&(a.model==null||[2,3,4,5,6,7,8].includes(a.model)&&Number.isInteger(a.step)&&a.step>=-1&&a.step<10&&(a.step===-1?a.power===null:a.model>=3?Number.isFinite(a.power)&&a.power>=(a.model>=5?0:a.step*100)&&a.power<1050&&Number(a.power.toFixed(2))===a.power:Number.isInteger(a.power)&&a.power>=a.step*100+40&&a.power<=a.step*100+100)&&typeof a.stepPhase==='string'&&typeof a.basis==='string'&&typeof a.coreKey==='string'&&(a.reserve==null||Number.isFinite(a.reserve)&&a.reserve>=0))&&[a.skill,a.awards,a.tasks].every(n=>Number.isInteger(n)&&n>=0)&&typeof a.realm==='string'&&Array.isArray(a.attr)&&a.attr.length===8&&a.attr.every(n=>n===null||Number.isFinite(n)&&n>=0&&n<=100);
 const ids=new Set();ok(s.rev===s.events.length&&s.rev>0&&s.events.every((v,i)=>v.rev===i+1&&typeof v.id==='string'&&v.id&&!ids.has(v.id)&&ids.add(v.id)&&v.prev===(i?s.events[i-1].id:'')&&typeof v.label==='string'&&typeof v.evidence==='string'&&validDay(v.date)&&validDay(v.saved)&&statsOk(v.stats)),'修订链、日期或事件统计不完整');
 ok(!Quest.valid||Quest.valid(s),'任务数据不完整');ok(!Honor.validate||Honor.validate(s),'成就或境界数据不完整');
 ok(!window.Portrait?.valid||Portrait.valid(s),'小辰怡画像记录无效');
 ok(!window.Flow?.valid||Flow.valid(s),'资源或联动数据不完整');
 ok(!window.Rank||Rank.valid(s),'实力档案不完整');
 ok(!Assess.validate||Assess.validate(s,true),'考核数据不完整');
 ok(!window.Baseline||Baseline.valid(s),'个人参考值格式不正确');
 ok(!window.Daybook||Daybook.valid(s),'日记或资源参考值格式不正确');
 Assess.summary(s);Honor.summary(s);Quest.summary(s);return s
}
function read(id){if(!id)return null;const r=db.get(SLOT+id);if(!r)return null;
 let v=JSON.parse(r);checked(v.cur);if(v.cur.id!==id||typeof v.stamp!=='string')throw Error('存档编号不一致');return v
}
function readList(stamps){
 let a=[];try{for(let i=0;i<cache().length;i++){
  const k=cache().key(i);if(!k.startsWith(SLOT))continue;
  try{const f=read(k.slice(SLOT.length));if(f){a.push(f.cur);stamps?.set(f.cur.id,f.stamp)}}catch{const id=k.slice(SLOT.length);a.push({id,error:true,name:'需要核对的存档'});stamps?.set(id,db.get(k))}
 }}catch{canStore=false}return a
}
function setCurrent(book,remember=true){
 S=book?.cur||null;branchStamp=book?.stamp||'';
 if(S&&!S.example&&remember){personal=S.id;db.set(KEY+'personal',personal)}
 if(typeof Spirit!=='undefined')Spirit.reset();
 window.Training?.reset();
 window.SaveLink?.onSlot();
 if(S&&window.Compass)Compass.change(S);
 updateDoor();if(on&&S)syncHome()
}
function snapshot(s){
 const a=Assess.summary(s),h=Honor.summary(s);
 return {...(s.tier&&window.Rank?Rank.stats(s):{}),skill:s.baseline&&window.Baseline?Baseline.points(s):a.points,awards:h.points,realm:h.realm,attr:(s.baseline&&window.Baseline?Baseline.attrs(s,a.attrs):a.attrs).map(i=>i.score==null?null:Attr29.shown(i.score)),tasks:Quest.summary(s).filter(t=>t.status==='已完成'||t.status==='完成').length}
}
function writeEvent(d,label,evidence,date,before){
 const previous=d.events.at(-1);
 d.rev=d.events.length+1;
 const stats=snapshot(d);
 // Capture the re-evaluated starting value only on the first real edit. Never
 // rewrite an old receipt or compare different rule versions as a personal gain.
 if(d.tier&&stats.model===8){
  const entering=previous?.stats.model!==8&&before?.tier&&before.id===d.id&&before.rev===d.rev-1;
  const origin=entering?Rank.power(before):null;
  if(origin)stats.openingPower=origin.value;
  // Unlock the form seen when opening an old book even if its first edit lowers power.
  d.tier.form=Math.max(d.tier.form,stats.step,origin?.highest??0)
 }
 d.events.push({rev:d.rev,id:uid(),date:date||today(),saved:today(),time:new Date().toISOString(),label:String(label),evidence:String(evidence||''),stats,prev:previous?.id||''})
}
function storeNew(d,label='确认起点',from='本人确认'){
 try{
  if(db.get(SLOT+d.id)!==null)throw Error('已存在该档案，不能直接覆盖');
  Honor.sync?.(d);if(!d.events.length)writeEvent(d,label,from,today());checked(d);
  const book={stamp:uid(),cur:d,undo:null};
  if(!db.set(SLOT+d.id,JSON.stringify(book)))return false;
  setCurrent(book);return true
 }catch(e){notice('建档未完成 · '+e.message);console.error(e);return false}
}
function commit(label,mutate,evidence='',date=today(),purge=false){
 try{
  if(!S)throw Error('请先选择档案');
  const last=read(S.id);if(last?.stamp!==branchStamp)throw Error('此存档已在其他页面变动，请在「档案」里重新打开');
  const d=copy(S);mutate(d);
  if(JSON.stringify(S)===JSON.stringify(d)){notice('没有新变化，保留原记录');return false}
  if(d.id!==S.id||d.example!==S.example)throw Error('档案号不能更换');
  if(!S.tier&&window.Rank){
   if(!d.tier&&!confirm(Rank.migrationPrompt(S)))return false;
   if(!db.get(KEY+'origin.'+S.id)&&!db.set(KEY+'origin.'+S.id,JSON.stringify(S)))throw Error('旧版备份空间不足，仍保留原档');
   Rank.initialize(d,S)
  }
  Honor.sync?.(d);writeEvent(d,label,evidence,date,S);checked(d);
  const stamp=uid();
  if(!db.set(SLOT+d.id,JSON.stringify({stamp,cur:d,undo:purge?null:S})))return false;
  const prior=Forms.index?.(S)??S.realm,previous=S;S=d;branchStamp=stamp;
  if(purge)db.del(KEY+'origin.'+d.id);
  try{syncHome();window.Training?.saved(previous,d);const visual=Forms.index?.(S)??d.realm;if(visual>prior&&typeof celebrate==='function')celebrate(visual)}
  catch(err){console.error(err);notice('存档已保存，请刷新页面以更新显示。')}
  return true
 }catch(e){notice('未写入 · '+e.message);console.error(e);return false}
}
function pickSlot(id,show=true){
 try{const b=read(id);if(!b)throw Error('找不到该存档');setCurrent(b);if(show)showWorld(true);return true}
 catch(e){notice('无法载入 · '+e.message);return false}
}
function updateDoor(){
 $('.gilt').lastChild.nodeValue=personal?'继续修炼':'唤醒系统';
}
function enterGame(){
 if(window.zizaiLocal&&SaveLink.status().state==='offline'){
  notify('连接已中断，请使用本次启动的完整地址。');return
 }
 if(personal){
  if(pickSlot(personal))return;
  openPanel('档案');notice('上次的档案暂时无法载入，请核对存档或导入备份。');return
 }
 openPanel('建档')
}
function activeTemps(s=S){return s.temporary.filter(x=>!x.ended&&(!x.until||x.until>today()))}
function syncHome(){
 if(!S)return;
 const h=Honor.summary(S),m=Quest.main(S),chatHint='与'+spiritName()+'聊聊';
 $('.identity b').textContent=S.name;$('.identity small').textContent=S.example?'示例档案':h.title||'修行者';
 $('.idcard').setAttribute('aria-label',S.name+' · 人物面板');
 const places=realms.map(x=>x[1]),visual=Forms.index?.(S)??S.realm,slot=Forms.asset?.(visual)??S.realm;game.dataset.realm=String(slot);
 $('.place').innerHTML=icon('star')+' '+Forms.title(visual)+'<span>·</span>'+places[earth?0:slot];
 game.style.setProperty('--realm',slot);
 const choose=!m&&!!Quest.pathInfo(S)?.goals?.length;
 $('.taskname small').textContent=m?m.type+'任务':'此刻';$('.taskname em').textContent=m?.status||'待选择';
 $('#currentQuest strong').textContent=m?.name||(choose?'选择当前任务':'定下第一件事');
 const rate=m?.total?Math.max(0,Math.min(100,100*m.done/m.total)):0;
 $('.steps').innerHTML='<span class="meter"><b style="width:'+rate+'%"></b></span><span>'+(m?.total?esc(m.done)+' / '+esc(m.total):m?'查看详情':choose?'查看任务簿':esc(chatHint))+'</span>';
 $('#currentQuest').title=m?.next||(choose?'在已有目标下选择任务':'一起想想现在最重要的事');
 $('#currentQuest').setAttribute('aria-label',m?.name||(choose?'查看任务簿':chatHint));
 window.Daily28?.status();
 if(window.Compass)Compass.home(S,h,m);
 window.Power?.home(S);
 const a=$('nav [data-panel="成就"]');a.classList.toggle('hasNew',!!(h.pending||h.review));
 const overdue=Quest.summary(S).find(t=>!(t.id===m?.id&&t.status==='待验收')&&!t.closed&&!t.legacy&&!['已暂停','待接取'].includes(t.status)&&(
   ['已到期','待验收'].includes(t.status)||t.check&&t.check<=today()&&(!t.result||t.result.goal!=='达成'||t.result.benefit!=='达成')||t.due&&t.due<=today()&&t.status==='进行中'
 ));
 const remind=h.review?'有 '+h.review+' 项成就待复核':h.pending?'有 '+h.pending+' 项成就待认定':S.temporary.some(t=>t.until&&t.until<=today()&&!t.ended)?'近期安排待复查':overdue?overdue.type+(overdue.status==='待验收'?'任务待验收':'到了复盘日'):'';
 $('#reminder').hidden=!remind;$('#reminder').textContent=remind;
 const hint=$('#reminder');delete hint.dataset.panel;
 hint.onclick=()=>{
  if(h.pending||h.review){openPanel('成就');Honor.achievements('待核')}
  else if(remind.includes('安排')){openPanel('资源');resources('tempo')}
  else if(overdue)Quest.focus(overdue.id)
 }
}
function prefs(focus){PanelDesk.settings(focus)}
function openPanel(k,back=false){
 const section=k;
 if(k==='复盘')k='日志';
 if(k==='画像')k='小辰怡';
 window.PanelDesk?.before(k,back);
 page.restoreDesk=null;
 if(!S&&!['档案','建档','绘卷','设置','指南'].includes(k))k='建档';
 if(!overlay.open)pages=[];
 else if(!back&&k!==lastPanel){pages.push(lastPanel);if(pages.length>8)pages.shift()}
 lastPanel=k;$('.sheet').dataset.page=k;$('#panelBack').hidden=!pages.length;
 overlay.className=k==='绘卷'?'book':['建档','设置','指南'].includes(k)?'narrow':'';
 overlay.dataset.view=k;$('#panelTitle').textContent=({清单:'测评清单',日记:'写日记',复盘:'近七日复盘',画像:'小辰怡 · 她眼中的我',联动:'成果联动',成长:'成长轨迹',里程碑:'资源里程碑',战力:'战力明细',战报:'阶段战报',人物:'人物',任务:'任务',成就:'成就',资源:'资源',技能:'技能',小辰怡:spiritName(),设置:'设置',绘卷:'修行绘卷',建档:'建立我的档案',档案:'我的存档',属性:'八维考核',境界:'境界突破',称号:'称号收藏',日志:'修行录',指南:'操作指南',标准:'评定标准',化身:'个性化'})[k]||k;
 page.replaceChildren();page.onclick=page.oninput=page.onchange=page.onsubmit=null;
 if(!overlay.open)overlay.showModal();
 $('.sheet').scrollTop=0;$('#panelTitle').focus({preventScroll:true});
 const routes={战报:()=>Training.reports(),清单:()=>Daybook.list(),日记:()=>Daybook.edit(),复盘:()=>Daybook.review(),画像:()=>Portrait.show(),联动:()=>Flow.show(),成长:()=>Power.trend(),里程碑:()=>Rank.milestones(),战力:()=>Power.panel(),设置:()=>prefs(),绘卷:gallery,人物:player,资源:()=>resources(),属性:()=>Assess.attributes(),技能:()=>Assess.skills(),任务:()=>Quest.render(),成就:()=>Honor.achievements(),境界:()=>Honor.realm(),称号:()=>Honor.titles(),建档:()=>intake(),档案:()=>archive(),日志:()=>journal(section==='复盘'?'week':'log'),指南:()=>PanelDesk.guide(),标准:()=>Reference.show(pages.at(-1)==='战力'?'境界':['技能','成就','境界','任务','资源','称号'].includes(pages.at(-1))?pages.at(-1):'属性'),化身:()=>Compass.wardrobe(),小辰怡:()=>section==='画像'?Portrait.show():Spirit.show()};
 try{routes[k]?.()}catch(e){console.error(e);page.innerHTML='<p>这里暂时无法显示。请保留存档并重试。</p>'+btn('我的存档','档案');notice(e.message)}
 window.PanelDesk?.after(k,back);
}
function downloadFile(name,text,kind='application/json'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:kind+';charset=utf-8'}));
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
