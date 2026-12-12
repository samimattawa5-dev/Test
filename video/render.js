// Usage: node render.js out_dir [fps] [times...]  (times in s => stills only)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const [out,fpsA,...ts]=process.argv.slice(2);const fps=+fpsA||30,DUR=30;
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280},deviceScaleFactor:1.5});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+__dirname+'/scene.html');
 await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>{window.__A=document.getAnimations();window.__A.forEach(a=>a.pause())});
 const times=ts.length?ts.map(Number):[...Array(DUR*fps).keys()].map(i=>i/fps);
 let i=0;
 for(const t of times){
  await p.evaluate(ms=>{for(const a of window.__A)a.currentTime=ms},t*1000);
  await p.screenshot({path:`${out}/f${String(i++).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});
 }
 console.log('frames',i,'errors',errs);await b.close();
})();
