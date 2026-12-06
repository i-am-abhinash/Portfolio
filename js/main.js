/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Orbital sculpture — perspective-projected 3D geometry, no image assets. */
(()=>{
 const canvas=document.querySelector('.bg-3d');if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 const TAU=Math.PI*2;
 let w=1,h=1,dpr=1,frame=0,last=0,elapsed=0,px=0,py=0,tx=0,ty=0;
 const rings=[
  {r:1.08,x:1.07,y:.40,z:-.28,speed:.22,width:3.3},
  {r:1.39,x:.90,y:-.48,z:.36,speed:-.17,width:2.6},
  {r:1.75,x:1.25,y:.72,z:-.16,speed:.13,width:2.1},
  {r:2.12,x:.93,y:-.26,z:-.43,speed:-.10,width:1.5}
 ];
 const stars=Array.from({length:72},(_,i)=>({x:(i*.61803398875+.12)%1,y:(i*.38196601125+.31)%1,z:(i*.173205+.2)%1}));
 function rot(p,ax,ay,az){
  const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);
  const y=p[1]*cx-p[2]*sx,z=p[1]*sx+p[2]*cx;
  const x=p[0]*cy+z*sy,zz=-p[0]*sy+z*cy;
  return [x*cz-y*sz,x*sz+y*cz,zz];
 }
 function project(p,cx,cy,f){const k=f/(f-p[2]);return {x:cx+p[0]*k,y:cy+p[1]*k,z:p[2],k}}
 function glow(x,y,r,rgb,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.32,'rgba('+rgb+','+(a*.30)+')');g.addColorStop(1,'rgba('+rgb+',0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 function sphere(cx,cy,r,t){
  glow(cx,cy,r*2.8,'25,104,182',.16);
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.clip();
  const g=ctx.createRadialGradient(cx-r*.40,cy-r*.43,r*.045,cx,cy,r*1.12);
  g.addColorStop(0,'#b5e6ff');g.addColorStop(.16,'#579dc7');g.addColorStop(.42,'#16486d');g.addColorStop(.73,'#071c31');g.addColorStop(1,'#01050b');
  ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,2*r,2*r);
  // Faint curved meridians follow the surface, with an illuminated side and dark side.
  for(let i=0;i<9;i++){
   const a=i*TAU/9+t*.16;
   ctx.beginPath();ctx.ellipse(cx,cy,Math.max(.01,Math.abs(Math.cos(a)))*r,r,.26,0,TAU);
   ctx.lineWidth=.65;ctx.strokeStyle='rgba(169,231,255,'+(.022+.030*Math.abs(Math.sin(a)))+')';ctx.stroke();
  }
  ctx.restore();
  const rim=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
  rim.addColorStop(0,'rgba(169,231,255,.74)');rim.addColorStop(.48,'rgba(78,155,221,.22)');rim.addColorStop(1,'rgba(19,61,109,.06)');
  ctx.beginPath();ctx.arc(cx,cy,r-.5,0,TAU);ctx.strokeStyle=rim;ctx.lineWidth=1.6;ctx.stroke();
 }
 function build(ring,t,cx,cy,base,f){
  const N=w<780?96:144,pts=[];
  for(let i=0;i<=N;i++){
   const a=i*TAU/N;
   const p=rot([Math.cos(a)*base*ring.r,Math.sin(a)*base*ring.r,0],ring.x+.13*Math.sin(t*.14+ring.y),ring.y+.22*Math.sin(t*.12+ring.x),ring.z+t*ring.speed*.15);
   const v=project(p,cx,cy,f);v.a=a;pts.push(v);
  }
  return {ring,pts};
 }
 function drawSegments(systems,front,t,base){
  const list=[];
  for(const {ring,pts} of systems)for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],z=(a.z+b.z)*.5;
   if((z>=0)!==front)continue;
   const wave=.5+.5*Math.cos(a.a-t*ring.speed*4);
   list.push({a,b,z,ring,wave});
  }
  list.sort((a,b)=>a.z-b.z);
  ctx.lineCap='round';
  for(const {a,b,z,ring,wave} of list){
   const d=Math.max(0,Math.min(1,(z/base+2.2)/4.4));
   const intensity=(front?.31:.13)+d*.18+wave**8*.25;
   const width=ring.width*(a.k+b.k)*.5;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
   ctx.strokeStyle='rgba(43,138,217,'+(intensity*.13)+')';ctx.lineWidth=width*4.8;ctx.stroke();
   ctx.strokeStyle='rgba(74,172,234,'+(intensity*.55)+')';ctx.lineWidth=width*1.8;ctx.stroke();
   ctx.strokeStyle='rgba(186,234,255,'+intensity+')';ctx.lineWidth=Math.max(.65,width*.56);ctx.stroke();
  }
 }
 function render(t){
  ctx.clearRect(0,0,w,h);
  px+=(tx-px)*.045;py+=(ty-py)*.045;
  for(const s of stars){ctx.beginPath();ctx.arc(s.x*w+px*s.z*10,s.y*h+py*s.z*10,.45+s.z*.7,0,TAU);ctx.fillStyle='rgba(158,217,255,'+(.055+s.z*.11)+')';ctx.fill()}
  const cx=w*.56+px*24,cy=h*.48+py*20;
  // Broad sculpture across the screen; scale down on narrow devices.
  const base=Math.min(w*.205,h*.285),f=base*7.6;
  const systems=rings.map(r=>build(r,t,cx,cy,base,f));
  glow(cx,cy,base*1.8,'16,69,127',.13);
  drawSegments(systems,false,t,base);
  sphere(cx,cy,base*.41,t);
  drawSegments(systems,true,t,base);
  // Moving highlights travel along the actual projected 3D geometry.
  for(const {ring,pts} of systems){
   for(let k=0;k<4;k++){
    const a=((t*ring.speed*1.8+k*TAU/4)%TAU+TAU)%TAU;
    const index=Math.floor(a/TAU*(pts.length-1)),p=pts[index];
    if(p.z<0&&Math.hypot(p.x-cx,p.y-cy)<base*.41)continue;
    const r=1.4+p.k*.8;glow(p.x,p.y,r*5,'91,194,255',.23);
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fillStyle='rgba(192,239,255,.72)';ctx.fill();
   }
  }
 }
 function resize(){
  w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);dpr=Math.min(devicePixelRatio||1,1.5);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);render(reduced.matches?0:elapsed);
 }
 function draw(t){frame=0;if(reduced.matches||document.hidden)return;if(!last||t-last>=32){if(last)elapsed+=Math.min(.12,(t-last)/1000);last=t;render(elapsed)}frame=requestAnimationFrame(draw)}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(document.hidden)return;if(reduced.matches){px=py=tx=ty=0;render(0);return}frame=requestAnimationFrame(draw)}
 window.addEventListener('pointermove',e=>{if(!reduced.matches){tx=e.clientX/w-.5;ty=e.clientY/h-.5}},{passive:true});
 window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);resize();sync();
})();
