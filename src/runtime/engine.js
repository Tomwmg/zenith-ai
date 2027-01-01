'use strict';
const panels=['人物','资源','任务','技能','成就','记忆','临时','待核','规则补充'];
const awards=new Map([['普通',1],['优秀',3],['稀有',7],['史诗',18],['传说',47],['神话',123]]);
const levels=['未评定','初学乍练','初窥门径','驾轻就熟','融会贯通','炉火纯青','开宗立派','震古烁今'];
const pts=[null,0,1,3,7,18,47,123];
const check=(yes,why)=>{if(!yes)throw Error(why)};
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const str=o=>typeof o==='string'&&o.trim().length>0;
const keys=(o,expected)=>obj(o)&&Object.keys(o).length===expected.length&&expected.every(k=>Object.hasOwn(o,k));
const date=(s,partial=false)=>str(s)&&(s==='未知'||(partial&&/^\d{4}(-(?:0[1-9]|1[012]))?$/.test(s))||(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s));
function valOK(area,v){
 if(area==='成就')return awards.has(v);
 if(v===null)return true;
 if(area==='技能')return keys(v,['阶','状态','说明'])&&str(v.说明)&&((v.阶===null&&v.状态==='待评')||(Number.isInteger(v.阶)&&v.阶>=1&&v.阶<=7&&['已核','待复核'].includes(v.状态)));
 if(area==='临时')return keys(v,['说明','复查'])&&str(v.说明)&&(v.复查==='下次确认'||(date(v.复查)&&v.复查!=='未知'));
 if(area==='任务')return keys(v,['任务','目标','收益','说明'])&&Object.values(v).every(str);
 return str(v);
}
function canon(v){if(Array.isArray(v))return '['+v.map(canon).join(',')+']';if(!obj(v))return JSON.stringify(v);return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}'}
function assemble(book){
 check(keys(book,['格式','规则','档案号','类型','记录'])&&book.格式==='人生存档/1'&&book.规则==='1.0','未识别该文件或规则版本。请使用 V1.0 完整存档。');
 const rows=book.记录;
 check(str(book.档案号)&&Array.isArray(rows)&&['个人','示例','空白'].includes(book.类型),'请核对档案号、类型与记录。');
 check(book.类型==='空白'?(!rows.length&&book.档案号==='未建档'):(rows.length&&book.档案号!=='未建档'),'档案号、空白模板或记录数量有误。');
 check(book.类型==='示例'?book.档案号.startsWith('DEMO-'):!book.档案号.startsWith('DEMO-'),'示例档案号使用 DEMO- 前缀，个人档案号不得使用该前缀。');
 const latest=new Map(),roots=new Map();
 rows.forEach((r,i)=>{
  const err='第 '+(i+1)+' 条';
  check(obj(r)&&r.编号===i+1&&str(r.事项)&&r.事项===r.事项.trim()&&str(r.摘要)&&str(r.依据)&&obj(r.写入)&&Object.keys(r).every(k=>['编号','事项','发生','登记','摘要','依据','写入','替代','依赖'].includes(k)),err+'缺号、缺字段或格式错误。');
  check(date(r.发生,true)&&date(r.登记),err+'的日期需要核实。');
  const old=latest.get(r.事项);
  if(old)check(old.编号===r.替代,err+'与旧事项重复，须引用上一有效版本。');
  else{check(r.替代===undefined,err+'找不到同事项的替代目标。');roots.set(r.事项,r.编号)}
  if(r.依赖!==undefined){
   check(Array.isArray(r.依赖)&&r.依赖.every(n=>Number.isInteger(n)&&n>0&&n<r.编号&&roots.get(rows[n-1].事项)<roots.get(r.事项)),err+'的依赖必须来自之前的独立事项。');
  }
  for(const [area,patch]of Object.entries(r.写入)){
   check(panels.includes(area)&&obj(patch),err+'写入区域不匹配。');
   for(const[k,v]of Object.entries(patch))check(str(k)&&k===k.trim()&&valOK(area,v),err+'的“'+area+'”值格式不符，请按交接格式核对。')
  }
  latest.set(r.事项,r)
 });
 const data=new Map(panels.map(x=>[x,new Map()])),valid=new Set(),pending=[],changes=new Map();
 const steps=[];
 for(const r of latest.values()){
  if((r.依赖||[]).some(n=>!valid.has(n))){pending.push(r);continue}
  valid.add(r.编号);let delta=0;
  for(const [area,patch]of Object.entries(r.写入)){
   const m=data.get(area);
   for(const[k,v]of Object.entries(patch)){
    if(area==='成就'){
     const old=m.get(k),n=awards.get(v),before=old?awards.get(old.v):0;
     if(before>=n)continue;
     delta+=n-before
    }
    if(v===null)m.delete(k);
    else m.set(k,{v,r});
   }
  }
  changes.set(r.编号,delta);steps.push(r);
 }
 const total=[...data.get('成就').values()].reduce((s,x)=>s+awards.get(x.v),0);
 return {latest,valid,pending,data,changes,total,steps}
}
function diffBase(b,c){
 if(b.类型!==c.类型||b.档案号!==c.档案号)return 'other';
 let n=Math.min(b.记录.length,c.记录.length);
 for(let i=0;i<n;i++)if(canon(b.记录[i])!==canon(c.记录[i]))return 'fork';
 return c.记录.length===b.记录.length?'same':c.记录.length<b.记录.length?'older':'newer'
}
function tempMessage(v,today){return v.复查==='下次确认'?'下次确认 · 未确认前不沿用':v.复查<=today?'已到复查日 · 暂停沿用':v.复查+' 复查'}
function annual(state,yr){
 const observed=state.steps.filter(r=>(r.发生==='未知'?'未知':r.发生.slice(0,4))===yr);
 const mm=[...new Set(observed.filter(r=>r.发生.length>=7).map(r=>r.发生.slice(5,7)))].sort();
 return {observed,mm}
}
