'use strict';
const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)];
const paths={
 orbit:'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11.8" ry="3.2" transform="rotate(-35 12 12)"/>',
 grid:'<rect x="3" y="4" width="5" height="6" rx="1"/><rect x="12" y="4" width="9" height="6" rx="1"/><rect x="3" y="14" width="10" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.3 9.3a2.75 2.75 0 115.4.8c-.5 1.5-2.7 1.6-2.7 3.6M12 17h.01" stroke-width="2"/>',
 globe:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.1" ry="9.4"/><path d="M2.6 12h18.8"/>',
 download:'M12 3v11m-5-5 5 5 5-5M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4',
 down:'M6 9l6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.3-1.3 4.4-3M14 9c1.5-2 2.5-3 4.5-3H21m-3-3 3 3-3 3',
 undo:'M4 10h10a6 6 0 010 12h-3M9 5l-5 5 5 5',redo:'M20 10H10a6 6 0 000 12h3m2-17 5 5-5 5',
 music:'<path d="M9 17.5V6l11-2v11.5M9 10l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 play:'<path d="M6 4.45Q6 2.1 8.05 3.34l12.1 7.55q1.94 1.13 0 2.3L8.05 20.7Q6 22 6 19.6Z" fill="currentColor" stroke="none"/>',
 pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zM14 4h5v16h-5z"/>',
 prev:'<path d="M5 5v14" stroke-width="2.6"/><path d="M19 5 8.5 12 19 19Z" fill="currentColor"/>',
 next:'<path d="M19 5v14" stroke-width="2.6"/><path d="M5 5 15.5 12 5 19Z" fill="currentColor"/>',
 vol:'M3 9h4l5-4.7v15.4L7 15H3ZM16 8.5a5 5 0 010 7M18.8 5.5a9 9 0 010 13',
 muted:'M3 9h4l5-4.7v15.4L7 15H3ZM16 9l6 6m0-6-6 6',
 focus:'M3 9V4a1 1 0 011-1h5m6 0h5a1 1 0 011 1v5m0 6v5a1 1 0 01-1 1h-5M9 21H4a1 1 0 01-1-1v-5',
 leave:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',x:'M5 5l14 14M5 19 19 5',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7'
};
function svg(key){const d=paths[key];return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75" aria-hidden="true">'+(d[0]==='<'?d:'<path d="'+d+'"/>')+'</svg>'}
all('[data-icon]').forEach(e=>e.innerHTML=svg(e.dataset.icon));
const strings={
 orbit:['星轨视图','Orbits'],grid:['音序器','Sequencer'],export:['导出 WAV','Export WAV'],help:['使用指南','Quick guide'],tracks:['音轨','Tracks'],
 shuffle:['随机生成','Remix'],undo:['撤销','Undo'],redo:['重做','Redo'],prev:['上一首预设','Previous preset'],next:['下一首预设','Next preset'],
 play:['播放 · 空格','Play · Space'],pause:['暂停 · 空格','Pause · Space'],slower:['减速','Slower'],faster:['加速','Faster'],
 mute:['静音','Mute'],unmute:['取消静音','Unmute'],focus:['沉浸模式 · F','Immersive view · F'],leave:['退出沉浸模式 · Esc','Exit · Esc'],
 close:['关闭','Close'],clear:['清空','Clear'],minor:['小调','Minor'],major:['大调','Major'],volume:['音量','Volume'],
 hint:['点击或沿轨道拖动编曲，点击亮点移除音符','Click or drag along an orbit to compose · Click a light to remove'],
 touchHint:['轻触轨道添加音符，长按调整音高','Tap an orbit to add a note · Hold to change pitch'],
 gridHint:['点击方格切换音符，右键调整音高或鼓声','Click to toggle · Right-click to choose pitch or drum'],
 mobileGrid:['轻触方格编曲，长按选择音高或鼓声','Tap to edit · Hold to choose pitch or drum'],
 muteHint:['点击乐器试听，点击扬声器静音','Click an instrument to preview or its speaker to mute'],
 soundError:['当前浏览器无法启动音频，请用新版 Chrome 或 Edge 打开','Audio unavailable. Try a recent version of Chrome or Edge.'],
 reset:['还原这首预设','Restore this preset'],timbres:[['贝斯','拨弦','晶铃','氛围','鼓组'],['Bass','Pluck','Bell','Pad','Drums']],
 drums:[['底鼓','边击','军鼓','闭镲','开镲'],['Kick','Rim','Snare','Closed hat','Open hat']],
 empty:['没有可听到的音符，请添加音符或解除静音','No audible notes. Add notes or unmute a track.'],
 ready:['已生成 WAV','WAV ready'],busy:['正在渲染…','Rendering…'],failed:['渲染失败，请使用支持 Web Audio 的浏览器','Export failed. Use a browser with Web Audio support.'],
 resetSong:['已还原预设，可撤销','Preset restored · Undo available'],cleared:['已清空音符，可撤销','Notes cleared · Undo available'],
 changed:['已生成新变奏，可撤销','New variation · Undo available'],off:['已静音','muted'],on:['已开启','enabled'],
 immersive:['点击主星播放或暂停，按 Esc 或点右下角退出','Tap the planet to play or pause · Exit with Esc or the corner button'],
 jump:['跳转到第','Jump to step '],step:['步',''],pitch:['选择音高','Choose pitch'],drop:['移除音符','Remove note']
};
const pitchNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const drum=[36,37,38,42,46], ranges=[[33,48],[53,72],[65,84],[45,65]];
const colors=['#b393ff','#65d7ff','#ffb36b','#ff82b9','#59edcb'];
const clone=obj=>JSON.parse(JSON.stringify(obj)), pad=n=>String(n).padStart(2,'0'), bound=(x,l,h)=>Math.min(h,Math.max(l,x));
const mobile=matchMedia('(max-width:700px),(max-aspect-ratio:9/11)');
let lang=0,volume=72,prevVolume=72,seq=false,focusMode=false,hoverTrack=-1,currentStep=0,half=0;
let playing=false, nextStep=0, nextAt=0, startAt=0, timerId,noticeId, resumeAt=0, lock=false;
const engine=new OrbitAudio(), undoStack=[],redoStack=[];
let song=fresh(0);
function fresh(id){return {...clone(scores[id]),id,muted:[false,false,false,false,false]}}
const storageKey='orbita.studio.r3';
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({song,lang,volume}))}catch{}}
try{
 const saved=JSON.parse(localStorage.getItem(storageKey));
 if(saved && scores[saved.song.id] && saved.song.tracks.length===5 && saved.song.muted.length===5 && saved.song.bpm>=45&&saved.song.bpm<=180){
   song=saved.song;song.name=scores[song.id].name;lang=Number(saved.lang===1);volume=bound(Number(saved.volume),0,100);
 }
}catch{}
const t=k=>strings[k][lang], label=(e,v)=>{e.title=v;e.setAttribute('aria-label',v)};
function alertMsg(v,tm=1900){clearTimeout(noticeId);$('toast').textContent=v;$('toast').classList.add('show');noticeId=setTimeout(()=>$('toast').classList.remove('show'),tm)}
function pitchText(j,p){return j===4?t('drums')[drum.indexOf(p)]:pitchNames[p%12]+(Math.floor(p/12)-1)}
function keyText(s){return pitchNames[s.key]+' '+t(s.minor?'minor':'major')}
function textUI(){
 document.documentElement.lang=lang?'en':'zh-CN';document.title=lang?'ORBITA · Orbital sequencer':'ORBITA · 星轨音乐盒';
 all('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 all('[data-label]').forEach(el=>label(el,t(el.dataset.label)));
 $('lang').querySelector('span').textContent=lang?'中文':'EN';label($('lang'),lang?'切换至中文':'Switch to English');
 label($('orbitBtn'),t('orbit'));label($('gridBtn'),t('grid'));label($('volume'),t('volume'));
 updateSound();hint();playIcon();
}
function hint(){
 $('hintText').textContent=t(seq?(mobile.matches?'mobileGrid':'gridHint'):(mobile.matches?'touchHint':'hint'));
}
function playIcon(){
 $('play').innerHTML='<i>'+svg(playing?'pause':'play')+'</i>';label($('play'),t(playing?'pause':'play'));
}
function updateSound(){
 engine.volume(volume/100);
 $('volume').style.setProperty('--vol',volume+'%');$('volume').value=volume;
 $('sound').innerHTML='<i>'+svg(volume?'vol':'muted')+'</i>';label($('sound'),t(volume?'mute':'unmute'));
}
function refresh(){
 $('pno').textContent='PRESET '+pad(song.id+1);
 $('name').textContent=song.name;$('keyName').textContent=keyText(song);
 $('bpm').value=song.bpm;
 $('slower').disabled=song.bpm<=45;$('faster').disabled=song.bpm>=180;
 $('undo').disabled=!undoStack.length;$('redo').disabled=!redoStack.length;
 $('tracks').innerHTML=song.tracks.map((track,j)=>'<div class="track '+(song.muted[j]?'muted':'')+'" style="--c:'+colors[j]+';--haze:'+colors[j]+'50"><button class="instrument"><span class="orb" style="background-image:url('+textures[j+1].src+')"></span>'+t('timbres')[j]+'</button><button class="ico"><i>'+svg(song.muted[j]?'muted':'vol')+'</i></button></div>').join('');
 all('.track').forEach((row,j)=>{
  let speaker=row.lastElementChild,inst=row.firstElementChild;
  label(speaker,t(song.muted[j]?'unmute':'mute')+' · '+t('timbres')[j]);speaker.onclick=()=>toggleMute(j);
  inst.onclick=()=>mobile.matches?toggleMute(j):preview(j,Object.values(song.tracks[j])[0]||autoPitch(j,0),0,true);
  if(mobile.matches)label(inst,speaker.title);
  else label(inst,(lang?'Preview ':'试听')+t('timbres')[j]);
  row.onpointerenter=e=>{if(e.pointerType==='mouse')hoverTrack=j};
  row.onpointerleave=()=>{hoverTrack=-1};
 });
 $('orbitBtn').setAttribute('aria-pressed',String(!seq));$('gridBtn').setAttribute('aria-pressed',String(seq));
 $('sequence').hidden=!seq;$('shell').classList.toggle('grid',seq);
 if(seq)drawGrid();
 syncStep(currentStep,true);hoverTrack=-1;
 if(window.redraw)window.redraw();
}
function remember(){undoStack.push(clone(song));if(undoStack.length>100)undoStack.shift();redoStack.length=0}
function transact(fn,opts={}){
 const pos=position();remember();fn();persist();
 if(opts.rewind)jump(0);else if(opts.retime)jump(pos);else if(opts.silence)engine.stop();
 refresh();
}
function historyMove(back){
 const [from,to]=back?[undoStack,redoStack]:[redoStack,undoStack];
 if(!from.length)return;const pos=position();to.push(clone(song));song=from.pop();jump(pos);persist();refresh();
}
function changeScore(i){
 closePop();i=(i+scores.length)%scores.length;
 transact(()=>song=fresh(i),{rewind:true});
 if(window.burst)window.burst();
}
function toggleMute(j){
 transact(()=>song.muted[j]=!song.muted[j]);hoverTrack=-1;
 if(song.muted[j])engine.cutTrack(j);
 if(mobile.matches)alertMsg(t('timbres')[j]+' '+t(song.muted[j]?'off':'on'),1100);
}
function setBPM(value){
 value=bound(Math.round(Number(value)||song.bpm),45,180);
 if(song.bpm!==value)transact(()=>song.bpm=value,{retime:true});else $('bpm').value=value;
}
function scale(s){return s.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]}
function available(j,s=song){
 if(j===4)return drum;
 const [lo,hi]=ranges[j], tones=scale(s);
 return Array.from({length:hi-lo+1},(_,i)=>i+lo).filter(p=>tones.includes((p+12-s.key)%12));
}
function changeKey(key,minor){
 if(key===song.key&&minor===song.minor)return;
 transact(()=>{
   const from=scale(song),dest=scale({minor}),move=(key-song.key+18)%12-6;
   song.tracks.slice(0,4).forEach((tr,j)=>{
     for(const step in tr){
       const old=tr[step],degree=from.indexOf((old+12-song.key)%12);
       let p=old+move+(degree<0?0:dest[degree]-from[degree]);
       if(p<ranges[j][0])p+=12;if(p>ranges[j][1])p-=12;
       tr[step]=p;
     }
   });song.key=key;song.minor=minor;
 },{silence:true});
}
function autoPitch(j,s){
 if(j===4)return s%8===0?36:s%4===0?38:s%8===7?46:42;
 const options=available(j),bar=Math.floor(s/8);
 const sample=song.tracks[0][8*bar],degrees=scale(song);
 const deg=sample?degrees.indexOf((sample-song.key+12)%12):[0,5,2,6][bar];
 const chord=[0,2,4,6],which=j===0?0:j===3?1:((s%8+bar+j)%4);
 const pc=(song.key+degrees[(deg+chord[which]+7)%7])%12;
 return options.filter(p=>p%12===pc).sort((a,b)=>Math.abs(a-[39,61,73,55][j])-Math.abs(b-[39,61,73,55][j]))[0]||options[3];
}
function remix(){
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 transact(()=>{
  const degrees=scale(song);
  const prog=pick([[0,5,2,6],[0,3,5,4],[5,3,0,4],[0,6,3,5],[0,2,5,3]]);
  song.tracks=[{},{},{},{},{}];song.muted.fill(false);
  const offsets=pick([[0,3,6],[1,3,5,7],[1,4,6],[0,2,5]]),drumPattern=pick([[0,3,4,6],[0,2,4,7],[0,4,5],[0,1,3,4,6,7]]);
  prog.forEach((deg,b)=>{
   const i=b*8;
   song.tracks[0][i]=available(0).find(p=>(p-song.key+12)%12===degrees[deg]);
   if(Math.random()<.6)song.tracks[0][i+5]=song.tracks[0][i];
   song.tracks[3][i]=autoPitch(3,i);
   offsets.forEach((at,k)=>song.tracks[1][i+at]=autoPitch(1,i+((k*2+b)%8)));
   for(const at of (b%2?[2,6]:[pick([2,6,7])]))song.tracks[2][i+at]=autoPitch(2,i+at);
   drumPattern.forEach(at=>song.tracks[4][i+at]=at===0?36:at===4?pick([37,38]):at===7?46:42);
  });
 },{rewind:true});alertMsg(t('changed'));if(window.burst)window.burst();
}
function edit(j,s,pitch){
 const before=song.tracks[j][s],p=pitch===undefined?(before?0:autoPitch(j,s)):pitch;
 if(before===p)return;
 transact(()=>{if(p)song.tracks[j][s]=p;else delete song.tracks[j][s]});
 if(p&&!song.muted[j])preview(j,p,s);
}
async function preview(j,p,s,force=false){
 try{await engine.unlock();engine.note(j,p,engine.now()+.006,.85);hit(j,s,force)}catch{alertMsg(t('soundError'))}
}
const stepSec=()=>30/song.bpm;
function strength(j,p,s){return j===4?(p===42?.64:p===46?.56:.91):j===3?.75:s%8===0?1:s%4===0?.93:.83}
function eventsAt(s){
 const a=[];song.tracks.forEach((tr,j)=>{const p=tr[s];if(p&&!song.muted[j])a.push({pitch:p,track:j,strength:strength(j,p,s)})});return a;
}
const flashes=[];
function hit(j,s,force=false){
 const time=performance.now();
 flashes.push({j,s,time,force});if(flashes.length>70)flashes.shift();
 const row=$('tracks').children[j];
 if(row){row.classList.add('hit');clearTimeout(row.tid);row.tid=setTimeout(()=>row.classList.remove('hit'),220)}
}
function position(){return playing?Math.max(0,(engine.now()-startAt)/stepSec())%32:resumeAt}
function schedule(){
 const now=engine.now(),dt=stepSec();
 if(nextAt<now-.09){const gap=Math.ceil((now-nextAt)/dt);nextAt+=gap*dt;nextStep=(nextStep+gap)%32}
 while(nextAt<now+.09){
   const s=nextStep;
   for(const n of eventsAt(s))engine.note(n.track,n.pitch,nextAt,n.strength);
   nextAt+=dt;nextStep=(s+1)%32;
 }
}
function jump(v){
 engine.stop();resumeAt=(v+32)%32;
 if(playing){
   const now=engine.now()+.035;startAt=now-resumeAt*stepSec();nextStep=Math.ceil(resumeAt);
   nextAt=startAt+nextStep*stepSec();nextStep%=32;schedule();
 }
 lastVisual=-1;syncStep(Math.floor(resumeAt),true);
}
async function playPause(){
 if(lock)return;
 if(playing){
   resumeAt=position();playing=false;clearInterval(timerId);engine.stop();
 }else{
   lock=true;
   try{await engine.unlock();playing=true;jump(resumeAt);timerId=setInterval(schedule,22)}
   catch{playing=false;alertMsg(t('soundError'))}finally{lock=false}
 }
 playIcon();
}
let lastVisual=-1;
function beat(){
 if(!playing||engine.now()<startAt)return;
 const n=Math.floor((engine.now()-startAt)/stepSec());
 if(n!==lastVisual){
  lastVisual=n;const s=n%32;syncStep(s);
  for(const e of eventsAt(s))hit(e.track,s);
 }
}
function syncStep(s,force=false){
 if(!force&&currentStep===s)return;
 currentStep=s;$('stepNum').textContent=pad(s+1);
 [...$('progress').children].forEach((el,i)=>el.className=i===s?'now':i<s?'past':'');
 if(seq){
  if(playing&&mobile.matches&&half!==Math.floor(s/16)){half=Math.floor(s/16);drawGrid()}
  all('#sequence [data-step]').forEach(el=>el.classList.toggle('now',Number(el.dataset.step)===s));
 }
}
$('progress').innerHTML='<b></b>'.repeat(32);
$('progress').onclick=e=>{const box=$('progress').getBoundingClientRect();jump(bound(Math.floor(32*(e.clientX-box.left)/box.width),0,31))};
function drawGrid(){
 const small=mobile.matches,count=small?16:32,start=small?half*16:0;
 $('pens').innerHTML=small?'<button class="'+(!half?'sel':'')+'">01 – 16</button><button class="'+(half?'sel':'')+'">17 – 32</button>':'';
 [...$('pens').children].forEach((el,k)=>el.onclick=()=>{half=k;jump(k*16);drawGrid()});
 $('ticks').innerHTML='';$('roll').innerHTML='';
 for(let s=start;s<start+count;s++){
  const span=document.createElement('span');span.dataset.step=s;span.textContent=s%2?'·':pad(s+1);
  span.title=t('jump')+(s+1)+t('step');span.onclick=()=>jump(s);
  $('ticks').append(span);
 }
 song.tracks.forEach((tr,j)=>{
  const row=document.createElement('div');row.className='cells'+(song.muted[j]?' muted':'');
  row.style.cssText='--c:'+colors[j]+';--haze:'+colors[j]+'22';
  for(let s=start;s<start+count;s++){
    const b=document.createElement('button'),p=tr[s];b.className=p?'on':'';b.dataset.step=s;
    b.textContent=!p?'':j===4?['K','R','S','H','O'][drum.indexOf(p)]:pitchText(j,p);
    label(b,t('timbres')[j]+' · '+pad(s+1)+(p?' · '+pitchText(j,p):''));
    b.setAttribute('aria-pressed',!!p);row.append(b);
    let hold,held=false;
    b.onpointerdown=e=>{
      if(e.button!==0)return;held=false;
      hold=setTimeout(()=>{held=true;pitchMenu(j,s,e.clientX,e.clientY)},420)
    };
    b.onpointerleave=b.onpointerup=b.onpointercancel=()=>clearTimeout(hold);
    b.oncontextmenu=e=>{e.preventDefault();clearTimeout(hold);held=true;pitchMenu(j,s,e.clientX,e.clientY)};
    b.onclick=e=>{if(!held){edit(j,s);if(!e.detail)$('roll').children[j].children[s-start].focus()}held=false};
  }
  $('roll').append(row);
 });
 all('#sequence [data-step]').forEach(el=>el.classList.toggle('now',Number(el.dataset.step)===currentStep));
}
const pop=$('popover');let anchor=null;
function closePop(){pop.hidden=true;if(anchor)anchor.setAttribute('aria-expanded','false');anchor=null}
function openPop(origin,html,point){
 if(anchor&&origin===anchor){closePop();return false}
 closePop();anchor=origin;pop.innerHTML=html;pop.hidden=false;
 let x,y;
 if(origin){
   origin.setAttribute('aria-expanded','true');const r=origin.getBoundingClientRect();
   x=r.left+(origin===$('key')?r.width/2-pop.offsetWidth/2:0);y=r.bottom+10;
   if(y+pop.offsetHeight>innerHeight-10)y=r.top-pop.offsetHeight-10;
 }else{x=point[0]-pop.offsetWidth/2;y=point[1]+12;if(y+pop.offsetHeight>innerHeight-10)y=point[1]-pop.offsetHeight-12}
 pop.style.left=bound(x,10,innerWidth-pop.offsetWidth-10)+'px';
 pop.style.top=bound(y+scrollY,10,$('shell').offsetHeight-pop.offsetHeight-10)+'px';
 return true;
}
function scoreMenu(){
 if(!openPop($('pickScore'),scores.map((s,i)=>'<button class="'+(i===song.id?'sel':'')+'">'+s.name+'<span>'+keyText(s)+' · '+s.bpm+'</span></button>').join('')+'<button>'+t('reset')+'<i>'+svg('undo')+'</i></button>'))return;
 [...pop.children].forEach((el,i)=>el.onclick=()=>{if(i===scores.length){changeScore(song.id);alertMsg(t('resetSong'))}else if(song.id!==i)changeScore(i);else closePop()});
}
function pitchMenu(j,s,x,y){
 const pitches=available(j),p=song.tracks[j][s];
 openPop(null,'<div class="notes">'+pitches.map(q=>'<button class="'+(p===q?'sel':'')+'">'+pitchText(j,q)+'</button>').join('')+'</div>'+(p?'<button>'+t('drop')+'<i>'+svg('trash')+'</i></button>':''),[x,y]);
 all('#popover button').forEach((b,i)=>b.onclick=()=>{closePop();const q=pitches[i]||0;if(q===p)preview(j,p,s);else edit(j,s,q)});
}
function keyMenu(){
 if(!openPop($('key'),'<div class="keys">'+pitchNames.map((k,i)=>'<button class="'+(i===song.key?'sel':'')+'">'+k+'</button>').join('')+'</div><div class="scale"><button class="'+(song.minor?'':'sel')+'">'+t('major')+'</button><button class="'+(song.minor?'sel':'')+'">'+t('minor')+'</button></div>'))return;
 all('#popover button').forEach((b,i)=>b.onclick=()=>{changeKey(i<12?i:song.key,i<12?song.minor:i===13);closePop()});
}
document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!anchor?.contains(e.target)){closePop();if(e.target===$('orbit'))e.preventDefault()}});
function view(grid){
 seq=grid;half=Math.floor(currentStep/16);hint();refresh();closePop();
}
function immersive(value){
 if(value&&seq)view(false);
 closePop();focusMode=value;$('shell').classList.toggle('immersive',value);
 if(value)alertMsg(t('immersive'),2700);else $('toast').classList.remove('show');
 if(window.resizeScene)window.resizeScene();
}
async function download(){
 const events=[],dt=stepSec(),btn=$('export'),name=song.name+' - '+song.bpm+' BPM';
 for(let s=0;s<32;s++)for(const n of eventsAt(s))events.push({...n,time:s*dt});
 if(!events.length||!volume){alertMsg(t('empty'));return}
 btn.disabled=true;btn.querySelector('span').textContent=t('busy');alertMsg(t('busy'),8000);
 try{
   const file=await engine.render(events,dt*32);
   const a=document.createElement('a');a.download='ORBITA - '+name+'.wav';a.href=URL.createObjectURL(file);document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);alertMsg(t('ready')+' · '+(32*dt).toFixed(1)+' s');
 }catch{alertMsg(t('failed'))}
 finally{btn.disabled=false;btn.querySelector('span').textContent=t('export')}
}
function help(){
 $('dialogTitle').textContent=t('help');
 $('dialogContent').innerHTML=lang?
 '<p><strong>Five orbits, one loop.</strong> Press play or click the central planet. Each small planet travels its own orbit and triggers the glowing notes it reaches. A revolution lasts four bars.</p><p><strong>Write a melody.</strong> Click an orbit or a sequencer cell to add or remove a note. Right-click or hold to choose a pitch or drum. Each step is an eighth note.</p><p><strong>Make a mix.</strong> Set the tempo from 45 to 180 BPM. Use the speakers to mute tracks. On mobile, tap a track name. Edits are saved in this browser when storage is available. Switching presets loads the original score. Undo brings back your edits.</p><p><strong>Export WAV</strong> saves one stereo loop with the current mix.</p><p><kbd>Space</kbd> Play &nbsp; <kbd>F</kbd> Focus &nbsp; <kbd>Ctrl Z</kbd> Undo</p>':
 '<p><strong>五条星轨，四小节循环。</strong> 点击播放键或中央主星。每颗小行星经过同色亮点时就会奏响一个音符，绕一圈正好是 32 个八分音符。</p><p><strong>写旋律。</strong> 点击轨道或音序器方格添加、移除音符。右键或长按可选择音高或鼓声。点击调性切换大小调，速度可调至 45–180 BPM。</p><p><strong>混音。</strong> 点击乐器名试听，点扬声器静音。手机上直接点乐器名开关声轨。浏览器允许时会自动保存当前编曲。切换预设会加载原曲，撤销可找回上次编辑。</p><p><strong>导出 WAV</strong> 会按当前音量和静音设置保存一圈立体声音乐。</p><p><kbd>空格</kbd> 播放 &nbsp; <kbd>F</kbd> 沉浸 &nbsp; <kbd>Ctrl Z</kbd> 撤销</p>';
 $('dialog').showModal();
}
function bind(id,fn){$(id).onclick=fn}
bind('help',help);bind('close',()=>$('dialog').close());
$('dialog').onclick=e=>{if(e.target===$('dialog')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)e.target.close()}};
bind('lang',()=>{lang=1-lang;textUI();refresh();persist()});bind('play',playPause);bind('export',download);
bind('orbitBtn',()=>view(false));bind('gridBtn',()=>view(true));
bind('prev',()=>changeScore(song.id-1));bind('next',()=>changeScore(song.id+1));bind('pickScore',scoreMenu);bind('key',keyMenu);
bind('random',remix);bind('redo',()=>historyMove(false));bind('undo',()=>historyMove(true));
bind('clear',()=>{transact(()=>song.tracks=[{},{},{},{},{}],{rewind:true});alertMsg(t('cleared'))});
bind('slower',()=>setBPM(song.bpm-1));bind('faster',()=>setBPM(song.bpm+1));
$('bpm').onfocus=e=>e.target.select();
$('bpm').onblur=e=>setBPM(e.target.value.trim());
$('bpm').onkeydown=e=>{if(e.key==='Enter')e.target.blur();if(e.key==='Escape'){e.target.value=song.bpm;e.target.blur()}};
$('volume').oninput=e=>{volume=+e.target.value;updateSound();persist()};
bind('sound',()=>{if(volume){prevVolume=volume;volume=0}else volume=prevVolume;updateSound();persist()});
bind('focus',()=>immersive(true));bind('leave',()=>immersive(false));
document.addEventListener('keydown',e=>{
 if($('dialog').open||e.target===$('bpm'))return;
 const key=e.key.toLowerCase();
 if(key==='escape'){if(!pop.hidden)closePop();else if(focusMode)immersive(false);return}
 if(e.ctrlKey||e.metaKey){
  if(key==='z'||key==='y'){e.preventDefault();closePop();historyMove(key==='z'&&!e.shiftKey)}
  return;
 }
 if(e.code==='Space'&&!e.repeat){e.preventDefault();closePop();playPause()}
 if(key==='f'&&!e.repeat)immersive(!focusMode);
 if(key==='?'&&!focusMode)help();
});
mobile.addEventListener('change',()=>{hint();half=Math.floor(currentStep/16);refresh()});
window.addEventListener('resize',closePop);
textUI();refresh();
