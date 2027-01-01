// Presentation-only starting estimates. Assess.summary stays the only source of earned results.
window.Baseline=(()=>{
 'use strict';
 const enabled=s=>s?.baseline?.version===1;
 const dict=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const noteOK=x=>dict(x)&&(x.note===undefined||(typeof x.note==='string'&&x.note.length<=500));
 const valid=s=>{
  if(s.baseline===undefined)return true;
  if(!enabled(s))return false;
  const {attrs,skills}=s.baseline;
  if(!dict(attrs)||!dict(skills))return false;
  const ids=new Set(Assess.library(s).map(x=>x.id));
  return Object.entries(attrs).every(([k,x])=>Object.hasOwn(LIB.attrs.attributes,k)&&noteOK(x)&&Number.isFinite(x.score)&&x.score>=0&&x.score<=100)
   &&Object.entries(skills).every(([k,x])=>ids.has(k)&&noteOK(x)&&Number.isInteger(x.rank)&&x.rank>=1&&x.rank<=7)
 };
 function attrs(s=S,rows=Assess.summary(s).attrs){
  return rows.map(row=>{
   if(!enabled(s)||row.score!=null||row.count>0)return {...row,estimated:false,note:''};
   const estimate=s.baseline.attrs[row.code];
   // Once a comparable test challenges a manually entered reference, it cannot
   // silently resume as a measured score. Preserve the draft for correction.
   const disputed=estimate&&(row.assessed||row.belowFloor||(s.attrs||[]).some(r=>{
    if(Attr29.effective(r.itemId)?.split("-")[0]!==row.code||!r.sourceId||!['正式','等价'].includes(r.type))return false;
    const t=LIB.attrs.items.find(t=>t.id===r.itemId);return t&&Attr29.project(t,r).eligible
   }));
   if(row.hasPairHistory||disputed)return {...row,estimated:false,needsRetest:true,score:null,level:0,
    note:row.belowFloor?'最近复测低于起评线，整维待复测。':'还需补齐有效复测，旧参考分不再显示。'};
   const score=estimate?.score??10;
   return {...row,score,level:Math.floor(score/10),estimated:true,custom:!!estimate,
    note:estimate?.note||(estimate?'手动调整的参考分。':'沿用普通成年男性的系统起点，Lv.1 为 10 分。')}
  })
 }
 function skills(s=S,rows=Assess.summary(s).skills){
  const prices=Assess.scale().prices;
  return rows.map(row=>{
   const estimate=enabled(s)&&Object.hasOwn(s.baseline.skills,row.id)?s.baseline.skills[row.id]:null;
   // Historic practice estimates never become verified ranks. Only the inherited
   // independent-practice estimate supports an entry-level candidate in 03.
   const inherited=Assess.priorSkill(s,row);
   const ref=Math.min(row.ceiling||7,estimate?.manual03?estimate.rank:inherited?2:estimate?1:0);
   const estimated=!!(estimate&&ref>row.rank&&!row.review);
   const displayRank=row.linkReview?row.currentRank:estimated?ref:row.rank;
   return {...row,estimated,displayRank,displayPoints:row.standalone===false?0:prices[displayRank],priorRank:estimate&&!estimate.manual03?estimate.rank:0,
    inherited:!!inherited,note:estimated?(estimate.note||'按个人经历设置。'):''}
  })
 }
 function points(s=S,rows=skills(s)){
  const best=new Map();
  for(const v of rows){
   const key=v.group||v.name;
   best.set(key,Math.max(best.get(key)||0,v.displayPoints??v.points??0))
  }
  return Array.from(best.values()).sort((a,b)=>b-a).slice(0,3).reduce((sum,n)=>sum+n,0)
 }
 // An editor only changes the independent starting layer. It cannot create proof, dates or pass marks.
 function editor(kind,row){
  if(!enabled(S))return '';
  const skill=kind==='skills',key=skill?row.id:row.code,draft=S.baseline[kind][key];
  if(!row.estimated&&(!skill||row.rank||row.review))return '';
  const value=skill?row.displayRank:row.score;
  const input=skill
   ?'<label>当前阶位<select name="value">'+Assess.scale().ranks.slice(1,(row.ceiling||7)+1).map((r,i)=>'<option value="'+(i+1)+'"'+(i+1<row.rank?' disabled':'')+(i+1===value?' selected':'')+'>'+(i+1)+' 阶 · '+r+'</option>').join('')+'</select></label>'
   :'<label>当前分数（0–100）<input type="number" inputmode="decimal" min="0" max="100" step="0.1" required name="value" value="'+Number(value.toFixed(1))+'"></label>';
  const hint=skill?'手动设置只调整展示。保存后不再使用旧档推定战力，已核验成绩保留。':'修改面板中的当前分数。正式成绩单独保留，有效测评会自动更新该项。';
  return '<section class="bl-editor"><details><summary>'+(row.estimated?'修正当前值':'设置当前值')+'</summary>'+
   '<form class="stack" data-bl-form>'+input+'<label>依据（选填）<textarea name="note" maxlength="500" rows="2" placeholder="记录设置理由">'+esc(draft?.note||'')+'</textarea></label>'+
   '<p class="muted">'+hint+'</p><div class="actions"><button type="button" data-bl-cancel class="act" data-leave-form>取消</button><button class="act chosen" type="submit">保存当前值</button>'+
   (draft?'<button type="button" class="act" data-bl-reset>'+(skill?(row.rank?'改用已核 '+row.rank+' 阶':'清除当前值'):'恢复 10 分')+'</button>':'')+'</div></form></details></section>'
 }
 function bind(kind,row,refresh){
  const form=document.querySelector('#content [data-bl-form]');
  if(!form)return;
  const skill=kind==='skills',key=skill?row.id:row.code,field=skill?'rank':'score',unit=skill?' 阶':' 分';
  const save=reset=>{
   const val=Number(form.elements.value.value),note=form.elements.note.value.trim();
   const value=reset?(skill?(row.rank?'改用已核 '+row.rank+' 阶':'清除当前值'):'恢复 10 分'):(val+unit);
   if(!reset&&(!Number.isFinite(val)||note.length>500||!form.reportValidity()))return;
   if(!reset&&skill&&val<row.rank)return notice('已核到 '+row.rank+' 阶。若记录有误，请先更正考核记录。');
   if(skill&&row.inherited&&!confirm('当前二阶来自旧档实践经历。修正后停止使用经历折算的 '+Assess.skillRaw(2)+' 原始点，按已核验的考核计分。确认继续？'))return;
   if(commit((skill?'修正技能':'修正属性')+' · '+row.name+' · '+value,d=>{
    if(reset)delete d.baseline[kind][key];
    else d.baseline[kind][key]={[field]:val,note,...(skill?{manual03:true}:{})}
   },reset?'恢复默认显示，实测记录不变。':note||'仅修改当前值，实测记录不变。')){
    refresh();notice('已更新当前值')
   }
  };
  form.onsubmit=ev=>{ev.preventDefault();save(false)};
  form.querySelector('[data-bl-cancel]').onclick=()=>{form.reset();form.closest('details').open=false};
  const button=form.querySelector('[data-bl-reset]');
  if(button)button.onclick=()=>save(true)
 }
 return {enabled,valid,attrs,skills,points,editor,bind}
})();
