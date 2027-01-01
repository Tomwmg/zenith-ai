(()=>{
'use strict';
const people=document.querySelector('#people'), stage=document.querySelector('#game');
if(!people||!stage)return;
const walker=people.querySelector('.walker'),guide=people.querySelector('.guide'),
 pet=guide.querySelector('.pet'),life=guide.querySelector('.life'),overlay=document.querySelector('#overlay');
const {sin,cos,abs,hypot,PI,min,max}=Math,turn=PI*2;
function ramp(a,b,x){
 const v=max(0,min(1,(x-a)/(b-a)));return v*v*(3-2*v)
}
const spot=(x,y,a,b,w,h)=>ramp(1,.35,hypot((x-a)/w,(y-b)/h));
const pulse=(t,c,w)=>ramp(w,0,abs(t-c));
const blink=(t,at)=>ramp(at-.072,at,t)*ramp(at+.135,at+.018,t);
function canvas(name){
 const c=document.createElement('canvas');c.className=name;c.setAttribute('aria-hidden','true');return c
}
// Bind each vertex to local pivots once. Poses update only the joint matrices.
// yaw and pitch move the joint out of the plane, with a short perspective falloff.
function joint(cx,cy,roll=0,yaw=0,pitch=0,tx=0,ty=0,z=0){
 const c=cos(roll),s=sin(roll),u=cos(yaw),v=sin(yaw),p=cos(pitch),q=sin(pitch);
 return {cx,cy,tx,ty,z,xx:c*u,xy:c*v*q-s*p,yx:s*u,yy:s*v*q+c*p,zx:-v,zy:u*q}
}
function bind(x,y,weights){return {x,y,links:weights.map((w,i)=>[i,w]).filter(([i,w])=>abs(w)>.00001)}}
function skin(point,pose,out,i){
 const {x,y,links}=point;
 let a=x,b=y;
 for(let k=0;k<links.length;k++){
  const pair=links[k],j=pose[pair[0]],w=pair[1],u=x-j.cx,v=y-j.cy;
  const perspective=2100/(2100-j.z-u*j.zx-v*j.zy);
  a+=w*((j.xx*u+j.xy*v)*perspective-u+j.tx);
  b+=w*((j.yx*u+j.yy*v)*perspective-v+j.ty)
 }
 out[i]=a;out[i+1]=b
}
// Sword, belt and boots retain their shape. Delayed joints carry wind from
// the crown and shoulders to the loose ribbons, cuffs and lower hem.
function swordBind(x,y){
 const blade=ramp(174,38,abs(.757*(x-435)+.654*(y-756)))*ramp(540,650,y)*ramp(1240,1110,y);
 const head=ramp(325,210,y)*ramp(395,562,x),hair=ramp(560,85,x)*ramp(545,345,y);
 const ribbon=ramp(262,121,y-.17*(400-x))*hair;
 const sleeve=ramp(486,55,x)*ramp(380,600,y)*ramp(1070,825,y)*(1-blade);
 const hem=ramp(750,1300,y)*(1-blade),left=hem*ramp(550,85,x),right=hem*ramp(700,960,x);
 const cloth=ramp(738,910,x)*ramp(275,650,y)*ramp(1180,900,y);
 const belt=ramp(123,36,abs(x-675))*ramp(518,679,y)*ramp(835,780,y);
 return bind(x,y,[ramp(1340,410,y),ramp(670,320,y),head,blade,
   hair-ribbon,ribbon,sleeve,left,right,cloth,belt,
   (sleeve+hair+left)*sin(.009*x+.004*y),(sleeve+hair+left)*cos(.009*x+.004*y),
   spot(x,y,633,164,21,10)+spot(x,y,677,175,16,9)])
}
function swordPose(t,action,look){
 const breath=sin(t*1.73+.22*sin(.96*t)),wind=sin(2.48*t),gust=sin(3.48*t+.42*sin(t));
 const a=action.draw,stroke=action.strike,lean=look+.95*a;
 return [
   joint(638,1126,.009*sin(t*1.35)+.018*a,-.037*breath,0,0,0),
   joint(638,519,-.013*breath,.048*lean,0,0,-13*breath+6*lean-23*stroke,9*breath),
   joint(627,241,.031*sin(t*1.29)+.053*lean,.083*look,.057*lean),
   joint(457,720,.023*sin(t*1.75-.8)+.10*stroke-.034*a,0,0,-3*breath,-4*breath-20*stroke),
   joint(579,182,.065*wind-.072*stroke,.075*gust,0,-7*gust),
   joint(595,76,.076*gust+.041*wind+.084*stroke,.085*wind,0,-8*wind),
   joint(492,383,.061*sin(2.31*t-1)+.036*stroke,0,.054*wind),
   joint(492,950,.048*sin(t*2.18-.9)+.079*stroke,.12*gust,.063*gust,-17*wind-23*stroke),
   joint(718,822,-.039*sin(t*2.24+.4),.098*wind,0,10*gust+18*stroke),
   joint(750,331,-.019*breath-.04*stroke,0,.044*wind),
   joint(677,517,.088*sin(t*2.78-.45)+.065*stroke),
   joint(0,0,0,0,0,10*cos(t*2.98),14*sin(t*3.47)),
   joint(0,0,0,0,0,10*sin(t*2.98),-14*cos(t*3.47)),
   joint(654,171,0,0,1.45*blink(t%5.4,2.6))
 ]
}
function lanBind(x,y){
 const lEar=ramp(365,163,x)*ramp(528,95,y),rEar=ramp(558,829,x)*ramp(588,200,y);
 const tail=ramp(610,853,x)*max(ramp(823,1180,x),ramp(316,603,y+.33*(x-805)));
 const tip=tail*ramp(890,390,y)*ramp(-154,295,y);
 const paw=spot(x,y,156,702,190,215);
 const head=ramp(831,485,y)*(1-tail)*(1-.53*paw);
 // Local eyelid axes follow the tilt of the muzzle.
 const eyes=(cx,cy)=>ramp(112,56,abs(x-cx))*ramp(135,44,abs(y-cy-(x-cx)*.30));
 return bind(x,y,[head,lEar,rEar,tail,tip,paw,spot(x,y,501,912,136,140),
  spot(x,y,481,1199,207,267),spot(x,y,350,1066,154,155),spot(x,y,347,826,84,101),
  eyes(319,512),eyes(521,570)])
}
function lanPose(t,action,look){
 const beat=sin(t*4.15),sway=sin(3.21*t),curl=sin(3.21*t-1.12),hop=action.hop;
 const flick=pulse(t%4.8,1.1,.16)-.45*pulse(t%4.8,1.35,.12);
 const wave=look*1.2+hop+pulse(t%5.5,1.4,1.1);
 // Leave the eyes open during the greeting. A quick blink comes after
 // the leap, with an occasional double blink during longer idle periods.
 const blinkAmt=max(blink((t%5.16)*1.23,4.91),blink((t%15.48)*1.34,5.73));
 const lid=(x,y,amt=max(blinkAmt,action.wink))=>{
  const j=joint(x,y),f=.795*amt;
  j.xx=1-.084*f;j.xy=.278*f;j.yx=.278*f;j.yy=1-.916*f;
  return j
 };
 return [
   joint(412,666,-.059*sin(2.09*t)-.119*look+.043*hop,.13*sway,.09*look,0,-9*beat),
   joint(280,413,.085*beat-.215*flick-.129*look,.1*sway),
   joint(616,444,-.085*sin(t*4.15-.52)+.153*flick+.117*look,-.1*sway),
   joint(704,863,.122*sway+.036*beat-.066*hop,.20*curl,.16*sway),
   joint(918,633,.127*curl,.15*beat,0,0,14*beat),
   joint(229,822,.081*beat+.156*wave*sin(t*11),0,.25*hop,0,-11*wave),
   joint(552,808,-.125*beat+.14*hop,0,.12*beat),
   joint(638,974,-.16*sway-.15*hop,.21*beat),
   joint(470,949,.139*sin(t*3.21+.7)+.09*hop,.085*beat),
   joint(364,755,.17*sin(t*4.17-1.4)),
   lid(319,516),lid(521,574),
   joint(536,949,.108*curl+.07*beat-.13*hop,.26*sway)
 ]
}
// A regular grid has no cut-out edges at the joints. The original PNG remains
// the texture, shared with the rest of the page via its existing CSS variable.
function mesh(width,height,binder,dense){
 const nx=dense?Math.round(width/13):16,ny=dense?Math.round(height/13):Math.round(nx*height/width);
 const pts=[],ix=[],uv=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,n=pts.length;
  pts.push(binder(u*width,v*height));uv.push(u,v);
  if(i&&j)ix.push(n-nx-2,n-nx-1,n-1,n,n-1,n-nx-1)
 }
 const indices=new Uint16Array(ix),xyz=new Float32Array(uv.length);
 return {width,height,pts,indices,uv:new Float32Array(uv),xyz,update(pose){
   for(let i=0;i<pts.length;i++)skin(pts[i],pose,xyz,2*i)
 }}
}
function gpu(c,img,m){
 const options={alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'};
 const gl=c.getContext('webgl2',options)||c.getContext('webgl',options);
 if(!gl)return null;
 const program=gl.createProgram();
 function attach(type,src){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 attach(gl.VERTEX_SHADER,`attribute vec2 position,uv;
 uniform vec2 dims;
 varying mediump vec2 st;
 void main(){
  st=uv;
  gl_Position=vec4((position/dims-0.5)*vec2(2.0,-2.0)/1.30,0.0,1.0);
 }`);
 attach(gl.FRAGMENT_SHADER,`precision mediump float;
 uniform sampler2D picture;
 varying mediump vec2 st;
 void main(){gl_FragColor=texture2D(picture,st);}`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.uniform2f(gl.getUniformLocation(program,'dims'),m.width,m.height);
 const tex=gl.createTexture(),target=gl.TEXTURE_2D;
 gl.bindTexture(target,tex);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(gl.texStorage2D){
  gl.generateMipmap(target);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 }else gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 function attr(name,data,usage){
  const buffer=gl.createBuffer(),index=gl.getAttribLocation(program,name);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,usage);
  gl.vertexAttribPointer(index,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(index);
  return buffer
 }
 const indices=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);
 const coords=attr('uv',m.uv,gl.STATIC_DRAW),vertices=attr('position',m.xyz,gl.DYNAMIC_DRAW);
 return {draw(){
  gl.viewport(0,0,c.width,c.height);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,m.xyz);
  gl.drawElements(gl.TRIANGLES,m.indices.length,gl.UNSIGNED_SHORT,0)
 },free(){
  gl.deleteBuffer(indices);gl.deleteBuffer(coords);gl.deleteBuffer(vertices);
  gl.deleteTexture(tex);gl.deleteProgram(program)
 }}
}
// Software fallback for local files and browsers without hardware acceleration.
// Source-space crops bound the work per triangle even on high-resolution PNGs.
function software(c,img,m){
 const ctx=c.getContext('2d'),{pts,indices,xyz,width,height}=m;
 if(!ctx)return null;
 const tex=canvas(''),size=min(1,(width===height?420:960)/height);
 tex.width=Math.round(width*size);tex.height=Math.round(height*size);
 const temp=tex.getContext('2d');temp.imageSmoothingQuality='high';
 temp.drawImage(img,0,0,tex.width,tex.height);
 return {free(){tex.width=1;tex.height=1},draw(){
  ctx.resetTransform();ctx.clearRect(0,0,c.width,c.height);
  const sx=c.width/(width*1.3),sy=c.height/(height*1.3);
  ctx.setTransform(sx,0,0,sy,width*.15*sx,height*.15*sy);
  const pad=.95/sx;
  for(let i=0;i<indices.length;i+=3){
   const a=indices[i],b=indices[i+1],d=indices[i+2],x=xyz[2*a],y=xyz[2*a+1];
   const dx=pts[b].x-pts[a].x,dy=pts[d].y-pts[a].y;
   const xx=(xyz[2*b]-x)/dx,xy=(xyz[2*b+1]-y)/dx;
   const yx=(xyz[2*d]-x)/dy,yy=(xyz[2*d+1]-y)/dy;
   const p=dx>0?pad:-pad;
   ctx.save();ctx.transform(xx,xy,yx,yy,x,y);
   ctx.beginPath();ctx.moveTo(-p,-p);ctx.lineTo(dx+2.5*p,-p);
   ctx.lineTo(-p,dy+2.5*p);ctx.closePath();ctx.clip();
   const l=min(pts[a].x,pts[b].x)-3*pad,t=min(pts[a].y,pts[d].y)-3*pad;
   const w=abs(dx)+6*pad,h=abs(dy)+6*pad;
   ctx.drawImage(tex,l*tex.width/width,t*tex.height/height,w*tex.width/width,h*tex.height/height,l-pts[a].x,t-pts[a].y,w,h);
   ctx.restore()
  }
 }}
}
const assets=new Map();
function texture(name){
 if(!assets.has(name)){
  const src=getComputedStyle(document.documentElement).getPropertyValue('--'+name).trim();
  const url=src.match(/^url\(\s*['"]?(.+?)['"]?\s*\)$/i)?.[1];
  if(!url)return Promise.reject(Error('missing sprite'));
  const img=new Image();
  assets.set(name,new Promise((ok,fail)=>{
   img.onload=()=>ok(img);img.onerror=fail;img.src=url
  }))
 }
 return assets.get(name)
}
function rig(host){
 let draw=null,m=null,active='',pending='',measure=true,slow=false,request=0;
 let c=canvas('mountainSkin');
 function canvasInit(){
  host.append(c);
  c.addEventListener('webglcontextlost',e=>{
   e.preventDefault();host.classList.remove('mountainLive');draw=null
  });
  c.addEventListener('webglcontextrestored',()=>{const name=pending;active=pending='';load(name)})
 }
 canvasInit();
 async function load(name){
  if(name===pending)return;
  const ticket=++request;
  pending=name;host.classList.remove('mountainLive');
  if(!name||name==='photo')return;
  if(name===active&&draw){host.classList.add('mountainLive');return}
  try{
   const img=await texture(name);
   if(ticket!==request)return;
   draw?.free();draw=null;
   const kind=name.replace(/[0-9]$/,'');
   const binder=name==='xiaolan'?lanBind:swordBind;
   const W=img.naturalWidth,H=img.naturalHeight;
   if(!slow){
    m=mesh(W,H,binder,true);
    try{draw=gpu(c,img,m)}catch{draw=null}
    if(!draw){
     c.remove();c=canvas('mountainSkin');canvasInit();slow=true
    }
   }
   if(slow){m=mesh(W,H,binder,false);draw=software(c,img,m)}
   active=name;c.dataset.sprite=kind;c.dataset.skin=name;measure=true;wake()
  }catch{
   if(ticket===request){pending='';host.classList.remove('mountainLive')}
  }
 }
 return {load,resize(){measure=true},get slow(){return slow},paint(pose){
  if(!draw||active!==pending||!m)return;
  if(measure){
   const px=min(slow?1.3:2,devicePixelRatio||1),cw=host.clientWidth,ch=host.clientHeight;
   if(!cw||!ch)return;
   const k=min(cw/m.width,ch/m.height),width=k*m.width*1.3,height=k*m.height*1.3;
   c.style.width=width+'px';c.style.height=height+'px';
   c.style.left=(cw-width)*.5+'px';c.style.top=(ch-height)*.5+'px';
   c.width=Math.ceil(width*px);c.height=Math.ceil(height*px);
   measure=false
  }
  m.update(pose);draw.draw();
  if(!host.classList.contains('mountainLive'))host.classList.add('mountainLive')
 }}
}
const actor=rig(walker),lan=rig(pet),air=canvas('mountainAir'),ink=air.getContext('2d');
people.append(air);
let skinKey='hero',mode='hero',frame=0,then=0,time=0,start=-20,bounce=-20,queued=true;
let aimed=false,curious=false,look=0,attention=0,dirty=true,location=null;
let petSkin='';
const still=()=>document.body.classList.contains('still');
const present=()=>document.body.classList.contains('arrived')&&!document.hidden&&!overlay?.open;
const quiet=()=>document.body.classList.contains('quiet');
function layout(){
 const bounds=walker.getBoundingClientRect(),base=air.getBoundingClientRect(),mascot=guide.getBoundingClientRect();
 if(!base.width)return;
 const u=1536*1.26/base.width;
 location={bounds,x:(bounds.left-base.left-base.width*.5)*u,y:(bounds.top-base.top)*u-1536*.13,
  size:bounds.height*u,center:(bounds.left+.5*bounds.width-base.left-.5*base.width)*u,lanX:(mascot.left+mascot.width*.5-base.left-base.width*.5)*u,
  lanY:(mascot.top+mascot.height*.5-base.top)*u-1536*.13,lanW:mascot.width*u};
 if(ink){
  const resolution=min(1360,Math.ceil(base.width*min(1.7,devicePixelRatio||1)));
  if(air.width!==resolution||air.height!==resolution)air.width=air.height=resolution;
 }
 dirty=false
}
function flame(x,y,r,alpha,color='#ffe896',spark=false){
 if(alpha<.01||r<=0)return;
 ink.globalAlpha=min(1,alpha);
 const halo=ink.createRadialGradient(x,y,0,x,y,r);
 halo.addColorStop(0,'#fffbea');halo.addColorStop(.14,color);halo.addColorStop(1,color+'00');
 ink.fillStyle=halo;ink.fillRect(x-r,y-r,r*2,r*2);
 if(spark){
  ink.fillStyle='#ffffee';ink.beginPath();
  ink.moveTo(x,y-r*.95);ink.quadraticCurveTo(x+.025*r,y-.047*r,x+.52*r,y);
  ink.quadraticCurveTo(x+.022*r,y+.025*r,x,y+.95*r);
  ink.quadraticCurveTo(x-.025*r,y+.025*r,x-.52*r,y);
  ink.quadraticCurveTo(x-.025*r,y-.047*r,x,y-.95*r);ink.fill()
 }
}
function strokeArc(x,y,rx,ry,tilt,phase,sweep,w,alpha,color){
 // The width and opacity taper toward the tail of the stroke.
 ink.save();ink.translate(x,y);ink.rotate(tilt);
 for(let j=0;j<12;j++){
  const v=(j+1)/12,a=phase-sweep*(1-v);
  ink.lineWidth=w*(.19+sin(v*2.8)*.81);ink.globalAlpha=alpha*v;
  ink.strokeStyle=color;ink.beginPath();ink.ellipse(0,0,rx,ry,0,a-sweep*.088,a);ink.stroke()
 }
 ink.restore()
}
function magic(t,m,pose,dx,dy){
 if(!ink||!location)return;
 const k=air.width/(1536*1.26),mid=air.width/2;
 ink.setTransform(k,0,0,k,mid,mid-768*k);
 ink.clearRect(-980,-205,1960,1948);ink.globalCompositeOperation='lighter';
 const color='#95ffec';
 const {lanX,lanY,lanW}=location,twirl=m.wave;
 const radius=539+60*twirl,angle=t*1.21+twirl;
 // Tracing the front half of the halo places the returning light behind the feet.
 strokeArc(0,1475,radius,89,-.017,angle,1.65,4,.62,'#fff3a7');
 strokeArc(0,1470,radius*.84,73,-.017,angle+PI,1.5,3,.6,color);
 for(let i=0;i<22;i++){
  const u=(t*(.18+.04*(i%4))+i*.618)%1,v=i*3.02+1.55*u;
  const x=(373+161*sin(i*41)) *cos(v)+17*sin(i+t*2),y=1507-u*(470+692*(.5+.5*sin(i*7)));
  const size=(i%5===0?23:9)*sin(PI*u);
  flame(x,y,size,.67*sin(PI*u),i%3?color:'#ffe59b',i%5===0)
 }
 // Small, fading sparks around the actual path of the spirit.
 for(let i=0;i<8;i++){
  const u=(t*1.19+i*.13)%1,v=i*2.4+.62*t;
  flame(lanX+lanW*(dx+.52*cos(v)+u*.12),lanY+lanW*(dy+.23+.41*sin(v)+.44*u),
    (12+15*attention+12*m.hop)*(1-u),sin(PI*u)*.8,i%2?'#fff2ad':'#a1ffec',true)
 }
 const marker=(p,w,h)=>{
  const out=[0,0];skin(p,pose,out,0);
  const r=location.size/h;
  return [location.center+(out[0]-.5*w)*r,location.y+out[1]*r]
 };
 if(mode==='hero'){
  const [x,y]=marker(swordBind(680,615),1024,1536);
  flame(x,y,68,.24+.14*sin(t*2)+.35*m.draw,'#a4ffdc');
  flame(x-12,y-19,30,.74*pulse(t%3.7,2.2,.65),'#ffeda4',true);
  const slide=(t%5.6-1.1)/1.35;
  if(slide>=0&&slide<1){
   const [sx,sy]=marker(swordBind(152+381*slide,1091-443*slide),1024,1536);
   flame(sx,sy,41,sin(PI*slide),'#fdefac',true)
  }
 }
 if(twirl>.005){
  for(let i=0;i<2;i++){
   const a=m.progress*turn*1.32+PI*i,y=1440-m.progress*1030;
   const r=346+286*sin(PI*m.progress);
   strokeArc(0,y,r,141,-.27,a,2.65,15,twirl*.84,i?color:'#fff0ad');
   strokeArc(0,y+17,r*1.025,147,-.27,a-.26,2.25,4,twirl*.93,'#fffade')
  }
  for(let i=0;i<21;i++){
   const u=m.progress-i*.007;
   if(u<=0)continue;
   const a=i*2.4+u*3.2,r=(285+288*sin(PI*u));
   flame(cos(a)*r,1440-u*1210+110*sin(a)-.23*cos(a)*r,25*twirl,twirl*.84,i%2?color:'#fff5b0',i%3===0)
  }
 }
 ink.globalAlpha=1;ink.globalCompositeOperation='source-over'
}
function play(ms){
 frame=0;
 if(!present()||still())return;
 frame=requestAnimationFrame(play);
 const dt=then?ms-then:50;
 if(dt<((actor.slow||lan.slow)?46:29))return;
 then=ms;time+=min(.07,dt*.001);
 const t=time;
 if(queued){start=t;bounce=t;queued=false}
 if(dirty)layout();
 const follow=1-Math.exp(-dt*.009);
 attention+=((curious&&!quiet()?1:0)-attention)*follow;
 look+=((aimed&&!quiet()?1:0)-look)*follow;
 const special=t-start,auto=(t+3.3)%9.8;
 const beat=special<2.8?special:auto,arrival=t-bounce;
 const progress=ramp(.48,2.1,special);
 const hop=max(pulse((t+.15)%5.2,1.22,.63),pulse(arrival,.43,.39));
 const m={
   draw:ramp(.04,.54,beat)*ramp(.78,.55,beat),
   strike:ramp(.53,.73,beat)*ramp(1.41,.83,beat),
   impact:ramp(.67,1.42,beat),wave:sin(progress*PI),progress,hop,
   wink:curious?blink(arrival*1.36,1.22):0
 };
 if(mode!=='photo'){
  const pose=swordPose(t,m,look);
  actor.paint(pose);paintLan(t,m,pose)
 }else paintLan(t,m,null)
}
function paintLan(t,m,pose){
 const petPose=lanPose(t,m,attention);
 lan.paint(petPose);
 const patrol=pulse(t%10.4,4.3,2.7),u=((t%10.4)-4.3)*1.9;
 const dx=(.062*sin(t*2.38)+.052*cos(t*1.33)+.21*patrol*sin(u))*(1-.75*attention);
 const dy=-.067+.075*sin(3.19*t)+.031*sin(2.29*t)-m.hop*.226-.165*patrol*(.7+.3*cos(u))-.042*attention;
 const angle=4.5*sin(t*2.34-.5)+2.2*cos(t*3.12)-m.hop*6+attention*3;
 const zoom=1+.054*m.hop+.072*attention+.023*patrol;
 pet.style.transform='translate3d('+(100*dx)+'%,'+(100*dy)+'%,0) rotate('+angle+'deg) scale('+zoom+')';
 life.style.transform='translate3d('+(dx*56.82)+'%,'+(dy*56.82)+'%,0) scale('+(zoom+.086*sin(t*3.03))+')';
 magic(t,m,pose,dx,dy)
}
function wake(){
 // Detach the old canvas even while the settings sheet has paused the loop.
 // The matching static sprite stays visible until the new texture is drawn.
 const nextSkin='xiaolan';
 if(petSkin!==nextSkin){
  petSkin=nextSkin;lan.load('');lan.resize();dirty=true;
  pet.style.removeProperty('transform');life.style.removeProperty('transform')
 }
 if(!present()||still()){
  if(frame)cancelAnimationFrame(frame);frame=0;then=0;
  if(!document.body.classList.contains('arrived'))queued=true;
  if(still())queued=false;
  if(quiet()||overlay?.open){aimed=false;curious=false}
  return
 }
 actor.load(skinKey);lan.load(petSkin);
 if(!frame)frame=requestAnimationFrame(play)
}
function resize(){
 dirty=true;actor.resize();lan.resize();wake()
}
function change(next,key=next){
 if(!['hero','photo'].includes(next)||(next===mode&&skinKey===key))return;
 skinKey=key;
 mode=next;
 if(mode==='photo'||present()&&!still())actor.load(skinKey);
 walker.classList.remove('mountainLive');
 queued=true;resize()
}
function replay(){
 if(still())return;
 queued=true;wake()
}
function observe(){
 const next=stage.classList.contains('photoMode')?'photo':'hero';
 change(next,walker.dataset.skin||next);wake()
}
new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['class']});
new MutationObserver(observe).observe(stage,{attributes:true,attributeFilter:['class']});
if(overlay)new MutationObserver(wake).observe(overlay,{attributes:true,attributeFilter:['open']});
if(typeof ResizeObserver==='function'){
 const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(walker);sizeObserver.observe(guide)
}
document.addEventListener('visibilitychange',wake);
window.addEventListener('resize',resize);
function interest(){
 if(!curious&&time-bounce>1.2)bounce=time;
 curious=true
}
guide.addEventListener('pointerenter',interest);
guide.addEventListener('pointerleave',()=>{curious=false});
guide.addEventListener('focus',interest);
guide.addEventListener('blur',()=>{curious=false});
function overActor(e){
 if(!location||quiet()||still()||!present()||e.target.closest('button:not(#heroAction)'))return false;
 const r=location.bounds,x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;
 return x>.16&&x<.87&&y>.04&&y<.91
}
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')aimed=overActor(e)});
stage.addEventListener('pointerleave',()=>{aimed=false});
stage.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#heroAction')&&e.button===0&&overActor(e)&&time-start>1.05)replay()
});
// Reuse the same articulated stance for the transformation. One canvas per
// overlay keeps GPU contexts bounded, with a software path on small devices.
function animator(c,kind){
 let paint=null,current=null,m=null,slow=false;
 return {
 draw(img,t,draw,strike){
  if(current!==img){
   paint?.free();current=img;
   const bindVertex=swordBind;
   m=mesh(img.naturalWidth,img.naturalHeight,bindVertex,!slow);
   if(!slow)try{paint=gpu(c,img,m)}catch{paint=null}
   if(!paint||slow){slow=true; m=mesh(img.naturalWidth,img.naturalHeight,bindVertex,false);paint=software(c,img,m)}
  }
  const pose=swordPose(t,{draw,strike},0);
  m.update(pose);paint.draw();
 },
 free(){paint?.free();paint=null;current=null}
 }
}
window.MountainMotion={change,replay,animator,hero:()=>texture("hero")};
observe();
})();
