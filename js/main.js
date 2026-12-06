/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Seamless reference motion: inverse-map pixels inside the disk.
   Never rotate the rectangular image or sample beyond its original bounds. */
const image=document.querySelector('.cosmic-image');
const surface=document.querySelector('.cosmic-sparks');
if(image&&surface){
 const ctx=surface.getContext('2d',{alpha:true});
 if(ctx){
  const tex=document.createElement('canvas'),tc=tex.getContext('2d',{willReadFrequently:true});
  const tilt=-.275,flat=.39,ct=Math.cos(tilt),st=Math.sin(tilt);
  let W=0,H=0,cx=0,cy=0,orbX=0,orbY=0,source=null,output=null;
  let indices=[],localX=[],localY=[],weights=[];
  let frame=0,last=0,elapsed=0,ready=false;
  function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
  function safeWeight(x,y){
   const edge=Math.min(x,W-1-x,y,H-1-y);
   const border=smooth(1,W*.075,edge);
   const orb=smooth(W*.067,W*.113,Math.hypot(x-orbX,y-orbY));
   return border*orb;
  }
  function prepare(){
   if(!image.naturalWidth||!tc)return;
   W=Math.min(960,image.naturalWidth);H=Math.max(1,Math.round(W*image.naturalHeight/image.naturalWidth));
   cx=W*.575;cy=H*.445;orbX=W*.581;orbY=H*.357;
   tex.width=surface.width=W;tex.height=surface.height=H;
   tc.drawImage(image,0,0,W,H);
   try{source=tc.getImageData(0,0,W,H).data}catch(error){return}
   output=ctx.createImageData(W,H);
   const ii=[],lx=[],ly=[],ww=[];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const dx=x-cx,dy=y-cy;
    const u=dx*ct+dy*st,v=(-dx*st+dy*ct)/flat;
    const r=Math.hypot(u,v)/W;
    const a=safeWeight(x,y)*smooth(.09,.18,r)*(1-smooth(.52,.75,r));
    if(a>.004){ii.push((y*W+x)*4);lx.push(u);ly.push(v);ww.push(a)}
   }
   indices=Uint32Array.from(ii);localX=Float32Array.from(lx);localY=Float32Array.from(ly);weights=Float32Array.from(ww);
   ready=true;sync();
  }
  function paint(angle){
   const out=output.data,ca=Math.cos(angle),sa=Math.sin(angle);
   for(let k=0;k<indices.length;k++){
    const i=indices[k],u=localX[k],v=localY[k];
    const a=u*ca+v*sa,b=(-u*sa+v*ca)*flat;
    const x=cx+a*ct-b*st,y=cy+a*st+b*ct;
    // Reject out-of-bounds samples, fading gradually before the source edge.
    if(x<0||y<0||x>=W-1||y>=H-1){out[i+3]=0;continue}
    const alpha=weights[k]*safeWeight(x,y);
    if(alpha<.004){out[i+3]=0;continue}
    const xx=Math.floor(x),yy=Math.floor(y),fx=x-xx,fy=y-yy;
    const p=(yy*W+xx)*4,q=p+4,s=p+W*4,t=s+4;
    for(let channel=0;channel<3;channel++){
     const top=source[p+channel]*(1-fx)+source[q+channel]*fx;
     const bot=source[s+channel]*(1-fx)+source[t+channel]*fx;
     out[i+channel]=top*(1-fy)+bot*fy;
    }
    out[i+3]=Math.round(alpha*255);
   }
   ctx.putImageData(output,0,0);
  }
  function draw(t){
   frame=0;if(!ready||reduced.matches||document.hidden)return;
   if(!last||t-last>=41){
    if(last)elapsed+=Math.min(.12,(t-last)/1000);
    last=t;paint(elapsed*.31);surface.classList.add('orbit-ready');
   }
   frame=requestAnimationFrame(draw);
  }
  function sync(){
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;
   if(!ready||reduced.matches||document.hidden){surface.classList.remove('orbit-ready');return}
   frame=requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  if(image.complete)prepare();else image.addEventListener('load',prepare,{once:true});
 }
}
