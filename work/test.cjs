const {chromium}=require('D:/86151/Codex projects/blog/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core'),path=require('path'),url=require('url'),assert=require('node:assert/strict'),fs=require('fs');
const uri=url.pathToFileURL(path.resolve('outputs/ORBITA.html')).href;
(async()=>{
 const b=await chromium.launch({headless:true});
 const err=[],network=[];
 const check=async (m=false)=>{
 const p=await b.newPage({viewport:m?{width:390,height:844}:{width:1440,height:900},hasTouch:m,isMobile:m,acceptDownloads:true});
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>err.push(e.message));p.on('console',c=>{if(c.type()==='error')err.push(c.text().slice(0,100))});
 p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 const state=()=>p.evaluate(()=>({playing,seq,focusMode,currentStep,lang,volume,song,step:document.getElementById('stepNum').textContent,events:song.tracks.flatMap(o=>Object.keys(o)).length}));
 const click=sel=>m?p.tap(sel):p.click(sel);
 await p.goto(uri);await p.waitForFunction(()=>typeof window.redraw==='function');await p.waitForTimeout(400);
 const original=(await state()).song;
 assert.equal(original.name,'Lunar Drift');assert.equal((await state()).events,38);
 console.log('initial load',m?'touch':'desktop');
 if(!m){
   const [download]=await Promise.all([p.waitForEvent('download'),click('#export')]);
   await download.saveAs('work/demo.wav');
   const file=fs.readFileSync('work/demo.wav');assert.equal(file.toString('ascii',0,4),'RIFF');assert.equal(file.readUInt32LE(24),44100);assert.equal(file.readUInt16LE(22),2);
   let max=0,energy=0;for(let i=44;i<file.length;i+=2){const n=file.readInt16LE(i);energy+=n*n;max=Math.max(max,Math.abs(n))}
   console.log(download.suggestedFilename(),'bytes:',file.length,'duration:',(file.length-44)/(4*44100),'peak:',max,'rms:',Math.round(Math.sqrt(energy/((file.length-44)/2))));
   assert(max>3000);assert(max<32766);
   await p.mouse.move(814,219);await p.waitForTimeout(60);
   assert((await p.locator('#tip').textContent()).includes('晶铃'));
   await p.mouse.click(814,219);assert.equal((await state()).events,37);
   await p.mouse.click(814,219);assert.equal((await state()).events,38);
   await p.mouse.click(814,219,{button:'right'});await p.click('#popover button:nth-child(3)');assert.equal((await state()).events,38);
   await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');
   assert.deepEqual((await state()).song,original);console.log('orbit edit & pitch passed');
   await p.mouse.move(814,219);await p.mouse.down();await p.mouse.move(910,211,{steps:8});await p.mouse.move(1030,219,{steps:8});await p.mouse.up();
   assert.equal((await state()).events,37);
   await p.mouse.move(814,219);await p.mouse.down();await p.mouse.move(910,211,{steps:8});await p.mouse.move(1030,219,{steps:8});await p.mouse.up();
   console.log('draw count',(await state()).events);assert((await state()).events>=40);
   await click('#undo');await click('#undo');assert.deepEqual((await state()).song,original);
   await p.mouse.click(796,411);
 }else await click('#play');
 await p.waitForFunction(()=>playing&&currentStep>=2);console.log('playing',await p.evaluate(()=>[engine.ctx.state,engine.live.active.size,currentStep]));
 await p.screenshot({path:'work/play'+m+'.png'});
 if(m)await click('#play');else await p.keyboard.press('Space');
 const n=(await state()).currentStep;assert.equal((await state()).playing,false);
 await p.waitForTimeout(380);assert.equal((await state()).currentStep,n);
 await click('#gridBtn');assert.equal((await state()).seq,true);
 assert.equal(await p.locator('.cells button').count(),m?80:160);
 const target='.cells:nth-child(2) button:nth-child(1)';
 await click(target);assert.equal((await state()).events,39);
 await click('#undo');assert.equal((await state()).events,38);
 await click('#redo');assert.equal((await state()).events,39);
 if(m){
  const box=await p.locator(target).boundingBox();
  await p.mouse.move(box.x+6,box.y+10);await p.mouse.down();await p.waitForTimeout(510);await p.mouse.up();
 }else await p.click(target,{button:'right'});
 await click('#popover .notes button:nth-child(3)');assert.equal((await state()).song.tracks[1][0],57);
 if(m){await click('#pens button:nth-child(2)');assert.equal((await state()).currentStep,16);await click('#pens button:nth-child(1)')}
 console.log('grid undo redo and pitch passed');
 await click('#clear');assert.equal((await state()).events,0);await click('#export');assert.match(await p.locator('#toast').textContent(),/没有/);await click('#undo');assert.equal((await state()).events,39);
 await click('#faster');assert.equal((await state()).song.bpm,87);await click('#slower');
 await p.fill('#bpm','200');await p.press('#bpm','Enter');assert.equal((await state()).song.bpm,180);
 await click('#key');await click('.keys button:nth-child(7)');assert.equal((await state()).song.key,6);
 await click('#key');await click('.scale button:first-child');assert.equal((await state()).song.minor,false);
 await click(m?'.track:first-child .instrument':'.track:first-child .ico');assert.equal((await state()).song.muted[0],true);
 await click('#lang');assert.equal((await state()).lang,1);await click('#help');assert.equal(await p.locator('dialog').isVisible(),true);await click('#close');
 await click('#next');assert.equal((await state()).song.id,1);await click('#prev');assert.equal((await state()).song.id,0);
 await click('#pickScore');await click('#popover button:nth-child(3)');assert.equal((await state()).song.id,2);
 await click('#random');assert.notDeepEqual((await state()).song.tracks,original.tracks);
 const data=(await state()).song;await p.reload();await p.waitForTimeout(200);
 assert.deepEqual((await state()).song,data);assert.equal((await state()).lang,1);
 await click('#focus');assert.equal((await state()).focusMode,true);await click('#leave');assert.equal((await state()).focusMode,false);
 if(!m){await click('#sound');assert.equal((await state()).volume,0);await click('#sound');assert.equal((await state()).volume,72)}
 await click('#play');await p.waitForFunction(()=>playing&&currentStep>=1);
 await click('#faster');await click('#next');await click('#random');await click('#gridBtn');
 await p.waitForTimeout(450);assert.equal((await state()).playing,true);
 await p.close();console.log('transport, mix, key, grid, storage, i18n, help, immersive passed');
 }
 await check();await check(true);
 console.log({network,err});assert.deepEqual(err,[]);assert.deepEqual(network,[]);
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)})
