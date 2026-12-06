/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* One opaque photographic frame, with circulating light rather than a warped duplicate. */
const image=document.querySelector('.cosmic-image');
const surface=document.querySelector('.cosmic-sparks');
if(image&&surface){
 const ctx=surface.getContext('2d',{alpha:false});
 if(ctx){
  const N=2048,TAU=Math.PI*2,lookup=new Float32Array(N);
  for(let i=0;i<N;i++){
   const a=i*TAU/N;
   lookup[i]=.76+.30*Math.cos(a)+.17*Math.cos(3*a+.6)+.09*Math.cos(7*a-.9);
  }
  let source,output,ids,phase,strength,bands,ready=false,frame=0,last=0,elapsed=0;
  function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
  function prepare(){
   if(!image.naturalWidth)return;
   const W=Math.min(1536,image.naturalWidth),H=Math.round(W*image.naturalHeight/image.naturalWidth);
   surface.width=W;surface.height=H;
   ctx.drawImage(image,0,0,W,H);
   try{source=ctx.getImageData(0,0,W,H);output=ctx.createImageData(W,H)}catch(e){return}
   output.data.set(source.data);
   const ii=[],pp=[],ss=[],bb=[];
   const ct=Math.cos(-.275),st=Math.sin(-.275),cx=W*.575,cy=H*.445;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=(y*W+x)*4,r=source.data[i],g=source.data[i+1],b=source.data[i+2];
    const dx=x-cx,dy=y-cy,u=dx*ct+dy*st,v=(-dx*st+dy*ct)/.39;
    const radius=Math.hypot(u,v)/W;
    const orb=smooth(W*.07,W*.12,Math.hypot(x-W*.581,y-H*.357));
    const disk=smooth(.065,.14,radius)*(1-smooth(.61,.81,radius));
    const blue=smooth(12,48,b-r)*smooth(14,80,g);
    const edge=smooth(0,W*.035,Math.min(x,y,W-1-x,H-1-y));
    const a=orb*disk*blue*edge;
    if(a<.025)continue;
    const band=radius<.24?0:radius<.42?1:2;
    const theta=Math.atan2(v,u)+TAU;
    ii.push(i);pp.push(Math.round(theta*N/TAU+radius*2600)&(N-1));ss.push(a);bb.push(band);
   }
   ids=Uint32Array.from(ii);phase=Uint16Array.from(pp);strength=Float32Array.from(ss);bands=Uint8Array.from(bb);
   ready=true;sync();
  }
  function paint(t){
   const dst=output.data,src=source.data;
   const shifts=[Math.floor(t*190),Math.floor(t*138),Math.floor(t*98)];
   for(let k=0;k<ids.length;k++){
    const i=ids[k],a=strength[k],v=lookup[(phase[k]-shifts[bands[k]])&(N-1)];
    const factor=1+a*(v-.85)*.86;
    dst[i]=src[i]*factor;dst[i+1]=src[i+1]*factor;dst[i+2]=src[i+2]*factor;
   }
   ctx.putImageData(output,0,0);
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
