/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Cosmic Vortex: inclined accretion disk, luminous sphere and flowing energy.
   Native Canvas, no external rendering library. */
const host=document.getElementById('canvas-container');
if(host){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});
 if(ctx){
  const TAU=Math.PI*2,tilt=-.31,flatten=.40;
  const ct=Math.cos(tilt),st=Math.sin(tilt);
  let w=1,h=1,frame=0,last=-100,px=0,py=0,tx=0,ty=0,scene=null;
  // Deterministic particles keep the same distribution between frames.
  const reference=new Image();
  let seed=7919;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const streams=Array.from({length:105},(_,i)=>({
   r:(i<48?.29+rand()*.30:.63+rand()*.43),a:rand()*TAU,
   len:.24+rand()*2.3,curve:(rand()-.5)*.16,
   power:.12+rand()*.42,width:.35+rand()*1.35,phase:rand()*TAU
  }));
  const dust=Array.from({length:340},(_,i)=>({
   r:(i<165?.30+rand()*.31:.64+rand()*.45),a:rand()*TAU,
   z:(rand()-.5)*.055,size:.45+rand()**3*2.7,
   speed:.000095+rand()*.00014,phase:rand()*TAU,gold:rand()<.035
  }));
  const stars=Array.from({length:65},()=>({x:rand(),y:rand(),size:.35+rand()*.85,alpha:.08+rand()*.22}));
  function xy(cx,cy,r,a,z=0){
   const x=r*Math.cos(a),y=r*Math.sin(a)*flatten;
   return [cx+x*ct-y*st,cy+x*st+y*ct+z];
  }
  function glow(cx,cy,r,rgb,power){
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
   g.addColorStop(0,'rgba('+rgb+','+power+')');
   g.addColorStop(.32,'rgba('+rgb+','+(power*.39)+')');
   g.addColorStop(1,'rgba('+rgb+',0)');
   ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);
  }
  function trail(s,cx,cy,R,t,front){
   const start=s.a+t*(.000075/(s.r+.35));
   const N=42;
   let drawing=false;
   ctx.beginPath();
   for(let k=0;k<=N;k++){
    const u=k/N,a=start+u*s.len;
    const r=R*(s.r+s.curve*u+.005*Math.sin(a*8+s.phase));
    const point=xy(cx,cy,r,a);
    const isFront=Math.sin(a)>=0;
    if(isFront!==front){drawing=false;continue}
    if(!drawing){ctx.moveTo(...point);drawing=true}else ctx.lineTo(...point);
   }
   const flicker=.76+.24*Math.sin(s.phase+t*.00037);
   const alpha=s.power*flicker*(front?1:.68);
   ctx.strokeStyle='rgba(28,137,255,'+(alpha*.12)+')';
   ctx.lineWidth=s.width*5;ctx.stroke();
   ctx.strokeStyle='rgba(48,189,255,'+(alpha*.38)+')';
   ctx.lineWidth=s.width*2;ctx.stroke();
   ctx.strokeStyle='rgba(151,233,255,'+(alpha*.85)+')';
   ctx.lineWidth=s.width*.7;ctx.stroke();
  }
  function particles(cx,cy,R,t,front){
   const count=w<780?145:dust.length;
   for(let i=0;i<count;i++){
    const p=dust[i],a=p.a+t*p.speed/(p.r+.45);
    if((Math.sin(a)>=0)!==front)continue;
    const [x,y]=xy(cx,cy,R*p.r,a,R*p.z);
    if(x<-10||x>w+10||y<-10||y>h+10)continue;
    const pulse=.55+.45*Math.sin(p.phase+t*.0016);
    const depth=.6+.4*Math.sin(a);
    const size=p.size*(.65+depth*.35);
    ctx.fillStyle=p.gold?'rgba(255,199,101,'+(pulse*.65)+')':'rgba(65,193,255,'+(pulse*.19)+')';
    ctx.beginPath();ctx.arc(x,y,size*2.5,0,TAU);ctx.fill();
    ctx.fillStyle=p.gold?'rgba(255,229,174,'+(pulse*.8)+')':'rgba(178,240,255,'+(pulse*(.38+depth*.40))+')';
    ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill();
   }
  }
  function sphere(cx,cy,r,t){
   const y=cy-r*.57;
   glow(cx,cy,r*2.9,'0,152,255',.20);
   glow(cx,y,r*1.65,'28,204,255',.19);
   ctx.save();
   ctx.beginPath();ctx.arc(cx,y,r,0,TAU);ctx.clip();
   const g=ctx.createRadialGradient(cx-r*.38,y-r*.52,r*.02,cx,y,r*1.24);
   g.addColorStop(0,'#a7f6ff');g.addColorStop(.15,'#42e4ff');
   g.addColorStop(.38,'#0676da');g.addColorStop(.68,'#082752');
   g.addColorStop(.88,'#020c23');g.addColorStop(1,'#061b3f');
   ctx.fillStyle=g;ctx.fillRect(cx-r,y-r,r*2,r*2);
   // Fine luminous currents across the surface, not a wireframe.
   for(let i=0;i<14;i++){
    const q=i/13,yy=y+(q-.5)*r*1.9;
    const a=t*.00011+i*1.41;
    ctx.beginPath();
    ctx.moveTo(cx-r,yy);
    ctx.bezierCurveTo(cx-r*.33,yy-r*.32*Math.sin(a),cx+r*.33,yy+r*.27*Math.cos(a),cx+r,yy-r*.12);
    ctx.lineWidth=.6;ctx.strokeStyle='rgba(105,224,255,.09)';ctx.stroke();
   }
   ctx.restore();
   ctx.beginPath();ctx.arc(cx,y,r,0,TAU);
   ctx.lineWidth=1.1;ctx.strokeStyle='rgba(116,231,255,.60)';ctx.stroke();
   glow(cx-r*.35,y-r*.47,r*.40,'129,240,255',.25);
  }
  function drawDisk(cx,cy,R,t){
   // Inner halo and outer ring bands share one inclined plane.
   ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);ctx.scale(1,flatten);
   for(const [rr,ww,aa] of [[.36,.15,.12],[.46,.07,.16],[.79,.13,.10],[.91,.065,.16]]){
    ctx.beginPath();ctx.arc(0,0,R*rr,0,TAU);
    ctx.lineWidth=R*ww;ctx.strokeStyle='rgba(11,108,221,'+aa+')';ctx.stroke();
   }
   ctx.restore();
   for(const s of streams)trail(s,cx,cy,R,t,false);
   particles(cx,cy,R,t,false);
   sphere(cx,cy,R*.095,t);
   for(const s of streams)trail(s,cx,cy,R,t,true);
   particles(cx,cy,R,t,true);
  }
  // Use the original reference unchanged as the texture when present.
  function renderReference(t){
   const still=reduced.matches;
   const iw=reference.naturalWidth,ih=reference.naturalHeight;
   const scale=Math.max(w/iw,h/ih)*(still?1:1.035);
   const dw=iw*scale,dh=ih*scale;
   const x=(w-dw)*.5+(still?0:px*Math.min(14,(dw-w)*.6));
   const y=(h-dh)*.5+(still?0:py*Math.min(12,(dh-h)*.6));
   ctx.drawImage(reference,x,y,dw,dh);
   if(still)return;
   // Sparse moving glints track the reference's inclined orbital disk.
   ctx.save();ctx.globalCompositeOperation='screen';
   const cx=x+dw*.565,cy=y+dh*.45;
   for(let i=0;i<58;i++){
    const p=dust[i],a=p.a+t*p.speed/(p.r+.45);
    const r=dw*(i<24?.16+p.r*.09:.34+p.r*.11);
    const xx=r*Math.cos(a),yy=r*Math.sin(a)*.35;
    const sx=cx+xx*Math.cos(-.28)-yy*Math.sin(-.28);
    const sy=cy+xx*Math.sin(-.28)+yy*Math.cos(-.28);
    const twinkle=.15+.22*(.5+.5*Math.sin(p.phase+t*.0012));
    const size=Math.max(.6,Math.min(2.4,p.size*scale));
    ctx.fillStyle='rgba(85,215,255,'+(twinkle*.26)+')';
    ctx.beginPath();ctx.arc(sx,sy,size*3,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(195,245,255,'+twinkle+')';
    ctx.beginPath();ctx.arc(sx,sy,size,0,TAU);ctx.fill();
   }
   ctx.restore();
  }
  function render(t){
   ctx.clearRect(0,0,w,h);
   px+=(tx-px)*.045;py+=(ty-py)*.045;
   if(reference.complete&&reference.naturalWidth>0){renderReference(t);return}
   const scroll=reduced.matches?0:window.scrollY;
   const sway=Math.sin(scroll*.00065);
   const R=Math.max(w*.66,h*.81);
   const cx=w*.54+px*28+sway*w*.05,cy=h*.48+py*22;
   for(const p of stars){ctx.fillStyle='rgba(119,198,255,'+p.alpha+')';ctx.beginPath();ctx.arc(p.x*w,p.y*h,p.size,0,TAU);ctx.fill()}
   drawDisk(cx,cy,R,t);
  }
  function resize(){
   w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);
   const d=Math.min(devicePixelRatio||1,1.5);
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   ctx.setTransform(d,0,0,d,0,0);render(reduced.matches?0:performance.now());
  }
  function draw(t){frame=0;if(document.hidden||reduced.matches)return;if(t-last>=40){last=t;render(t)}frame=requestAnimationFrame(draw)}
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;if(document.hidden)return;if(reduced.matches){render(0);return}frame=requestAnimationFrame(draw)}
  window.addEventListener('pointermove',e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5},{passive:true});
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  reference.addEventListener('load',()=>{host.classList.add('reference-ready');render(reduced.matches?0:performance.now())});
  reference.src=new URL('assets/cosmic-reference.webp',document.baseURI).href;
  resize();sync();
 }
}
