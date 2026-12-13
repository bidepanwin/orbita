const site=document.querySelector('iframe'),app=site.contentWindow,bg=document.getElementById('back').getContext('2d'),fg=document.getElementById('front').getContext('2d');
let wave,galaxy,im,pal,b,sec;
const W=1080,H=1920,PI=Math.PI,T=PI*2;
const sat=x=>Math.min(1,Math.max(x,0)),step=(x,y,t=b)=>sat((t-x)/(y-x)),out=x=>1-(1-x)**3,smooth=x=>x*x*(3-2*x),s=(x,y)=>smooth(step(x,y)),mix=(x,y,f)=>x+(y-x)*f;
const ivory='#f5f6ff',lilac='#c7b2ff',mint='#80f1da',slate='#a4a6bd';
function word(g,v,x,y,size,col=ivory,face='zh',align='left',weight=700){
 g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';
 g.font=weight+' '+size+'px '+({zh:'"HarmonyOS Sans SC","Microsoft YaHei",sans-serif',latin:'g',code:'Consolas',normal:'Arial'}[face]);
 g.fillText(v,x,y);
 return g.measureText(v).width;
}
function dot(g,x,y,r,fill){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=fill;g.fill()}
function rect(g,x,y,w,h,r,c,stroke,width=1.4){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function line(g,x,y,x2,y2,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function star(g,x,y,r,c=ivory){
 g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fillStyle=c;g.fill()
}
function stroke(g,x,y,r,sw,c){
 g.beginPath();g.arc(x,y,r,0,T);g.lineWidth=sw;g.strokeStyle=c;g.stroke()
}
function gradient(g,x,y,a,d,r,c){
 const gr=g.createLinearGradient(x,y,a,d);gr.addColorStop(0,r);gr.addColorStop(1,c);return gr
}
function drawTexture(g,id,x,y,r,ang=0){
 g.save();g.translate(x,y);g.rotate(ang);
 g.drawImage(im[id],-r,-r,r*2,r*2);g.restore();
}
const ring=(g,x,y,r,rot)=>{
 g.save();g.translate(x,y);g.rotate(rot);g.scale(r/100,r/100);
 const ellipse=(v,start,c,sw)=>{
   g.beginPath();g.ellipse(0,0,v,v*.206,0,start,start+PI);
   g.lineWidth=sw;g.strokeStyle=c;g.stroke()
 };
 const half=start=>{
   ellipse(145,start,'#c3b9ff44',45);
   for(let i=0;i<86;i++){
     const v=111+i*.98;
     if(i>47&&i<52||i>61&&i<67)continue;
     ellipse(v,start,(i%7===0?'#f3ddffbb':i%5===0?'#d5a7eecd':'#fde6ff50'),i%7===0?.72:.43)
   }
   ellipse(203,start,'#c7aaff77',.24);
 };
 half(PI);drawTexture(g,0,0,0,100,.24);half(0);g.restore();
};
function scope(g,cx,cy,w,t,col=ivory,height=75){
 let offset=Math.floor(t*60);
 for(let i=0;i<69;i++){
   const a=wave[Math.min(wave.length-1,Math.max(0,offset+i-29))]||0;
   const h=(4+a**.8*height)*(.33+.67*Math.sin((i/69)*PI)**.7);
   rect(g,cx-w*.5+w*i/68-2.3,cy-h*.5,4.6,h,3,i<29?col:'#ded5ff62')
 }
}
let stars=[];
async function setupScene(data){
 await app.initFilm();galaxy=new Image();galaxy.src='sky.webp';await galaxy.decode();
 im=app.shotPlanets();pal=app.shotData()[1];wave=data;
 await document.fonts.load('bold 42px g');await document.fonts.ready;
 let seed=8963;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<890;i++)stars.push([rand(),rand(),rand(),rand(),rand()])
}
function sky(g){
 g.fillStyle='#06060f';g.fillRect(0,0,W,H);
 const scale=1.07+.03*Math.cos(.3*sec),w=3072*scale,h=1920*scale;
 g.save();g.globalAlpha=b<6?.56:b<12?.45:.86;
 g.drawImage(galaxy,540-w*.5+Math.sin(.17*sec)*180,960-h*.5,w,h);g.restore();
 stars.forEach(([u,v,q,k,z],i)=>{
  const x=(u*W+sec*2*q)%W,y=(v*H+H-sec*5*k)%H;
  g.globalAlpha=(.36+.24*Math.sin(sec*z*4+v*23)+q*.35);
  if(i%63===0)star(g,x,y,z*8+4);else dot(g,x,y,.4+q**3*1.65,z>.4?'#dfebff':'#a795ff')
 });g.globalAlpha=1;
}
function flash(g,t,max=.78,width=.36){
 let v=step(t-width*.34,t)*step(t+width,t);
 if(v>0){g.save();g.globalAlpha=v*v*max;g.fillStyle='#eeeaff';g.fillRect(0,0,W,H);g.restore()}
}
function tap(g,x,y,time,c=mint){
 const v=step(time,time+.8);
 if(!v||v>=1)return;
 g.save();g.globalAlpha=(1-v)**1.2;
 dot(g,x,y,22+v*10,c+'4a');stroke(g,x,y,21+v*66,5,c);dot(g,x,y,13,ivory);
 g.restore();
}
function cursor(g,x,y,fade=1,sz=1){
 g.save();g.translate(x,y);g.scale(sz,sz);g.globalAlpha=fade;g.lineWidth=3;g.lineJoin='round';g.shadowColor='#08031aad';g.shadowBlur=10;g.strokeStyle='#1c192f';g.fillStyle='#fff';
 g.beginPath();g.moveTo(0,0);g.lineTo(6,61);g.lineTo(21,47);g.lineTo(35,72);g.lineTo(47,65);g.lineTo(34,41);g.lineTo(54,39);g.closePath();g.fill();g.stroke();g.restore()
}
function label(g,msg,x,y,clr=mint){
 dot(g,x+7,y,6,clr);word(g,msg,x+30,y,28,clr,'latin','left',500);
}
function opening(g){
 g.save();const pan=s(2.45,3.45),intro=out(step(-.28,.65));
 g.translate(0,40*(1-intro)-104*pan);
 // Tease a little of the final planet without giving away the instrument.
 g.save();g.translate(776,-102-65*b);g.rotate(-.46);g.globalAlpha=.75;
 ring(g,0,0,312,0);g.restore();
 word(g,'我只给了 Codex',85,366,86);
 word(g,'一句话',80,513,151,lilac);
 star(g,602,463,36,mint);star(g,650,505,14,lilac);
 const base=722+35*(1-intro);
 rect(g,76,base,900,322,50,'#191a2ff2','#d9d2ff56',2);
 let msg=['我想看看你的实力，你随便发挥，','创建一个炫酷的网页应用'];
 let count=Math.ceil(msg.join('').length*step(.09,2.15)),typed=0;
 for(let i=0;i<2;i++){
    let x=125;
    for(const ch of msg[i]){
      if(typed>=count)break;
      x+=word(g,ch,x,base+78+76*i,49,typed>=10&&typed<14?mint:ivory,'zh','left',500);typed++;
    }
    if(typed===count&&b<2.45){rect(g,x+3,base+49+76*i,4,56,1,lilac);break}
 }
 if(b<3.08){
   const a=step(3.08,2.6);g.save();g.globalAlpha=a;
   dot(g,891,base+246,42-6*Math.sin(step(2.36,2.65)*PI),lilac);
   g.lineCap='round';line(g,891,base+264,891,base+229,5,'#131126');line(g,873,base+246,891,base+228,5,'#131126');line(g,909,base+246,891,base+228,5,'#131126');
   tap(g,891,base+246,2.5,lilac);g.restore();
 }
 if(b>=2.6){
  const f=out(step(2.62,3.35));g.save();g.globalAlpha=f;g.translate(0,(1-f)*75);
  rect(g,85,1162,65,65,20,ivory);word(g,'>_',117,1191,35,'#101123','code','center',700);
  word(g,'Codex',177,1197,45,ivory,'latin');
  if(b<3.84)for(let i=0;i<3;i++)dot(g,138+30*i,1327+Math.sin(b*11+i)*8,8,lilac);
  const reply='我想做一个能玩的音乐宇宙。';
  let x=85;
    for(const ch of reply.slice(0,Math.round(reply.length*step(3.65,4.41)))){
    x+=word(g,ch,x,1326,65,x>=526?mint:ivory)
  }
  if(b>4.28){
    g.save();g.globalAlpha=s(4.35,5);
    for(let i=0;i<5;i++)drawTexture(g,i+1,146+i*110,1478-Math.sin(9*b+i)*8,37,.045*b);
    g.restore();
  }
  g.restore();
 }
 g.restore();
}
function passage(g){
 const t=step(6,12),p=b<9?0:1;
 const title=p===0?'先画出一片星空':'再让星球发声';
 const name=p===0?'paint.py':'audio.js';
 g.save();
 g.translate(0,30*(1-out(step(p===0?6:9,p===0?6.54:9.54))));
 word(g,title,80,309,86);
 const snips=[
  ['def sky():','    global rng','    rng=np.random.default_rng(5519)','    W,H=2400,1500','    y,x=np.mgrid[0:H,0:W].astype(f)','    x=x/W; y=y/H','    u=(x-.55)*1.6','    v=(y-.45)','    d=np.hypot(u,v)','    uv=u*.95-v*.28','    vv=v*.95+u*.28','    s=fbm(uv,vv,2.35,7,.53)'],
  ['const f = 440 * 2 **','  ((clamp(pitch, 0, 127) - 69) / 12);','const v = Math.min(strength, 1.4);','const out = b.tracks[track];','','const tone = (dest, wave, hz, peak,','    attack, decay, end, bends) => {','  const env = gain(ctx, dest, 0);','  const src = hz','    ? ctx.createOscillator()','    : ctx.createBufferSource();']
 ];
 rect(g,76,450,904,596,34,'#0d0d1cf7','#ced7ff4d',2);
 dot(g,129,507,9,p===0?mint:lilac);
 word(g,name,162,508,35,ivory,'code','left',400);
 line(g,78,562,978,562,2,'#eee6ff23');
 g.save();g.beginPath();g.rect(82,567,892,465);g.clip();
 const r=step(6+p*3,8.75+p*3),offset=202*s(6.12+p*3,8.8+p*3);
 snips[p].forEach((ln,i)=>{
    const y=613+i*59-offset;
    if(i>5+r*12)return;
    word(g,String(p?[111,111,112,113,114,114,114,115,116,116,116][i]:103+i),183,y,30,'#777899','code','right',400);
    let x=215;
    for(const item of ln.match(/[A-Za-z_]+|[\d.]+|./g)||[]){
      const col=/^\d/.test(item)?'#ffbb85':/^(const|def|global)$/.test(item)?'#e8aaff':/^(rng|sky|fbm|ctx|gain|tone|Math|np|createOscillator|out)$/.test(item)?mint:'#dfdef3';
      x+=word(g,item,x,y,34,col,'code','left',400)
    }
 });
 g.restore();
 if(!p){
   g.save();g.translate(540,1358);
   const r=210+55*ramp(b,6,9);
   ring(g,0,0,r,-.19-ramp(b,6,9)*.23);
   star(g,-.9*r,-.38*r,20);
   g.restore()
 }else{
   scope(g,526,1412,828,sec,lilac,180);
   for(let j=0;j<5;j++){
    const f=.54+.5*out(step(9+.16*j,9.56+.16*j));
    const x=178+173*j;drawTexture(g,j+1,x,1209-6*Math.sin(b*6+j),54*f,0);
    word(g,['贝斯','拨弦','晶铃','氛围','鼓组'][j],x,1316,32,pal[j],'zh','center',500)
   }
 }
 g.restore()
}
function ramp(t,x,y){return smooth(step(x,y,t))}
function textPlate(g,a,accent,y=274,sz=72){
 g.save();const w=g.createLinearGradient(0,0,0,y+154);
 w.addColorStop(0,'#070817ff');w.addColorStop(.70,'#070816fc');w.addColorStop(1,'#07081600');g.fillStyle=w;g.fillRect(0,0,W,y+154);
 g.font='700 '+sz+'px "HarmonyOS Sans SC","Microsoft YaHei"';
 const len=g.measureText(a+accent).width;let x=510-len/2;
 g.shadowColor='#060519';g.shadowBlur=19;
 x+=word(g,a,x,y,sz);word(g,accent,x,y,sz,mint);g.restore();
}
function matrix(x,y,zoom){
 site.style.transform='translate('+(x/2)+'px,'+(y/2)+'px) scale('+(zoom/2)+')';
 return (vx,vy)=>[x+vx*zoom,y+vy*zoom];
}
function showProduct(g){
 site.style.visibility='visible';
 let cam,at;
 if(b<16){
   let z=1.54+out(step(12,13.2))*.11+s(14.99,16)*2.35;
   const mid=978-mix(0,8,s(15,16));
   let x=520-215*z,y=mid-mix(382,323,s(15,16))*z;
   cam=matrix(x,y,z);textPlate(g,'它做了个','星轨音乐盒',207,70);
 }else if(b<24){
   let x=step(16,17.75),q=app.captureAt.point(2,12+4*x);
   const f=s(17.93,19.78),z=mix(4,2.54,f)+.12*s(20.2,23.3);
   const tx=mix(215+(q.x-165)*.34,215,f),ty=mix(323,379,f);
   const tilt=s(22.83,23.98);
   cam=matrix(520-tx*z-477*tilt,970-ty*z+725*tilt,z);
   if(b<19.91){
     textPlate(g,'在轨道上','画一串音符',254,70);
     let [px,py]=cam(q.x,q.y);
     tap(g,px,py,16,'#ffb057');cursor(g,px,py+1,step(18.5,17.8),1.22)
   }else if(b<22.9){
     textPlate(g,'星球经过，','音符响起',242,71);
   }else{
     let [x,y]=cam(387,93);
     cursor(g,x+210*(1-s(23.25,24)),y+180*(1-s(23.25,24)),s(23.2,23.65),1.15)
   }
 }else if(b<32){
   const a=s(24,24.83),d=s(27.6,28.92);
   const pull=s(29.18,29.79);
   let z=mix(2.66,2.27,a);z=mix(z,2.73,d);
   let x=mix(-529,514-215*z,a)-365*d+362*pull,y=mix(687,973-396*z,a)+575*d;
   cam=matrix(x,y,z);
   if(b<24.83){const [cx,cy]=cam(387,93);tap(g,cx,cy,24);cursor(g,cx,cy,1-step(24.21,24.63))}
   if(b>=24.6&&b<28.1){
      textPlate(g,'还能','逐格改旋律',228,72);
      const el=app.document.querySelector('.cells:nth-child(2) button:nth-child(13)');
      const r=el.getBoundingClientRect(),[px,py]=cam(r.x+r.width*.5,r.y+r.height*.5);
      const e=s(24.67,25.48);cursor(g,px+163*(1-e),py-146*(1-e),s(24.6,24.95)*(1-s(25.9,26.46)),1.2);
      tap(g,px,py,25.48);
   }else if(b>=28.1){
     const r=app.document.getElementById('export').getBoundingClientRect(),[x0,y0]=cam(r.x+r.width/2,r.y+r.height/2);
     const f=s(28.17,29);
     tap(g,x0,y0,29);cursor(g,x0-174*(1-f),y0+174*(1-f),s(28,28.4)*(1-s(29.34,29.88)),1.22);
     textPlate(g,'点一下，','导出音乐',254,76)
   }
 }else{
   const f=step(32,40),z=2.80+.15*f;
   cam=matrix(540-215*z,868-407.5*z,z);
   const r=s(32.12,32.8);
   g.save();g.globalAlpha=r;
   word(g,'O R B I T A',510,221+32*(1-r),80,lilac,'latin','center');
   word(g,'星 轨 音 乐 盒',510,312+32*(1-r),39,ivory,'zh','center',500);
   scope(g,506,1394,664,sec,mint,74);
   if(b<36){
     word(g,'你听到的，就是它写的旋律。',511,1502,52,ivory,'zh','center');
   }else{
     word(g,'连这条视频，都是 Codex 剪的。',509,1502,49,ivory,'zh','center');
   }
   g.restore();
 }
}
window.renderFilm=async beat=>{
 b=beat;sec=beat*60/86;
 const g=fg;g.clearRect(0,0,W,H);sky(bg);site.style.visibility='hidden';
 if(b<6)opening(g);else if(b<12)passage(g);else{await app.playFilm(b);showProduct(g)}
 if(b>5.42&&b<6.29||b>11.4&&b<12.4||b>31.3&&b<32.5){
   const mid=b<9?6:b<24?12:32;
   let a=step(mid-.48,mid+.44);
   g.save();g.globalAlpha=.78*Math.sin(PI*a);g.globalCompositeOperation='lighter';
   for(let i=0;i<130;i++){
     let an=4.8*i+.14,dist=(a*a*1400+(i*79)%568),q=dist*(.64-(i%4)*.02);
     line(g,540+Math.cos(an)*q,940+Math.sin(an)*q,540+Math.cos(an)*dist,940+Math.sin(an)*dist,1+(i%4)*.5,i%2?'#d5b9ff99':'#8daaff99')
   }
   g.restore()
 }
 flash(g,6,.56,.56);flash(g,9,.25,.39);flash(g,12,.84,.64);flash(g,32,.74,.72);
 if(b>39.56){g.fillStyle='rgba(5,5,17,'+s(39.56,40)+')';g.fillRect(0,0,W,H)}
};
