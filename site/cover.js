// Animated skyline for the homepage cover
{
// Easy things to tune
const T={speed:1,uavs:5,cars:7,teal:'79,214,207',warm:'255,196,120',white:'235,250,252'};
const cv=document.getElementById('c'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seen=true,W,H,s,D,base,raf=0;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const col=(c,a)=>`rgba(${T[c]},${a})`;
const dot=(x,y,r,c,a,k=g)=>{k.fillStyle=col(c,a);k.fillRect(x-r/2,y-r/2,r,r)};
const lerp=(a,b,t)=>a+(b-a)*t;
function glow(x,y,r,c,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col(c,a));q.addColorStop(1,col(c,0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function link(a,b,t,i,al){g.strokeStyle=col('teal',al*.55);g.lineWidth=1.1*s;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
  for(const o of[0,.5]){const p=(t*.45+i*.37+o)%1,x=lerp(a.x,b.x,p),y=lerp(a.y,b.y,p);glow(x,y,7*s,'teal',al*.8);dot(x,y,2.6*s,'white',al)}}
function links(ns,t,max){let i=0;const done=new Set;for(const[m,a]of ns.entries()){ns.map((b,n)=>[Math.hypot(a.x-b.x,a.y-b.y),n]).filter(q=>q[1]!==m&&q[0]<max).sort((p,q)=>p[0]-q[0]).slice(0,2).forEach(([d,n])=>{const k=Math.min(m,n)+'-'+Math.max(m,n);if(done.has(k))return;done.add(k);link(a,ns[n],t,i++,Math.min(1,1.6*(1-d/max)))})}}
function rings(x,y,t,R,flat=1){for(let i=0;i<3;i++){const p=(t*.22+i/3)%1;g.strokeStyle=col('teal',.5*(1-p));g.lineWidth=1.3*s;g.beginPath();g.ellipse(x,y,R*p,R*p*flat,0,0,7);g.stroke()}}
// Side view of a quadcopter
function uav(x,y,z,t){g.save();g.translate(x,y);g.rotate(Math.sin(t*1.3+x)*.05);g.scale(z,z);glow(0,0,46/1,'teal',.16);
  g.strokeStyle=col('white',.95);g.fillStyle='#0c3042';g.lineWidth=1.7;g.lineCap='round';
  g.beginPath();g.moveTo(-25,-4);g.lineTo(25,-4);g.moveTo(-25,-4);g.lineTo(-25,-10);g.moveTo(25,-4);g.lineTo(25,-10);g.moveTo(-7,5);g.lineTo(-12,14);g.moveTo(7,5);g.lineTo(12,14);g.moveTo(-16,14);g.lineTo(-8,14);g.moveTo(8,14);g.lineTo(16,14);g.stroke();
  g.beginPath();g.roundRect(-10,-8,20,13,5);g.fill();g.stroke();
  g.fillStyle=col('teal',.35);for(const q of[-25,25]){g.beginPath();g.ellipse(q,-11,15*(.75+.25*Math.abs(Math.sin(t*19+q))),2.2,0,0,7);g.fill();g.stroke()}
  g.fillStyle=col('warm',.5+.5*Math.sin(t*4+x));g.beginPath();g.arc(0,-1,2.4,0,7);g.fill();g.restore()}
function car(x,y,z,dir,pod,t){g.save();g.translate(x,y);g.scale(z*dir,z);const N=pod?31:39,q=g.createLinearGradient(N,0,N+95,0);q.addColorStop(0,col('warm',.4));q.addColorStop(1,col('warm',0));g.fillStyle=q;g.beginPath();g.moveTo(N,-10);g.lineTo(N+95,-15);g.lineTo(N+95,3);g.closePath();g.fill();
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(0,1.5,N+3,2.6,0,0,7);g.fill();
  const b=g.createLinearGradient(0,-28,0,0);b.addColorStop(0,'#e9f3f4');b.addColorStop(.6,'#a9c3ca');b.addColorStop(1,'#4d6d79');g.fillStyle=b;g.beginPath();
  if(pod)g.roundRect(-31,-36,62,33,[10,12,4,4]);else{g.moveTo(-38,-4);g.quadraticCurveTo(-40,-14,-34,-15.5);g.bezierCurveTo(-22,-20,-16,-25,-1,-25);g.bezierCurveTo(12,-25,17,-18,25,-15.5);g.quadraticCurveTo(38,-13.5,39.5,-7);g.lineTo(39,-4);g.closePath()}g.fill();
  g.fillStyle='#0a2a3a';g.beginPath();if(pod)g.roundRect(-26,-31,55,15,[6,9,3,3]);else{g.moveTo(-26,-16);g.bezierCurveTo(-17,-20.5,-12,-22.8,-1,-22.8);g.bezierCurveTo(9,-22.8,13,-18.5,19,-15.5);g.closePath()}g.fill();
  g.fillStyle='#a9c3ca';g.fillRect(pod?0:-3,pod?-31:-23,1.8,pod?28:8);
  for(const w of pod?[-19,19]:[-23,24]){g.fillStyle='#06151f';g.beginPath();g.arc(w,-4,6.2,0,7);g.fill();g.strokeStyle='#8fb0ba';g.lineWidth=1.3;g.beginPath();g.arc(w,-4,3.5,0,7);g.stroke()}
  g.fillStyle=col('warm',1);g.fillRect(N-5,-11.5,5,1.8);g.fillStyle='#ff5a5a';g.fillRect(-N+.5,-12.5,4,1.8);
  const r=pod?-36:-25;g.fillStyle='#123c4e';g.fillRect(-5,r-4,8,4.5);g.fillStyle=col('teal',1);g.fillRect(-5,r-3,8,1.4);
  const p=(t*.7+x*.0007)%1;g.strokeStyle=col('teal',.6*(1-p));g.lineWidth=1.2;g.beginPath();g.arc(-1,r-2,5+20*p,Math.PI*1.12,Math.PI*1.88);g.stroke();g.restore()}
// Static skyline, drawn once per resize
function skyline(){seed=11;base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const k=base.getContext('2d');k.scale(D,D);
  const Y=H*.74,X=W<861?W*.08:W*.5,R=W-X,at=f=>X+R*f,q=k.createLinearGradient(0,0,0,Y);q.addColorStop(0,'#061826');q.addColorStop(.38,'#0b3650');q.addColorStop(.62,'#2f6379');q.addColorStop(.78,'#8a7a86');q.addColorStop(.9,'#dd946b');q.addColorStop(1,'#f6bd7c');k.fillStyle=q;k.fillRect(0,0,W,Y+1);
  const w=k.createLinearGradient(0,Y,0,H);w.addColorStop(0,'#a8745f');w.addColorStop(.12,'#3c5a68');w.addColorStop(.42,'#0a3042');w.addColorStop(1,'#051420');k.fillStyle=w;k.fillRect(0,Y,W,H-Y);
  {const sx=X+R*.43,o=k.createRadialGradient(sx,Y,0,sx,Y,330*s);o.addColorStop(0,'rgba(255,214,150,.75)');o.addColorStop(.35,'rgba(255,170,110,.32)');o.addColorStop(1,'rgba(255,160,110,0)');k.fillStyle=o;k.fillRect(0,0,W,Y)}
  for(let i=0;i<150;i++)dot(rnd()*W,rnd()*H*.34,(.8+rnd()*1.1)*s,'white',.15+rnd()*.45,k);
  const P=(x1,y1,x2,y2,a=.8,st=5)=>{const n=Math.max(1,Math.hypot(x2-x1,y2-y1)/(st*s));for(let i=0;i<=n;i++)dot(lerp(x1,x2,i/n),lerp(y1,y2,i/n),1.7*s,'teal',a*(.6+rnd()*.4),k)};
  const shape=(pts,f)=>{k.fillStyle=f;k.beginPath();pts.forEach((p,i)=>k[i?'lineTo':'moveTo'](...p));k.closePath();k.fill()};
  const wins=(x,y,ww,h,d)=>{for(let a=x+6*s;a<x+ww-3*s;a+=7*s)for(let b=y+8*s;b<Y-4*s;b+=8*s)if(rnd()<d)dot(a,b,2*s,rnd()<.3?'warm':'teal',.25+rnd()*.6,k)};
  for(let x=-20*s;x<W;){const ww=(26+rnd()*44)*s,h=(16+rnd()*52)*s;shape([[x,Y],[x,Y-h],[x+ww,Y-h],[x+ww,Y]],'#1d4656');wins(x,Y-h,ww,h,.16);x+=ww+rnd()*6*s}
  const block=(x,ww,h,slant=0)=>{shape([[x,Y],[x,Y-h],[x+ww,Y-h-slant],[x+ww,Y]],'#08293a');wins(x,Y-h+Math.max(0,-slant),ww,h,.5);P(x,Y,x,Y-h);P(x+ww,Y,x+ww,Y-h-slant);P(x,Y-h,x+ww,Y-h-slant)};
    [[.02,44,130,14],[.12,38,175,0],[.47,46,190,-22],[.55,40,150,0],[.61,52,235,30],[.80,44,180,0],[.87,50,140,18],[.94,48,205,0]].forEach(([f,ww,h,l])=>block(at(f),ww*s,h*s,l*s));
  // Al Hamra Tower: tall, with one twisted face
  {const x=at(.72),h=345*s,b=56*s;shape([[x,Y],[x+5*s,Y-h+26*s],[x+b,Y-h],[x+b,Y]],'#072536');wins(x+5*s,Y-h+30*s,b-5*s,h,.45);P(x,Y,x+5*s,Y-h+26*s,1,4);P(x+b,Y,x+b,Y-h,1,4);P(x+5*s,Y-h+26*s,x+b,Y-h,1,4);k.strokeStyle=col('white',.55);k.lineWidth=1.3*s;k.beginPath();k.moveTo(x+b,Y-h);k.quadraticCurveTo(x+4*s,Y-h*.5,x+b*.85,Y);k.stroke()}
  // Kuwait Towers
  const SH=['#1f7f94','#2a99a3','#4fb8b4','#7fd0c6','#2d6f9a','#5aa0bd','#9fc3c9','#3f8f86'],u=2.2*s;
  const ball=(x,y,r)=>{const f=k.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);f.addColorStop(0,'#1f7486');f.addColorStop(1,'#07283a');k.fillStyle=f;k.beginPath();k.arc(x,y,r,0,7);k.fill();
    const n=Math.round(r*r/s/s*.62);for(let i=0;i<n;i++){const v=1-2*(i+.5)/n,q=Math.sqrt(1-v*v),a=i*2.39996,z=q*Math.sin(a);if(z<0)continue;const px=q*Math.cos(a);k.globalAlpha=.5+.5*Math.max(0,-.45*px+.45*v+.6*z);k.fillStyle=SH[i%8];k.beginPath();k.ellipse(x+px*r,y-v*r,1.75*s*Math.max(.35,z),1.75*s*Math.max(.35,Math.sqrt(1-v*v)),0,0,7);k.fill()}k.globalAlpha=1;
    k.strokeStyle='rgba(255,205,150,.75)';k.lineWidth=1.3*s;k.beginPath();k.arc(x,y,r-.6*s,-.5,1);k.stroke()};
  // prof: [height in m, half width in m] from the ground up
  const tower=(x,prof,balls)=>{const f=k.createLinearGradient(x-9*u,0,x+9*u,0);f.addColorStop(0,'#5d8796');f.addColorStop(.45,'#dfe9e8');f.addColorStop(.62,'#f7dcbf');f.addColorStop(1,'#c98f6c');shape([...prof.map(([h,w])=>[x-w*u,Y+3*s-h*u]),...[...prof].reverse().map(([h,w])=>[x+w*u,Y+3*s-h*u])],f);balls.forEach(([h,r])=>ball(x,Y+3*s-h*u,r*u))};
  const tx=at(.22);tower(tx+137*s,[[0,2.6],[4,2],[75,1.1],[108,.25]],[]);tower(tx+91*s,[[0,6.4],[4,5.2],[50,4],[80,2.1],[115,1.3],[147,.25]],[[65,14.2]]);tower(tx,[[0,8.8],[4,7.4],[52,5.6],[84,4.3],[105,3.2],[123,2.1],[150,1.4],[187,.25]],[[68,16.6],[114,9.3]]);
  for(let i=0;i<420;i++){const p=rnd();dot(X*.7+rnd()*(W-X*.7),Y+4*s+p*H*.09,(1+rnd()*7)*s,rnd()<.55?'warm':'teal',.42*(1-p),k)}
  const road=k.createLinearGradient(0,H*.85,0,H);road.addColorStop(0,'#0a2230');road.addColorStop(1,'#040f18');k.fillStyle=road;k.fillRect(0,H*.85,W,H);P(0,H*.85,W,H*.85,.75,7);k.fillStyle=col('white',.35);for(let x=0;x<W;x+=62*s)k.fillRect(x,H*.915,30*s,2*s)}
function drawSkyline(t){g.drawImage(base,0,0,W,H);const x0=W<861?0:W*.42,w=W-x0;
  const mast={x:W*.965,y:H*.52};g.strokeStyle=col('white',.85);g.lineWidth=1.6*s;g.beginPath();const my=H*.85;for(const d of[-1,1]){g.moveTo(mast.x+d*13*s,my);g.lineTo(mast.x,mast.y)}for(let i=1;i<9;i++){const p=i/9,y=lerp(mast.y,my,p),q=lerp(mast.y,my,p-1/9);g.moveTo(mast.x-13*s*p,y);g.lineTo(mast.x+13*s*(p-1/9),q)}g.stroke();rings(mast.x,mast.y,t,120*s);
  const nu=W<861?Math.min(3,T.uavs):T.uavs,U=[];for(let i=0;i<nu;i++){const f=(i+.5)/nu;U.push({x:x0+w*(f*.9+.03)+Math.sin(t*.23+i*2)*34*s,y:H*([.25,.14,.27,.17,.31][i%5]+(W<861?.33:0))+Math.sin(t*.5+i*1.7)*13*s,z:s*(1+.25*(i%2))})}
  const C=[];for(let i=0;i<T.cars;i++){const d=i%2?1:-1,L=W+300*s,v=(d>0?70:54)*s,n=Math.ceil(T.cars/2),p=((((i>>1)+(i*.37%.3))/n*L+d*t*v)%L+L)%L-150*s;C.push({x:p,y:H*(d>0?.965:.898),d,pod:i%3===2})}
  links([...U,mast],t,W*.45);C.forEach((c,i)=>{if(c.x<x0||c.x>W)return;const u=U.reduce((a,b)=>Math.abs(a.x-c.x)<Math.abs(b.x-c.x)?a:b);link(u,{x:c.x,y:c.y-(c.pod?40:29)*s},t,i+9,.42)});
  C.sort((a,b)=>a.y-b.y).forEach(c=>car(c.x,c.y,s*(c.d>0?1.15:.95),c.d,c.pod,t));U.forEach(u=>uav(u.x,u.y,u.z,t));dot(mast.x,mast.y,7*s,'warm',1)}
function frame(ms){drawSkyline(ms/1000*T.speed+20);raf=still||!seen?0:requestAnimationFrame(frame)}
function go(){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
function size(){const r=cv.parentNode.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);s=Math.min(H/900,Math.max(W/1440,.62));cv.width=W*D;cv.height=H*D;g.setTransform(D,0,0,D,0,0);skyline();go()}
addEventListener('resize',size);size();
// Stop drawing while the cover is off screen
const watch=new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v!==seen){seen=v;if(v)go()}});watch.observe(cv);
}
