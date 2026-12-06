/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Ice Ring: full-viewport animated neon orbits */
const host=document.getElementById('canvas-container');
if(host){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});
 if(ctx){
  let w=1,h=1,frame=0,last=-100,px=0,py=0,tx=0,ty=0;
  const TAU=Math.PI*2;
  const stars=Array.from({length:75},(_,i)=>({x:(i*.61803398875)%1,y:(i*.38196601125+.17)%1,z:(i*.173205)%1}));
  function drawGlow(cx,cy,r,alpha){
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
   g.addColorStop(0,'rgba(169,231,255,'+alpha*.12+')');
   g.addColorStop(.45,'rgba(90,185,235,'+alpha*.07+')');
   g.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.fill();
  }
  function ringSystem(cx,cy,size,time,phase,alpha){
   const drift=Math.sin(time*.00018+phase)*10,angle=time*.00022+phase;
   drawGlow(cx,cy,size*1.1,alpha);
   for(let i=0;i<5;i++){
    const rx=size*(.62+i*.12),ry=rx*(.34+i*.015),rotation=angle+i*.34;
    const x=cx+drift*.35;
    ctx.beginPath();ctx.ellipse(x,cy,rx,ry,rotation,0,TAU);
    ctx.strokeStyle='rgba(90,185,235,'+alpha*.08+')';ctx.lineWidth=5+i*.3;ctx.stroke();
    ctx.strokeStyle='rgba(169,231,255,'+alpha*(.16+i*.04)+')';ctx.lineWidth=1.2+i*.15;ctx.stroke();
    // Light travels along the exact tilted orbit.
    const a=angle*(1+i*.08)+i*.85;
    const dx=rx*Math.cos(a),dy=ry*Math.sin(a);
    const ox=x+dx*Math.cos(rotation)-dy*Math.sin(rotation);
    const oy=cy+dx*Math.sin(rotation)+dy*Math.cos(rotation);
    ctx.beginPath();ctx.arc(ox,oy,1.5+i*.15,0,TAU);
    ctx.fillStyle='rgba(216,244,255,'+alpha*.72+')';ctx.fill();
   }
  }
  function drawStars(){
   for(const p of stars.slice(0,w<780?28:75)){
    ctx.beginPath();ctx.arc(p.x*w+px*p.z*12,p.y*h+py*p.z*12,.4+p.z*.9,0,TAU);
    ctx.fillStyle='rgba(180,225,245,'+(.08+p.z*.14)+')';ctx.fill();
   }
  }
  function render(t){
   ctx.clearRect(0,0,w,h);px+=(tx-px)*.045;py+=(ty-py)*.045;
   const scroll=reduced.matches?0:window.scrollY,wave=Math.sin(scroll*.0012),s=Math.min(w,h);
   ringSystem(w*.52+px*28,h*.48+py*20,s*(w<780?.35:.42),t,.1,.95);
   ringSystem(w*.18-px*10,h*.18+wave*24,s*.18,t,1.6,.55);
   ringSystem(w*.84+px*12,h*.80-wave*20,s*.22,t,2.7,.60);
   drawStars();
  }
  function resize(){w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);render(reduced.matches?0:performance.now())}
  function draw(t){frame=0;if(document.hidden||reduced.matches)return;if(t-last>=33){last=t;render(t)}frame=requestAnimationFrame(draw)}
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(document.hidden)return;if(reduced.matches){render(0);return}frame=requestAnimationFrame(draw)}
  window.addEventListener('pointermove',e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5},{passive:true});
  window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);resize();sync();
 }
}
