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
/* Draw subtle elliptical rings and a small particle field, avoiding WebGL and pairwise calculations. */
const host=document.getElementById('canvas-container');
if(host && !reduced.matches){
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='display:block;width:100%;height:100%';
  const ctx=canvas.getContext('2d',{alpha:true});
  if(ctx){
    host.append(canvas);
    let w=0,h=0,dpr=1,frame=0,last=0,particles=[];
    function resize(){
      w=window.innerWidth;h=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      particles=Array.from({length:w<768?20:45},(_,i)=>({x:((i*0.61803398875)%1)*w,y:((i*.38196601125+.17)%1)*h,r:i%5===0?1.6:.8}));
    }
    function draw(t){
      frame=0;if(document.hidden||reduced.matches)return;
      if(t-last>=32){
        last=t;ctx.clearRect(0,0,w,h);
        const x=w*.79,y=h*.33,base=Math.min(w,h)*.37;
        for(let i=0;i<3;i++){
          ctx.beginPath();ctx.ellipse(x,y,base+i*25,(base+i*25)*.57,-.55+Math.sin(t*.00012)*.035,0,Math.PI*2);
          ctx.strokeStyle=['rgba(76,142,231,.12)','rgba(96,165,250,.075)','rgba(125,211,252,.045)'][i];ctx.lineWidth=1;ctx.stroke();
        }
        for(const p of particles){
          ctx.beginPath();ctx.arc((p.x+t*.004)%w,(p.y+t*.002)%h,p.r,0,Math.PI*2);ctx.fillStyle='rgba(124,195,255,.20)';ctx.fill();
        }
      }
      frame=requestAnimationFrame(draw);
    }
    function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);else ctx.clearRect(0,0,w,h)}
    resize();sync();window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  }
}
