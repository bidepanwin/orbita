const {chromium}=require('D:/86151/Codex projects/blog/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core'),path=require('path'),url=require('url'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const dir='work/clip';fs.mkdirSync(dir,{recursive:true});
 const total=336,secs=32*30/86;
 async function group(k){
   const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
   p.on('pageerror',e=>{console.error(e);process.exitCode=1});
   // Use a fixed audio clock to render one frame at a time even on slower CPUs.
   await p.addInitScript(()=>{
     window.requestAnimationFrame=cb=>{window.nextFrame=cb;return 1};
     window.studioTime=100000;
     performance.now=()=>window.studioTime;
   });
   await p.goto(url.pathToFileURL(path.resolve('outputs/ORBITA.html')).href);
   await p.waitForFunction(()=>typeof window.nextFrame==='function',null,{polling:50});
   await p.evaluate(async()=>{await document.fonts.ready;playing=true;playIcon();startAt=0;engine.now=()=>(studioTime-100000)/1000});
   await p.addStyleTag({content:'*{transition:none!important}'});
   for(let i=Math.max(0,k*112-29);i<(k+1)*112;i++){
     await p.evaluate(ms=>{window.studioTime=100000+ms;window.nextFrame(studioTime);document.querySelectorAll('.track').forEach((track,j)=>track.classList.toggle('hit',flashes.some(f=>f.j===j&&studioTime-f.time<215)))},secs*i/total*1000);
     if(i>=k*112)await p.screenshot({type:'jpeg',quality:96,path:dir+'/'+('000'+i).slice(-3)+'.jpg'});
   }
   await p.close();console.log('finished group',k)
 }
 await Promise.all([group(0),group(1),group(2)]);await browser.close();
})().catch(e=>{console.error(e);process.exit(1)})
