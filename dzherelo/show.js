// Феєрверк. Усе рахується від часу t (секунди після півночі), тому не збивається й не відстає.
const COL={gold:'255,190,84',white:'255,246,226',tang:'255,92,72'};
const SHOW_END=99,FINAL=86;
function makeBurst(b,r){
  b.rise=b.rise||1.25;const n=b.n||Math.round(75+b.R*.3);b.p=[];
  const tilt=r()*3.14,sq=.35+r()*.3;
  for(let i=0;i<n;i++){
    let x,y,m;
    if(b.type==='ring'){const a=i/n*6.2832,X=Math.cos(a),Y=Math.sin(a)*sq;x=X*Math.cos(tilt)-Y*Math.sin(tilt);y=X*Math.sin(tilt)+Y*Math.cos(tilt);m=1}
    else{const z=r()*2-1,a=r()*6.2832,q=Math.sqrt(1-z*z);x=q*Math.cos(a);y=q*Math.sin(a);m=.86+r()*.14}
    b.p.push(x*m*b.R,y*m*b.R,r());
  }
  b.life={peony:2.8,chrys:3.6,ring:2.6,willow:5.6,final:12.5,first:5.4}[b.type];
  b.trail={peony:.17,chrys:.55,ring:.16,willow:1.25,final:3.4,first:1.3}[b.type];
  b.x0=b.x+(r()-.5)*.05;return b;
}
const SHOW=(()=>{
  const r=rng(2027),L=[],cs=['gold','white','tang'];let side=0;
  const add=(t,x,y,R,type,col,extra)=>L.push(makeBurst({t,x,y,R,type,col,...extra},r));
  add(0,.56,330,520,'first','gold',{n:330,rise:1.5,core:'white',big:1});add(.35,.56,330,300,'peony','tang',{n:170,rise:.01,inner:1});
  add(4.0,.36,300,230,'peony','tang');add(5.0,.8,280,240,'peony','white');
  // останні 30 секунд: невеликі залпи обабіч великих цифр
  for(let j=0;j<9;j++)add(-29.5+j*3,[.30,.84,.38,.78][j%4]+r()*.03,210+r()*150,125+j*8,j%3===2?'chrys':'peony',cs[(j+2)%3]);
  let t=6.4,i=0;
  while(t<79){
    const heat=t/79,type=['peony','chrys','willow','peony','ring','chrys'][i%6];
    side=(side+.27+r()*.24)%1;
    const x=.27+side*.68,y=170+r()*230,R=(190+r()*95)*(1+heat*.25);
    add(t,x,y,R,type,type==='willow'?'gold':cs[i%3],r()<.35?{core:cs[(i+1)%3]}:{});
    if(heat>.45&&i%3===0)add(t+.22,(x-.27+.34)%.68+.27,190+r()*200,R*.8,'peony',cs[(i+2)%3]);
    t+=1.75-1.0*heat+r()*.45;i++;
  }
  for(let j=0;j<9;j++)add(80+j*.36,.28+.66*((j*5)%9)/8,180+r()*170,215+j*8,j%2?'chrys':'peony',cs[j%3]); // залп перед фіналом
  add(FINAL,.56,315,800,'final','gold',{n:560,rise:1.9,core:'white',big:1});
  add(FINAL+.3,.56,315,460,'chrys','tang',{n:240,rise:.01,inner:1});add(FINAL+.75,.56,315,250,'peony','white',{n:130,rise:.01,inner:1});
  return L.sort((a,b)=>a.t-b.t);
})();
const halo={};for(const n in COL){const e=halo[n]=document.createElement('canvas');e.width=e.height=256;const g=e.getContext('2d'),q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,`rgba(${COL[n]},1)`);q.addColorStop(.35,`rgba(${COL[n]},.32)`);q.addColorStop(1,`rgba(${COL[n]},0)`);g.fillStyle=q;g.fillRect(0,0,256,256)}
const spread=(b,a)=>1-Math.exp(-(b.type==='final'?1.15:b.type==='willow'||b.type==='first'?1.7:2.3)*a);
const fall=(b,a)=>{const v=b.type==='final'?64:b.type==='willow'?62:b.type==='first'?56:46;return v*(a-(1-Math.exp(-a*.9))/.9)};
const fade=(b,a)=>{const q=a/b.life;return q<.5?1:Math.max(0,1-(q-.5)/.5)};
// повертає, наскільки яскраво зараз світить небо (для відблиску на снігу)
function drawFireworks(c,t,vw){
  let light=0;c.save();c.lineCap='round';
  for(const b of SHOW){
    const a=t-b.t;if(a<-b.rise||a>b.life)continue;
    const X=b.x*vw,Y=b.y;
    if(a<0){ // ракета летить угору
      const at=q=>{const e=1-Math.pow(1-Math.min(1,Math.max(0,q)),2);return[(b.x0+(b.x-b.x0)*e)*vw,1000+(Y-1000)*e]},q=1+a/b.rise;
      for(let s=0;s<7;s++){const A=at(q-s*.018),B=at(q-(s+1)*.018);c.strokeStyle=`rgba(${COL.gold},${.75*(1-s/7)*Math.min(1,-a*5+.25)})`;c.lineWidth=(b.big?4.2:2.8)*(1-s/9);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke()}
      continue;
    }
    const f=fade(b,a),flash=Math.exp(-a*(b.big?2.2:4.5)),hs=b.R*(b.type==='final'?1.5:2.1);
    light+=(b.R/430)*(flash*.75+f*.2);
    c.globalAlpha=Math.min(1,flash*.6+f*.1);c.globalAlpha*=.6;c.drawImage(halo[b.col==='white'?'white':'tang'],X-hs/2,Y-hs/2,hs,hs);c.globalAlpha=1;
    const long=b.trail>.3,S=b.type==='final'?14:b.type==='first'?8:long?6:2,step=b.trail/S;
    for(let s=S-1;s>=0;s--){
      const a1=a-s*step,a2=a1-step;if(a1<=0)continue;
      const e1=spread(b,a1),e2=a2>0?spread(b,a2):0,y1=fall(b,a1),y2=a2>0?fall(b,a2):0;
      const col=b.core&&a<.9?b.core:b.col;
      c.strokeStyle=`rgba(${COL[col]},${f*(1-s/S)*(long?.8:.95)})`;c.lineWidth=(b.big?3.5:2.8)*(1-s/(S*1.7));
      c.beginPath();
      for(let i=0;i<b.p.length;i+=3){
        if(f<.75&&((b.p[i+2]*97+a*11)%1)>f+.2)continue; // мерехтіння наприкінці
        c.moveTo(X+b.p[i]*e2,Y+b.p[i+1]*e2+y2);c.lineTo(X+b.p[i]*e1,Y+b.p[i+1]*e1+y1);
      }
      c.stroke();
    }
    if(a<1.5){const e=spread(b,a),y=fall(b,a);c.fillStyle=`rgba(255,250,238,${.85*(1-a/1.5)})`;c.beginPath();for(let i=0;i<b.p.length;i+=3){const x=X+b.p[i]*e,yy=Y+b.p[i+1]*e+y;c.moveTo(x+2.3,yy);c.arc(x,yy,2.3,0,7)}c.fill()}
  }
  c.restore();return Math.min(1,light);
}
// Звуки: [секунда від півночі, файл, гучність, висота, ліво/право]
const CUES=(()=>{
  const r=rng(404),q=[];
  for(let s=30;s>=1;s--)q.push([-s,'tik-'+(s%2+1),s>10?.17:.3,1,0]);
  q.push([-1.5,'raketa',.16,.6,0],[1.7,'korok',.42,1,.35],[2.7,'kelykhy-1',.3,1,.4],[3.15,'kelykhy-3',.2,1,.45]);
  SHOW.forEach((b,i)=>{
    if(b.inner)return;const pan=(b.x-.5)*1.1,rate=.8+r()*.28;
    if(b.big){q.push([b.t,'feier-velykyi',b.type==='final'?.62:.56,b.type==='final'?.85:1,0],[b.t+.9,'iskry',.16,1,0]);if(b.type==='final')q.push([b.t-1.9,'raketa',.2,.5,0],[b.t+3.2,'iskry',.12,.9,.2],[b.t+5.6,'kelykhy-2',.24,1,.4])}
    else{q.push([b.t,'feier-'+(i%6+1),.27+.17*Math.min(1,Math.max(-.6,(b.R-150)/170)),rate,pan]);if(b.type==='willow'||b.type==='chrys'&&i%2)q.push([b.t+.8,'iskry',.07,1.05,pan])}
  });
  return q.sort((a,b)=>a[0]-b[0]);
})();
const VOLUME=1.8;
async function loadSounds(ctx){
  const o={};for(const n in SOUNDS){const s=atob(SOUNDS[n]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);o[n]=await ctx.decodeAudioData(u.buffer)}
  return o;
}
function playCue(ctx,out,buf,[,name,vol,rate,pan],when){
  const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();
  s.buffer=buf[name];s.playbackRate.value=rate;g.gain.value=vol;p.pan.value=pan;
  s.connect(g).connect(p).connect(out);s.start(when);return s;
}
