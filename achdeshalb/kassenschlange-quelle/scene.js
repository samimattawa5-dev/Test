// AchDeshalb! #2 Kassenschlange – deterministic renderer (time in s -> frame)
const { createCanvas, GlobalFonts, Path2D } = require('@napi-rs/canvas');
const F = __dirname + '/node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'oswald/files/oswald-latin-600-normal.woff2', 'OswaldX');
GlobalFonts.registerFromPath(F + 'dm-sans/files/dm-sans-latin-700-normal.woff2', 'DMX');
const W = 1080, H = 1920, DUR = 36.4;
const C = { bg:'#041122', road:'#23384d', yellow:'#fecb36', red:'#ff655d', teal:'#4fe0cb', white:'#f4f5eb', line:'#9fb2bf', lamp:'#bfe9f5' };
const cols = ['#ee6f49','#e3ecf3','#ffe8cc','#a9b4de','#3fa9a1','#4a8fc0'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,u)=>a+(b-a)*u;
const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
const eio=u=>{u=clamp(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2};
const back=u=>{u=clamp(u);const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
const seg=(t,a,b)=>clamp((t-a)/(b-a));
function mix(a,b,u){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],clamp(u))).toString(16).padStart(2,'0')).join('')}
function rgba(h,a){return `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function rnd(i){const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)}

// ---------- sprites (hi-res, cached) ----------
const SP=3, SW=150, SH=230;
const cache={};
function sprite(color){
  if(cache[color])return cache[color];
  const cv=createCanvas(SW*SP,SH*SP),c=cv.getContext('2d');c.scale(SP,SP);c.translate(SW/2,SH/2);
  const dark=mix(color,'#0a1626',.45), light=mix(color,'#ffffff',.35), hero=color===C.yellow;
  // shadow
  c.save();c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=14*SP;c.shadowOffsetY=6*SP;c.fillStyle='#0b1827';
  c.beginPath();c.moveTo(-27,-82);c.lineTo(27,-82);c.lineTo(35,22);c.lineTo(-35,22);c.closePath();c.fill();
  c.beginPath();c.ellipse(0,62,37,20,0,0,7);c.fill();c.restore();
  // wheels
  c.fillStyle='#0a1420';[[-31,-70],[31,-70],[-36,12],[36,12]].forEach(([x,y])=>{rr(c,x-4,y-9,8,18,3);c.fill()});
  // basket body
  const g=c.createLinearGradient(-35,0,35,0);g.addColorStop(0,'#1a2c3f');g.addColorStop(.5,'#2b435a');g.addColorStop(1,'#1a2c3f');
  const basket=()=>{c.beginPath();c.moveTo(-22,-86);c.lineTo(22,-86);c.quadraticCurveTo(28,-86,28.6,-80);c.lineTo(35,16);c.quadraticCurveTo(35.5,22,29,22);c.lineTo(-29,22);c.quadraticCurveTo(-35.5,22,-35,16);c.lineTo(-28.6,-80);c.quadraticCurveTo(-28,-86,-22,-86);c.closePath()};
  basket();c.fillStyle=g;c.fill();
  // groceries
  c.save();basket();c.clip();
  const it=(x,y,w,h,r,f)=>{c.save();c.translate(x,y);c.rotate(r);c.fillStyle='rgba(0,0,0,.35)';rr(c,-w/2+1.5,-h/2+2.5,w,h,4);c.fill();c.fillStyle=f;rr(c,-w/2,-h/2,w,h,4);c.fill();c.fillStyle='rgba(255,255,255,.22)';rr(c,-w/2+2.5,-h/2+2.5,w-5,h*.28,2);c.fill();c.restore()};
  it(-10,-63,24,27,.12,color);it(14,-60,19,32,-.14,light);it(-13,-28,22,34,-.1,dark);it(12,-24,27,25,.16,color);
  it(-8,5,30,19,.05,light);it(19,4,15,21,-.1,mix(color,'#0a1626',.25));
  c.fillStyle='#5fb07a';c.beginPath();c.arc(4,-44,8,0,7);c.fill();c.fillStyle='#83cf98';c.beginPath();c.arc(2,-46,3.6,0,7);c.fill();
  // wire
  c.strokeStyle='rgba(220,235,245,.26)';c.lineWidth=1.1;
  for(let y=-76;y<20;y+=13){c.beginPath();c.moveTo(-40,y);c.lineTo(40,y);c.stroke()}
  for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*7.6,-90);c.lineTo(i*10,24);c.stroke()}
  c.restore();
  basket();c.strokeStyle=color;c.lineWidth=4.2;c.stroke();basket();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.2;c.stroke();
  // handle
  c.strokeStyle='#8fa3b3';c.lineWidth=3.4;c.beginPath();c.moveTo(-28,22);c.lineTo(-30,37);c.moveTo(28,22);c.lineTo(30,37);c.stroke();
  // person: arms, shoulders, head
  c.lineCap='round';c.strokeStyle=dark;c.lineWidth=11;c.beginPath();c.moveTo(-29,60);c.lineTo(-22,40);c.moveTo(29,60);c.lineTo(22,40);c.stroke();
  c.strokeStyle=color;c.lineWidth=6.5;c.beginPath();c.moveTo(-34,37);c.lineTo(34,37);c.stroke();
  c.fillStyle='#f0c6a4';[-20,20].forEach(x=>{c.beginPath();c.arc(x,38,5.6,0,7);c.fill()});
  const sg=c.createLinearGradient(0,44,0,82);sg.addColorStop(0,light);sg.addColorStop(.45,color);sg.addColorStop(1,dark);
  c.fillStyle=sg;c.beginPath();c.ellipse(0,63,37,18.5,0,0,7);c.fill();
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.arc(0,64,18,0,7);c.fill();
  const hair=hero?'#5b3a22':['#3a2a22','#6b4526','#2a2a33','#8a5a30','#1f1f28','#53372a'][Math.max(0,cols.indexOf(color))];
  c.fillStyle=hair;c.beginPath();c.arc(0,61,16.5,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.arc(-4,56,8.5,0,7);c.fill();
  c.fillStyle='#f0c6a4';c.beginPath();c.ellipse(0,46.5,6,3.6,0,0,7);c.fill();
  return cache[color]=cv;
}
function cart(c,x,y,s,color,ang=0,alpha=1,glow=null,ga=0){
  if(alpha<=.01)return;
  if(glow&&ga>.01){const r=125*s,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(glow,.5*ga*alpha));g.addColorStop(1,rgba(glow,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(ang);c.scale(s,s);c.drawImage(sprite(color),-SW/2,-SH/2,SW,SH);c.restore();
}
function ring(c,x,y,r,col,t,a=1,lw=5){
  c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=lw*.62;
  const b=t*1.5;[0,Math.PI].forEach(o=>{c.beginPath();c.arc(x,y,r+lw*2,b+o,b+o+1.05);c.stroke()});c.restore();
}
// ---------- text ----------
function fit(c,txt,font,size,max){c.font=`${size}px ${font}`;const w=c.measureText(txt).width;if(w>max){size*=max/w;c.font=`${size}px ${font}`}return size}
function txt(c,s,x,y,col,al='center'){c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y)}
function shadowed(c,fn){c.save();c.shadowColor='rgba(2,8,18,.95)';c.shadowBlur=16;c.shadowOffsetY=4;fn();c.restore()}

// ---------- world ----------
const LX=[165,415,665,915], LW=172, Y0=575, GAP=196;
const slotY=i=>Y0+i*GAP;
let bgc;
function background(c){
  if(!bgc){bgc=createCanvas(W,H);const b=bgc.getContext('2d');b.fillStyle=C.bg;b.fillRect(0,0,W,H);
    const g=b.createRadialGradient(540,900,60,540,900,820);g.addColorStop(0,'#10283d');g.addColorStop(.6,'#0b2136');g.addColorStop(1,C.bg);b.fillStyle=g;b.fillRect(0,0,W,H);
    b.strokeStyle='rgba(80,140,160,.13)';b.lineWidth=1;for(let x=60;x<W;x+=80){b.beginPath();b.moveTo(x,0);b.lineTo(x,H);b.stroke()}for(let y=20;y<H;y+=80){b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke()}
    for(let i=0;i<110;i++){b.fillStyle=`rgba(140,200,215,${.12+.3*rnd(i)})`;b.fillRect(rnd(i+300)*W,rnd(i+600)*H,2.4,2.4)}}
  c.drawImage(bgc,0,0);
}
let mask;
function edges(c){
  if(!mask){mask=createCanvas(W,H);const m=mask.getContext('2d');
    let g=m.createLinearGradient(0,0,0,H);[[0,1],[.165,1],[.205,.86],[.262,0],[.66,0],[.735,.78],[.79,.97],[1,1]].forEach(([p,a])=>g.addColorStop(p,rgba(C.bg,a)));m.fillStyle=g;m.fillRect(0,0,W,H)}
  c.drawImage(mask,0,0);
}
function lamp(c,x,y,col,a){const g=c.createRadialGradient(x,y,0,x,y,62);g.addColorStop(0,rgba(col,.5*a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-62,y-62,124,124);c.fillStyle=col;rr(c,x-8,y-14,16,28,6);c.fill();c.fillStyle='#fff';rr(c,x-3,y-6,6,12,2);c.fill()}
// checkout counter to the right of a lane: belt, goods, cashier
function counter(c,x,t,run,col,a=1,y=470,h=250){
  c.save();c.globalAlpha*=a;const w=50;
  c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=16;c.fillStyle='#0c1b2c';rr(c,x-w/2,y,w,h,10);c.fill();c.restore();
  c.fillStyle='#33495e';rr(c,x-w/2,y,w,h,10);c.fill();c.fillStyle='#101f30';rr(c,x-w/2+7,y+78,w-14,h-86,6);c.fill();
  c.save();rr(c,x-w/2+7,y+78,w-14,h-86,6);c.clip();c.strokeStyle='rgba(150,180,200,.22)';c.lineWidth=2;
  for(let k=0;k<14;k++){const yy=y+78+((k*16-run*60)%224+224)%224;c.beginPath();c.moveTo(x-20,yy);c.lineTo(x+20,yy);c.stroke()}
  for(let k=0;k<4;k++){const yy=y+70+((k*56-run*60)%224+224)%224;c.fillStyle=cols[(k*2+Math.round(x))%6];rr(c,x-9+(k%2)*4,yy,15,20,4);c.fill();c.fillStyle='rgba(255,255,255,.25)';rr(c,x-7+(k%2)*4,yy+2,11,5,2);c.fill()}
  c.restore();
  // scanner + cashier
  c.fillStyle='#0b1827';rr(c,x-18,y+46,36,24,5);c.fill();c.fillStyle=rgba('#ff4b45',.55+.4*Math.sin(t*7+x));c.fillRect(x-13,y+57,26,2.6);
  c.fillStyle='#1f7f78';c.beginPath();c.ellipse(x,y+22,24,13,0,0,7);c.fill();c.fillStyle='#4b3022';c.beginPath();c.arc(x,y+20,11.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(x-3,y+17,5.5,0,7);c.fill();
  c.restore();
}
function lane(c,x,top,bot,tint,ta,a=1){
  c.save();c.globalAlpha*=a;c.fillStyle='rgba(6,14,26,.75)';c.fillRect(x-LW/2-10,top,LW+20,bot-top);
  c.fillStyle='#22364a';c.fillRect(x-LW/2,top,LW,bot-top);
  if(tint&&ta>0){c.fillStyle=rgba(tint,.2*ta);c.fillRect(x-LW/2,top,LW,bot-top)}
  c.fillStyle=ta>.02&&tint?mix(C.line,tint,ta):C.line;c.fillRect(x-LW/2,top,4.5,bot-top);c.fillRect(x+LW/2-4.5,top,4.5,bot-top);
  c.fillStyle=C.yellow;for(let y=640;y<bot;y+=320){c.fillRect(x-LW/2,y,4.5,64);c.fillRect(x+LW/2-4.5,y,4.5,64)}
  c.restore();
}
function plate(c,x,y,label,col,a=1,s=1){ // number sign above a lane
  c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(s,s);c.font='34px OswaldX';const w=Math.max(54,c.measureText(label).width+34);
  c.fillStyle='rgba(5,17,34,.94)';rr(c,-w/2,-27,w,54,14);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();txt(c,label,0,12.5,col);c.restore();
}
// queue position of cart k after service events ev
function qpos(k,ev,t){let p=k;ev.forEach((e,j)=>{if(k>=j){p-=eio((t-e-.075*(k-j))/.62)}else p-=eio((t-e+.35)/.62)});return p}
const laneCol=(l,k)=>cols[([0,2,4,1,3][l%5]+k*5)%6];
function posY(p){return p>=0?slotY(p):Y0+p*GAP*1.5}
function drawLanes(c,t,o){ // o:{ev,tint,ta,label,lcol,hero,heroIdx,dim,n}
  for(let l=0;l<4;l++){const L=o.l[l];lane(c,LX[l],250,1700,L.tint,L.ta||0,1)}
  for(let l=0;l<4;l++){const L=o.l[l];let run=0;L.ev.forEach(e=>run+=1.1*eio((t-e)/.8));
    counter(c,LX[l]+LW/2+(l<3?39:36),t,run+.0*t,null);}
  for(let l=0;l<4;l++){const L=o.l[l];
    for(let k=0;k<(L.n||4);k++){const p=qpos(k,L.ev,t),y=posY(p),h=l===1&&k===o.heroIdx;if(h&&o.heroAt){continue}
      const a=(p<-.35?clamp(1-(-p-.35)*2.4):1);
      cart(c,LX[l],y,1,h?C.yellow:laneCol(l,k),0,a*(L.a??1),L.tint,(L.ta||0)*(L.glow??0));}
  }
}
const heroY=(o,t)=>posY(qpos(o.heroIdx,o.l[1].ev,t));
function camera(c,cx,cy,s,fn){c.save();c.translate(540,900);c.scale(s,s);c.translate(-cx,-cy);fn();c.restore()}

// ---------- snake (single queue) ----------
const SN=(()=>{const pts=[];const R=92,push=(x,y)=>pts.push([x,y]);
  // from queue head backwards
  for(let y=905;y<=1010-R;y+=2)push(540,y);
  const arc=(cx,cy,a0,a1)=>{const n=Math.ceil(Math.abs(a1-a0)*R/2);for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);push(cx+R*Math.cos(a),cy+R*Math.sin(a))}};
  push(540,918);
  arc(540+R,918,Math.PI,Math.PI/2);            // turn right
  for(let x=540+R;x<=850;x+=2)push(x,918+R);
  arc(850,918+2*R,-Math.PI/2,Math.PI/2);
  for(let x=850;x>=230;x-=2)push(x,918+3*R);
  arc(230,918+4*R,-Math.PI/2,-Math.PI*1.5);
  for(let x=230;x<=1300;x+=2)push(x,918+5*R);
  let d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return {pts,d,len:d[d.length-1]}})();
function snAt(s){s=clamp(s,0,SN.len-1);let lo=0,hi=SN.d.length-1;while(hi-lo>1){const m=(lo+hi)>>1;SN.d[m]<=s?lo=m:hi=m}
  const span=SN.d[hi]-SN.d[lo]||1,u=(s-SN.d[lo])/span,a=SN.pts[lo],b=SN.pts[hi];return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)]}
function snPose(s){const [x,y]=snAt(s),f=snAt(Math.max(0,s-22)),b=snAt(s+22);return {x,y,a:Math.atan2(f[1]-b[1],f[0]-b[0])+Math.PI/2}}
let snc;
function snake(o,u,a){ if(u<=0||a<=0)return;snc=snc||createCanvas(W,H);const c=snc.getContext('2d');c.clearRect(0,0,W,H);c.save();c.lineCap='butt';c.lineJoin='round';
  const n=Math.max(2,Math.floor(SN.pts.length*u));const P=()=>{c.beginPath();c.moveTo(...SN.pts[0]);for(let i=1;i<n;i+=1)c.lineTo(...SN.pts[i])};
  P();c.strokeStyle='rgba(4,11,22,.9)';c.lineWidth=164;c.stroke();P();c.strokeStyle=C.teal;c.lineWidth=148;c.stroke();P();c.strokeStyle='#22384b';c.lineWidth=139;c.stroke();c.restore();o.save();o.globalAlpha*=a;o.drawImage(snc,0,0);o.restore()}

// ---------- timeline ----------
const T={links:3.44,rechts:4.8,nur:6.16,pech:7.44,mathe:9.04,vier:10.3,gleich:11.5,nurEine:13.2,drei:15.15,und:19.1,verg:20.72,loes:22.45,eine:23.45,wer:25.6,ploetz:28.16,cta:30.8,ach:32.6,folg:34.0};
const HEAD=[
 [0,T.links-.1,'IMMER DAS GLEICHE ...','FALSCHE KASSE?',C.yellow],
 [T.links-.1,T.nur,'NEBENAN','GEHT\u2019S WEITER',C.teal],
 [T.nur,T.pech,'UND BEI DIR?','NICHTS.',C.red],
 [T.pech,T.mathe,'IST DAS EINFACH','PECH?',C.red],
 [T.mathe,T.vier,'KEIN PECH','DAS IST MATHE',C.yellow],
 [T.vier,T.nurEine,'01   /   DIE AUSGANGSLAGE','4 KASSEN, GLEICH LANG',C.yellow],
 [T.nurEine,T.drei,'01   /   DIE CHANCE','NUR 1 VON 4',C.teal],
 [T.drei,T.und,'02   /   DAS HEISST','3 VON 4 MAL FALSCH',C.red],
 [T.und,T.verg,'03   /   UND DEIN KOPF?','DU ÜBERHOLST',C.teal],
 [T.verg,T.loes,'03   /   DEIN KOPF','MERKT SICH NUR PECH',C.red],
 [T.loes,T.wer,'DIE LÖSUNG','EINE SCHLANGE',C.teal],
 [T.wer,T.ploetz,'DIE LÖSUNG','NÄCHSTE FREIE KASSE',C.teal],
 [T.ploetz,T.cta,'FALSCHE SCHLANGE?','GIBT\u2019S NICHT MEHR',C.yellow],
];
const Y=C.yellow,R=C.red,G=C.teal;
const CAP=[[0,1.18,'DIESER GELBE','WAGEN',Y],[1.18,2.1,'STEHT GLEICH','IN DER',Y],[2.1,3.4,'FALSCHEN','SCHLANGE.',R],
 [3.42,4.76,'LINKS GEHT\u2019S','WEITER.',G],[4.78,6.12,'RECHTS GEHT\u2019S','WEITER.',G],[6.14,7.4,'NUR HIER','NICHT.',R],
 [7.42,9.0,'UND DAS IST KEIN','PECH.',R],[9.02,10.4,'DAS IST','MATHE!',Y],[10.46,11.5,'VIER','KASSEN,',Y],[11.52,13.16,'VIER GLEICH LANGE','SCHLANGEN.',Y],
 [13.18,14.1,'ABER NUR','EINE',G],[14.1,15.16,'IST DIE','SCHNELLSTE.',G],[15.18,16.6,'IN DREI VON VIER','FÄLLEN',R],[16.62,17.72,'IST ALSO EINE','ANDERE',R],[17.74,19.1,'SCHNELLER ALS','DEINE.',R],
 [19.16,20.68,'UND WENN DU MAL','ÜBERHOLST?',G],[20.7,22.4,'DAS VERGISST DU','SOFORT.',R],[22.46,23.46,'DIE','LÖSUNG:',G],[23.5,24.2,'EINE','SCHLANGE',G],[24.2,25.56,'FÜR ALLE','KASSEN.',G],
 [25.58,26.58,'WER VORNE','STEHT,',Y],[26.58,28.12,'GEHT ZUR NÄCHSTEN','FREIEN.',G],[28.14,29.22,'UND PLÖTZLICH GIBT ES','KEINE',Y],[29.22,30.8,'FALSCHE SCHLANGE','MEHR.',Y],
 [30.86,31.66,'UND WENN DU','GERADE',Y],[31.66,32.6,'GEDACHT','HAST:',Y],[32.62,34.02,'ACH,','DESHALB!',Y],[34.04,DUR,'DANN FOLG','UNS.',Y]];
function headline(c,t){const h=HEAD.find(h=>t>=h[0]&&t<h[1]);if(!h)return;const same=HEAD.indexOf(h)>0&&HEAD[HEAD.indexOf(h)-1][2]===h[2];
  const u=h[0]===0?1:back((t-h[0])/.28),a=h[0]===0?1:clamp((t-h[0])/.12);
  shadowed(c,()=>{c.save();c.globalAlpha=same?1:a;fit(c,h[2],'OswaldX',50,820);txt(c,h[2],540,245,C.white);c.restore();
   c.save();c.globalAlpha=a;c.translate(540,330);c.scale(lerp(.86,1,u),lerp(.86,1,u));fit(c,h[3],'OswaldX',94,860);txt(c,h[3],0,38,h[4]);c.restore()})}
function caption(c,t){const k=CAP.find(k=>t>=k[0]&&t<k[1]);if(!k)return;const full=k[2]+' '+k[3];const u=k[0]===0?1:clamp((t-k[0])/.13);
  shadowed(c,()=>{c.save();c.globalAlpha=k[0]===0?1:lerp(.25,1,u);c.translate(540,1500);const s=lerp(.93,1,back(u));c.scale(s,s);fit(c,full,'OswaldX',82,880);
   const w=c.measureText(full).width,w1=c.measureText(k[2]+' ').width;txt(c,k[2],-w/2,0,C.white,'left');txt(c,k[3],-w/2+w1,0,k[4],'left');c.restore()})}

function sceneA(c,t){ // 0 .. 10.3: hook, neighbours move, zoom
  const z=eio(seg(t,T.pech-.1,T.pech+.9)), s0=1.0, cs=lerp(s0,1.62,z);
  const fast=(a)=>a;
  const evL=[3.62,4.35,7.6,8.5,9.4], evR=[4.98,5.6,7.9,8.8,9.7], evR2=[5.15,6.0,7.5,8.9];
  const gl=(on,off)=>ease(seg(t,on,on+.25))*(1-ease(seg(t,off,off+.4)));
  const lG=gl(3.5,6.2),rG=gl(4.85,6.2),st=ease(seg(t,6.16,6.4))*(1-.55*ease(seg(t,9,9.4)));
  const o={heroIdx:3,heroAt:1,l:[{ev:evL,tint:G,ta:lG,glow:.5,n:10},{ev:[],tint:R,ta:st,glow:.45,n:4},{ev:evR,tint:G,ta:rG,glow:.5,n:10},{ev:evR2,tint:G,ta:rG,glow:.5,n:10}]};
  // hero drives in
  const u=eio(seg(t,-.35,2.5)),hx=lerp(560,LX[1],ease(seg(u,.05,.8))),hy=lerp(1330,slotY(3),u),ha=-Math.sin(clamp(seg(u,.05,.8))*Math.PI)*.42;
  camera(c,lerp(540,LX[1],z),lerp(900,slotY(2.35),z),cs,()=>{drawLanes(c,t,o);
    const rc=t<2.1?Y:mix(Y,R,ease(seg(t,2.1,2.4))*(1-ease(seg(t,T.mathe,T.mathe+.3))));
    cart(c,hx,hy,1,Y,ha,1,R,.55*ease(seg(t,6.16,6.4))*(1-ease(seg(t,T.mathe,T.mathe+.3))));ring(c,hx,hy-4,112+4*Math.sin(t*5),rc,t,1,4.6);
    // up arrows on moving lanes
    [[0,lG],[2,rG],[3,rG]].forEach(([l,a])=>{if(a>.01)plate(c,LX[l],452,'LOS',G,a,lerp(.7,1,back(a)))});
    const sa=ease(seg(t,6.16,6.36));if(sa>0)plate(c,LX[1],452,'STOPP',R,sa,lerp(.7,1,back(sa)));
  });
}
const LANE4=[[14.05],[14.62],[13.42,13.92,14.42],[14.35]];
function sceneB(c,t){ // 10.3 .. 15.15: 4 equal lanes, race
  const win=ease(seg(t,14.1,14.4)),z=1;
  const o={heroIdx:3,heroAt:1,l:[0,1,2,3].map(l=>({ev:LANE4[l],n:4,tint:l===2?G:null,ta:l===2?win:0,glow:.5}))};
  camera(c,540,900,1,()=>{drawLanes(c,t,o);const hy=heroY(o,t);cart(c,LX[1],hy,1,Y);ring(c,LX[1],hy-4,112,Y,t,1,4.6);
    for(let l=0;l<4;l++){const a=back(seg(t,10.44+l*.17,10.72+l*.17));const w=l===2?win:0;if(a>0.01)plate(c,LX[l],452,l===2&&t>14.1?'SCHNELLSTE':'KASSE '+(l+1),w>0?mix(Y,G,w):Y,clamp(a),lerp(.5,1,a))}
    const q=eio(seg(t,11.55,12.2))*(1-ease(seg(t,13.2,13.45)));if(q>0){ // equal-length brackets
      c.save();c.globalAlpha=q;c.strokeStyle=Y;c.lineWidth=5;c.setLineDash([18,12]);c.beginPath();c.moveTo(60,slotY(3)+98);c.lineTo(60+960*eio(seg(t,11.55,12.2)),slotY(3)+98);c.stroke();c.setLineDash([]);
      c.restore()}
  });
  }
function sceneC(c,t){ // 15.15 .. 19.1: four cases
  const cx=[312,768],cy=[640,1120],w=410,h=440;
  const order=[0,1,2,3],fast=[0,2,3,1],at=[15.42,15.8,16.2,17.1]; // three misses, then the one hit
  for(let i=0;i<4;i++){const a=back(seg(t,at[i]-.1,at[i]+.26));if(a<=0)continue;const x=cx[i%2],y=cy[i>>1],ok=fast[i]===1,col=ok?G:R,ap=clamp(a*1.3);
    c.save();c.globalAlpha=ap;c.translate(x,y);const s=lerp(.72,1,a);c.scale(s,s);
    c.fillStyle='rgba(9,26,44,.96)';rr(c,-w/2,-h/2,w,h,26);c.fill();c.strokeStyle=rgba(col,.9);c.lineWidth=3.5;c.stroke();
    c.save();rr(c,-w/2+4,-h/2+4,w-8,h-8,23);c.clip();
    for(let l=0;l<4;l++){const lx=-144+l*96,f=l===fast[i];c.fillStyle=f?mix('#22364a',G,.28):'#1c3044';rr(c,lx-40,-h/2+72,80,h-92,10);c.fill();c.strokeStyle=f?G:'rgba(159,178,191,.4)';c.lineWidth=f?3:1.5;c.stroke();
      const go=f?eio(seg(t,at[i]+.15,at[i]+1.0))*1.35:eio(seg(t,at[i]+.2,at[i]+1.2))*.22;
      c.save();rr(c,lx-40,-h/2+72,80,h-92,10);c.clip();for(let k=0;k<4;k++){const yy=-86+k*98-go*98;const me=l===1&&k===2;cart(c,lx,yy,.5,me?Y:laneCol(l+i,k),0,me||f?1:.62);if(me)ring(c,lx,yy-2,38,Y,t,1,2.6)}c.restore()}
    c.restore();
    c.fillStyle='rgba(9,26,44,.96)';c.font='34px OswaldX';txt(c,'FALL '+(i+1),-w/2+26,-h/2+50,C.white,'left');
    const m=back(seg(t,at[i]+.3,at[i]+.55));if(m>0){c.save();c.translate(w/2-42,-h/2+38);c.scale(m,m);c.fillStyle=col;c.beginPath();c.arc(0,0,23,0,7);c.fill();c.strokeStyle='#051223';c.lineWidth=5.5;c.lineCap='round';c.lineJoin='round';c.beginPath();if(ok){c.moveTo(-10,1);c.lineTo(-3,9);c.lineTo(11,-8)}else{c.moveTo(-8,-8);c.lineTo(8,8);c.moveTo(8,-8);c.lineTo(-8,8)}c.stroke();c.restore()}
    c.restore()}
}
function sceneD(c,t){ // 19.1 .. 22.45: overtaking, forgotten
  const ev=[19.3,19.85,20.4],f=ease(seg(t,21.0,21.9)),win=ease(seg(t,19.35,19.6))*(1-f);
  const o={heroIdx:3,heroAt:1,l:[{ev:[],n:5},{ev,n:4,tint:G,ta:win,glow:.4},{ev:[],n:5},{ev:[],n:5}]};
  const hy=heroY(o,t);
  camera(c,LX[1],lerp(slotY(2.0),slotY(1.3),eio(seg(t,19.1,20.6))),1.42,()=>{drawLanes(c,t,o);
    cart(c,LX[1],hy,1,Y,0,1-.78*f);ring(c,LX[1],hy-4,112,mix(Y,G,win),t,1-f,4.4);
    // success memory dissolving
    for(let i=0;i<70;i++){const u=seg(t,21.0+rnd(i)*.35,21.9+rnd(i)*.45);if(u<=0||u>=1)continue;const an=rnd(i+50)*6.28,r0=rnd(i+90)*82,d=u*150;c.fillStyle=rgba(rnd(i+7)>.4?Y:G,(1-u)*.9);const q=6*(1-u*.5);c.fillRect(LX[1]+Math.cos(an)*(r0+d*.5),hy+Math.sin(an)*(r0+d*.3)-d*.55,q,q)}
  });
  const p=back(seg(t,19.95,20.25))*(1-ease(seg(t,21.0,21.35)));if(p>.01)plate(c,540+226,900-120,'ÜBERHOLT!',G,clamp(p),lerp(.6,1.15,p));
  // memory row: bad luck stays
  const m=ease(seg(t,20.75,21.05));if(m>0){c.save();c.globalAlpha=.62*m;c.fillStyle=C.bg;c.fillRect(0,0,W,H);c.restore();
    [[0,'PECH'],[1,'PECH'],[2,'GLÜCK'],[3,'PECH']].forEach(([i,l])=>{const a=back(seg(t,20.8+i*.09,21.1+i*.09)),good=l==='GLÜCK',g=good?ease(seg(t,21.45,22.0)):0;if(a<=0)return;
      const x=195+i*230,y=900+g*120;c.save();c.globalAlpha=clamp(a)*(1-g);c.translate(x,y);c.rotate(g*.35);c.scale(lerp(.6,1,a),lerp(.6,1,a));const col=good?G:R;
      c.shadowColor=rgba(col,.55);c.shadowBlur=30;c.fillStyle='#0a1d31';rr(c,-98,-125,196,250,24);c.fill();c.shadowBlur=0;c.strokeStyle=col;c.lineWidth=4;c.stroke();
      cart(c,0,-20,.78,good?Y:Y,0,1);c.font='44px OswaldX';txt(c,l,0,106,col);c.restore()})}
}
// single queue
const SP2=150, SERV=[25.75,26.25,26.75,27.2,27.6,28.35], REG=[2,0,3,1,2,1]; // register each head cart goes to; hero is #6
const HI=5;
function qs(k,t){let p=k;SERV.forEach((e,j)=>{if(k>j)p-=eio((t-e-.06*(k-j-1))/.5)});return p}
function sceneE(c,t){ // 22.45 .. 30.8
  const m=eio(seg(t,22.75,24.1)),dr=eio(seg(t,22.6,23.9)),fade=1-ease(seg(t,22.5,23.1));
  if(fade>0)for(let l=0;l<4;l++)lane(c,LX[l],250,1700,null,0,fade);
  const RX=LX;
  // register bays stay on top
  for(let l=0;l<4;l++){c.save();c.globalAlpha=1-fade;c.fillStyle='#1b2e42';rr(c,RX[l]-LW/2,430,LW,300,14);c.fill();c.strokeStyle='rgba(159,178,191,.45)';c.lineWidth=3;c.stroke();c.restore()}
  snake(c,lerp(.06,1,dr),ease(seg(t,22.65,23.05)));
  // feeder lines from head to registers
  const fl=ease(seg(t,24.1,24.7));for(let l=0;l<4;l++){let act=0;SERV.forEach((e,j)=>{if(REG[j]===l)act=Math.max(act,ease(seg(t,e-.12,e+.05))*(1-ease(seg(t,e+.6,e+.9))))});
    if(fl>0){c.save();c.globalAlpha=fl*lerp(.35,1,act);c.strokeStyle=act>0?G:C.line;c.lineWidth=lerp(3.5,7,act);c.setLineDash([16,13]);c.lineDashOffset=t*70;c.beginPath();c.moveTo(540,836);c.bezierCurveTo(540,745,RX[l],830,RX[l],738);c.stroke();c.restore()}}
  for(let l=0;l<4;l++){let run=0;SERV.forEach((e,j)=>{if(REG[j]===l)run+=eio((t-e-.4)/.9)});counter(c,LX[l]+LW/2+(l<3?39:36),t,run,null)}
  // carts
  for(let l=0;l<4;l++){const f=REG.indexOf(l),v=ease(seg(t,SERV[f]-.55,SERV[f]-.1));cart(c,LX[l],slotY(0)+10*m-v*190,lerp(1,.92,m),cols[[1,5,0,4][l]],0,1-v)}
  const N=17,hero=[];
  for(let k=N-1;k>=0;k--){const h=k===HI,col=h?Y:cols[(k*5+1)%6];const p=qs(k,t);let P=snPose(Math.max(0,p)*SP2),s=.8,a=1,ang=P.a,x=P.x,y=P.y,gl=0;
    if(k<SERV.length){const e=SERV[k],u=eio((t-e)/.62);if(u>0){const rx=RX[REG[k]];x=Math.pow(1-u,3)*540+3*(1-u)*(1-u)*u*540+3*(1-u)*u*u*rx+u*u*u*rx;y=Math.pow(1-u,3)*905+3*(1-u)*(1-u)*u*745+3*(1-u)*u*u*830+u*u*u*585;ang=Math.sin(u*Math.PI)*.5*Math.sign(rx-540);s=lerp(.8,.92,u);gl=u;
      const nx=SERV.findIndex((q,j)=>j>k&&REG[j]===REG[k]);if(nx>0){const v=ease(seg(t,SERV[nx]-.55,SERV[nx]-.1));y-=v*190;a=1-v}}}
    if(m<1){const l=k%4,hx=LX[l],hy2=slotY(1+(k>>2));const v=eio(seg(t,22.75+.03*k,23.75+.03*k));x=lerp(hx,x,v);y=lerp(hy2,y,v);ang*=v;s=lerp(1,s,v)-.34*Math.sin(v*Math.PI)}
    if(h)hero.push(x,y,s,ang,gl);cart(c,x,y,s,col,ang,a,G,h?0:gl*.35)}
  const [hx,hy,hs,,hg]=hero;ring(c,hx,hy,lerp(112,96,m),mix(Y,G,hg),t,ease(seg(t,22.6,22.9)),4.6);
  for(let l=0;l<4;l++){let act=0,busy=0;SERV.forEach((e,j)=>{if(REG[j]===l){act=Math.max(act,ease(seg(t,e-.22,e-.05))*(1-ease(seg(t,e+.45,e+.6))))}});if(act>0)plate(c,LX[l],452,'FREI',G,act,lerp(.7,1.05,act));else plate(c,LX[l],452,String(l+1),C.line,(1-fade)*.8,.9)}
  // success burst for hero
  const b=seg(t,29.0,29.9);if(b>0){const e=1-Math.pow(1-b,3);[0,.16].forEach(d=>{const q=clamp(b-d);if(q>0){c.save();c.globalAlpha=(1-b)*.8;c.strokeStyle=G;c.lineWidth=6*(1-b)+1;c.beginPath();c.arc(hx,hy,96+170*e*(1-d),0,7);c.stroke();c.restore()}});
    for(let i=0;i<34;i++){const an=i/34*6.28+rnd(i),d=96+(120+140*rnd(i+3))*e;c.fillStyle=rgba([Y,G,C.white][i%3],1-b);c.save();c.translate(hx+Math.cos(an)*d,hy+Math.sin(an)*d+80*b*b);c.rotate(an+b*5);c.fillRect(-5,-8,10,16);c.restore()}}
}
function plane(c,x,y,col){c.save();c.translate(x,y);c.strokeStyle=col;c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(-34,-6);c.lineTo(36,-30);c.lineTo(8,36);c.lineTo(-4,8);c.closePath();c.moveTo(36,-30);c.lineTo(-4,8);c.moveTo(-4,8);c.lineTo(-14,28);c.lineTo(2,20);c.stroke();c.restore()}
function sceneF(c,t){ // CTA: hero large
  const x=540,y=905;c.save();const lw=390;c.fillStyle='rgba(6,14,26,.8)';c.fillRect(x-lw/2-34,200,lw+68,1500);c.fillStyle='#22384c';c.fillRect(x-lw/2,200,lw,1500);c.fillStyle=C.line;c.fillRect(x-lw/2,200,6,1500);c.fillRect(x+lw/2-6,200,6,1500);
  const sc=(t-T.cta)*150;c.fillStyle=Y;for(let k=-1;k<5;k++){const yy=((k*430+sc)%2150+2150)%2150;c.fillRect(x-lw/2,yy,6,120);c.fillRect(x+lw/2-6,yy,6,120)}
  for(let k=-1;k<5;k++){const yy=((k*430+60+sc)%2150+2150)%2150;lamp(c,x-lw/2-22,yy,C.lamp,.9);lamp(c,x+lw/2+22,yy,C.lamp,.9)}c.restore();
  cart(c,x,y+395,1.55,cols[0]);
  const pop=back(seg(t,T.cta,T.cta+.35));cart(c,x,y,lerp(1.3,1.7,pop),Y);ring(c,x,y-4,188+4*Math.sin(t*4),Y,t,1,6);
  edges(c);
  shadowed(c,()=>{c.save();const s=back(seg(t,T.cta,T.cta+.3)),bump=1+.07*Math.sin(clamp(seg(t,T.ach,T.ach+.5))*Math.PI);c.translate(540,290);c.scale(lerp(.8,1,s)*bump,lerp(.8,1,s)*bump);c.font='100px DMX';txt(c,'AchDeshalb!',0,20,Y);c.restore()});
  const k=back(seg(t,T.cta+.2,T.cta+.55))*(1-ease(seg(t,T.folg-.18,T.folg)));
  if(k>.01){c.save();c.globalAlpha=clamp(k);c.translate(540,440);c.scale(lerp(.9,1,k),lerp(.9,1,k));c.fillStyle='rgba(12,48,66,.97)';rr(c,-368,-70,736,140,34);c.fill();c.strokeStyle=G;c.lineWidth=3;c.stroke();plane(c,-290,0,G);c.font='43px DMX';txt(c,'Schick das deinem',44,-12,C.white);c.font='50px DMX';txt(c,'Einkaufspartner.',44,43,G);c.restore()}
  const f=back(seg(t,T.folg,T.folg+.3));if(f>.01){c.save();c.globalAlpha=clamp(f*1.4);c.translate(540,440);const q=lerp(.7,1,f)*(1+.03*Math.sin((t-T.folg)*7));c.scale(q,q);c.shadowColor=rgba(Y,.5);c.shadowBlur=36;c.fillStyle=Y;rr(c,-190,-56,380,112,56);c.fill();c.shadowBlur=0;c.font='54px DMX';txt(c,'+  Folgen',0,19,'#0a1626');c.restore()}
}
const CUTS=[[T.vier,sceneA,sceneB],[T.drei,sceneB,sceneC],[T.und,sceneC,sceneD],[T.loes,sceneD,sceneE],[T.cta,sceneE,sceneF]];
const cv=createCanvas(W,H),ctx=cv.getContext('2d');
const tmp=createCanvas(W,H),tx=tmp.getContext('2d');
function world(c,fn,t){background(c);fn(c,t);if(fn!==sceneF&&fn!==sceneC)edges(c)}
function draw(t){
  ctx.globalAlpha=1;let fn=sceneA,x=null;CUTS.forEach(k=>{if(t>=k[0])fn=k[2];if(Math.abs(t-k[0])<.14)x=k});
  if(x){const u=ease(seg(t,x[0]-.14,x[0]+.14));world(ctx,x[1],Math.min(t,x[0]+.14));world(tx,x[2],t);ctx.save();ctx.globalAlpha=u;ctx.drawImage(tmp,0,0);ctx.restore()}else world(ctx,fn,t);
  headline(ctx,t);caption(ctx,t);return cv;
}
module.exports={draw,W,H,DUR,T,SERV};
