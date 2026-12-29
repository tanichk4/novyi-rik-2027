// Малює нерухому частину сцени. Висота завжди 1080 умовних одиниць, ширина vw залежить від екрана.
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TREE={x:310,base:938,h:690,w:262};
const LIGHTS=[];

function drawSky(c,vw){
  let g=c.createLinearGradient(0,0,0,760);
  g.addColorStop(0,'#0a1330');g.addColorStop(.42,'#172a57');g.addColorStop(.78,'#3d5488');g.addColorStop(.93,'#a99fb4');g.addColorStop(1,'#efc3a4');
  c.fillStyle=g;c.fillRect(0,0,vw,1080);
  const r=rng(5);
  for(let i=0;i<170;i++){const y=r()*r()*560;c.globalAlpha=(.25+r()*.65)*(1-y/620);c.fillStyle='#fff6e6';c.beginPath();c.arc(r()*vw,y,.6+r()*1.2,0,7);c.fill()}
  c.globalAlpha=1;
  const mx=vw*.93,my=215,R=54;
  g=c.createRadialGradient(mx,my,R*.8,mx,my,R*4);g.addColorStop(0,'rgba(255,236,200,.34)');g.addColorStop(1,'rgba(255,236,200,0)');c.fillStyle=g;c.fillRect(mx-R*4,my-R*4,R*8,R*8);
  g=c.createRadialGradient(mx-16,my-16,6,mx,my,R);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#f6dfb8');c.fillStyle=g;c.beginPath();c.arc(mx,my,R,0,7);c.fill();
  c.fillStyle='rgba(214,180,132,.28)';for(const[x,y,q]of[[-16,-8,11],[14,14,14],[10,-22,7],[-10,24,6]]){c.beginPath();c.arc(mx+x,my+y,q,0,7);c.fill()}
}
function hill(c,vw,y,amp,seed,top,bot,h){
  const r=rng(seed),a=r()*6,b=r()*6,d=r()*6;
  const f=x=>y-amp*(.55*Math.sin(x/390+a)+.3*Math.sin(x/170+b)+.15*Math.sin(x/75+d));
  const g=c.createLinearGradient(0,y-amp,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bot);
  c.fillStyle=g;c.beginPath();c.moveTo(0,1080);
  for(let x=0;x<=vw+8;x+=8)c.lineTo(x,f(x));
  c.lineTo(vw+8,1080);c.fill();return f;
}
function farSpruce(c,x,y,h,col,snow){
  const w=h*.24;
  c.fillStyle=col;c.fillRect(x-h*.015,y-h*.08,h*.03,h*.1);
  for(let i=0;i<5;i++){
    const t=i/5,yy=y-h*.06-h*.94*t*.86,ww=w*(1-t*.82),hh=h*.34*(1-t*.35);
    c.fillStyle=col;c.beginPath();c.moveTo(x,yy-hh);
    c.quadraticCurveTo(x+ww*.35,yy-hh*.35,x+ww,yy);c.quadraticCurveTo(x,yy+hh*.13,x-ww,yy);
    c.quadraticCurveTo(x-ww*.35,yy-hh*.35,x,yy-hh);c.fill();
    c.fillStyle=snow;c.beginPath();c.moveTo(x,yy-hh);
    c.quadraticCurveTo(x-ww*.35,yy-hh*.35,x-ww,yy);c.quadraticCurveTo(x-ww*.45,yy-hh*.13,x-ww*.3,yy-hh*.2);
    c.quadraticCurveTo(x-ww*.05,yy-hh*.3,x+ww*.12,yy-hh*.55);c.fill();
  }
}
function town(c,vw,f){ // хатинки зі сніговими дахами, теплими вікнами й димом
  const r=rng(23),walls=['#8e3b39','#b8793f','#5b4a63','#a34a3c','#d9b48a'];
  let i=0;
  for(let x=vw*.40;x<vw*.97;i++){
    const w=52+r()*26,h=36+r()*16,rh=30+r()*14,y=f(x+w/2)+15,m=x+w/2;
    const g=c.createLinearGradient(0,y-190,0,y-h-rh);g.addColorStop(0,'rgba(255,240,228,0)');g.addColorStop(1,'rgba(255,240,228,.42)');
    if(i%3===0){c.strokeStyle=g;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(m+w*.22,y-h-rh-2);c.bezierCurveTo(m+w*.22+14,y-h-rh-34,m+w*.22-16,y-h-rh-60,m+w*.22+12,y-h-rh-104);c.stroke()}
    c.fillStyle='#6d3330';c.fillRect(m+w*.15,y-h-rh-1,11,rh*.8);c.fillStyle='#fff';c.fillRect(m+w*.15-2,y-h-rh-5,15,6);
    c.fillStyle=walls[i%5];c.fillRect(x,y-h,w,h);c.beginPath();c.moveTo(x,y-h);c.lineTo(m,y-h-rh);c.lineTo(x+w,y-h);c.fill();
    c.strokeStyle='#c6d2ea';c.lineWidth=12;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-6,y-h+3);c.lineTo(m,y-h-rh);c.lineTo(x+w+6,y-h+3);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.moveTo(x-6,y-h+1);c.lineTo(m,y-h-rh-2);c.lineTo(x+w+6,y-h+1);c.stroke();
    const win=(X,Y,W,H)=>{const q=c.createRadialGradient(X+W/2,Y+H/2,2,X+W/2,Y+H/2,24);q.addColorStop(0,'rgba(255,200,110,.5)');q.addColorStop(1,'rgba(255,200,110,0)');c.fillStyle=q;c.fillRect(X-20,Y-20,W+40,H+40);c.fillStyle='#ffd27d';c.fillRect(X,Y,W,H);c.strokeStyle='#fff3dc';c.lineWidth=1.6;c.strokeRect(X,Y,W,H);c.beginPath();c.moveTo(X+W/2,Y);c.lineTo(X+W/2,Y+H);c.moveTo(X,Y+H/2);c.lineTo(X+W,Y+H/2);c.stroke()};
    win(x+8,y-h+11,13,14);win(x+w-21,y-h+11,13,14);
    c.fillStyle='#4d2421';c.fillRect(m-5,y-24,11,24);
    x+=w+16+r()*46;
  }
}
function mainTree(c){
  const {x,base,h,w}=TREE,r=rng(77);
  let g=c.createRadialGradient(x,base+4,10,x,base+4,w*1.25);g.addColorStop(0,'rgba(72,92,140,.65)');g.addColorStop(1,'rgba(72,92,140,0)');
  c.save();c.translate(0,base*.86);c.scale(1,.14);c.fillStyle=g;c.fillRect(x-w*1.4,base-400,w*2.8,900);c.restore();
  c.fillStyle='#4a2f22';c.fillRect(x-17,base-60,34,72);
  // густа темна основа, щоб крізь гілки не світило небо
  c.fillStyle='#0d2c1c';c.beginPath();c.moveTo(x,base-h+16);
  for(let i=0;i<=9;i++){const t=1-i/9,hw=w*Math.pow(1-t,.92)*.8;c.lineTo(x+hw*.74,base-40-(h-56)*t-16);c.lineTo(x+hw,base-40-(h-56)*t)}
  for(let i=9;i>=0;i--){const t=1-i/9,hw=w*Math.pow(1-t,.92)*.8;c.lineTo(x-hw,base-40-(h-56)*t);c.lineTo(x-hw*.74,base-40-(h-56)*t-16)}
  c.fill();
  const greens=['#0f3320','#174428','#205632','#2e6b3e','#47834c'];
  c.lineCap='round';
  const rows=27;
  for(let k=0;k<rows;k++){
    const t=k/(rows-1),y0=base-46-(h-70)*t,hw=w*Math.pow(1-t,.9)+7,n=Math.round(7+21*(1-t));
    for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++){
      const u=(i+.5+(r()-.5)*.7)/n*2-1,L=hw*(.42+.2*r()),bx=x+u*hw*.62,by=y0-20+Math.abs(u)*9+pass*8+(r()-.5)*9;
      const ang=Math.PI/2-u*1.12+(r()-.5)*.25,dx=Math.cos(ang),dy=Math.sin(ang)*.6;
      const ln=Math.max(16,L*.72),seg=Math.max(7,ln/5|0),shade=Math.min(4,(r()*2.2+pass*1.3+Math.abs(u)*.8)|0);
      for(let s=0;s<=seg;s++){
        const q=s/seg,px=bx+dx*ln*q,py=by+dy*ln*q-Math.sin(q*3)*3,nl=(12-6*q)*(.6+.5*(1-t));
        c.strokeStyle=greens[Math.max(0,shade-(q<.35?1:0))];c.lineWidth=1.7;
        for(const sd of[-1,1]){const a=Math.atan2(dy,dx)+sd*(.75+r()*.3);c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a)*nl,py+Math.sin(a)*nl);c.stroke()}
      }
      if(pass&&r()<.56){ // сніг лежить згори на кінчику гілки
        const px=bx+dx*ln*.62,py=by+dy*ln*.62-6,sw=(7+r()*13)*(.55+.6*(1-t));
        c.fillStyle='rgba(168,186,220,.9)';c.beginPath();c.ellipse(px,py+2.5,sw,sw*.32,dx*.35,0,7);c.fill();
        c.fillStyle='#fcfdff';c.beginPath();c.ellipse(px-1,py,sw*.94,sw*.32,dx*.35,0,7);c.fill();
      }
    }
  }
  // золоте намисто хвилями
  for(let q=0;q<6;q++){const t=.1+q*.145,hw=w*Math.pow(1-t,.9)*.9,y0=base-60-(h-80)*t,dip=30*(1-t)+8,sl=(q%2?1:-1)*16*(1-t),n=Math.round(hw/4.6);
    for(let i=0;i<=n;i++){const u=i/n*2-1,X=x+u*hw,Y=y0+dip*(1-u*u)+sl*u,R=3.6-1.2*t;c.fillStyle='#8f5f17';c.beginPath();c.arc(X+.6,Y+1,R,0,7);c.fill();c.fillStyle='#f3c354';c.beginPath();c.arc(X,Y,R*.88,0,7);c.fill();c.fillStyle='#fff3c9';c.beginPath();c.arc(X-R*.3,Y-R*.3,R*.3,0,7);c.fill()}}
  // кульки
  const balls=[];
  for(let k=0,tr=0;k<44&&tr<9000;tr++){
    const t=.03+r()*.82,hw=w*Math.pow(1-t,.9)*.86,bx=x+(r()*2-1)*hw,by=base-52-(h-80)*t,R=17-7*t;
    if(balls.some(b=>Math.hypot(b[0]-bx,b[1]-by)<50-18*t))continue;
    balls.push([bx,by]);bauble(c,bx,by,R,[0,1,0,2,0,1][k++%6]);
  }
  LIGHTS.length=0;
  for(let tr=0;LIGHTS.length<105&&tr<9000;tr++){
    const t=r()*.93,hw=w*Math.pow(1-t,.9)*.97,lx=x+(r()*2-1)*hw,ly=base-40-(h-76)*t;
    if(ly>822||LIGHTS.some(l=>Math.hypot(l.x-lx,l.y-ly)<24)||balls.some(b=>Math.hypot(b[0]-lx,b[1]-ly)<21))continue;
    LIGHTS.push({x:lx,y:ly,p:r()*6.28,v:.5+r()*.9});
  }
  // зірка
  c.save();c.translate(x,base-h-2);
  for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,b=a+Math.PI/5,R=i%2?14:33,Q=i%2?33:14;
    c.fillStyle=i%2?'#ffdc85':'#efb23a';c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*R,Math.sin(a)*R);c.lineTo(Math.cos(b)*Q,Math.sin(b)*Q);c.fill()}
  c.restore();
}
function bauble(c,x,y,R,kind){
  c.strokeStyle='rgba(235,245,243,.7)';c.lineWidth=1;c.beginPath();c.moveTo(x,y-R);c.lineTo(x,y-R-8);c.stroke();
  const g=c.createRadialGradient(x-R*.35,y-R*.4,R*.1,x,y,R*1.05);
  [['#ff9d8f','#d3222c','#7c0d18'],['#fff0bd','#eeb63f','#99661a'],['#fff','#e8ebf5','#97a3c2']][kind].forEach((h,i)=>g.addColorStop([0,.45,1][i],h));
  c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill();
  c.fillStyle='#c9d8d6';c.fillRect(x-R*.2,y-R*1.16,R*.4,R*.24);
  c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(x-R*.38,y-R*.42,R*.2,R*.12,-.7,0,7);c.fill();
}
function gift(c,x,y,w,h,col,side,rib,ribS){
  const d=w*.2;
  c.fillStyle='rgba(72,92,140,.4)';c.beginPath();c.ellipse(x+w/2+d/2,y+3,w*.72,11,0,0,7);c.fill();
  c.fillStyle=side;c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+d,y-d*.5);c.lineTo(x+w+d,y-h-d*.5);c.lineTo(x+w,y-h);c.fill();
  let g=c.createLinearGradient(x,y-h,x+w,y);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(x,y-h,w,h);
  c.fillStyle=col[2];c.beginPath();c.moveTo(x,y-h);c.lineTo(x+d,y-h-d*.5);c.lineTo(x+w+d,y-h-d*.5);c.lineTo(x+w,y-h);c.fill();
  const rw=w*.14,cx=x+w/2;
  c.fillStyle=rib;c.fillRect(cx-rw/2,y-h,rw,h);
  c.beginPath();c.moveTo(cx-rw/2,y-h);c.lineTo(cx-rw/2+d,y-h-d*.5);c.lineTo(cx+rw/2+d,y-h-d*.5);c.lineTo(cx+rw/2,y-h);c.fill();
  c.fillStyle=ribS;c.beginPath();c.moveTo(x+w+d*.42,y-d*.21);c.lineTo(x+w+d*.6,y-d*.3);c.lineTo(x+w+d*.6,y-h-d*.3);c.lineTo(x+w+d*.42,y-h-d*.21);c.fill();
  const bx=cx+d/2,by=y-h-d*.25,B=w*.25;
  for(const s of[-1,1]){
    c.fillStyle=ribS;c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+s*B*.9,by+2,bx+s*B*1.15,by+B*.42);c.lineTo(bx+s*B*.75,by+B*.36);c.quadraticCurveTo(bx+s*B*.4,by+B*.1,bx,by);c.fill();
    c.fillStyle=rib;c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(bx+s*B*.5,by-B*1.25,bx+s*B*1.55,by-B*.8,bx+s*B*1.12,by-B*.12);c.quadraticCurveTo(bx+s*B*.6,by+B*.1,bx,by);c.fill();
    c.fillStyle=ribS;c.beginPath();c.moveTo(bx+s*B*.22,by-B*.12);c.bezierCurveTo(bx+s*B*.6,by-B*.78,bx+s*B*1.12,by-B*.58,bx+s*B*.92,by-B*.18);c.quadraticCurveTo(bx+s*B*.55,by,bx+s*B*.22,by-B*.12);c.fill();
  }
  c.fillStyle=rib;c.beginPath();c.ellipse(bx,by-2,B*.2,B*.19,0,0,7);c.fill();
}
function tangerine(c,x,y,R,seed,leaf){
  const r=rng(seed);
  c.fillStyle='rgba(28,12,4,.42)';c.beginPath();c.ellipse(x+7,y+R*.84,R*1.08,R*.2,0,0,7);c.fill();
  const g=c.createRadialGradient(x-R*.36,y-R*.42,R*.08,x-R*.05,y-R*.05,R*1.1);
  g.addColorStop(0,'#ffc063');g.addColorStop(.32,'#fb9326');g.addColorStop(.75,'#e8720f');g.addColorStop(1,'#a94607');
  c.fillStyle=g;c.beginPath();c.ellipse(x,y,R*1.07,R*.9,0,0,7);c.fill();
  for(let i=0;i<95;i++){const a=r()*6.28,q=Math.sqrt(r())*.9;c.fillStyle=r()<.5?'rgba(150,62,4,.24)':'rgba(255,214,140,.26)';c.beginPath();c.arc(x+Math.cos(a)*q*R,y+Math.sin(a)*q*R*.84,1.15,0,7);c.fill()}
  c.fillStyle='rgba(255,240,215,.5)';c.beginPath();c.ellipse(x-R*.4,y-R*.42,R*.2,R*.1,-.6,0,7);c.fill();
  c.fillStyle='#5a6b2a';c.beginPath();c.ellipse(x+R*.06,y-R*.8,R*.13,R*.06,0,0,7);c.fill();
  if(leaf){c.save();c.translate(x+R*.08,y-R*.82);c.rotate(leaf);
    c.strokeStyle='#4c5a22';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(R*.2,-R*.1);c.stroke();
    const l=c.createLinearGradient(0,-R*.4,0,R*.2);l.addColorStop(0,'#4d9a58');l.addColorStop(1,'#1f5f38');c.fillStyle=l;
    c.beginPath();c.moveTo(R*.16,-R*.08);c.bezierCurveTo(R*.45,-R*.62,R*1.05,-R*.5,R*1.35,-R*.12);c.bezierCurveTo(R*1,R*.12,R*.5,R*.16,R*.16,-R*.08);c.fill();
    c.strokeStyle='rgba(205,232,190,.6)';c.lineWidth=1.4;c.beginPath();c.moveTo(R*.18,-R*.08);c.quadraticCurveTo(R*.7,-R*.28,R*1.28,-R*.13);c.stroke();c.restore()}
}
function bottle(c,x,y){
  c.fillStyle='rgba(28,12,4,.42)';c.beginPath();c.ellipse(x+12,y,66,11,0,0,7);c.fill();
  const body=()=>{c.beginPath();c.moveTo(x-50,y-6);c.quadraticCurveTo(x-50,y,x-42,y);c.lineTo(x+42,y);c.quadraticCurveTo(x+50,y,x+50,y-6);c.lineTo(x+50,y-196);c.bezierCurveTo(x+50,y-262,x+18,y-268,x+17,y-330);c.lineTo(x+17,y-372);c.lineTo(x-17,y-372);c.lineTo(x-17,y-330);c.bezierCurveTo(x-18,y-268,x-50,y-262,x-50,y-196);c.closePath()};
  const g=c.createLinearGradient(x-50,0,x+50,0);g.addColorStop(0,'#17110f');g.addColorStop(.2,'#5b463c');g.addColorStop(.38,'#2a1f1b');g.addColorStop(.8,'#15100e');g.addColorStop(1,'#43342d');
  body();c.fillStyle=g;c.fill();
  c.save();body();c.clip();
  const f=c.createLinearGradient(x-22,0,x+22,0);f.addColorStop(0,'#a8751d');f.addColorStop(.35,'#ffe6a3');f.addColorStop(.6,'#e8b445');f.addColorStop(1,'#96651a');
  c.fillStyle=f;c.beginPath();c.moveTo(x-60,y-385);c.lineTo(x+60,y-385);c.lineTo(x+60,y-276);c.quadraticCurveTo(x,y-258,x-60,y-276);c.fill();
  c.fillStyle='rgba(255,255,255,.17)';c.fillRect(x-38,y-215,9,205);
  const l=c.createLinearGradient(x-50,0,x+50,0);l.addColorStop(0,'#e2d5c0');l.addColorStop(.3,'#fffaf0');l.addColorStop(1,'#cfbfa6');
  c.fillStyle=l;c.beginPath();c.moveTo(x-50,y-162);c.quadraticCurveTo(x,y-154,x+50,y-162);c.lineTo(x+50,y-62);c.quadraticCurveTo(x,y-54,x-50,y-62);c.fill();
  c.restore();
  c.fillStyle='#b3202a';c.font='34px Yeseva';c.textAlign='center';c.fillText('2027',x,y-97);
  c.fillStyle='#e8b445';c.beginPath();c.roundRect(x-22,y-388,44,24,7);c.fill();
  c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x-14,y-386,6,20);
}
function flute(c,x,y){
  c.fillStyle='rgba(28,12,4,.36)';c.beginPath();c.ellipse(x+6,y+1,42,7,0,0,7);c.fill();
  const bowl=(k=1)=>{c.beginPath();c.moveTo(x-29*k,y-262);c.bezierCurveTo(x-37*k,y-170,x-27*k,y-116,x,y-104);c.bezierCurveTo(x+27*k,y-116,x+37*k,y-170,x+29*k,y-262)};
  bowl();c.fillStyle='rgba(220,240,240,.17)';c.fill();
  c.save();bowl(.9);c.clip();
  const g=c.createLinearGradient(0,y-228,0,y-104);g.addColorStop(0,'#ffe9b0');g.addColorStop(.5,'#f8cb74');g.addColorStop(1,'#df9a3c');
  c.fillStyle=g;c.fillRect(x-40,y-226,80,130);
  c.fillStyle='#fff6dc';c.beginPath();c.ellipse(x,y-226,31,5,0,0,7);c.fill();
  const r=rng(x|0);for(let i=0;i<34;i++){c.fillStyle='rgba(255,252,238,.8)';c.beginPath();c.arc(x+(r()*2-1)*20,y-116-r()*104,1+r()*1.3,0,7);c.fill()}
  c.restore();
  c.strokeStyle='rgba(240,250,250,.8)';c.lineWidth=2;bowl();c.stroke();
  c.beginPath();c.ellipse(x,y-262,29,5,0,0,7);c.stroke();
  c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(x-23,y-246);c.quadraticCurveTo(x-29,y-170,x-17,y-134);c.quadraticCurveTo(x-23,y-176,x-17,y-246);c.fill();
  c.strokeStyle='rgba(232,246,246,.85)';c.lineWidth=5;c.beginPath();c.moveTo(x,y-104);c.lineTo(x,y-7);c.stroke();
  c.fillStyle='rgba(225,241,241,.55)';c.beginPath();c.ellipse(x,y-4,35,7,0,0,7);c.fill();c.strokeStyle='rgba(245,252,252,.85)';c.lineWidth=1.6;c.stroke();
}
function ledge(c,vw){
  const y=978,g=c.createLinearGradient(0,y,0,1080);g.addColorStop(0,'#8f5433');g.addColorStop(.28,'#713d25');g.addColorStop(1,'#482417');
  c.fillStyle=g;c.fillRect(0,y,vw,110);
  const r=rng(9);c.lineWidth=1.4;
  for(let i=0;i<70;i++){const yy=y+6+r()*96,x=r()*vw,l=90+r()*380;c.strokeStyle=r()<.6?'rgba(40,20,10,.26)':'rgba(222,170,125,.17)';c.beginPath();c.moveTo(x,yy);c.bezierCurveTo(x+l*.3,yy+(r()-.5)*7,x+l*.7,yy+(r()-.5)*7,x+l,yy);c.stroke()}
  c.fillStyle='rgba(30,14,7,.5)';c.fillRect(0,y+50,vw,3);c.fillStyle='rgba(230,185,145,.16)';c.fillRect(0,y+53,vw,2);
}
function ledgeSnow(c,vw){ // сніг на краю столу: високий зліва, сходить нанівець праворуч
  const end=vw-770,f=x=>{const k=Math.min(1,Math.max(0,(end-x)/330)),s=k*k*(3-2*k);return 1003-s*(44+12*Math.sin(x/115)+6*Math.sin(x/47+1))};
  const low=x=>{const k=Math.min(1,Math.max(0,(end-x)/330));return 1003+k*(13+9*Math.sin(x/62+2)+6*Math.sin(x/27))};
  const g=c.createLinearGradient(0,945,0,1030);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#e4ebf8');g.addColorStop(1,'#a9badb');
  c.fillStyle='rgba(28,12,4,.35)';c.beginPath();c.moveTo(0,1000);for(let x=0;x<=end;x+=6)c.lineTo(x,low(x)+6);c.lineTo(end,1000);c.fill();
  c.fillStyle=g;c.beginPath();c.moveTo(0,f(0));for(let x=0;x<=end;x+=6)c.lineTo(x,f(x));for(let x=end;x>0;x-=6)c.lineTo(x,low(x));c.lineTo(0,low(0));c.fill();
}

function snowman(c,x,y){
  c.fillStyle='rgba(72,92,140,.32)';c.beginPath();c.ellipse(x+16,y-2,92,13,0,0,7);c.fill();
  const ball=(Y,R)=>{const g=c.createRadialGradient(x-R*.35,Y-R*.4,R*.1,x,Y,R*1.05);g.addColorStop(0,'#fff');g.addColorStop(.6,'#eef2fb');g.addColorStop(1,'#a9b9dc');c.fillStyle=g;c.beginPath();c.arc(x,Y,R,0,7);c.fill()};
  const twig=(s)=>{c.strokeStyle='#5a3524';c.lineCap='round';c.lineWidth=5;c.beginPath();c.moveTo(x+s*40,y-138);c.quadraticCurveTo(x+s*70,y-150,x+s*98,y-182);c.stroke();c.lineWidth=3.4;c.beginPath();c.moveTo(x+s*82,y-164);c.lineTo(x+s*104,y-164);c.moveTo(x+s*88,y-171);c.lineTo(x+s*86,y-194);c.stroke()};
  twig(-1);twig(1);ball(y-56,62);ball(y-138,47);
  c.fillStyle='#2c2430';for(const Y of[-150,-126,-74]){c.beginPath();c.arc(x+3,y+Y,5,0,7);c.fill()}
  ball(y-206,36);
  // шарф
  c.fillStyle='#a3141f';c.beginPath();c.moveTo(x+12,y-176);c.lineTo(x+38,y-178);c.lineTo(x+46,y-108);c.lineTo(x+20,y-104);c.fill();
  c.strokeStyle='#f6d9a0';c.lineWidth=4;for(const Y of[-122,-134]){c.beginPath();c.moveTo(x+18,y+Y);c.lineTo(x+44,y+Y-3);c.stroke()}
  c.strokeStyle='#cf202c';c.lineWidth=19;c.beginPath();c.moveTo(x-33,y-182);c.quadraticCurveTo(x,y-162,x+33,y-182);c.stroke();
  // обличчя
  c.fillStyle='#2c2430';for(const s of[-1,1]){c.beginPath();c.arc(x+s*12,y-214,4.3,0,7);c.fill()}
  for(let i=0;i<5;i++){const a=.5+i*.535;c.beginPath();c.arc(x+Math.cos(a)*17,y-203+Math.sin(a)*13,2.1,0,7);c.fill()}
  c.fillStyle='rgba(240,120,120,.35)';for(const s of[-1,1]){c.beginPath();c.arc(x+s*22,y-202,6.5,0,7);c.fill()}
  c.fillStyle='#ef7a22';c.beginPath();c.moveTo(x-1,y-210);c.lineTo(x+31,y-202);c.lineTo(x-1,y-200);c.fill();
  // шапка
  c.fillStyle='#cf202c';c.beginPath();c.moveTo(x-34,y-224);c.bezierCurveTo(x-34,y-274,x+30,y-282,x+34,y-224);c.fill();
  c.strokeStyle='rgba(120,8,18,.45)';c.lineWidth=2;for(const q of[-18,-6,6,18]){c.beginPath();c.moveTo(x+q*1.15,y-228);c.quadraticCurveTo(x+q,y-252,x+q*.35,y-265);c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.roundRect(x-39,y-235,78,17,8.5);c.fill();c.beginPath();c.arc(x,y-270,13,0,7);c.fill();
  c.fillStyle='rgba(169,185,220,.6)';c.beginPath();c.roundRect(x-37,y-224,74,5,2.5);c.fill();
}
function candyCane(c,x,y,h,rot){
  c.save();c.translate(x,y);c.rotate(rot);const R=h*.17,path=()=>{c.beginPath();c.moveTo(0,0);c.lineTo(0,-h+R);c.arc(R,-h+R,R,Math.PI,Math.PI*2.12)};
  c.lineCap='round';c.lineWidth=17;c.strokeStyle='rgba(90,30,40,.35)';c.save();c.translate(3,2);path();c.stroke();c.restore();
  c.strokeStyle='#fffaf4';path();c.stroke();c.lineCap='butt';c.setLineDash([12,13]);c.strokeStyle='#d3222c';path();c.stroke();c.setLineDash([]);
  c.lineCap='round';c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.6)';c.translate(-4,0);path();c.stroke();c.restore();
}
function gingerbread(c,x,y,k,rot){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
  const shape=()=>{c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-15,-12);c.lineTo(-5,-46);c.moveTo(15,-12);c.lineTo(5,-46);c.moveTo(-32,-66);c.lineTo(32,-66);c.moveTo(0,-46);c.lineTo(0,-66);c.lineWidth=24;c.stroke();c.beginPath();c.arc(0,-98,23,0,7);c.fill()};
  c.fillStyle=c.strokeStyle='#7d431b';c.save();c.translate(3,2);shape();c.restore();c.fillStyle=c.strokeStyle='#c07a3a';shape();
  c.strokeStyle='#fff8ee';c.fillStyle='#fff8ee';c.lineWidth=3;
  for(const s of[-1,1]){c.beginPath();c.arc(s*8,-102,2.8,0,7);c.fill();c.beginPath();c.moveTo(s*34,-75);c.quadraticCurveTo(s*30,-66,s*34,-57);c.stroke();c.beginPath();c.moveTo(s*25-s*2,-9);c.quadraticCurveTo(s*14,-14,s*5,-9);c.stroke()}
  c.beginPath();c.arc(0,-97,10,.35,2.8);c.stroke();c.fillStyle='#d3222c';for(const Y of[-68,-54]){c.beginPath();c.arc(0,Y,3.8,0,7);c.fill()}
  c.restore();
}
function mug(c,x,y){
  c.fillStyle='rgba(28,12,4,.42)';c.beginPath();c.ellipse(x+8,y,62,10,0,0,7);c.fill();
  c.strokeStyle='#a3141f';c.lineWidth=13;c.beginPath();c.arc(x-52,y-52,22,1.2,5.1);c.stroke();
  const g=c.createLinearGradient(x-50,0,x+50,0);g.addColorStop(0,'#a3141f');g.addColorStop(.3,'#e5404a');g.addColorStop(.6,'#cf202c');g.addColorStop(1,'#850f1a');
  c.fillStyle=g;c.beginPath();c.moveTo(x-50,y-98);c.lineTo(x-45,y-12);c.quadraticCurveTo(x-43,y,x-30,y);c.lineTo(x+30,y);c.quadraticCurveTo(x+43,y,x+45,y-12);c.lineTo(x+50,y-98);c.fill();
  // сніжинка
  c.strokeStyle='#fff6ec';c.lineWidth=3.4;c.lineCap='round';for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6,p=(r,d)=>[x+2+Math.cos(a+d)*r,y-48+Math.sin(a+d)*r];c.beginPath();c.moveTo(x+2,y-48);c.lineTo(...p(25,0));c.moveTo(...p(21,.36));c.lineTo(...p(14,0));c.lineTo(...p(21,-.36));c.stroke()}
  c.fillStyle='#e9626a';c.beginPath();c.ellipse(x,y-98,50,12,0,0,7);c.fill();c.fillStyle='#5b2c18';c.beginPath();c.ellipse(x,y-97,44,9.5,0,0,7);c.fill();
  for(const[a,b,q]of[[-22,-103,.2],[2,-107,-.15],[24,-102,.3],[-4,-98,.05]]){c.save();c.translate(x+a,y+b);c.rotate(q);c.fillStyle='#e6d8d0';c.beginPath();c.roundRect(-11,-7,22,18,6);c.fill();c.fillStyle='#fffaf5';c.beginPath();c.roundRect(-11,-9,22,15,6);c.fill();c.restore()}
}
const BULBS=[];
function stringLights(c,vw,top){ // гірлянда вздовж верхнього краю
  BULBS.length=0;const n=Math.round(vw/320),L=vw/n,cols=['#e5333c','#ffcf5c','#fff1d6'];let j=0;
  c.strokeStyle='#0b1228';c.lineWidth=3.2;
  for(let i=0;i<n;i++){const f=u=>top+8+52*4*u*(1-u);c.beginPath();for(let q=0;q<=20;q++)c.lineTo(i*L+q/20*L,f(q/20));c.stroke();
    for(let q=0;q<7;q++){const u=(q+.5)/7,X=(i+u)*L,Y=f(u),h=cols[j%3];
      c.fillStyle='#1a2443';c.fillRect(X-4,Y-1,8,9);c.fillStyle=h;c.beginPath();c.moveTo(X-5,Y+8);c.bezierCurveTo(X-13,Y+20,X-6,Y+31,X,Y+33);c.bezierCurveTo(X+6,Y+31,X+13,Y+20,X+5,Y+8);c.fill();
      c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(X-3.5,Y+17,2,4.6,.25,0,7);c.fill();BULBS.push({x:X,y:Y+20,c:j%3,p:j*2.1,v:.9+j%4*.22});j++}}
}
function drawLand(c,vw,top=0){ // усе, крім неба: феєрверк іде між небом і цим шаром
  hill(c,vw,700,52,3,'#7483ad','#98a5c8',200);
  const f2=hill(c,vw,742,26,8,'#a9b7d6','#c2cde4',160);
  town(c,vw,f2);
  const f3=hill(c,vw,778,24,14,'#dbe3f2','#bccae4',150),r=rng(31);
  const xs=[];for(let i=0;i<30;i++)xs.push(r()*vw);
  for(const x of xs)if(x<vw*.36||x>vw*.8||r()<.3)farSpruce(c,x,f3(x)+8,56+r()*74,'#2c4a5c','#f3f6fd');
  hill(c,vw,846,20,40,'#fbfcff','#cbd7ec',190);
  for(const [q,y,h] of[[.985,872,205],[.925,862,150],[.80,858,112]])farSpruce(c,vw*q,y,h,'#24435a','#fbfcff');
  mainTree(c);
  snowman(c,(vw-355)/2,925);
  gift(c,395,958,128,98,['#fffdf8','#ece5da','#fff'],'#c5bbb0','#d3222c','#8f1019');
  gift(c,118,962,112,126,['#d92c36','#a81520','#ea5a60'],'#7d0d17','#f3c354','#b98324');
  gift(c,243,972,150,68,['#f0c057','#d29a2f','#f9d988'],'#9a6a1a','#d3222c','#8f1019');
  ledge(c,vw);ledgeSnow(c,vw);
  const b=1010;
  bottle(c,vw-385,b);flute(c,vw-268,b+4);flute(c,vw-186,b+14);
  mug(c,vw-700,b+10);
  tangerine(c,vw-548,b-16,37,3,-.15);tangerine(c,vw-84,b-8,42,5,0);
  tangerine(c,vw-478,b+4,42,7,-.35);tangerine(c,vw-586,b+18,34,9,0);
  candyCane(c,vw-905,1012,150,-.2);candyCane(c,vw-868,1016,132,.2);
  gingerbread(c,vw-805,b+18,1.02,-.08);
  stringLights(c,vw,top);
}
