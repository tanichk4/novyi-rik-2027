const TARGET=Date.UTC(2026,11,31,22,0,0); // 01.01.2027 00:00:00 у Києві (UTC+2)
const TEST_FROM=15,$=id=>document.getElementById(id);
// Час. Завжди береться з годинника ноутбука. Перевірка й повтор лише зсувають його.
let shift=0,mode='real'; // real | test | replay
const now=()=>Date.now()+shift;
const secondsLeft=t=>Math.max(0,Math.ceil((TARGET-t)/1000));
const plural=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const NAMES=[['день','дні','днів'],['година','години','годин'],['хвилина','хвилини','хвилин'],['секунда','секунди','секунд']];
const cv=$('cv'),c=cv.getContext('2d'),sky=document.createElement('canvas'),land=document.createElement('canvas'),lit=document.createElement('canvas');
const clock=$('clock'),big=$('big'),root=document.body;
clock.innerHTML=NAMES.map(()=>'<div class="unit"><b><i>0</i><i>0</i></b><span></span></div>').join('');
const units=[...clock.children].map(u=>({d:u.querySelectorAll('i'),s:u.querySelector('span')}));

let k=1,vw=1920,flakes=[];
function resize(){
  const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,3840/W,2),u=Math.min(H/1080,W/1560);k=u*d;vw=W/u;
  document.documentElement.style.setProperty('--u',u+'px');
  for(const e of[cv,sky,land,lit]){e.width=Math.round(W*d);e.height=Math.round(H*d)}
  const a=sky.getContext('2d'),b=land.getContext('2d');a.fillStyle='#0a1330';a.fillRect(0,0,sky.width,sky.height);
  for(const x of[a,b])x.setTransform(k,0,0,k,0,cv.height-1080*k);
  drawSky(a,vw);drawLand(b,vw,1080-H/u);
  // та сама земля, але в теплому світлі феєрверку: готуємо один раз, щоб не навантажувати комп'ютер
  const q=lit.getContext('2d');q.drawImage(land,0,0);q.setTransform(k,0,0,k,0,cv.height-1080*k);q.globalCompositeOperation='soft-light';
  const g=q.createLinearGradient(0,560,0,800);g.addColorStop(0,'rgba(255,176,84,0)');g.addColorStop(1,'rgba(255,176,84,.75)');q.fillStyle=g;q.fillRect(0,560,vw,520);
  q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';q.drawImage(land,0,0);
  const r=rng(12);flakes=Array.from({length:Math.round(vw*.17)},()=>{const z=r();return{x:r()*vw,y:r()*1080,z,r:1+z*z*4.2,v:26+z*58,p:r()*6.28}});
}

let shown=-1;
function showTime(s){
  if(s===shown)return;shown=s;
  root.classList.toggle('last',s>0&&s<=10);root.classList.toggle('year',s===0);
  if(s>0&&s<=10){big.textContent=s;big.classList.remove('pop');void big.offsetWidth;big.classList.add('pop')}
  [s/86400|0,(s/3600|0)%24,(s/60|0)%60,s%60].forEach((n,i)=>{const t=String(n).padStart(2,'0');units[i].d[0].textContent=t[0];units[i].d[1].textContent=t[1];units[i].s.textContent=plural(n,...NAMES[i])});
}
const glow=document.createElement('canvas');glow.width=glow.height=64;{const g=glow.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,226,170,.9)');q.addColorStop(.25,'rgba(255,196,110,.35)');q.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}

let drawn=0;
function draw(){
  drawn=performance.now();
  const n=now(),st=(n-TARGET)/1000,t=performance.now()/1000;
  showTime(secondsLeft(n));
  c.setTransform(1,0,0,1,0,0);c.drawImage(sky,0,0);
  let light=0;
  if(st>-3&&st<SHOW_END){c.setTransform(k,0,0,k,0,cv.height-1080*k);light=drawFireworks(c,st,vw);c.setTransform(1,0,0,1,0,0)}
  c.drawImage(land,0,0);
  if(light>.01){c.globalAlpha=light;c.drawImage(lit,0,0);c.globalAlpha=1}
  c.setTransform(k,0,0,k,0,cv.height-1080*k);
  for(const l of LIGHTS){c.globalAlpha=.62+.38*Math.sin(t*l.v+l.p);c.drawImage(glow,l.x-14,l.y-14,28,28);c.fillStyle='#fff3d6';c.beginPath();c.arc(l.x,l.y,2.7,0,7);c.fill()}
  for(const l of BULBS){c.globalAlpha=.45+.45*Math.sin(t*l.v+l.p);c.drawImage(halo[['tang','gold','white'][l.c]],l.x-34,l.y-34,68,68)}
  c.fillStyle='#fff';
  for(const f of flakes){const y=(f.y+t*f.v)%1100-10,x=(f.x+Math.sin(t*.5+f.p)*22+t*7*f.z)%(vw+20)-10;c.globalAlpha=.35+.55*f.z;c.beginPath();c.arc(x,y,f.r,0,7);c.fill()}
  c.globalAlpha=1;
}
function frame(){draw();requestAnimationFrame(frame)}

// Звук: записи ставляться в чергу наперед за точним годинником звукової карти
let ctx,master,bufs,muted=false,queued=new Set(),playing=[];
async function startSound(){
  if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);master.gain.value=muted?0:VOLUME;loadSounds(ctx).then(b=>bufs=b)}
  if(ctx.state!=='running')await ctx.resume().catch(()=>{});
}
function clearSound(){for(const s of playing)try{s.stop()}catch{}playing=[];queued.clear()}
function feedSound(){
  if(!bufs||ctx.state!=='running')return;
  const st=(now()-TARGET)/1000;
  CUES.forEach((q,i)=>{const dt=q[0]-st;if(dt>1.8||queued.has(i))return;queued.add(i);
    if(dt>-.06)playing.push(playCue(ctx,master,bufs,q,ctx.currentTime+Math.max(0,dt-(ctx.outputLatency||0))))});
}

let noteTimer;
function note(text,ms){clearTimeout(noteTimer);$('note').textContent=text;if(ms)noteTimer=setTimeout(()=>note(mode==='test'?'ТЕСТ':''),ms)}
let lock;
async function keepAwake(){try{lock=await navigator.wakeLock.request('screen')}catch{}}
function setMode(m,from){
  clearSound();mode=m;shift=m==='real'?0:TARGET-from*1000-Date.now();shown=-1;note(m==='test'?'ТЕСТ':'');
}
const isOver=()=>Date.now()>=TARGET;
function panel(on){
  $('panel').hidden=!on;
  if(on){$('go').textContent=isOver()?'Показати феєрверк':'Почати';$('try').hidden=TARGET-Date.now()<180e3}
}
function start(m){
  panel(false);startSound();keepAwake();
  document.documentElement.requestFullscreen?.().catch(()=>{});
  if(m==='test')setMode('test',TEST_FROM);
  else if(isOver()&&Date.now()-TARGET>SHOW_END*1000)setMode('replay',2);
  else setMode('real');
}
$('go').onclick=()=>start('real');$('try').onclick=()=>start('test');
function tick(){
  if(mode!=='real'){
    const st=(now()-TARGET)/1000,left=(TARGET-Date.now())/1000;
    // справжня північ важливіша за перевірку
    if(st>SHOW_END+6||mode==='test'&&left>0&&left<30){setMode('real');panel(!(left>0&&left<30))}
  }else if(!$('panel').hidden&&Math.abs(Date.now()-TARGET)<12e3)panel(false);
  feedSound();
  if(performance.now()-drawn>250)draw(); // якщо браузер призупинив анімацію
}
setInterval(tick,100);
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement)return;
  if(mode!=='real')setMode('real');
  const st=(Date.now()-TARGET)/1000;panel(st<-12||st>SHOW_END);
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(lock)keepAwake();draw();feedSound()}});
addEventListener('keydown',e=>{if(e.code==='KeyM'){muted=!muted;if(master)master.gain.value=muted?0:VOLUME;note(muted?'Звук вимкнено':'Звук увімкнено',1800)}});
let idle;addEventListener('pointermove',()=>{root.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>root.classList.add('idle'),2500)});
addEventListener('resize',resize);
document.fonts.load('34px Yeseva').then(()=>{resize();panel(true);frame()});
