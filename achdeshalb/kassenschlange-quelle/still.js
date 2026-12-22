const {draw}=require('./scene.js');const {createCanvas}=require('@napi-rs/canvas');const fs=require('fs');
const ts=process.argv[3].split(',').map(Number),n=ts.length,co=Math.min(n,+process.argv[4]||6),s=+process.argv[5]||.3;const w=1080*s,h=1920*s;const o=createCanvas(co*w,Math.ceil(n/co)*h),c=o.getContext('2d');
ts.forEach((t,i)=>{c.drawImage(draw(t),(i%co)*w,Math.floor(i/co)*h,w,h);c.fillStyle='#888';c.font='20px OswaldX';c.textAlign='left';c.fillText(t,(i%co)*w+6,Math.floor(i/co)*h+22)});fs.writeFileSync(process.argv[2],o.toBuffer('image/png'));
