'use strict';
(()=>{
const tau=Math.PI*2, angles=[.094,.581,.368,.794,.958],axis=[.445,.58,.72,.858,1];
const radii=[.042,.05,.057,.044,.049],src=$('orbit'),ctx=src.getContext('2d'),stars=$('stars');
const staticLayer=document.createElement('canvas'),bg=staticLayer.getContext('2d');
const lite=matchMedia('(prefers-reduced-motion:reduce)');
let w,h,D,cx,cy,A,B,theta,R,unit,over=null,seed=0,glints=[],layerDirty=true,loaded=false,appear=0;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const fade=(hex,alpha)=>hex+Math.round(bound(alpha,0,1)*255).toString(16).padStart(2,'0');
function dot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function halo(g,x,y,r,c,a){
 const f=g.createRadialGradient(x,y,0,x,y,r);
 f.addColorStop(0,fade(c,a));f.addColorStop(.15,fade(c,a*.66));f.addColorStop(.45,fade(c,a*.24));f.addColorStop(1,fade(c,0));
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);
}
function flare(g,x,y,size,col,alpha=1,stretch=1){
 g.save();g.translate(x,y);g.globalAlpha*=alpha;
 halo(g,0,0,size*1.8,col,.31);
 for(let i=0;i<2;i++){
   const l=size*(i?1:stretch),s=Math.max(.38,size*.072);
   const grad=g.createLinearGradient(-l,0,l,0);
   grad.addColorStop(0,fade(col,0));grad.addColorStop(.49,col);grad.addColorStop(.5,'#fff');grad.addColorStop(1,fade(col,0));
   g.fillStyle=grad;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-s,-s*.36,0,-s*1.5);g.quadraticCurveTo(s,-s*.36,l,0);
   g.quadraticCurveTo(s,s*.36,0,s*1.5);g.quadraticCurveTo(-s,s*.36,-l,0);g.fill();
   g.rotate(Math.PI/2);
 }
 dot(g,0,0,Math.min(1.7,size*.17),'#fffffc');g.restore();
}
function drawStars(){
 const g=stars.getContext('2d');g.clearRect(0,0,w,h);seed=453007;glints=[];
 const cols=['#edf6ff','#ffe1f2','#afaaff','#95ccff','#d5cfff','#ffffff'];
 for(let i=0;i<w*h/480;i++){
  const x=rand()*w,y=rand()*h,r=rand()**3,pal=cols[Math.floor(rand()*cols.length)];
  const vis=(x<w*.16?.58:1)*(y<h*.10||y>h*.86?.65:1);
  if(i%73===0){
   const len=1.8+rand()**2*8;
   if(i%146===0)glints.push([x,y,len,pal,rand()*6]);
   flare(g,x,y,len,pal,vis*.8,1.4);
  }else{
   if(r>.9)halo(g,x,y,r*6,pal,.21*vis);
   dot(g,x,y,.23+r*.86,fade(pal,(.2+.64*rand())*vis));
  }
 }
 const streaks=[[.185,.38,79],[.74,.177,115],[.903,.587,60],[.248,.727,49],[.95,.258,42]];
 for(const [x,y,l] of streaks){
  g.save();g.translate(w*x,h*y);g.rotate(-.37);
  const length=l*unit,c=g.createLinearGradient(0,0,length,0);
  c.addColorStop(0,'#faf4ffbc');c.addColorStop(.2,'#d4caff65');c.addColorStop(1,'#afd9ff00');g.fillStyle=c;
  g.beginPath();g.moveTo(0,-.55);g.lineTo(length,0);g.lineTo(0,.55);g.fill();
  dot(g,0,0,.9,'#fffeffdd');halo(g,0,0,8,'#b3b0ff',.49);g.restore();
 }
}
function point(j,s){
 const a=(angles[j]+s/32)*tau,X=Math.cos(a)*axis[j]*A,Y=Math.sin(a)*axis[j]*B;
 return {x:cx+X*Math.cos(theta)-Y*Math.sin(theta),y:cy+X*Math.sin(theta)+Y*Math.cos(theta),d:Math.sin(a),a};
}
function curve(g,a,b,start,end,stroke,width,phi=theta){
 g.strokeStyle=stroke;g.lineWidth=width;g.beginPath();g.ellipse(cx,cy,a,b,phi,start,end);g.stroke();
}
function paintRings(g){
 seed=2602;
 const tilt=theta-.049;
 g.save();g.translate(cx,cy);g.rotate(tilt);
 const ellipse=(r,start,end,color,sw)=>{
  g.strokeStyle=color;g.lineWidth=sw;g.beginPath();g.ellipse(0,0,r*R,r*R*.223,0,start,end);g.stroke();
 };
 const ring=front=>{
  const start=front?0:Math.PI,end=start+Math.PI;
  for(let k=0;k<395;k++){
    const t=k/395,r=1.11+t*.91;
    let dens=t<.22?.13:.72;
    if(t>.73)dens=.18;if(t>.87)dens=.05;
    if((t>.52&&t<.59)||(t>.67&&t<.7)||t>.79&&t<.81)dens=.015;
    const col=t<.57?'#e8d6ff':t<.625?'#fff0de':'#b398f6';
    ellipse(r,start,end,fade(col,dens*(.035+.22*rand()**2)),Math.max(.31,R*.0047));
  }
  for(const [r,c,a] of [[1.23,'#e0cfff',.5],[1.35,'#fcedf5',.59],[1.55,'#ffece2',.83],[1.65,'#ffeca8',.8],[1.758,'#eddffb',.65],[1.91,'#beb2ff',.39],[2.07,'#e7d9ff',.28]])ellipse(r,start,end,fade(c,a),.68*unit);
  for(let k=0;k<1450;k++){
    const a=start+rand()*Math.PI,r=(1.17+rand()*.99)*R;
    const y=r*.223*Math.sin(a)+(rand()-.5)*R*.071;
    dot(g,r*Math.cos(a),y,(.1+rand()**4*.52)*unit,fade('#ffecff',.04+rand()*.59));
  }
 };
 ring(false);
 g.rotate(-tilt);
 g.drawImage(textures[0],-R,-R,R*2,R*2);
 g.rotate(tilt);
 g.save();g.beginPath();g.arc(0,0,R*.99,0,tau);g.clip();
 g.translate(0,R*.073);ellipse(1.45,0,Math.PI,'#190a393f',R*.087);g.restore();
 ring(true);
 g.globalCompositeOperation='lighter';
 halo(g,-R*.92,-R*.4,R*.7,'#f799bc',.4);
 halo(g,-R*.93,-R*.39,R*.32,'#ffd4c9',.53);
 flare(g,-R*.93,-R*.375,R*.136,'#ffbf98',.98,7);
 halo(g,R*.88,R*.39,R*.5,'#896aff',.42);
 flare(g,R*1.32,R*.19,R*.08,'#efbeff',.8,7);
 g.restore();
}
function paintStatic(){
 const g=bg;g.clearRect(0,0,w,h);
 seed=68142;g.globalCompositeOperation='lighter';
 halo(g,cx,cy,R*2.72,'#794bff',.41);
 halo(g,cx-R*.4,cy-R*.49,R*1.92,'#d998fa',.43);
 halo(g,cx-R*.68,cy-R*.59,R*.8,'#ffad9a',.53);
 for(let i=0;i<1450;i++){
    let a=rand()*tau,q=rand()*.93+.17,X=q*A*Math.cos(a),Y=q*B*Math.sin(a)+(rand()-.5)*10;
    const x=cx+Math.cos(theta)*X-Math.sin(theta)*Y,y=cy+Math.cos(theta)*Y+Math.sin(theta)*X;
    dot(g,x,y,(.12+rand()**3*.76)*unit,fade(i%2?'#d9dcff':'#ffe4fb',.15+rand()*.5));
 }
 g.globalCompositeOperation='source-over';
 for(let j=4;j>=0;j--){
  const c=colors[j],q=axis[j];
  g.globalAlpha=song.muted[j]?.21:1;
  const grad=g.createLinearGradient(cx-A*q,cy,cx+A*q,cy);
  [[0,.8],[.17,.44],[.38,.39],[.64,.39],[.9,.5],[1,.74]].forEach(([p,a])=>grad.addColorStop(p,fade(c,a)));
  curve(g,q*A,q*B,0,tau,grad,Math.max(.74,1.02*unit));
  curve(g,q*A,q*B,0,tau,fade(c,.058),3.9*unit);
  for(let s=0;s<32;s++){
    const {x,y,d}=point(j,s),pitch=song.tracks[j][s],r=unit*(1+d*.1);
    if(pitch){
      const z=r*(j===4?3.43:3.92);
      g.save();g.globalCompositeOperation='lighter';
      halo(g,x,y,z*5.9,c,.31);halo(g,x,y,z*2.55,c,.6);
      g.restore();
      dot(g,x,y,z*1.17,fade(c,.44));dot(g,x,y,z,c);
      dot(g,x-z*.11,y-z*.13,z*.58,'#fdfaffdf');
    }else{
      const major=s%4===0;
      dot(g,x,y,r*(major?1.92:1.26),fade(c,major?.94:.77));
    }
  }
 }
 g.globalAlpha=1;
 paintRings(g);layerDirty=false;
}
function resize(){
 const rect=$('shell').getBoundingClientRect();
 w=rect.width;h=rect.height;
 D=Math.min(devicePixelRatio||1,2.25,Math.max(1,2850/w));
 for(const cv of [src,staticLayer,stars]){
  cv.width=Math.round(w*D);cv.height=Math.round(h*D);
  const c=cv.getContext('2d');c.setTransform(D,0,0,D,0,0);c.imageSmoothingQuality='high';
 }
 const small=mobile.matches;
 let top=small?172:(h<660?75:Math.max(94,h*.122)),bot=small?h-218:h-(h<670?119:h<770?146:Math.max(175,h*.205));
 if(focusMode){top=h*.055;bot=h*.945}
 cx=w*(focusMode||small?.5:w<1050?.585:w<1280?.572:.553);cy=(top+bot)/2;
 if(small&&!focusMode)cy+=2;
 const limit=(bot-top)*.465;
 A=Math.min(w*(small?.443:focusMode?.452:w<1050?.357:.385),limit*(small?1.3:2.49));
 A=Math.max(1,A);
 theta=small?-.405:-.225;
 const vert=Math.max(1,Math.min(limit,A*(small?.851:.64)));
 B=Math.sqrt(Math.max((A*.313)**2,vert**2-(A*Math.sin(theta))**2))/Math.cos(theta);
 if(small)B=Math.max(A*.47,B);
 R=Math.min(B*.39,A*.204);if(small)R=Math.min(B*.37,A*.236);
 unit=bound(A/522,small?.62:.73,1.35);
 drawStars();over=null;$('tip').hidden=true;layerDirty=true;
 if(loaded)draw(performance.now());
}
function moon(g,j,pos,now,active){
 const q=axis[j],c=colors[j],{x,y,d,a}=point(j,pos);
 const size=bound(A*radii[j]*(1+d*.16),mobile.matches?8:12,52);
 g.save();
 if(song.muted[j])g.globalAlpha=.23;
 const slen=playing&&!lite.matches?1.05:.55;
 for(let n=0;n<15;n++){
   const strength=(1-n/15)**1.8;
   curve(g,q*A,q*B,a-slen*(n+1)/15-.006,a-slen*n/15,fade(c,strength*.11),7*unit);
   curve(g,q*A,q*B,a-slen*(n+1)/15-.002,a-slen*n/15,fade(c,strength*.96),2.2*unit);
 }
 g.globalCompositeOperation='lighter';
 halo(g,x,y,size*2.5,c,.35+active*.34);
 halo(g,x-size*.41,y-size*.48,size*1.32,c,.6);
 g.globalCompositeOperation='source-over';
 g.drawImage(textures[j+1],x-size,y-size,size*2,size*2);
 const lit=Math.sin(now*.0012+j*456)*.19+.7;
 g.globalCompositeOperation='lighter';flare(g,x-size*.8,y-size*.54,size*.3,c,lit,3.5);
 if(active>.01){
   g.lineWidth=unit*1.4;g.strokeStyle=fade(c,.75*active);g.beginPath();g.arc(x,y,size*(1.1+(1-active)*.93),0,tau);g.stroke();
 }
 g.restore();
}
let then=0;
function draw(now){
 if(!loaded||seq)return;
 const g=ctx;
 if(layerDirty)paintStatic();
 g.clearRect(0,0,w,h);
 g.drawImage(staticLayer,0,0,w,h);
 g.globalCompositeOperation='lighter';
 const pos=position();
 if(!lite.matches)for(const [x,y,l,c,ph] of glints){
   const a=Math.sin(now*.0018+ph)*.5+.5;
   if(a>.42)flare(g,x,y,l*.98,c,a*.6,1.45);
 }
 const active=[0,0,0,0,0];
 for(const fx of flashes){
  const t=(now-fx.time)/900;if(t>1||t<0)continue;
  const {x,y}=point(fx.j,fx.s),c=colors[fx.j];
  active[fx.j]=Math.max(active[fx.j],(1-t)**3);
  if(!lite.matches){
    halo(g,x,y,unit*(28+t*38),c,(1-t)**3*.72);
    for(let k=0;k<9;k++){
      const a=k*49.4+fx.s*1.1,r=(1-(1-t)**3)*(25+k*3)*unit;
      dot(g,x+r*Math.cos(a),y+r*Math.sin(a),unit*(1.4-t),fade(c,(1-t)*.93));
    }
  }
 }
 const amp=Math.max(...active);
 if(amp&&!lite.matches){
   halo(g,cx-R*.68,cy-R*.67,R*.87,'#ffcbbb',.33*amp);
   halo(g,cx,cy,R*1.88,'#b57dff',.14*amp);
 }
 if(over?.j>=0||hoverTrack>=0){
  const j=hoverTrack>=0?hoverTrack:over.j;
  curve(g,A*axis[j],B*axis[j],0,tau,fade(colors[j],.42),1.7*unit);
  if(over?.j===j){
    const {x,y}=point(j,over.s);dot(g,x,y,4*unit,'#ffffff');
    g.beginPath();g.arc(x,y,10*unit,0,tau);g.strokeStyle='#ffffffee';g.lineWidth=1.2;g.stroke();
  }
 }
 g.globalCompositeOperation='source-over';
 for(let j=0;j<5;j++)moon(g,j,pos,now,active[j]);
 if(!lite.matches&&appear&&now-appear<1300){
    const frac=(now-appear)/1300;
    for(let i=1;i<=3;i++)curve(g,A*(.2+frac*i*.33),B*(.2+frac*i*.33),0,tau,fade('#eac7ff',.52*(1-frac)**2),1.4*unit);
 }
 if(over?.j===-1&&!focusMode){
   g.save();g.translate(cx,cy);
   dot(g,0,0,23*unit,'#14102099');g.scale(unit,unit);g.fillStyle='#fff';
   if(playing){g.fillRect(-6,-8,4,16);g.fillRect(3,-8,4,16)}
   else{g.beginPath();g.moveTo(-5,-9);g.lineTo(9,0);g.lineTo(-5,9);g.fill()}
   g.restore();
 }
}
function animate(now){
 beat();
 const dt=now-then;
 if(dt>=(playing||over||hoverTrack>=0||now-appear<1400?15:lite.matches?105:53)){then=now;draw(now)}
 requestAnimationFrame(animate);
}
function locate(e){
 const b=src.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,tx=x-cx,ty=y-cy;
 if(Math.hypot(tx,ty)<=R||focusMode)return {j:-1};
 const X=Math.cos(theta)*tx+Math.sin(theta)*ty,Y=-Math.sin(theta)*tx+Math.cos(theta)*ty;
 let best=null,min=Infinity;
 for(let j=0;j<5;j++){
  const a=Math.atan2(Y/B,X/A);
  const s=((Math.round((a/tau-angles[j])*32)%32)+32)%32;
  const center=point(j,s),dist=Math.hypot(x-center.x,y-center.y);
  const r=Math.hypot(X-axis[j]*A*Math.cos(a),Y-axis[j]*B*Math.sin(a));
  const weight=dist*.52+r*.48;
  if((r<(mobile.matches?13:16)||dist<11)&&weight<min){best={j,s};min=weight}
 }
 return best;
}
function cursor(e){
 if(e.pointerType==='touch')return;
 over=locate(e);
 src.style.cursor=over?'pointer':'default';const el=$('tip');
 el.hidden=!(over?.j>=0);
 if(!el.hidden){
  const {j,s}=over,p=song.tracks[j][s],{x,y}=point(j,s);
  el.textContent=t('timbres')[j]+'  ·  '+pad(s+1)+'   '+(p?'  '+pitchText(j,p):'  ＋');
  el.style.color=colors[j];el.style.left=bound(x-el.offsetWidth/2,12,w-el.offsetWidth-12)+'px';el.style.top=(y-el.offsetHeight-16)+'px';
 }
}
let press=null,hold;
function cancel(){
 clearTimeout(hold);
 if(press?.writing){persist();refresh()}
 press=null;
}
function leave(){over=null;$('tip').hidden=true;cancel()}
function strokeTo(e){
 if(!press)return;
 const {j,x,y,s}=press,dist=Math.hypot(x-e.clientX,y-e.clientY);
 if(j<0){if(dist>12)cancel();return}
 const loc=locate(e);
 if(dist>7)clearTimeout(hold);
 if(!loc||loc.j!==j){if(dist>24&&!press.writing)cancel();return}
 if(loc.s===s)return;
 if(!press.writing){
   remember();press.writing=true;press.erase=!!song.tracks[j][s];press.last=0;
 }
 // Interpolate over gaps between pointer events, even when crossing step 32.
 const delta=(loc.s-s+48)%32-16,track=song.tracks[j];
 if(Math.abs(delta)>6){cancel();return}
 for(let i=0;i<=Math.abs(delta);i++){
   const step=(32+s+Math.sign(delta)*i)%32;
   if(press.erase)delete track[step];
   else if(!track[step]){
     track[step]=autoPitch(j,step);
     if(!song.muted[j]&&performance.now()-press.last>80){preview(j,track[step],step);press.last=performance.now()}
   }
 }
 press.s=loc.s;layerDirty=true;
}
src.onpointermove=e=>{if(!e.isPrimary)return;strokeTo(e);cursor(e)};
src.onpointerleave=leave;src.onpointercancel=leave;
src.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary||!pop.hidden||e.defaultPrevented)return;
 const loc=locate(e);if(!loc)return;
 press={...loc,x:e.clientX,y:e.clientY};
 if(press.j>=0)hold=setTimeout(()=>{pitchMenu(press.j,press.s,press.x,press.y);leave()},440);
};
src.onpointerup=e=>{
 if(!press||!e.isPrimary)return;
 strokeTo(e);if(!press)return;
 const {j,s,writing}=press;cancel();if(writing)return;
 if(j<0)playPause();else{edit(j,s);cursor(e)}
};
src.oncontextmenu=e=>{e.preventDefault();const loc=locate(e);leave();if(loc?.j>=0)pitchMenu(loc.j,loc.s,e.clientX,e.clientY)};
window.resizeScene=resize;
window.redraw=()=>{layerDirty=true;if(seq)leave()};
window.burst=()=>{appear=performance.now()};
addEventListener('resize',resize);
resize();
Promise.all(textures.map(im=>im.decode())).then(()=>{loaded=true;draw(performance.now());requestAnimationFrame(animate)});
})();
