// Projective inspector from 6L SYSTEMS (assets/spectrum-inspector.js).
// The SDK supplies its XZ grid instead of the spectrum's frequency plane.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pt=p=>`${p.x.toFixed(2)},${p.y.toFixed(2)}`;
const cardWidth=222,cardHeight=38;
const projectSpectrumPoint=(x,y,view)=>{
  const [u,v]=view.project(x,y);
  return {x:u,y:v};
};

function signalCardWorldSize(view) {
  // Size is calibrated once at a fixed reference position, never at the active
  // carrier. All cards therefore occupy the same number of spectrum grid cells.
  const targetWidth=Math.min(view.width*.65,clamp(view.width*.16,cardWidth,242));
  const p=(x,y)=>projectSpectrumPoint(x,y,view),referenceX=-.45,referenceY=1;
  let width=1,height=width*cardHeight/cardWidth;
  for(let i=0;i<6;i++){
    const q=[p(referenceX,referenceY),p(referenceX+width,referenceY),p(referenceX+width,referenceY-height),p(referenceX,referenceY-height)];
    width*=targetWidth/(Math.max(...q.map(p=>p.x))-Math.min(...q.map(p=>p.x)));
    height=width*cardHeight/cardWidth;
  }
  return {width,height};
}

// Rectangle -> perspective quadrilateral, including the projective W component.
// A simple rotate/skew would make the label diverge from the spectrum plane.
function quadMatrix(q,width=cardWidth,height=cardHeight) {
  const [p0,p1,p2,p3]=q,dx1=p1.x-p2.x,dx2=p3.x-p2.x,dx3=p0.x-p1.x+p2.x-p3.x;
  const dy1=p1.y-p2.y,dy2=p3.y-p2.y,dy3=p0.y-p1.y+p2.y-p3.y;
  const det=dx1*dy2-dx2*dy1;
  if(Math.abs(det)<1e-8)return null;
  const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det;
  return [(p1.x-p0.x+g*p1.x)/width,(p1.y-p0.y+g*p1.y)/width,0,g/width,
    (p3.x-p0.x+h*p3.x)/height,(p3.y-p0.y+h*p3.y)/height,0,h/height,
    0,0,1,0,p0.x,p0.y,0,1];
}

function extendedLine(a,b,view) {
  const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
  const ux=dx/length,uy=dy/length,offset=(view.width/2-a.x)*ux+(view.height/2-a.y)*uy;
  const extent=Math.hypot(view.width,view.height)+128;
  return `M${pt({x:a.x+ux*(offset-extent),y:a.y+uy*(offset-extent)})} L${pt({x:a.x+ux*(offset+extent),y:a.y+uy*(offset+extent)})}`;
}
function crosshairPath(anchor,view) {
  // Construct both arms in the display plane. Keep their apparent length while
  // preserving the exact horizontal/vertical grid directions and perspective.
  const p=(x,y)=>projectSpectrumPoint(x,y,view);
  return [[1,0],[0,1]].map(([dx,dy])=>{
    const tip=p(anchor.planeX+dx*.01,anchor.planeY+dy*.01);
    const half=.01*9/Math.hypot(tip.x-anchor.x,tip.y-anchor.y);
    return `M${pt(p(anchor.planeX-dx*half,anchor.planeY-dy*half))} L${pt(p(anchor.planeX+dx*half,anchor.planeY+dy*half))}`;
  }).join(' ');
}

// Keep the projected card clear of the responsive title.
function layout(anchor,view){
  const p=(x,y)=>projectSpectrumPoint(x,y,view);
  const {width:worldWidth,height:worldHeight}=signalCardWorldSize(view);
  const dx=p(anchor.planeX+1,anchor.planeY).x-anchor.x;
  const dy=p(anchor.planeX,anchor.planeY+1).y-anchor.y;
  const leader=clamp(view.width*.04,14,80);
  const rightSide=anchor.x<(view.width+view.titleWidth)/2;
  let x=rightSide?anchor.planeX+leader/dx:anchor.planeX-worldWidth-leader/dx;
  let y=anchor.planeY+worldHeight-leader*.48/dy;
  const corners=()=>[p(x,y),p(x+worldWidth,y),p(x+worldWidth,y-worldHeight),p(x,y-worldHeight)];
  for(let i=0;i<4;i++){
    const q=corners(),xs=q.map(v=>v.x),ys=q.map(v=>v.y);
    const minX=Math.min(...xs),maxX=Math.max(...xs);
    const minY=Math.min(...ys),maxY=Math.max(...ys);
    const margin=7,left=Math.min(view.titleWidth+margin,view.width-margin-(maxX-minX));
    x+=(minX<left?left-minX:maxX>view.width-margin?view.width-margin-maxX:0)/dx;
    const top=left<view.titleWidth+margin?margin-minY:Math.max(0,margin-minY);
    y+=(top||Math.min(0,view.height-margin-maxY))/dy;
  }
  return corners();
}

export function mountInspector(root,ru){
  const panel=root.querySelector('.spectrum-inspector-card');
  panel.style.width=cardWidth+'px';
  panel.style.height=cardHeight+'px';
  const [xValue,zValue]=root.querySelectorAll('dd');
  const cursor=root.querySelector('.spectrum-frequency-cursor');
  const outline=root.querySelector('.spectrum-inspector-outline');
  const leader=root.querySelector('.spectrum-inspector-leader'),crosshair=root.querySelector('.spectrum-inspector-crosshair');
  const unit=ru?'мм':'mm';
  return (view,point,hit)=>{
    root.hidden=!point||!hit;
    if(root.hidden)return;
    const peak={x:hit.u,y:hit.v,planeX:hit.x,planeY:hit.z};
    const tip=projectSpectrumPoint(hit.x,hit.z+1,view);
    const start=hit.distance<=6?peak:point;
    cursor.setAttribute('d',extendedLine(start,{x:start.x+tip.x-peak.x,y:start.y+tip.y-peak.y},view));
    if(hit.distance>6){delete root.dataset.signal;return;}
    const q=layout(peak,view);
    const matrix=quadMatrix(q);
    if(!matrix){delete root.dataset.signal;return;}
    root.dataset.signal='profile';
    xValue.textContent=hit.x.toFixed(2)+' '+unit;
    zValue.textContent=hit.z.toFixed(2)+' '+unit;
    panel.style.transform=`matrix3d(${matrix.join(',')})`;
    const candidate=q.reduce((a,b)=>Math.hypot(a.x-peak.x,a.y-peak.y)<Math.hypot(b.x-peak.x,b.y-peak.y)?a:b);
    leader.setAttribute('d',`M${pt(candidate)} L${pt(peak)}`);
    const mark=crosshairPath(peak,view);
    outline.setAttribute('d',mark);
    crosshair.setAttribute('d',mark);
  };
}
