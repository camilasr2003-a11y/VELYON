// Globo 3D: gira continuamente, inclina com o mouse e pausa fora da tela ou com "reduzir movimento".
const cv=q('canvas'),c=cv.getContext('2d'),W=cv.width,H=cv.height,R=222,D=Math.PI/180
function layer(draw){const l=document.createElement('canvas');l.width=W;l.height=H;const x=l.getContext('2d');x.translate(700,630);x.scale(2,2);draw(x);return l}
function dot(x,X,Y,r,col){x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle=col;x.fill()}
function glow(x,X,Y,r,col){const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');dot(x,X,Y,r,g)}
// camadas fixas: brilho de fundo, estrelas, esfera e órbitas
const back=layer(x=>{glow(x,0,0,340,'#008aa685');glow(x,90,-90,260,'#00ff9830');for(let i=0;i<430;i++)dot(x,Math.random()*650-325,Math.random()*560-280,Math.random(),'#6aeedd70');dot(x,0,0,R,'#07243c');glow(x,80,-80,R,'#007e8844');x.strokeStyle='#4affd988';x.lineWidth=.8;x.stroke()})
const front=layer(x=>{x.lineWidth=.8;x.strokeStyle='#57d5ef42';for(let i=0;i<3;i++){x.beginPath();x.ellipse(0,0,320-i*14,86+i*15,-.48+i*.52,0,7);x.stroke()}})
// pontos da superfície (terra e oceano) como vetores unitários
const land=new Path2D('M-166 67L-130 70 -100 73 -60 58 -79 51 -54 48 -72 41 -81 30 -80 25 -88 30 -97 23 -89 17 -81 8 -77 8 -87 12 -106 20 -117 33 -124 49Z M-80 9L-72 12 -61 10 -50 2 -35 -6 -39 -17 -48 -26 -56 -37 -66 -54 -74 -51 -74 -24 -82 -6Z M-54 60L-72 79 -18 83 -26 66Z M-17 15L-16 28 -6 36 12 37 30 31 35 20 44 10 51 12 42 -2 39 -16 30 -33 17 -35 11 -18 13 -6 9 4 -6 5Z M-10 36L-10 44 -2 44 -5 49 8 54 14 57 5 60 26 72 43 67 70 75 135 67 109 20 74 9 53 25 43 14 32 34 23 40 18 43 16 38 8 44 2 39Z M-10 50L-6 59 1 51Z')
const probe=document.createElement('canvas').getContext('2d')
const unit=(a,b)=>{const A=(a+27)*D,B=b*D;return [Math.sin(A)*Math.cos(B),-Math.sin(B),Math.cos(A)*Math.cos(B)]}
const sea=[],ground=[]
for(let b=-89;b<90;b+=1.4)for(let a=-180,s=1.4/Math.max(.04,Math.cos(b*D));a<180;a+=s)(probe.isPointInPath(land,a,b)?ground:sea).push(...unit(a,b))
const nodes=[[-46,-23],[-74,40],[-100,20],[-77,3],[-58,-35],[-8,39],[2,49],[12,6],[30,-22],[26,60],[-49,-5],[34,31]].map(p=>unit(...p))
const routes=[[0,1,95],[0,5,83],[0,7,53],[0,4,24],[1,6,129],[1,2,52],[1,3,26],[5,9,46],[7,8,57],[6,11,42],[3,10,35],[10,0,12],[2,4,68],[5,7,23]].map(([i,j,h])=>{
 const u=nodes[i],w=nodes[j],o=Math.acos(Math.min(1,u[0]*w[0]+u[1]*w[1]+u[2]*w[2])),s=Math.sin(o)||1,lift=.04+h/420
 return {main:!i,at:t=>{const k1=Math.sin((1-t)*o)/s,k2=Math.sin(t*o)/s,e=1+lift*Math.sin(Math.PI*t);return [(u[0]*k1+w[0]*k2)*e,(u[1]*k1+w[1]*k2)*e,(u[2]*k1+w[2]*k2)*e]}}})
// rotação (giro + inclinação) e projeção na tela
let spin=0,tilt=0,yaw=0,mx=0,my=0,cr,sr,ct,st
function view(){cr=Math.cos((spin+yaw)*D);sr=Math.sin((spin+yaw)*D);ct=Math.cos(tilt);st=Math.sin(tilt)}
function proj(x,y,z){const x1=x*cr+z*sr,z1=z*cr-x*sr,y2=y*ct-z1*st,z2=y*st+z1*ct;return [R*(x1*.96-y2*.28),R*(y2*.96+x1*.28),z2]}
const hidden=([X,Y,Z])=>Z<0&&X*X+Y*Y<R*R
function draw(clock){
 view();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.drawImage(back,0,0);c.setTransform(2,0,0,2,700,630)
 const ocean=new Path2D();for(let i=0;i<sea.length;i+=3){const p=proj(sea[i],sea[i+1],sea[i+2]);if(p[2]>0)ocean.rect(p[0]-.7,p[1]-.7,1.4,1.4)}
 c.fillStyle='#3ab9cb72';c.fill(ocean)
 const lands=[new Path2D(),new Path2D(),new Path2D(),new Path2D()]
 for(let i=0;i<ground.length;i+=3){const p=proj(ground[i],ground[i+1],ground[i+2]);if(p[2]>0){const g=lands[Math.min(3,p[2]*4|0)];g.moveTo(p[0]+1.6,p[1]);g.arc(p[0],p[1],1.6,0,7)}}
 lands.forEach((g,k)=>{c.fillStyle='rgba(41,246,188,'+(.4+.18*k)+')';c.fill(g)})
 c.shadowColor='#00ffbb';c.shadowBlur=9
 routes.forEach(r=>{c.beginPath();let on=false;for(let k=0;k<=28;k++){const p=proj(...r.at(k/28));if(hidden(p)){on=false;continue}on?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);on=true}c.strokeStyle=r.main?'#5cffb9':'#7ceff3bb';c.lineWidth=r.main?1.65:1;c.stroke()})
 c.shadowBlur=0
 nodes.forEach((n,i)=>{const p=proj(...n);if(p[2]<.05)return;c.globalAlpha=Math.min(1,p[2]*3);glow(c,p[0],p[1],i?22:42,'#00ffad');dot(c,p[0],p[1],i?3.6:6,'white');c.strokeStyle='#6bffca';c.lineWidth=.8;c.beginPath();c.arc(p[0],p[1],i?7:14,0,7);c.stroke();c.globalAlpha=1})
 routes.forEach((r,j)=>{const t=(clock/(3100+j%5*530)+j*.37)%1;for(let k=0;k<10;k++){const a=t-k*.006;if(a<0)break;const p=proj(...r.at(a));if(hidden(p))break;if(!k)glow(c,p[0],p[1],13,'#19ffc4');dot(c,p[0],p[1],2.3-k*.19,k?'#60ffdcbb':'white')}})
 const h=proj(...nodes[0]);if(h[2]>.05){const s=clock%2500/2500;c.globalAlpha=(1-s)*Math.min(1,h[2]*3);c.strokeStyle='#6bffca';c.beginPath();c.arc(h[0],h[1],14+s*24,0,7);c.stroke();c.globalAlpha=1}
 c.setTransform(1,0,0,1,0,0);c.drawImage(front,0,0)
}
// animação, mouse, parallax e botão de pausa
const motion=q('#motion'),media=matchMedia('(prefers-reduced-motion: reduce)')
let active=!media.matches,visible=true,clock=0,last=0,frame
function tick(now){
 frame=requestAnimationFrame(tick)
 if(now-last<33)return
 const dt=last?Math.min(60,now-last):0;last=now;clock+=dt;spin=(spin+dt*.006)%360
 yaw+=(mx*18-yaw)*.06;tilt+=(my*.3-tilt)*.06;draw(clock)
}
function updateMotion(){
 cancelAnimationFrame(frame);last=0
 motion.textContent=active?'Ⅱ  Pausar animação':'▷  Animar globo'
 if(active&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
}
q('header').addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5})
addEventListener('scroll',()=>{if(active&&scrollY<innerHeight*1.2)cv.style.translate='0 '+Math.round(scrollY*.22)+'px'},{passive:true})
motion.onclick=()=>{active=!active;updateMotion()}
media.onchange=()=>{active=!media.matches;updateMotion()}
document.addEventListener('visibilitychange',updateMotion)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;updateMotion()}).observe(cv)
draw(0);updateMotion()
