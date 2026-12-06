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
/* Perspective-projected 3D orbital sculpture, rendered with native canvas. */
const host=document.getElementById('canvas-container');
if(host){
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.style.cssText='width:100%;height:100%;display:block';
 const ctx=canvas.getContext('2d',{alpha:true});if(ctx){host.append(canvas);
 let w=0,h=0,frame=0,last=-100,px=0,py=0,tx=0,ty=0;
 const stars=Array.from({length:65},(_,i)=>({x:(i*.61803398875)%1,y:(i*.38196601125+.17)%1,z:(i*.173205)%1}));
 function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);if(reduced.matches)render(0)}
 function sculpture(cx,cy,r,t,opacity){
   const segments=96,angle=t*.00012,tilt=.73+Math.sin(angle*.6)*.14;
   const rotate=(x,y,z)=>{let a=x*Math.cos(angle)-z*Math.sin(angle),b=x*Math.sin(angle)+z*Math.cos(angle);return [a,y*Math.cos(tilt)-b*Math.sin(tilt),y*Math.sin(tilt)+b*Math.cos(tilt)]};
   const project=(x,y,z)=>{const p=rotate(x,y,z),k=4*r/(4*r-p[2]);return [cx+p[0]*k,cy+p[1]*k,p[2]]};
   const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.7);glow.addColorStop(0,'rgba(42,86,174,'+opacity*.23+')');glow.addColorStop(.6,'rgba(30,61,122,'+opacity*.10+')');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(cx-r*1.7,cy-r*1.7,r*3.4,r*3.4);
   const lines=[];
   for(let ring=0;ring<5;ring++){const tilt2=ring*Math.PI/5+.25;for(let i=0;i<segments;i++){const pts=[i,i+1].map(n=>{const a=n*2*Math.PI/segments,rr=r*(.77+ring*.075);return project(rr*Math.cos(a),rr*Math.sin(a)*Math.cos(tilt2),rr*Math.sin(a)*Math.sin(tilt2))});lines.push({a:pts[0],b:pts[1],z:(pts[0][2]+pts[1][2])/2,ring})}}
   lines.sort((a,b)=>a.z-b.z);for(const l of lines){const depth=Math.max(0,Math.min(1,(l.z/r+1)/2));ctx.beginPath();ctx.moveTo(l.a[0],l.a[1]);ctx.lineTo(l.b[0],l.b[1]);ctx.strokeStyle='rgba('+ (l.ring%2?'117,167,255':'83,120,232')+','+opacity*(.07+depth*.34)+')';ctx.lineWidth=.65+depth*1.5;ctx.stroke()}
 }
 function render(t){ctx.clearRect(0,0,w,h);px+=(tx-px)*.04;py+=(ty-py)*.04;const r=Math.min(w,h)*.34;sculpture(w*.79+px*22,h*.35+py*18,r,t,.9);if(w>780)sculpture(w*.16-px*12,h*.84-py*12,r*.64,t*.65,.43);for(const p of stars.slice(0,w<780?25:65)){ctx.beginPath();ctx.arc(p.x*w+px*p.z*9,p.y*h+py*p.z*9,.5+p.z,0,Math.PI*2);ctx.fillStyle='rgba(172,200,255,'+(.08+p.z*.18)+')';ctx.fill()}}
 function draw(t){frame=0;if(document.hidden||reduced.matches)return;if(t-last>=32){last=t;render(t)}frame=requestAnimationFrame(draw)}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(document.hidden)return;if(reduced.matches){render(0);return}frame=requestAnimationFrame(draw)}
 window.addEventListener('pointermove',e=>{tx=e.clientX/Math.max(w,1)-.5;ty=e.clientY/Math.max(h,1)-.5},{passive:true});window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);resize();sync();
 }}
