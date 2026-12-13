const {chromium}=require('D:/86151/Codex projects/blog/node_modules/.pnpm/playwright-core@1.63.0/node_modules/playwright-core'),path=require('path'),url=require('url'),fs=require('fs');
(async()=>{
const b=await chromium.launch({headless:true});
const p=await b.newPage({viewport:{width:430,height:815}});p.on("pageerror",e=>console.error(e));
await p.goto(url.pathToFileURL(path.resolve('outputs/ORBITA.html')).href);
await p.waitForTimeout(300);
const res=await p.evaluate(async()=>{
 const B=60/86,bgm=[],e=(b,track,pitch,strength)=>bgm.push({time:b*B,track,pitch,strength});
 // An eight-bar edit using the exact instrument bank and pitches from the web app.
 for(const [b,j,n,v] of [[0,3,53,.67],[0,0,38,.49],[0,2,69,.52],[1.5,1,60,.47],[2.5,2,74,.39],[3,1,64,.47],[4,3,62,.6],[4,0,34,.5],[4.5,1,53,.45],[5.5,1,57,.47],[6,1,60,.62],[6,2,69,.42],[7,1,65,.58],[8,0,36,.69],[8,3,52,.74],[8.5,1,57,.8],[9,2,67,.72],[9.5,1,60,.87],[10,1,62,.9],[10.5,1,64,.85],[11,1,67,.86],[11.5,1,69,.88]])e(b,j,n,v);
 const edits=[];
 for(const s of [12,13,14,15,16])if(!song.tracks[2][s]){
   const n=autoPitch(2,s);song.tracks[2][s]=n;edits.push([s,n]);e(16+Math.max(.1,(s-12-.5)/4*1.75),2,n,.48)
 }
 const pluck=autoPitch(1,28);song.tracks[1][28]=pluck;edits.push([28,pluck]);e(25.48,1,pluck,.48);
 for(let i=0;i<48;i++)for(const a of eventsAt(i%32))e(12+i/2,a.track,a.pitch,a.strength);
 // Resolve the last bar on D minor, allowing time for natural releases.
 for(const [b,j,n,v] of [[36,4,36,.78],[36,0,38,.88],[36,3,53,.85],[36,1,57,.89],[36.5,1,60,.78],[37,1,64,.72],[37.5,1,69,.62],[38,2,74,.82],[38,0,38,.53],[38,1,57,.55],[38,3,53,.55]])e(b,j,n,v);
 const wav=await engine.render(bgm.sort((a,b)=>a.time-b.time),40*B+6);
 return {edits,len:bgm.length,data:await new Promise(ok=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.readAsDataURL(wav)})};
});
fs.writeFileSync('work/music.wav',Buffer.from(res.data,'base64'));console.log(res.edits,res.len);
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
