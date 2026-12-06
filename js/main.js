/* Sapphire Studio: accessible navigation and project filters. */
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.rail-link')];
function active(){let id='home',best=-Infinity;for(const l of links){const section=document.getElementById(l.hash.slice(1));if(!section)continue;const top=section.getBoundingClientRect().top;if(top<=150&&top>best){best=top;id=section.id}}links.forEach(l=>{if(l.hash==='#'+id)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
window.addEventListener('scroll',active,{passive:true});active();
const filters=document.querySelectorAll('[data-filter]'),projects=document.querySelectorAll('[data-category]');
filters.forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;projects.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++});const list=document.querySelector('.secondary-projects-grid');if(list)list.hidden=![...list.querySelectorAll('[data-category]')].some(c=>!c.hidden);const status=document.getElementById('project-count');if(status)status.textContent=count+' projects displayed'}));
/* Revolve the original photographic ring texture in its inclined orbital plane.
   The source image remains as a static fallback for browsers without WebGL. */
const image=document.querySelector('.cosmic-image');
const surface=document.querySelector('.cosmic-sparks');
if(image&&surface){
 const gl=surface.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
 if(gl){
  const vertex=`
   attribute vec2 position;
   varying vec2 uv;
   void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
  `;
  const fragment=`
   precision mediump float;
   varying vec2 uv;
   uniform sampler2D photo;
   uniform vec2 viewport;
   uniform vec2 imageSize;
   uniform float seconds;
   vec2 rotate2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
   float orbMask(vec2 p,vec2 center,float scale){
    vec2 d=(p-center)/scale;
    return smoothstep(.080,.118,length(d));
   }
   void main(){
    float scale=max(viewport.x/imageSize.x,viewport.y/imageSize.y);
    vec2 screen=(vec2(uv.x,1.-uv.y)-.5)*viewport;
    vec2 p=screen/scale+imageSize*.5;
    vec2 center=imageSize*vec2(.575,.445);
    vec2 orb=imageSize*vec2(.581,.357);
    float unit=imageSize.x;
    vec2 local=rotate2(p-center,.275)/unit;
    local.y/=.39;
    float r=length(local);
    // Radially differential angular velocity gives the luminous disk flowing motion.
    float angle=seconds*(.19+.055/(r+.30));
    vec2 q=rotate2(local,-angle);
    q.y*=.39;
    vec2 src=center+rotate2(q*unit,-.275);
    vec2 sampleUV=src/imageSize;
    vec2 baseUV=clamp(p/imageSize,0.,1.);
    vec3 base=texture2D(photo,baseUV).rgb;
    vec3 moving=texture2D(photo,clamp(sampleUV,0.,1.)).rgb;
    float edges=smoothstep(0.,.055,min(min(sampleUV.x,1.-sampleUV.x),min(sampleUV.y,1.-sampleUV.y)));
    float ring=smoothstep(.08,.15,r)*(1.-smoothstep(.58,.78,r));
    float fixedOrb=orbMask(p,orb,unit)*orbMask(src,orb,unit);
    float mixWeight=ring*edges*fixedOrb;
    gl_FragColor=vec4(mix(base,moving,mixWeight),1.);
   }
  `;
  function compile(type,source){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null}
   return shader;
  }
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(vs&&fs){
   const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const viewport=gl.getUniformLocation(program,'viewport'),size=gl.getUniformLocation(program,'imageSize'),clock=gl.getUniformLocation(program,'seconds');
    const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program,'photo'),0);
    let ready=false,frame=0,last=null,elapsed=0;
    function resize(){
     const d=Math.min(window.devicePixelRatio||1,1.25);
     surface.width=Math.max(1,Math.round(innerWidth*d));surface.height=Math.max(1,Math.round(innerHeight*d));
     gl.viewport(0,0,surface.width,surface.height);gl.uniform2f(viewport,surface.width,surface.height);
    }
    function draw(t){
     frame=0;if(!ready||reduced.matches||document.hidden)return;
     if(last!==null)elapsed+=Math.min(.1,(t-last)/1000);last=t;
     gl.uniform1f(clock,elapsed);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
     surface.classList.add('orbit-ready');frame=requestAnimationFrame(draw);
    }
    function sync(){
     if(frame)cancelAnimationFrame(frame);frame=0;last=null;
     if(!ready||reduced.matches||document.hidden){surface.classList.remove('orbit-ready');return}
     frame=requestAnimationFrame(draw);
    }
    function load(){
     if(!image.naturalWidth)return;
     try{
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.uniform2f(size,image.naturalWidth,image.naturalHeight);ready=true;resize();sync();
     }catch(error){ready=false;surface.classList.remove('orbit-ready')}
    }
    window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
    surface.addEventListener('webglcontextlost',()=>{ready=false;sync()});
    if(image.complete)load();else image.addEventListener('load',load,{once:true});
   }
  }
 }
}
