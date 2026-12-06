/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const menu=document.querySelector('.mobile-menu-btn');
const nav=document.querySelector('.rail-links');
const mobile=window.matchMedia('(max-width:780px)');
function setMenu(open,restore=false){if(!menu||!nav)return;menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);if(open)nav.querySelector('a')?.focus();else if(restore)menu.focus()}
menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(mobile.matches)setMenu(false)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true')setMenu(false,true)});
mobile.addEventListener('change',()=>setMenu(false));
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home';for(const l of links){const section=document.getElementById(l.hash.slice(1));if(section&&section.getBoundingClientRect().top<=150){if(id==='home'||section.offsetTop>=document.getElementById(id).offsetTop)id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Full-viewport perspective 3D scene, persistent behind every section. */
const host=document.getElementById('canvas-container');
if(host){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});
 if(ctx){
  let w=1,h=1,frame=0,last=-100,px=0,py=0,tx=0,ty=0;
  const TAU=Math.PI*2;
  const stars=Array.from({length:86},(_,i)=>({x:(i*.61803398875)%1,y:(i*.38196601125+.17)%1,z:(i*.173205)%1}));
  function torus(cx,cy,r,time,phase,alpha,tilt){
   const angle=time*.00010+phase,ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(tilt),sb=Math.sin(tilt);
   const major=r*.77,minor=r*.23;
   const nu=w<780?48:72,nv=10;
   const verts=[];
   for(let u=0;u<nu;u++){
    const a=u*TAU/nu,cu=Math.cos(a),su=Math.sin(a);
    for(let v=0;v<nv;v++){
     const b=v*TAU/nv,x=(major+minor*Math.cos(b))*cu,y=(major+minor*Math.cos(b))*su,z=minor*Math.sin(b);
     const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*cb-Z*sb,depth=y*sb+Z*cb;
     const k=4*r/(4*r-depth);
     verts.push([cx+X*k,cy+Y*k,depth]);
    }
   }
   const glow=ctx.createRadialGradient(cx,cy,r*.25,cx,cy,r*1.4);
   glow.addColorStop(0,'rgba(48,80,150,0)');glow.addColorStop(.48,'rgba(48,80,150,'+alpha*.12+')');glow.addColorStop(1,'rgba(48,80,150,0)');
   ctx.fillStyle=glow;ctx.fillRect(cx-r*1.4,cy-r*1.4,r*2.8,r*2.8);
   const edges=[];
   for(let u=0;u<nu;u++)for(let v=0;v<nv;v++){
    const a=verts[u*nv+v],b=verts[((u+1)%nu)*nv+v];
    edges.push([a,b,(a[2]+b[2])/2,v===0||v===5]);
    if(u%6===0){const c=verts[u*nv+(v+1)%nv];edges.push([a,c,(a[2]+c[2])/2,false])}
   }
   edges.sort((a,b)=>a[2]-b[2]);
   for(const [a,b,z,highlight] of edges){
    const depth=Math.max(0,Math.min(1,(z/r+1)/2));
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
    ctx.strokeStyle='rgba('+(highlight?'144,187,255':'89,130,211')+','+(alpha*(highlight?.14+depth*.45:.035+depth*.14))+')';
    ctx.lineWidth=highlight?1.35:.7;ctx.stroke();
   }
  }
  function render(t){
   ctx.clearRect(0,0,w,h);px+=(tx-px)*.045;py+=(ty-py)*.045;
   const scroll=reduced.matches?0:window.scrollY;
   const shift=Math.sin(scroll*.0011),wave=Math.cos(scroll*.0008);
   const s=Math.min(w,h);
   /* Large central object crosses the main content and edges; smaller meshes distribute depth across the viewport. */
   torus(w*.48+px*32+shift*w*.08,h*.47+py*24,s*(w<780?.66:.69),t,.25,.88,.86+wave*.12);
   if(w>=780){
    torus(w*.05-px*18,h*.12+shift*55,s*.34,t*.7,1.1,.59,-.64);
    torus(w*.94+px*20,h*.86-wave*45,s*.37,t*.82,2.2,.63,1.1);
   }else{
    torus(w*.82,h*.87+shift*30,s*.34,t*.7,1.5,.55,-.55);
   }
   for(const p of stars.slice(0,w<780?36:86)){ctx.beginPath();ctx.arc(p.x*w+px*p.z*12,p.y*h+py*p.z*12,.4+p.z*.85,0,TAU);ctx.fillStyle='rgba(180,200,237,'+(.09+p.z*.15)+')';ctx.fill()}
  }
  function resize(){w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);render(reduced.matches?0:performance.now())}
  function draw(t){frame=0;if(document.hidden||reduced.matches)return;if(t-last>=40){last=t;render(t)}frame=requestAnimationFrame(draw)}
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(document.hidden)return;if(reduced.matches){render(0);return}frame=requestAnimationFrame(draw)}
  window.addEventListener('pointermove',e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5},{passive:true});
  window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);resize();sync();
 }
}
