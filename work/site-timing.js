let filmStage=0,lastDrag=0,wasSave=false,ringDrawn=false,liveHit=[];
window.initFilm=async()=>{
 await document.fonts.ready;
 const timeouts=new Map();let nonce=10000;
 window.setTimeout=(fn,ms)=>{timeouts.set(++nonce,{fn,when:tick+ms});return nonce};
 window.clearTimeout=id=>timeouts.delete(id);
 window.moveTick=ms=>{
   tick=ms;
   for(const [id,{fn,when}] of timeouts)if(when<=ms){timeouts.delete(id);fn()}
 };
 engine.unlock=async()=>{};engine.now=()=>(tick-100000)/1000;
 engine.note=()=>{};
 song=fresh(0);lang=0;playing=true;startAt=0;playIcon();refresh();textUI();captureAt.draw(tick);
};
window.reportFilm=()=>[song.tracks[2],song.tracks[1][28],seq,focusMode,wasSave];
const dispatchOrbit=(type,s)=>{
 const q=captureAt.point(2,s);
 $('orbit').dispatchEvent(new PointerEvent(type,{clientX:q.x,clientY:q.y,pointerType:'touch',pointerId:1,button:0,isPrimary:true,bubbles:true}));
};
window.playFilm=async b=>{
 const local=Math.max(0,b-12);moveTick(1e5+local*60000/86);beat();
 if(b>=16&&filmStage<1){dispatchOrbit('pointerdown',12);filmStage=1}
 if(b>=16&&filmStage===1){
   const s=12+4*bound((b-16)/1.75,0,1);
   for(let q=lastDrag||12;q<s;q+=.4)dispatchOrbit('pointermove',q);
   dispatchOrbit('pointermove',s);lastDrag=s;
   if(b>=17.75){dispatchOrbit('pointerup',16);filmStage=2}
 }
 if(b>=24&&filmStage<3){$('gridBtn').click();filmStage=3}
 if(b>=25.48&&filmStage<4){
   if(half!==1){half=1;drawGrid()}
   $('roll').children[1].children[12].click();filmStage=4;
 }
 if(b>=29&&filmStage<5){
   // Press the real export control. Capture the result of rendering, keeping downloads local.
   const emit=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){wasSave=this.download.endsWith('.wav')};
   const handler=$('export').onclick;
   await handler();HTMLAnchorElement.prototype.click=emit;filmStage=5;
 }
 if(filmStage===5)$('toast').classList.toggle('show',b>29.55&&b<31.75);
 if(b>=32&&filmStage<6){$('orbitBtn').click();$('focus').click();$('toast').classList.remove('show');filmStage=6}
 if(filmStage===6)$('toast').classList.remove('show');
 await Promise.resolve();
 all('.track').forEach((tr,j)=>tr.classList.toggle('hit',flashes.some(f=>f.j===j&&tick-f.time<224)));
 captureAt.draw(tick);
};
window.shotPlanets=()=>textures;
window.shotData=()=>[song,colors];
