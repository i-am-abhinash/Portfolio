/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Preserve the original photographic geometry. Move only fine energy detail along the disk. */
const image=document.querySelector('.cosmic-image');
const surface=document.querySelector('.cosmic-sparks');
if(image&&surface){
 const ctx=surface.getContext('2d',{alpha:true});
 if(ctx){
  const tex=document.createElement('canvas'),tc=tex.getContext('2d',{willReadFrequently:true});
  let W=0,H=0,cx=0,cy=0,orbX=0,orbY=0,source,detail,out;
  let ids,us,vs,weights,velocities,frame=0,last=0,elapsed=0,ready=false;
  const tilt=-.275,flat=.39,ct=Math.cos(tilt),st=Math.sin(tilt);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
  function weight(x,y){
   const border=smooth(1,W*.045,Math.min(x,W-1-x,y,H-1-y));
   const orb=smooth(W*.077,W*.123,Math.hypot(x-orbX,y-orbY));
   return border*orb;
  }
  function prepare(){
   if(!image.naturalWidth||!tc)return;
   W=Math.min(1152,image.naturalWidth);H=Math.round(W*image.naturalHeight/image.naturalWidth);
   cx=W*.575;cy=H*.445;orbX=W*.581;orbY=H*.357;
   tex.width=surface.width=W;tex.height=surface.height=H;
   tc.drawImage(image,0,0,W,H);
   try{source=tc.getImageData(0,0,W,H).data}catch(e){return}
   // Local low-pass lighting stays in place; high-frequency energy is advected.
   tc.clearRect(0,0,W,H);tc.filter='blur(7px)';tc.drawImage(image,0,0,W,H);tc.filter='none';
   const low=tc.getImageData(0,0,W,H).data;
   detail=new Int16Array(W*H*4);
   for(let i=0;i<detail.length;i+=4)for(let k=0;k<3;k++)detail[i+k]=source[i+k]-low[i+k];
   out=ctx.createImageData(W,H);
   const ii=[],uu=[],vv=[],ww=[],ss=[];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const dx=x-cx,dy=y-cy,u=dx*ct+dy*st,v=(-dx*st+dy*ct)/flat,r=Math.hypot(u,v)/W;
    const a=weight(x,y)*smooth(.095,.16,r)*(1-smooth(.53,.74,r));
    if(a>.004){ii.push((y*W+x)*4);uu.push(u);vv.push(v);ww.push(a);ss.push(.34+.07/(r+.25));}
   }
   ids=Uint32Array.from(ii);us=Float32Array.from(uu);vs=Float32Array.from(vv);weights=Float32Array.from(ww);velocities=Float32Array.from(ss);
   ready=true;sync();
  }
  function paint(time){
   const data=out.data;
   // Full-turn orbital flow without ever copying the sphere or shifting the photograph.
   for(let k=0;k<ids.length;k++){
    const i=ids[k],a=time*velocities[k],ca=Math.cos(a),sa=Math.sin(a),u=us[k],v=vs[k];
    const x0=u*ca+v*sa,y0=(-u*sa+v*ca)*flat;
    const x=cx+x0*ct-y0*st,y=cy+x0*st+y0*ct;
    if(x<0||y<0||x>=W-1||y>=H-1){data[i+3]=0;continue}
    const blend=weights[k]*weight(x,y);
    if(blend<.004){data[i+3]=0;continue}
    const xx=Math.floor(x),yy=Math.floor(y),fx=x-xx,fy=y-yy,p=(yy*W+xx)*4,q=p+4,s=p+W*4,t=s+4;
    // Replace stationary detail with moving detail, not a second image.
    for(let z=0;z<3;z++){
     const top=detail[p+z]*(1-fx)+detail[q+z]*fx,bot=detail[s+z]*(1-fx)+detail[t+z]*fx;
     const moving=top*(1-fy)+bot*fy;
     data[i+z]=clamp(source[i+z]+(moving-detail[i+z])*.95,0,255);
    }
    data[i+3]=Math.round(blend*255);
   }
   ctx.putImageData(out,0,0);
  }
  function draw(t){
   frame=0;if(!ready||reduced.matches||document.hidden)return;
   if(!last||t-last>=41){if(last)elapsed+=Math.min(.15,(t-last)/1000);last=t;paint(elapsed);surface.classList.add('orbit-ready')}
   frame=requestAnimationFrame(draw);
  }
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(!ready||reduced.matches||document.hidden){surface.classList.remove('orbit-ready');return}frame=requestAnimationFrame(draw)}
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  if(image.complete)prepare();else image.addEventListener('load',prepare,{once:true});
 }
}
