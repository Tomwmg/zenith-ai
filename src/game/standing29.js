// 08 calibration. Inputs are eligible original facts, not badges or display totals.
// The same file runs in the web client and in the read-only/batch adapter.
window.Standing29=(()=>{
 'use strict';
 const kinds=['A','S','W'], labels=['基础实力','专业实力','资源实力'];
 const attr=[10,15,20,25,30,40,50,60,70,80,90,100], raw=[0,10,30,50,80,150,250,350,400,450,520,620];
 const ranks=[0,80,160,250,350,450,550], gates=[0,100,200,300,320,360,400,400,400,400];
 const line=[0,50,100,500,3500,70000,700000]; // 万元
 const round=x=>Number(x.toFixed(2));
 // Never round an unearned threshold into a displayed success.
 const display=x=>{const n=round(x);return n>x&&n%10===0?round(n-.01):n};
 function interpolate(x,scale,points,log=false){
  if(!(x>scale[0]))return 0;
  for(let i=1;i<scale.length;i++)if(x<=scale[i]){
   const a=scale[i-1],b=scale[i];
   const f=log&&a>0?Math.log(x/a)/Math.log(b/a):(x-a)/(b-a);
   return points[i-1]+(points[i]-points[i-1])*f
  }
  return points[scale.length-1]
 }
 const attribute=x=>interpolate(x,attr,raw);
 const personal=x=>x<=300?x:300+.4*(x-300);
 function skill(rank,step=0,breakthrough=false){
  if(!Number.isInteger(rank)||rank<1||rank>7)return 0;
  if(rank===7)return breakthrough?620:ranks[6];
  const base=ranks[rank-1];
  return base+(Number.isInteger(step)&&step>0&&step<=3?step:0)*(ranks[rank]-base)/4
 }
 function wealth(s){
  const r=s.resources,partial=r.assets==null;
  // A cash figure may already contain deposits. Never sum unconfirmed shares.
  const gross=partial?Math.max(r.cash??-1,r.held??-1):r.assets;
  if([gross,r.debt].some(v=>v!=null&&!Number.isSafeInteger(Math.round(v*100))))
   return {net:null,partial,note:'金额超出可按分核算的范围，请核对单位。',points:0,value:0,gapYuan:null,capped:false,targetYuan:null};
  const cents=gross<0||r.debt==null?null:Math.round(gross*100)-Math.round(r.debt*100);
  const net=cents==null?null:cents/100;
  const wan=cents/1e6,top=line.at(-1);
  let target=cents==null?null:line.slice(1).find(x=>x*1e6>cents);
  if(cents!=null&&!target){target=top*10;while(Number.isFinite(wan)&&target<=wan)target*=10}
  const gapYuan=target?(target*1e6-cents)/100:null,capped=false;
  let points=wan>top?600+50*Math.log10(wan/top):interpolate(wan,line,[0,100,200,300,400,500,600],true);
  // Around very large decade boundaries a cent can be smaller than a
  // floating-point step in log space. Keep exact-cent comparisons authoritative.
  if(wan>top&&points%50===0){
   const anchor=top*1e6*10**((points-600)/50);
   if(cents!==anchor)points+=Math.sign(cents-anchor)*Number.EPSILON*points
  }
  const note=net==null?(gross<0?'缺个人资产金额。':'缺负债金额，无负债请填 0。'):(partial?'未填总额，取可用现金和本人代存中较大的一项作已知下限。':'总资产已含现金、代存等本人份额。')+
   gross.toLocaleString('zh-CN')+' − '+r.debt.toLocaleString('zh-CN')+' = '+net.toLocaleString('zh-CN')+' 元。'+(net<0?'负值按零计。':'');
  return {net,partial,note:note+(gapYuan>0&&gapYuan<=100?'距下一档还差 '+gapYuan+' 元。':''),points,value:display(points),gapYuan,capped,targetYuan:target?target*10000:null}
 }
 const threshold=i=>gates[Math.max(0,Math.min(9,i))];
 const automatic=i=>i<3;
 const autoIndex=z=>Math.min(2,z.direct);
 const gate=i=>!i?'普通起点，无需额外证明。':automatic(i)?'综合战力达到 '+threshold(i)+' 自动认定，无需另交实绩。':'综合战力达到 '+threshold(i)+'，并有本人取得的第 '+(i+1)+' 层或更高层现实成就。';
 const units=x=>2**(x/100)-1;
 const merge=x=>100*Math.log2(1+x);
 function tally(entries){
  const groups=new Set(),parts=[],totals={A:0,S:0,W:0},leads={...totals},n={...totals};
  for(const t of entries){
   if(!kinds.includes(t.lane))continue;
   const bucket=t.lane+'|'+t.series,k=t.lane;
   if(groups.has(bucket)||k==='W'&&n.W||k==='A'&&n.A===8)continue;
   groups.add(bucket);
   const weight=2**(-n[k]++),part=weight*units(t.points);
   if(!leads[k])leads[k]=t.points;
   parts.push({t,weight,part,main:!parts.length});totals[k]+=part
  }
  // Personal capabilities share one diminishing curve. Wealth stays in its own units.
  const rawTotals={...totals},x=totals.A+totals.S;
  const peak=Math.max(leads.A,leads.S);
  const rawAbility=n.A+n.S<2?peak:Math.max(peak,merge(x));
  const ability=personal(rawAbility),adjusted=rawAbility<=300?x:units(ability);
  if(x){totals.A*=adjusted/x;totals.S*=adjusted/x}
  const sum=adjusted+totals.W,major=Math.max(personal(peak),leads.W);
  const power=!x?leads.W:!totals.W?ability:Math.max(ability,leads.W,merge(sum));
  let direct=0;
  while(direct<6&&power>=threshold(direct+1))direct++;
  return {direct,major,leads,parts,power,totals,rawTotals,rawAbility,ability,sum}
 }
 const candidate=(z,proofIndex=0)=>Math.max(autoIndex(z),Math.min(proofIndex,z.direct>=6?9:z.direct));
 // Evidence links describe where a result came from. They never disqualify
 // a different trait or skill. tally() selects one leader per lane and series.
 const eligible=entries=>entries.filter(x=>kinds.includes(x.lane)&&Number.isFinite(x.points)&&x.points>0&&!x.reference)
   .sort((a,b)=>b.points-a.points);
 const project=entries=>tally(eligible(entries)).power;
 function evaluate(entries){
  const all=eligible(entries);
  const {parts,...z}=tally(all),kept=new Set(parts.map(x=>x.t));
  // Order the visible sources by effective units, while preserving intra-lane weights.
  const share=k=>z.rawTotals[k]?z.totals[k]/z.rawTotals[k]:1;
  parts.sort((a,b)=>b.part*share(b.t.lane)-a.part*share(a.t.lane));
  const rows=parts.map(({t,weight,part},i)=>{
   const removed=tally(parts.filter((_,j)=>i!==j).map(x=>x.t));
   return {...t,weight,part:part*share(t.lane),main:i===0,gain:round(Math.max(0,z.power-removed.power))}
  });
  const excluded=entries.filter(x=>x.points>0&&!kept.has(x)&&!x.alternative)
   .map(x=>({...x,reason:x.reference||(x.lane==='A'?'同一属性已计入更高或相同的成绩':x.lane==='S'?'同一技能领域只计最高有效阶位':'净资产只计一次')}));
  return {...z,rows,primary:rows[0],excluded}
 }
 function gap(z,index,proofIndex=0){
  if(index>=9)return null;
  const target=threshold(index+1);
  return {target,power:Math.max(0,target-z.power),powerMet:z.power>=target,needsProof:!automatic(index+1),proofMet:automatic(index+1)||proofIndex>index,proofIndex,required:automatic(index+1)?null:index+1}
 }
 return {automatic,autoIndex,candidate,personal,skill,gates,attr,ranks,project,evaluate,attribute,wealth,round,display,gate,gap,labels,kinds,units,merge,threshold,line};
})();
