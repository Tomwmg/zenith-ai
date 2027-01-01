// Ten realms share six landscapes. Nearby stages have their own palette.
const Forms=(()=>{
 const list=[
  ['凡人','普通社会成员','烟火初明','从一项能完成的日常工作开始。','#bfe5ff'],
  ['自立','独立完成实务','清风拂岸','综合战力达到 100，自动进入二境。','#63f8c0'],
  ['骨干','独当一面者','碧水微澜','综合战力达到 200，自动进入三境。','#5eeafe'],
  ['精英','领域优秀人才','松泉入画','从复杂问题中找到关键，验证实际改善。','#ff757c'],
  ['专家','领域稀缺人才','远岫含烟','攻克同行难题，让方法在新场景中得到验证。','#ff96da'],
  ['领军','领域领军者','静水照心','达到全国最高组前三，或有同级独立对照。','#ffce3e'],
  ['大师','世界顶尖人物','月下流光','在一个方向达到公认的世界顶尖水平。','#fff8a1'],
  ['宗师','开创新方向','云开万象','开创新方向，后继者沿着这条路做出新成果。','#42edff'],
  ['经世','时代级人物','紫气东来','创造超越领域的改变，影响一个时代。','#b4a8ff'],
  ['超凡','文明级人物','一览天穹','让后人能在你的贡献上继续前行。','#e2dbff']
 ];
 const asset=i=>[0,1,1,2,2,3,3,4,4,5][i]??0;
 const legacy=i=>[0,1,3,5,7,9][i]??0;
 // A previous migration could retain the opening power but miss its automatic form.
 const index=(s=S)=>Number.isInteger(s?.tier?.form)&&list[s.tier.form]?Math.max(s.tier.form,window.Rank?Rank.power(s).highest:0):legacy(s?.realm);
 const real=(s=S)=>s?(Honor.power(s)?.live?.index??-1):-1;
 // Keep the original short IDs in receipts and snapshots for import compatibility.
 const titles=['平平无奇普通人','初入江湖小菜鸟','独当一面小能手','脱颖而出·领域精英','攻坚克难·领域专家','运筹帷幄·领军人物','登峰造极·一代大师','开宗立派·一代宗师','改天换地·时代巨人','泽被万世·千古圣贤'];
 // Compact evidence cues for the ladder. Each landscape also has a short caption.
 const cues=['起点','100 战力','200 战力','验证改善','解同行难题','全国顶尖','世界顶尖','后继者创新','改变时代','影响文明'];
 const title=i=>titles[i]||'待评定';
 // Use the approved title verbatim on one line. The card's row break replaces its middle dot.
 const styled=i=>{
  const text=title(i),role=text.slice(4).replace(/^·/,'');
  const dot=text[4]==='·'?'<span class="realm-dot">·</span>':'';
  return '<span class="realm-prefix">'+text.slice(0,4)+'</span>'+dot+'<span class="realm-role" data-chars="'+role.length+'">'+role+'</span>'
 };
 const heading=i=>'<strong class="realm-heading">'+styled(i)+'</strong>';
 const label=i=>window.Rank?.levels?.[i]?.label||list[i]?.[1]||'待核对';
 const site=i=>['人间小镇','听风渡','碧波渡','云泉台','雾隐台','照心湖','月镜湖','万象山','紫云山','天外天'][i];
 const tint=i=>({2:'hue-rotate(32deg) saturate(1.23) brightness(.89)',4:'hue-rotate(-14deg) saturate(.65) brightness(.86)',6:'hue-rotate(18deg) saturate(.62) brightness(.93)',8:'hue-rotate(-52deg) saturate(.83) brightness(.88)'})[i]||'none';
 const field=i=>asset(i)?'var(--realm'+asset(i)+')':'var(--town2)';
 const style=i=>'--form-color:'+(list[i]?.[4]||list[0][4])+';--field:'+field(i)+';--ev-hue:'+tint(i);
 const art=i=>'<i class="form-face" aria-hidden="true" style="'+style(i)+'"></i>';
 const num=i=>String(i+1).padStart(2,'0');
 // Do not reinterpret old realm receipts as equivalent V2 achievements.
 const record=s=>{
  const current=list.findIndex(([key])=>key===s||key+'境'===s);
  if(current>=0)return title(current);
  const j=realms.findIndex(r=>r[0]===s);
  return j<0?s:'旧版 · '+(s+'境')
 };
 const log=s=>String(s).replace(/^(境界突破|境界待核|更正境界) · (凡尘|觉知|修身|明心|圆融|自在)$/,(_m,k,v)=>k+' · '+record(v))
  .replace(/^(实力初评|实力定级|境界突破|境界更正|更正境界|境界待核) · ([^ ·]{2})境(初期|中期|圆满)?(?= · |$)/,(m,k,v,phase)=>{
    const i=list.findIndex(([key])=>key===v);
    return i<0?m:k+' · '+title(i)+(phase?' · '+phase:'')
  });
 function home(s,state){
   const i=index(s),j=state.index,provisional=state.pending&&s.tier&&Honor.power(s).best,stage=provisional?title(provisional.index):state.pending?'待评定':title(j),shape=list[i][2];
   const detail=provisional?'待核实绩':state.pending?'还没有实绩':state.label;
   const place=$('.place');
   const appearance=provisional?'初评':site(earth?0:i);
   const short=appearance;
   place.innerHTML=icon('star')+'<span class="realm-title">'+esc(stage)+'</span><span>·</span><em class="ev-long">'+esc(appearance)+'</em><em class="ev-short">'+esc(short)+'</em>';
   place.title=stage+' · '+detail+'　'+appearance;
   $('.idcard').setAttribute('aria-label',s.name+' · 人物面板 · '+place.title);
   $('.portrait').setAttribute('style',style(i));
   place.dataset.form=String(i);
   game.dataset.stage=String(i);game.dataset.realm=String(asset(i));
   game.style.setProperty('--realm',asset(i));game.style.setProperty('--ev-hue',tint(i));
   game.style.setProperty('--form-color',list[i][4]);
 }
 function top(info,stamp,history){
   const i=index();
   return '<section class="hn-head hn-realm form-now" style="'+style(i)+'"><div><small>'+esc(stamp)+'</small><h3>'+(info.pending?'待评定':heading(info.index))+'<em>'+esc(info.label)+'</em></h3><p>'+esc(info.detail)+'</p>'+history+'</div>'+art(i)+'</section>';
 }
 function steps(selected,cur){
   return '<nav class="hn-path form-path" aria-label="现实十境">'+list.map(([n,tag,look],i)=>
    '<button type="button" title="'+title(i)+' · '+cues[i]+' · '+look+'" class="hn-step form-pick '+(i===selected?'is-focus ':'')+(i<=cur?'is-open':'')+'" data-h="pick" data-key="'+i+'" aria-pressed="'+(i===selected)+'" style="'+style(i)+'"'+(i===cur?' aria-current="step"':'')+'>'+art(i)+'<em>'+(i===cur?'当前':i<cur?'✓':num(i))+'</em><b>'+styled(i)+'</b><small>'+cues[i]+'</small></button>'
   ).join('')+'</nav>'
 }
 function focus(i,view,status){
  return '<div class="hn-focus form-focus" style="'+style(i)+'"><div class="form-line"><h3>'+heading(i)+'<small>'+status+'</small></h3><button class="act" data-h="transform" data-key="'+i+'" data-transform type="button">'+'<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16"><path fill="currentColor" d="M3 2L15 8 3 14Z"/></svg>预览山水</button></div><p><b>'+list[i][2]+'</b>　'+esc(view.detail||list[i][3])+'</p></div>'
 }
 function atlas(){
  return '<div class="form-atlas">'+list.map(([n,t,look],i)=>'<button type="button" class="ev-pick" data-ev-preview="'+i+'" style="'+style(i)+'" aria-label="预览'+title(i)+' · '+look+'">'+art(i)+'<em>'+num(i)+'</em><b>'+styled(i)+'</b><small>'+look+'</small></button>').join('')+'</div>'
 }
 function report(){
  const p=Honor.power(),a=Assess.summary(),meas=a.attrs.filter(x=>x.count).length;
  const intro=(!S.tier?'旧档试算。':'')+Power.line(p)+'已解锁风景「'+list[index()][2]+'」。';
  const skillCount=a.skills.filter(z=>z.currentRank).length;
  const next=p.pending||p.ready?'':p.maxed?'已到达最高境界。':'下一境「'+title(p.index+1)+'」。';
  return intro+'\n'+(S.baseline?'已记录 '+Baseline.skills(S,a.skills).filter(x=>x.displayRank>0).length+' 项技能，技能收藏分 '+Baseline.points(S)+'。':'八维已测 '+meas+'/8，已核技能 '+skillCount+' 门。')+'\n'+next+p.hint;

 }
 return {list,name:title,title,styled,label,style,art,home,steps,top,focus,atlas,record,log,report,index,real,legacy,asset,field,tint,site};
})();
