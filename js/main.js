/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* The exact reference is now a regular HTML image. Only glints are animated. */
const sparkCanvas=document.querySelector('.cosmic-sparks');
if(sparkCanvas){
 const ctx=sparkCanvas.getContext('2d');
 if(ctx){
  let w=1,h=1,frame=0,last=0;
  const TAU=2*Math.PI;
  const glints=Array.from({length:60},(_,i)=>({a:i*2.399963,ring:i%2,r:(i*.6180339)%1,size:.55+(i%5)*.23,speed:.00012+(i%7)*.000012}));
  function resize(){w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);const d=Math.min(devicePixelRatio||1,1.5);sparkCanvas.width=Math.round(w*d);sparkCanvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);}
  function draw(t){
   frame=0;if(reduced.matches||document.hidden)return;
   if(t-last>=33){
    last=t;ctx.clearRect(0,0,w,h);
    const scale=Math.max(w/1536,h/864),dw=1536*scale,dh=864*scale;
    const cx=(w-dw)/2+dw*.565,cy=(h-dh)/2+dh*.45;
    ctx.globalCompositeOperation='lighter';
    for(const p of glints){
     const angle=p.a+t*p.speed,r=dw*(p.ring?.36+p.r*.085:.115+p.r*.12);
     const xx=r*Math.cos(angle),yy=r*Math.sin(angle)*.35;
     const x=cx+xx*.961-yy*(-.276),y=cy+xx*(-.276)+yy*.961;
     if(x<0||x>w||y<0||y>h)continue;
     const alpha=.16+.28*(.5+.5*Math.sin(p.a+t*.0015));
     ctx.fillStyle='rgba(91,205,255,'+alpha*.18+')';ctx.beginPath();ctx.arc(x,y,p.size*2.8,0,TAU);ctx.fill();
     ctx.fillStyle='rgba(208,249,255,'+alpha+')';ctx.beginPath();ctx.arc(x,y,p.size,0,TAU);ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';
   }
   frame=requestAnimationFrame(draw);
  }
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,w,h);if(!reduced.matches&&!document.hidden)frame=requestAnimationFrame(draw)}
  window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);resize();sync();
 }
}
