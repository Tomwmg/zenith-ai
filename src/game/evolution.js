// Forest and mountain landscapes are previews. Only the game rules advance a realm.
const Evolution=(()=>{
 const walker=$('.walker');
 const colors=Forms.list.map(row=>row[4]);
 const deep=['#29766a','#327965','#007c68','#a75020','#9d4764','#ba742a','#d08832','#136286','#603f92','#655b8e'];
 const source=img=>'url("'+img.src+'")';
 function home(k){
  if(walker.dataset.skin===k&&k!=='photo')return;
  walker.dataset.skin=k;
  root.style.setProperty('--chosenImage',k==='photo'?'var(--personalImage)':'var(--hero)');
  window.MountainMotion?.change(k)
 }
 const {sin,cos,PI,max,min,pow,abs}=Math,tau=2*PI;
 const unit=n=>max(0,min(1,n)),ease=(lo,hi,x)=>{const u=unit((x-lo)/(hi-lo));return u*u*(3-2*u)};
 const noise=i=>{let n=sin(i*83.49+8.63)*394.4;return n-Math.floor(n)};
 // The arena has a ground plane beneath the feet. Dust spreads outwards
 // along this plane, then gravity brings the launched fragments back down.
 function energy(c,W,H,g,r,t,i,front){
  const pre=ease(.04,1,t),after=ease(1,1.44,t),blast=pre*(1-after);
  const q=max(0,t-1),power=unit(q/1.25),a=colors[i],b=deep[i];
  const intensity=(i===0?.18:i===1?.55:1),w=.235;
  const halo=(x,y,width,height,tint,opacity)=>{
   c.save();c.translate(x,y);c.scale(width,height);
   const grad=c.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,tint);grad.addColorStop(.48,tint+'7f');grad.addColorStop(1,tint+'00');
   c.fillStyle=grad;c.globalAlpha=unit(opacity);c.fillRect(-1,-1,2,2);c.restore()
  };
  const line=(x1,y1,x2,y2,width,col,alpha)=>{
   c.strokeStyle=col;c.lineWidth=width;c.globalAlpha=unit(alpha);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
  };
  const ring=(x,y,rx,ry,tilt,start,end,width,col,alpha)=>{
   c.beginPath();c.strokeStyle=col;c.globalAlpha=unit(alpha);c.lineWidth=width;
   c.ellipse(x,y,max(.001,rx),max(.001,ry),tilt,start,end);c.stroke()
  };
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(r,0,0,r,W/2,g);
  c.globalCompositeOperation='source-over';
  if(!front){
   halo(0,.004,.42,.042,'#041736',.96);
   c.globalCompositeOperation='lighter';
   const u=pre*(1-.65*after);
   halo(0,-.46,.55+blast*.55,.79,b,.55+u);
   halo(0,-.48,w+.1+blast*.25,.72,a,.31+.65*u);
   halo(0,0,.57,.073,a,.74*pre);
   // Vertical energy blades vary in height and direction with the phase.
   const flameHeight=.44+.28*after+.64*blast;
   for(let n=0;n<58;n++){
    const s=2*noise(n)-1,drift=sin(t*7+n*5.4);
    const apex=(.65+.74*noise(n+63)-.3*abs(s)+drift*.09)*flameHeight;
    const x=s*(w+.14+.19*blast),tip=x*(1.23-.42*noise(n+7))+.048*drift;
    const grad=c.createLinearGradient(0,0,0,-apex);
    grad.addColorStop(0,a+'00');grad.addColorStop(.24,a);grad.addColorStop(.86,n%3?b:'#ffffff');grad.addColorStop(1,a+'15');
    c.globalAlpha=unit((.05+.31*u+blast*.23)*intensity);c.fillStyle=grad;c.beginPath();
    c.moveTo(x*.65,0);c.bezierCurveTo(x*1.42,-apex*.25,tip-.07,-apex*.48,tip,-apex);
    c.bezierCurveTo(tip+.05,-apex*.54,x*.87,-apex*.55,x*.22,0);c.fill()
   }
   if(t<1.8)for(let n=0;n<105;n++){
    const p=tau*noise(n),v=.15+noise(n+33),speed=pow(unit(q/.67),.58);
    const d=.36+v*.36-pre*.18+speed*v*1.75;
    line(cos(p)*d,sin(p)*d-.51,cos(p)*(d+.47*v),sin(p)*(d+.47*v)-.51,.001+noise(7+n)*.009,n%4?a:'#ffffff',pre*(1-speed)*(.37+.6*blast))
   }
   ring(0,0,.39+.04*pre,.035,0,0,tau,.004,a,pre);
   for(let z=0;z<3;z++){
    let p=unit((q-z*.09)/.89);
    const d=.2+pow(p,.66)*1.65;
    ring(0,-.04-.13*p,d,d*.18,.05*(z-1),0,tau,.004+.012*(1-p),z===0?'#ffffff':a,p>0?(1-p)*.92:0)
   }
   for(let n=0;n<23;n++){
    const j=noise(17+n),sg=n%2?1:-1;
    const x=sg*(.21+.28*noise(n)+q*(.23+j*.82)),y=-pre*(.05+j*.29)-q*(.27+noise(n+119))+.92*q*q;
    if(y>0||i<2)continue;
    c.save();c.globalCompositeOperation='source-over';c.translate(x,y);c.rotate(n+q*9);c.scale(.006+.018*j,.006+.018*j);
    c.globalAlpha=pre*(1-power)*.8;c.fillStyle='#13233d';c.beginPath();c.moveTo(-1,-.65);c.lineTo(.5,-1);c.lineTo(1,.18);c.lineTo(-.39,1);c.closePath();c.fill();
    c.strokeStyle=a;c.lineWidth=.1;c.stroke();c.restore()
   }
  }else{
   c.globalCompositeOperation='lighter';
   for(let n=0;n<75;n++){
    const v=(t*(.44+noise(n+25)*.7)+noise(n))%1,side=n%2?1:-1,dx=side*(.165+.64*noise(n+34));
    const x=dx*(.94+.2*v+blast*.47),y=-1.32*v;
    line(x,y,x+.007*side,y-.008-noise(47+n)*(.023+.11*blast),.0016+noise(n)*.004,n%3?a:'#fff5d5',sin(v*PI)*(.56+.28*pre)*intensity)
   }
   for(let n=0;n<3;n++){
    const v=(t*.85+n*.333)%1,y=-.08-.61*v;
    const width=w+.12+.16*blast;
    ring(0,y,width,.082,-.22-.16*n,0,2.6,.004,a,pre*.47*sin(PI*v));
    ring(0,y,width,.082,-.22-.16*n,.14,1.6,.008,'#fffaf2',pre*.42*sin(PI*v))
   }
   if([4,8,9].includes(i)){
    // Orbiting comet arcs bend from the front to the rear of the figure.
    const tilt=i===4?.35:-.40;
    for(let j=0;j<2;j++){
     const v=(t*.51+j*.5)%1,head=v*tau,rx=w+.20,ry=.12;
     const opacity=pre*(.22+.68*sin(v*PI));
     for(let k=0;k<16;k++){
      const arc=head-k*.072;
      if(arc<=0||arc>PI)continue;
      ring(0,-.43,rx,ry,tilt,arc,arc+.073,.006+.008*(1-k/16),a,opacity*(1-k/16))
     }
     if(head<PI){
      const x=cos(head)*rx,y=sin(head)*ry;
      halo(x*cos(tilt)-y*sin(tilt),-.43+x*sin(tilt)+y*cos(tilt),.036,.036,'#ffffff',opacity)
     }
    }
   }
   if(i>=2&&t>.55)for(let n=0;n<([0,0,4,2,2,3,6,3,2,4][i]);n++){
    const side=n%2?1:-1,phase=Math.floor(t*10)+n*45+i*31;
    if(noise(phase)<.52&&blast<.27)continue;
    let x=side*(w+.18*noise(n)),y=-.95;
    for(let j=1;j<=16;j++){
     const nx=side*(w+.17*noise(n)+.14*(noise(phase+j)-.5)),ny=y+.046*noise(phase+j+42)+.02;
     line(x,y,nx,ny,.013,a,pre*.36);line(x,y,nx,ny,.0032,'#ffffff',pre*.86);x=nx;y=ny
    }
   }
   if(t<1.44){
    const light=ease(.84,1.01,t)*(1-ease(1.04,1.38,t));
    halo(0,-.5,1.2,.97,a,.87*light);halo(0,-.52,.79,1.27,'#fffef5',1.22*light);
    halo(0,-.45,2.5,.064,'#fcfeff',.8*light)
   }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 let active=null;
 function play(i,preview=true){
  if(!overlay.open||active||!Number.isInteger(i)||!Forms.list[i])return;
  const look='hero';
  const previous=max(0,i-1),site=Forms.site(i),title=Forms.title(i),animate=!!(i&&move&&!body.classList.contains('still'));
  const sheetEl=overlay.querySelector('.sheet'),lastFocus=document.activeElement;
  const box=document.createElement('div');active=box;
  box.className='reached transformation';
  Object.assign(box.dataset,{stage:i,look,preview,phase:animate?'charging':'settled'});
  box.setAttribute('role','group');box.setAttribute('aria-label',(preview?'山水预览':'境界突破')+' · '+title);
  box.style.cssText=Forms.style(i)+';--before-field:'+Forms.field(previous)+';--before-hue:'+Forms.tint(previous)+';--ki-main:'+colors[i]+';--ki-depth:'+deep[i];
  box.innerHTML='<div class="ev-field"></div><div class="ev-zone"></div><div class="ev-shade"></div>'+
   '<canvas class="ev-halo" aria-hidden="true"></canvas><canvas class="ev-human" aria-hidden="true"></canvas><canvas class="ev-rays" aria-hidden="true"></canvas>'+
   '<div class="ev-flag">'+Forms.art(i)+'<span>'+(preview?'山水预览':'境界突破')+'<small>'+(preview?'不计入修行记录':'已记入修行录')+'</small></span></div>'+
   '<button type="button" class="ev-quit" aria-label="关闭" data-exit></button>'+
   '<button type="button" class="act ev-skip" data-skip>跳过 ›</button>'+
   '<div class="ev-words"><small class="ev-site">'+site+'　·　'+Forms.list[i][2]+'</small><h3>'+title+'</h3>'+
   '<div class="ev-controls">'+(animate?'<button type="button" class="act" data-repeat>再看一次</button>':'')+
   '<button type="button" class="act chosen" data-leave>'+(preview?lastPanel==='绘卷'?'返回绘卷':'返回境界':'返回主场景')+'</button>'+
   (!preview?'<button type="button" class="act" data-back>继续查看</button>':'')+'</div></div>';
  const get=s=>box.querySelector(s),front=get('.ev-rays'),back=get('.ev-halo'),unitEl=get('.ev-human');
  const rear=back.getContext('2d'),rays=front.getContext('2d');
  const zone=get('.ev-zone'),words=get('.ev-words'),skip=get('[data-skip]'),confirm=get('.chosen'),quit=get('[data-exit]');
  quit.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4L16 16M4 16L16 4"/></svg>';
  $('#receipt').classList.remove('show');
  sheetEl.inert=true;overlay.classList.add('evolving');overlay.append(box);
  let frame=0,prev=0,start=0,ended=!animate,pending=true,hero,W,H,px,H0,foot,renderer,drawn=false,localTime=0;
  const resetSize=()=>{
   const w=box.clientWidth,h=box.clientHeight;
   px=min(devicePixelRatio||1,1.7,1770/w);W=back.width=front.width=Math.round(w*px);H=back.height=front.height=Math.round(h*px);
   H0=min(h*.62,w*1.2);foot=h*.736;
   if(h<495){H0=min(h*.54,w*.6);foot=h*.656}
   const k=1024/1536;
   unitEl.width=max(1,Math.round(H0*1.30*px*k));unitEl.height=max(1,Math.round(H0*1.30*px));
   unitEl.style.width=H0*1.30*k+'px';unitEl.style.height=H0*1.30+'px';
   unitEl.style.top=(foot-H0*1.15)+'px';
   if(drawn)paint(localTime)
  };
  function release(){
   if(active!==box)return;
   active=null;cancelAnimationFrame(frame);window.removeEventListener('resize',resetSize);
   overlay.removeEventListener('close',release);overlay.removeEventListener('cancel',cancel);
   box.remove();overlay.classList.remove('evolving');sheetEl.inert=false;
   renderer?.free();
   if(overlay.open)(lastFocus?.isConnected&&lastFocus!==body?lastFocus:$('.hn-step[aria-pressed=true]')||$('.close'))?.focus({preventScroll:true})
  }
  function cancel(ev){ev.preventDefault();release()}
  function finish(){
   ended=true;box.dataset.phase='settled';words.inert=false;skip.hidden=true;
   if(box.contains(document.activeElement)||!preview||document.activeElement===body)confirm.focus({preventScroll:true});
   if(!pending){cancelAnimationFrame(frame);paint(2.4)}
  }
  function begin(){
   if(active!==box||pending)return;
   cancelAnimationFrame(frame);start=prev=0;ended=false;words.inert=true;skip.hidden=false;box.dataset.phase='charging';
   skip.focus({preventScroll:true});paint(0);frame=requestAnimationFrame(tick)
  }
  function paint(t){
   localTime=t;
   const k=ease(.08,.92,t),reveal=ease(.84,1.22,t),boom=ease(.91,1.04,t)*(1-ease(1.12,1.62,t));
   const focus=k*(1-ease(.89,1.28,t)),scale=1+focus*.07+boom*.12;
   const jolt=boom*H0*.012;
   const osc='translate('+jolt*sin(109*t)+'px,'+jolt*cos(77*t)+'px)';
   zone.style.opacity=String(reveal);box.style.setProperty('--shade',.14+focus*.42+'');
   zone.style.transform=osc+' scale('+(1.03+boom*.14)+')';
   unitEl.style.transform='translateX(-50%) '+osc+' scale('+scale+')';
   const p=hero;
   try{ renderer.draw(p,t*1.4,focus*1.55,boom*1.8) }
   catch{unitEl.style.background=source(p)+' center/76.923% auto no-repeat'}
   drawn=true;
   if(rear&&rays){
    energy(rear,W,H,foot*px,H0*px,t,i,false);energy(rays,W,H,foot*px,H0*px,t,i,true)
   }
  }
  function tick(now){
   if(active!==box||ended||pending)return;
   if(!start)start=now;
   const t=(now-start)/1000;
   if(t>=2.4){finish();return}
   if(t>=.91)box.dataset.phase='burst';
   if(!prev||now-prev>=15){paint(t);prev=now}
   frame=requestAnimationFrame(tick)
  }
  get('[data-repeat]')?.addEventListener('click',begin);
  get('[data-back]')?.addEventListener('click',release);
  skip.onclick=finish;quit.onclick=release;
  confirm.onclick=()=>{release();if(!preview){overlay.close();window.MountainMotion?.replay()}};
  overlay.addEventListener('close',release);overlay.addEventListener('cancel',cancel);
  resetSize();window.addEventListener('resize',resetSize);
  words.inert=animate;skip.hidden=!animate;
  (animate?skip:confirm).focus({preventScroll:true});
  window.MountainMotion.hero().then(image=>{
   if(active!==box)return;
   hero=image;pending=false;
   renderer=window.MountainMotion?.animator(unitEl,look);
   if(ended)finish();else begin()
  }).catch(()=>{if(active===box){release();notice('剑修暂时无法显示。请重新打开境界页。')}})
 }
 return {home,play};
})();
