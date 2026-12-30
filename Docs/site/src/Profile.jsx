import React,{useRef,useEffect} from 'react';
import {mountInspector} from './profileInspector';
import './profileInspector.css';

const sceneMs=4000;
const samples=595;

// Synthetic XZ scan in mm. Plate inclinations give a 173° opening.
const leftSlope=Math.tan(2*Math.PI/180),rightSlope=Math.tan(5*Math.PI/180);
const jointZ=5;

// Model fine surface structure in mm, independently of canvas resolution.
const span=62;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);

function grain(i,j){
 let n=Math.imul(i,0x1f1f1f1f)^Math.imul(j,0x9e3779b1);
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))/2147483648;
}

// Interpolate between successive scan rows.
function texture(y,rows,seed){
 const row=(y%300)*rows/300;
 const j=Math.floor(row),t=smooth(row-j);
 const first=seed+j,second=seed+(j+1)%rows;
 return i=>{
  const k=Math.floor(i),u=smooth(i-k);
  return mix(mix(grain(k,first),grain(k+1,first),u),
             mix(grain(k,second),grain(k+1,second),u),t);
 };
}

function weldSection(y){
 const path=texture(y,18,1000),ridges=texture(y,100,1100);
 const finish=texture(y,400,1300),speckle=texture(y,400,1800);
 const waviness=texture(y,160,2300);
 const center=.55*path(0)+.08*waviness(0);
 const halfWidth=2.65+.19*path(1)+.07*ridges(0);
 const crown=1.28+.14*path(2)+.08*ridges(1);
 const leftToe=jointZ+(halfWidth-center)*leftSlope;
 const rightToe=jointZ+(halfWidth+center)*rightSlope;
 return x=>{
  const offset=x-center;
  const a=Math.abs(offset)/halfWidth;
  // Smooth plates, a rougher cap, and short clusters around the weld toes.
  const beadWeight=smooth(Math.max(0,Math.min(1,(1.12-a)*5)));
  const i=(x/span+.5)*750;
  const textureHeight=.012*waviness(i/9)+.003*speckle(i)
    +(.006+.019*Math.pow(finish(i/19),4))*finish(i/4)
    +beadWeight*(.045*finish(i/2.2)+.025*speckle(i));
  const plate=jointZ+Math.abs(x)*(x<0?leftSlope:rightSlope);
  if(a>=1)return plate+textureHeight;
  const toe=mix(leftToe,rightToe,(offset/halfWidth+1)/2);
  const bead=toe+(crown+.035*ridges(2+a*a))*(1-a*a);
  return mix(plate,bead,smooth(Math.min(1,(1-a)*7)))+textureHeight;
 };
}

const ramp=t=>smooth(Math.max(0,Math.min(1,t)));

// Two parquet edges in cross-section. The chamfers lead into a narrow
// flat-bottomed groove; the height mismatch varies along the joint.
function parquetSection(t){
 const y=t*90;
 const grainLine=texture(y,24,2700),edge=texture(y,95,2800);
 const centre=1.6+.9*Math.sin(t*3.8)+.09*grainLine(0);
 const halfGap=.42+.04*edge(0);
 const step=.15+.09*grainLine(1);
 return x=>{
  const dx=x-centre,d=Math.abs(dx)-halfGap;
  const side=dx<0?-1:1;
  const face=2.1+side*step*.5+x*.012+.035*grainLine(x*.6);
  const bevel=1.48+side*.12+.04*edge(side);
  const height=face-Math.max(0,bevel-d);
  return jointZ+ramp(d/.09)*height+.018*edge(x*6);
 };
}

// Rail head seen from above: a shallow running surface, rounded gauge
// corners and a short worn patch passing under the scanner.
function railSection(t){
 const wear=texture(t*140,400,3200);
 const centre=24+8*Math.cos(Math.PI*2*t);
 const depth=1.6*Math.exp(-(((t-.58)/.14)**2));
 return (x,i)=>{
  const dx=x-centre,r=Math.abs(dx);
  const crown=20-r*r/600;
  const corner=14-Math.sqrt(Math.max(0,196-Math.max(0,r-22)**2));
  const groove=depth*Math.exp(-(((dx-15)/5)**2));
  return jointZ+(crown-corner-groove)*ramp((37-r)/2)+.08*wear(i/2);
 };
}

const scenes=[
 {scale:.6,section:parquetSection},
 {scale:1,section:t=>weldSection(50+t*52)},
 {scale:5,section:railSection}
];

function section(scene,t){
 const surface=scene.section(t);
 const amount=ramp((Math.min(t,1-t)-.015)/.075);
 // Sample steep edges more densely, using the same pitch along Z as X.
 const pitch=span*scene.scale/(samples-1);
 const sample=i=>{
  const x=pitch*(i-(samples-1)/2);
  return [x,mix(jointZ,surface(x,i),amount)];
 };
 const points=[sample(0)];
 for(let i=1;i<samples;i++){
  const point=sample(i);
  const steps=Math.ceil(Math.abs(point[1]-points[points.length-1][1])/pitch);
  for(let j=1;j<steps;j++)points.push(sample(i-1+j/steps));
  points.push(point);
 }
 return points;
}

// Rotate the 6L display's origin and axes once. Project both grid and
// profile in millimetres with a single pixel scale, even on wide banners.
function rotate(x,y,z){
 const turn=(a,b,degrees)=>{
  const r=degrees*Math.PI/180;
  return [a*Math.cos(r)+b*Math.sin(r),b*Math.cos(r)-a*Math.sin(r)];
 };
 [x,z]=turn(x,z,-8.4);
 [y,z]=turn(y,z,-8.7);
 [x,y]=turn(x,y,2.8);
 return [x*.753,y*.753,z*.753];
}
const origin=rotate(-.5,-.365,0);
const horizontal=rotate(1,.035,.15);
const vertical=rotate(.0138,1,-.32);
const xUnit=1/Math.hypot(1,.035,.15);
const zUnit=1/Math.hypot(.0138,1,-.32);
const camera=8/(1+5.5*.339);

function displayPlane(w,h,{scale:zoom,left,top}){
 const scale=w/1.84;
 const flat=.015*zUnit,mid=.65*xUnit;
 const baseline=(origin[1]+horizontal[1]*mid+vertical[1]*flat+.8)/
                (1-(origin[2]+horizontal[2]*mid+vertical[2]*flat)/camera);
 return (x,z)=>{
  const u=mid+x*.045*xUnit;
  const v=flat+(z-jointZ)*.045*zUnit;
  const depth=1-(origin[2]+horizontal[2]*u+vertical[2]*v)/camera;
  const px=origin[0]+horizontal[0]*u+vertical[0]*v;
  const py=origin[1]+horizontal[1]*u+vertical[1]*v+.8;
  return [w*(.455*zoom-left)+zoom*scale*px/depth,
          h*(.71*zoom-top)+zoom*scale*(baseline-py/depth)];
 };
}

function drawGrid(ctx,project,mesh){
 ctx.strokeStyle=mesh;
 for(const major of [false,true]){
  ctx.beginPath();
  const line=(a,b)=>{ctx.moveTo(...a);ctx.lineTo(...b)};
  const step=ctx.canvas.clientWidth<620?1:.5;
  for(let i=-40/step;i<=40/step;i++){
   if((i%5===0)!==major)continue;
   const at=i*step;
   line(project(at,-60),project(at,45));
   line(project(-40,jointZ+at-.8),project(40,jointZ+at-.8));
  }
  ctx.lineWidth=major?1.2:.55;ctx.globalAlpha=major ? .22:.038;ctx.stroke();
 }
 ctx.globalAlpha=1;
}

// Centre each measurement range on the same tilted grid. Keep the raw
// coordinates for inspection; only the camera magnification changes.
function scenePlane({scale},project){
 return (x,z)=>project(x/scale,jointZ+(z-jointZ)/scale);
}

function drawTrace(ctx,project,points,layer,colors,cursor){
 const dots=new Path2D();
 const pitch=ctx.canvas.clientWidth/samples;
 const radius=Math.max(.84,Math.min(2.1,pitch*.56));
 let hit=null;
 for(const [x,z] of points){
  const [u,v]=project(x,z);
  dots.moveTo(u+radius,v);
  dots.arc(u,v,radius,0,2*Math.PI);
  if(cursor&&!layer){
   // Find the sample nearest the pointer along the projected Z axis.
   const [a,b]=project(x,z+1);
   const distance=Math.abs(u+(cursor.y-v)*(a-u)/(b-v)-cursor.x);
   if(!hit||distance<hit.distance)hit={u,v,x,z,distance};
  }
 }
 ctx.save();
 ctx.fillStyle=colors.trace;
 if(layer){
  ctx.globalAlpha*=layer===1 ? .13:.055;
  ctx.fill(dots);
 }else{
  ctx.shadowColor=colors.halo;
  ctx.shadowBlur=12;
  ctx.fill(dots);
  ctx.shadowBlur=3;
  ctx.strokeStyle=colors.halo;
  ctx.lineWidth=radius*.8;
  ctx.save();
  ctx.globalAlpha*=.38;
  ctx.stroke(dots);
  ctx.restore();
  ctx.fill(dots);
  ctx.shadowBlur=0;
  ctx.fillStyle=colors.core;
  ctx.globalAlpha*=.68;
  ctx.fill(dots);
 }
 ctx.restore();
 return hit;
}

function ProfileInspector({overlay}){
 return <div ref={overlay} className="spectrum-inspector" hidden aria-hidden="true">
    <svg className="spectrum-inspector-overlay" aria-hidden="true">
      <path className="spectrum-frequency-cursor"/>
      <g className="spectrum-signal-overlay">
        <path className="spectrum-inspector-leader"/>
        <path className="spectrum-inspector-outline"/>
        <path className="spectrum-inspector-crosshair"/>
      </g>
    </svg>
    <div className="spectrum-inspector-card"><i className="spectrum-card-corner tl"></i><i className="spectrum-card-corner tr"></i><i className="spectrum-card-corner bl"></i><i className="spectrum-card-corner br"></i>
      <dl><dt>X</dt><dd/><dt>Z</dt><dd/></dl>
    </div>
 </div>;
}

export default function Profile({ru,dark}){
 const grid=useRef(null);
 const overlay=useRef(null);
 const canvas=useRef(null),elapsed=useRef(0);
 const zoom=useRef({scale:1,left:0,top:0});
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');
  const backdrop=grid.current,gridCtx=backdrop.getContext('2d');
  let gridView=null;
  const title=el.closest('.profile-banner').querySelector('h1');
  let titleWidth=title.offsetWidth;
  const inspect=mountInspector(overlay.current,ru);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame,last=0,shown=false,cursor=null,pointerFrame,nearest=null;
  const style=getComputedStyle(el);
  const colors={};
  for(const name of ['trace','halo','mesh','core'])colors[name]=style.getPropertyValue('--'+name).trim();
  function draw(){
   const w=el.clientWidth,h=el.clientHeight,dpr=Math.min(devicePixelRatio,2);
   if(!w||!h)return;
   if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){
    el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const project=displayPlane(w,h,zoom.current);
   // The grid continues under the description and only moves with the camera.
   if(gridView!==zoom.current){
    backdrop.width=el.width;backdrop.height=Math.round(backdrop.clientHeight*dpr);
    gridCtx.setTransform(dpr,0,0,dpr,0,0);
    drawGrid(gridCtx,project,colors.mesh);
    gridView=zoom.current;
   }
   const time=reduced.matches?sceneMs*.22:elapsed.current;
   const scene=scenes[Math.floor(time/sceneMs)];
   const t=time%sceneMs/sceneMs;
   const plane=scenePlane(scene,project);
   ctx.save();
   for(let layer=2;layer>0;layer--){
    const previous=t-layer*.025;
    if(previous>=0)drawTrace(ctx,plane,section(scene,previous),layer,colors,null);
   }
   nearest=drawTrace(ctx,plane,section(scene,t),0,colors,cursor);
   ctx.restore();
   inspect({width:w,height:h,project:plane,titleWidth},cursor,nearest);
  }
  function tick(now){
   if(!last||now-last>=40){
    if(last)elapsed.current=(elapsed.current+now-last)%(scenes.length*sceneMs);
    last=now;draw();
   }
   frame=requestAnimationFrame(tick);
  }
  function refresh(){
   cancelAnimationFrame(frame);last=0;draw();
   if(shown&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(([e])=>{shown=e.isIntersecting;refresh()});
  const resize=new ResizeObserver(()=>{titleWidth=title.offsetWidth;gridView=null;draw()});
  observer.observe(el);resize.observe(el);resize.observe(title);resize.observe(backdrop);
  function point(position){
   cursor=position;
   if(reduced.matches){
    cancelAnimationFrame(pointerFrame);
    pointerFrame=requestAnimationFrame(draw);
   }
  }
  // Leave room to pan at 1x, but keep part of the scan in view.
  let drag=null;
  function viewport(scale,left,top){
   return {scale,left:Math.max(-.32,Math.min(scale-1+.32,left)),
    top:Math.max(-.22,Math.min(scale-1+.45,top))};
  }
  function endDrag(e){
   if(!drag||(e.pointerId!=null&&drag.id!==e.pointerId))return;
   const {id}=drag;
   drag=null;
   el.style.cursor='';
   if(el.hasPointerCapture(id))el.releasePointerCapture(id);
   if(e.type==='pointercancel'||e.type==='blur')point(null);
  }
  el.oncontextmenu=e=>{if(e.button===2)e.preventDefault()};
  el.onpointerdown=e=>{
   if(e.button!==2||e.pointerType!=='mouse')return;
   e.preventDefault();
   el.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY};
   el.style.cursor='grabbing';
  };
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=endDrag;
  window.addEventListener('blur',endDrag);
  el.onpointermove=e=>{
   const bounds=el.getBoundingClientRect();
   if(drag&&drag.id===e.pointerId){
    if(!(e.buttons&2))endDrag(e);
    else{
     const {scale,left,top}=zoom.current;
     zoom.current=viewport(scale,left-(e.clientX-drag.x)/bounds.width,
      top-(e.clientY-drag.y)/bounds.height);
     drag.x=e.clientX;drag.y=e.clientY;
    }
   }
   const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
   point(x>=0&&y>=0&&x<bounds.width&&y<bounds.height?{x,y}:null);
  };
  el.onpointerleave=()=>point(null);
  function wheel(e){
   if(e.ctrlKey||e.metaKey||e.shiftKey||!e.deltaY||!e.cancelable)return;
   const current=zoom.current;
   if(current.scale===1&&e.deltaY>0)return;
   e.preventDefault();
   const bounds=el.getBoundingClientRect();
   const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?bounds.height:1);
   const next=Math.min(4,current.scale*Math.exp(-delta*.002));
   const pos={x:e.clientX-bounds.left,y:e.clientY-bounds.top};
   if(!cursor||cursor.x!==pos.x||cursor.y!==pos.y){
    cursor=pos;draw();
   }
   // Keep the selected sample under the guide. Store offsets as fractions
   // of the canvas, so resizing either sidebar preserves the zoom.
   const offset=(start,anchor)=>(start+anchor)*next/current.scale-anchor;
   zoom.current=next<=1.000001?{scale:1,left:0,top:0}:viewport(next,
    offset(current.left,(nearest?.u??pos.x)/bounds.width),
    offset(current.top,(nearest?.v??pos.y)/bounds.height));
   point(pos);
  }
  el.addEventListener('wheel',wheel,{passive:false});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  refresh();
  return ()=>{
   observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);
   cancelAnimationFrame(pointerFrame);
   document.removeEventListener('visibilitychange',refresh);
   reduced.removeEventListener('change',refresh);
   el.removeEventListener('wheel',wheel);
   window.removeEventListener('blur',endDrag);
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=null;
   el.onpointerdown=el.onpointermove=el.onpointerleave=el.oncontextmenu=null;
   el.style.cursor='';
  };
 },[ru,dark]);
 return <>
  <div className="scan">
   <canvas ref={canvas} aria-hidden="true"/>
   <ProfileInspector overlay={overlay}/>
  </div>
  <canvas ref={grid} className="profile-grid" aria-hidden="true"/>
 </>;
}
