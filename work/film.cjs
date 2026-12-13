const {chromium}=require('D:/86151/Codex projects/blog/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core'),path=require('path'),url=require('url'),fs=require('fs');
const read=s=>fs.readFileSync('work/'+s,'utf8');
const film=read('art.js');
let site=fs.readFileSync('outputs/ORBITA.html','utf8');
const css='<style>*,*::after,*::before{transition:none!important}#shell{height:815px!important}</style>';
const inject='<script>let tick=1e5;window.requestAnimationFrame=cb=>{window.rAF=cb;return 1};performance.now=()=>tick;window.moveTick=t=>tick=t</script>';
const ext=read('site-timing.js');
site=site.replace('</head>',css+inject+'</head>').replace('window.resizeScene=resize;', 'window.captureAt={point,draw,paintRings,halo,flare,resize};window.resizeScene=resize;').replace('Math.min(devicePixelRatio||1,2.25,Math.max(1,2850/w))','3').replace('</body>','<script>'+ext+'</script></body>');
const markup='<!doctype html><html><meta charset="utf-8"><style>@font-face{font-family:g;src:url("grotesk.ttf")}body{margin:0;overflow:hidden;background:#070818}*{position:absolute;top:0;left:0}canvas{width:540px;height:960px}iframe{border:none;transform-origin:0 0;box-shadow:0 0 0 1px #d6d6ff63,0 30px 80px #040414b0,0 0 58px #8e7bff1a;border-radius:27px}</style><body><canvas id="back" width="1080" height="1920"></canvas><iframe id="app" width="430" height="815"></iframe><canvas id="front" width="1080" height="1920"></canvas></body></html>';
fs.writeFileSync('work/stage.html',markup);
const test=process.argv.includes('test'),cover=process.argv.includes('cover');
(async()=>{
 const b=await chromium.launch({headless:true});
 const out='work/'+(test?'bench':'frames');fs.mkdirSync(out,{recursive:true});
 const cut=async (k,fr)=>{
   const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
   p.on('pageerror',e=>{console.error(e);process.exitCode=1});p.on('console',c=>{if(c.type()==='error')console.log('ERR',c.text().slice(0,120))});
   await p.goto(url.pathToFileURL(path.resolve('work/stage.html')).href);
   await p.evaluate(s=>{document.querySelector('iframe').srcdoc=s},site);
   await p.waitForFunction(()=>document.querySelector('iframe').contentWindow.rAF!=null,null,{polling:100});
   await p.addScriptTag({content:film});
   await p.evaluate(data=>setupScene(data),JSON.parse(read('wave.json')));
   for(const i of fr){
     await p.evaluate(v=>renderFilm(v),i/30*86/60);
     await p.screenshot({type:'jpeg',quality:96,path:out+'/'+String(i).padStart(4,'0')+'.jpg'});
   }
   console.log('finished',k,fr.length,await p.evaluate(()=>document.querySelector('iframe').contentWindow.reportFilm()));await p.close();
 };
 let frames=[0,20,47,65,95,118,142,177,200,229,250,264,295,317,341,363,389,421,453,482,504,539,569,603,614,638,660,690,732,779,819,836];
 if(cover)frames=[0,105,747];
 if(process.argv.includes('retake'))await cut(1,Array.from({length:418-312},(_,i)=>312+i));
 else if(test)await cut(0,frames);
 else{
    const split=4;
    await Promise.all(Array.from({length:split},(_,i)=>{
       const a=Math.floor(837*i/split),end=Math.floor(837*(i+1)/split);
       return cut(i,Array.from({length:end-a},(_,j)=>a+j))
    }))
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
