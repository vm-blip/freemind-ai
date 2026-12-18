// Original procedural neural field. Animation represents request lifecycle, not hidden model computations.
export function createNeuralField(canvas){
 const ctx=canvas.getContext('2d'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,nodes=[],edges=[],active=false,frame=0,lastPulse=0,seed=32;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function resize(){
  const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);width=r.width;height=r.height;canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);seed=32;
  nodes=Array.from({length:width<550?31:64},(_,i)=>{const x=(width<550?.12:.43)+rand()*(width<550?.84:.55),y=.035+rand()*.85;return {x:x*width,y:y*height,dx:0,dy:0,vx:0,vy:0,r:1.5+rand()*2.4,phase:rand()*6.28,branches:Array.from({length:4+Math.floor(rand()*4)},()=>[rand()*6.28,8+rand()*15])};});
  edges=[];nodes.forEach((n,i)=>{const nearest=nodes.map((m,j)=>({j,d:Math.hypot(n.x-m.x,n.y-m.y)})).filter(m=>m.j!==i&&m.d<Math.min(width,height)*.23).sort((a,b)=>a.d-b.d).slice(0,3);for(const m of nearest)if(!edges.some(e=>e.a===m.j&&e.b===i)) edges.push({a:i,b:m.j,k:(rand()-.5)*.25,p:rand(),rest:m.d});});draw(0);
 }
 function draw(time){
  const t=time/1000;ctx.clearRect(0,0,width,height);
  const motion=active&&!reduce.matches;
  const dt=Math.min(.032,Math.max(0,(time-(draw.last||time))/1000));draw.last=time;
  if(motion){
   for(const e of edges){const a=nodes[e.a],b=nodes[e.b],x=b.x+b.dx-a.x-a.dx,y=b.y+b.dy-a.y-a.dy,d=Math.hypot(x,y)||1,k=3*(d-e.rest)*dt/d;
    a.vx+=k*x;a.vy+=k*y;b.vx-=k*x;b.vy-=k*y;}
   for(const n of nodes){n.vx+=(8*Math.sin(t+n.phase)-2*n.dx-1.7*n.vx)*dt;n.vy+=(8*Math.cos(t+n.phase)-2*n.dy-1.7*n.vy)*dt;n.dx+=n.vx*dt;n.dy+=n.vy*dt;}
  }
  const pt=n=>({x:n.x+n.dx,y:n.y+n.dy});
  for(const e of edges){const a=pt(nodes[e.a]),b=pt(nodes[e.b]),mx=(a.x+b.x)/2+(b.y-a.y)*e.k,my=(a.y+b.y)/2-(b.x-a.x)*e.k;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mx,my,b.x,b.y);ctx.lineWidth=.55;ctx.strokeStyle=active?'rgba(189,130,66,.30)':'rgba(163,116,65,.13)';ctx.stroke();
   if(motion){const p=(t*.48+e.p)%1,u=1-p,x=u*u*a.x+2*u*p*mx+p*p*b.x,y=u*u*a.y+2*u*p*my+p*p*b.y;ctx.beginPath();ctx.arc(x,y,1.55,0,Math.PI*2);ctx.fillStyle='rgba(255,216,150,.9)';ctx.shadowBlur=8;ctx.shadowColor='#dca74b';ctx.fill();ctx.shadowBlur=0;}
  }
  for(const n of nodes){const a=pt(n),glow=motion?.38+.28*Math.sin(t*2+n.phase)+.2*Math.max(0,1-(time-lastPulse)/450):.23;
   for(const [angle,len] of n.branches){const x=a.x+Math.cos(angle)*len,y=a.y+Math.sin(angle)*len;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(a.x+Math.cos(angle+.35)*len*.62,a.y+Math.sin(angle+.35)*len*.62,x,y);ctx.strokeStyle='rgba(183,125,67,.24)';ctx.lineWidth=.6;ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(angle+.65)*len*.33,y+Math.sin(angle+.65)*len*.33);ctx.stroke();}
   const g=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,n.r*4);g.addColorStop(0,'rgba(255,218,157,'+Math.max(.1,glow)+')');g.addColorStop(.2,'rgba(206,146,73,.32)');g.addColorStop(1,'rgba(173,103,36,0)');ctx.fillStyle=g;ctx.fillRect(a.x-n.r*4,a.y-n.r*4,n.r*8,n.r*8);ctx.beginPath();ctx.arc(a.x,a.y,n.r*.7,0,Math.PI*2);ctx.fillStyle='rgba(220,167,96,'+(active?.8:.34)+')';ctx.fill();
  }
 }
 function tick(t){draw(t);if(active&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);else frame=0;}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(active&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);else draw(0);}
 new ResizeObserver(resize).observe(canvas);reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 return {setActive(v){active=v;canvas.classList.toggle('active',v);sync();},pulse(){lastPulse=performance.now();}};
}
