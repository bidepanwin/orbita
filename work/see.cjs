const {chromium}=require('D:/86151/Codex projects/blog/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core'),path=require('path'),url=require('url');
(async()=>{
 const b=await chromium.launch({headless:true});
 const modes=process.argv.slice(2);
 for (const mode of modes) {
 const [size,lang='zh',view='orbit']=mode.split('-'),[width,height]=size.split('x').map(Number);
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1});
 p.setDefaultTimeout(4000);
 p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,200))});
 p.on('pageerror',e=>console.log(e.stack));
 await p.goto(url.pathToFileURL(path.resolve('outputs/ORBITA.html')).href);
 await p.waitForTimeout(300);
 if(lang==='en')await p.click('#lang');
 if(view==='seq')await p.click('#gridBtn');
 if(view==='focus')await p.click('#focus');
 await p.mouse.move(1,1);await p.waitForTimeout(550);
 console.log(mode,await p.title());
 await p.screenshot({path:'work/'+mode+'.png',fullPage:true});
 await p.close()
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)})
