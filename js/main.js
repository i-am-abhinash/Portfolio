/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Reference artwork: animated elliptical texture in Canvas 2D.
   The original photograph remains beneath the moving, softly masked disk. */
const image=document.querySelector('.cosmic-image');
const surface=document.querySelector('.cosmic-sparks');
if(image&&surface){
 const ctx=surface.getContext('2d',{alpha:true});
 if(ctx){
  const texture=document.createElement('canvas'),mask=document.createElement('canvas');
  const tx=texture.getContext('2d'),mx=mask.getContext('2d');
  let iw=0,ih=0,cx=0,cy=0,frame=0,last=0,elapsed=0,ready=false;
  let w=1,h=1,scale=1,ox=0,oy=0;
  const tilt=-.275,flatten=.39;
  function prepare(){
   if(!image.naturalWidth||!tx||!mx)return;
   iw=image.naturalWidth;ih=image.naturalHeight;cx=iw*.575;cy=ih*.445;
   texture.width=mask.width=iw;texture.height=mask.height=ih;
   mx.clearRect(0,0,iw,ih);
   // A feathered elliptical annulus preserves the outer space and central sphere.
   mx.save();mx.translate(cx,cy);mx.rotate(tilt);mx.scale(1,flatten);
   const g=mx.createRadialGradient(0,0,0,0,0,iw*.78);
   g.addColorStop(0,'rgba(255,255,255,0)');
   g.addColorStop(.13,'rgba(255,255,255,0)');
   g.addColorStop(.23,'rgba(255,255,255,1)');
   g.addColorStop(.78,'rgba(255,255,255,1)');
   g.addColorStop(1,'rgba(255,255,255,0)');
   mx.fillStyle=g;mx.fillRect(-iw,-iw,2*iw,2*iw);mx.restore();
   mx.globalCompositeOperation='destination-out';
   const orbX=iw*.581,orbY=ih*.357;
   const protect=mx.createRadialGradient(orbX,orbY,iw*.061,orbX,orbY,iw*.105);
   protect.addColorStop(0,'rgba(0,0,0,1)');protect.addColorStop(1,'rgba(0,0,0,0)');
   mx.fillStyle=protect;mx.fillRect(0,0,iw,ih);
   mx.globalCompositeOperation='source-over';
   // Fade the source at image boundaries before rotating it.
   tx.clearRect(0,0,iw,ih);tx.drawImage(image,0,0,iw,ih);
   tx.globalCompositeOperation='destination-in';tx.drawImage(mask,0,0);
   const edge=iw*.025;
   for(const [x0,y0,x1,y1,x,y,ww,hh] of [[0,0,edge,0,0,0,edge,ih],[iw,0,iw-edge,0,iw-edge,0,edge,ih],[0,0,0,edge,0,0,iw,edge],[0,ih,0,ih-edge,0,ih-edge,iw,edge]]){
    const fade=tx.createLinearGradient(x0,y0,x1,y1);fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(1,'rgba(0,0,0,1)');
    tx.save();tx.beginPath();tx.rect(x,y,ww,hh);tx.clip();tx.fillStyle=fade;tx.fillRect(x,y,ww,hh);tx.restore();
   }
   tx.globalCompositeOperation='source-over';ready=true;resize();sync();
  }
  function resize(){
   w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);
   const d=Math.min(devicePixelRatio||1,1.25);
   surface.width=Math.round(w*d);surface.height=Math.round(h*d);
   ctx.setTransform(d,0,0,d,0,0);
   if(ready){scale=Math.max(w/iw,h/ih);ox=(w-iw*scale)/2;oy=(h-ih*scale)/2}
  }
  function paint(angle){
   ctx.clearRect(0,0,w,h);
   ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
   // Rotate in the inclined disk plane, not in screen space.
   ctx.translate(cx,cy);ctx.rotate(tilt);ctx.scale(1,flatten);
   ctx.rotate(angle);ctx.scale(1,1/flatten);ctx.rotate(-tilt);ctx.translate(-cx,-cy);
   ctx.drawImage(texture,0,0);ctx.restore();
   // Preserve the stationary sphere and soften the transition to untouched artwork.
   ctx.globalCompositeOperation='destination-in';
   ctx.drawImage(mask,ox,oy,iw*scale,ih*scale);
   ctx.globalCompositeOperation='source-over';
  }
  function draw(t){
   frame=0;if(!ready||reduced.matches||document.hidden)return;
   if(last){elapsed+=Math.min(.10,(t-last)/1000)}
   last=t;paint(elapsed*.31);surface.classList.add('orbit-ready');
   frame=requestAnimationFrame(draw);
  }
  function sync(){
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;
   if(!ready||reduced.matches||document.hidden){surface.classList.remove('orbit-ready');ctx.clearRect(0,0,w,h);return}
   frame=requestAnimationFrame(draw);
  }
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  if(image.complete)prepare();else image.addEventListener('load',prepare,{once:true});
 }
}
