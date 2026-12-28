import React,{useRef,useEffect,useState} from 'react';
import {OrthographicCamera,Vector3} from 'three';

// The laser samples a fixed X plane as the material travels along Y.
// Synthetic distances in millimetres, not data from a connected device.
function surface(x,y){
 const section=Math.floor(y/100)%3;
 const pos=y%100-50;
 const a=Math.abs(x-1.1*Math.sin(y*.065));
 const edge=Math.max(0,44-Math.abs(pos));
 const clamp=v=>Math.min(1,Math.max(0,v));
 let h;
 if(section===0){
  const slot=4+Math.sqrt(Math.max(0,100-pos*pos))*.38;
  h=9*clamp((19-a)/4)+10*clamp((14-a)/1.4)-6*clamp((slot-a)/1.3)*clamp((31-Math.abs(pos))/9);
 }else if(section===1){
  const r=Math.hypot(x,pos*.55);
  h=5*clamp((21-a)/2)+15*clamp((16-r)/2)-10*clamp((8-r)/1.4);
 }else{
  const r=13+2*Math.cos(pos*.09);
  h=4*clamp((20-a)/3)+Math.sqrt(Math.max(0,r*r-a*a));
 }
 return 5+Math.min(h,edge*1.8)+.045*Math.sin(51*x+3*y);
}

export default function Profile({ru}){
 const canvas=useRef(null),distance=useRef(50);
 const [paused,pause]=useState(false);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>pause(media.matches);
  sync();media.addEventListener('change',sync);
  return ()=>media.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');
  const camera=new OrthographicCamera(-25,25,30,0,.1,100);
  camera.position.set(0,-40,0);camera.up.set(0,0,1);
  camera.lookAt(0,0,0);camera.updateMatrixWorld();
  const pt=new Vector3();
  let frame,last=0,shown=false,cursor=null;
  const axis='#ebebeb',grid='#505050',red='#ff2435';
  function draw(){
   const w=el.clientWidth,h=el.clientHeight,dpr=Math.min(devicePixelRatio,2);
   if(!w||!h)return;
   if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){
    el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const l=37,t=25,b=h-26,r=w-12;
   ctx.fillStyle='#323232';ctx.fillRect(l,t,r-l,b-t);
   const X=x=>l+(r-l)*(x+25)/50,Z=z=>b-(b-t)*z/30;
   function line(x,y,u,v,c,width=.7){
    ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
   }
   ctx.font='11px Segoe UI, sans-serif';ctx.fillStyle=axis;ctx.textAlign='center';
   for(let x=-25;x<=25;x+=5){
    line(X(x),t,X(x),b,x===0?'#858585':grid,x===0?1.2:.8);
    if(x%10===0){line(X(x),b,X(x),b+4,axis);ctx.fillText(x,X(x),b+17)}
   }
   ctx.textAlign='right';
   for(let z=0;z<=30;z+=5){
    line(l,Z(z),r,Z(z),grid);line(l-4,Z(z),l,Z(z),axis);
    ctx.fillText(z.toFixed(1),l-7,Z(z)+4);
   }
   ctx.fillText('X',r,b+17);
   ctx.textAlign='left';ctx.fillText(ru?'Z, мм':'Z, mm',9,15);
   line(l,t,l,b,axis);line(l,b,r,b,axis);
   line(l,t,X(-22),b,axis,1);line(r,t,X(22),b,axis,1);
   ctx.beginPath();
   for(let i=0;i<=280;i++){
    const x=-22+i*44/280,z=surface(x,distance.current);
    pt.set(x,0,z).project(camera);
    const u=l+(pt.x+1)*(r-l)/2,v=t+(1-pt.y)*(b-t)/2;
    if(i===0)ctx.moveTo(u,v);else ctx.lineTo(u,v);
   }
   ctx.strokeStyle=red;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();
   if(cursor!==null){
    const x=Math.round(Math.max(-22,Math.min(22,(cursor-l)/(r-l)*50-25))*280/44)*44/280;
    const z=surface(x,distance.current);
    const cross='#dcc160';
    line(X(x),t,X(x),b,cross);line(l,Z(z),r,Z(z),cross);
    ctx.fillStyle=axis;ctx.textAlign='center';
    ctx.fillText('X '+x.toFixed(2)+'   Z '+z.toFixed(2),w/2,15);
   }
  }
  function tick(now){
   if(!last||now-last>=40){
    if(last)distance.current=(distance.current+Math.min(now-last,100)*.013)%300;
    last=now;draw();
   }
   frame=requestAnimationFrame(tick);
  }
  function refresh(){
   cancelAnimationFrame(frame);last=0;draw();
   if(shown&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(([e])=>{shown=e.isIntersecting;refresh()});
  const resize=new ResizeObserver(draw);
  observer.observe(el);resize.observe(el);
  el.onpointermove=e=>{cursor=e.clientX-el.getBoundingClientRect().left;draw()};
  el.onpointerleave=()=>{cursor=null;draw()};
  document.addEventListener('visibilitychange',refresh);
  refresh();
  return ()=>{
   observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);
   document.removeEventListener('visibilitychange',refresh);
   el.onpointermove=el.onpointerleave=null;
  };
 },[paused,ru]);
 const label=ru?(paused?'Продолжить имитацию профиля':'Приостановить имитацию профиля'):(paused?'Resume simulated profile':'Pause simulated profile');
 return <button className="scan" type="button" aria-label={label} title={label} onClick={()=>pause(!paused)}>
  <canvas ref={canvas}/><span aria-hidden="true">{paused?'▶':'Ⅱ'}</span>
 </button>;
}
